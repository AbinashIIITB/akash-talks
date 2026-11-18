// `lead_sync_runs`: history shown in the admin, and a lock so two syncs never run at once.
import { supabaseAdmin } from '@/lib/supabase';
import { leadsError } from './errors';
import type { MergeResult } from './sync-engine';

export type SyncTrigger = 'manual' | 'auto' | 'cron' | 'import';

export interface SyncRun {
  id: number;
  started_at: string;
  finished_at: string | null;
  trigger: SyncTrigger | null;
  source: string | null;
  status: 'running' | 'ok' | 'error';
  rows_read: number;
  inserted: number;
  updated: number;
  linked: number;
  unchanged: number;
  skipped: number;
  missing: number;
  message: string | null;
}

/** A run still "running" after this long is treated as crashed and no longer blocks. */
const STALE_LOCK_MS = 3 * 60 * 1000;

export async function recentRuns(limit = 10): Promise<SyncRun[]> {
  const { data, error } = await supabaseAdmin
    .from('lead_sync_runs')
    .select('*')
    .order('started_at', { ascending: false })
    .limit(limit);
  if (error) throw leadsError(error);
  return (data ?? []) as SyncRun[];
}

export async function lastSuccessfulRun(): Promise<SyncRun | null> {
  const { data, error } = await supabaseAdmin
    .from('lead_sync_runs')
    .select('*')
    .eq('status', 'ok')
    .neq('trigger', 'import')
    .order('started_at', { ascending: false })
    .limit(1);
  if (error) throw leadsError(error);
  return ((data ?? [])[0] as SyncRun) ?? null;
}

/** Starts a run, or returns null when another run holds the lock. */
export async function startRun(trigger: SyncTrigger, source: string): Promise<number | null> {
  const since = new Date(Date.now() - STALE_LOCK_MS).toISOString();
  const { data: running, error: lockErr } = await supabaseAdmin
    .from('lead_sync_runs')
    .select('id')
    .eq('status', 'running')
    .gte('started_at', since)
    .limit(1);
  if (lockErr) throw leadsError(lockErr);
  if (running && running.length > 0) return null;

  const { data, error } = await supabaseAdmin.from('lead_sync_runs').insert({ trigger, source }).select('id').single();
  if (error) throw leadsError(error);
  return (data as { id: number }).id;
}

export async function finishRun(id: number, result: MergeResult | null, failure?: string): Promise<void> {
  const patch = result
    ? {
        status: 'ok',
        rows_read: result.rowsRead,
        inserted: result.inserted,
        updated: result.updated,
        linked: result.linked,
        unchanged: result.unchanged,
        skipped: result.skipped,
        missing: result.missing,
        message: result.errors.length ? result.errors.slice(0, 20).join('\n') : null,
      }
    : { status: 'error', message: (failure || 'Sync failed').slice(0, 2000) };
  const { error } = await supabaseAdmin
    .from('lead_sync_runs')
    .update({ ...patch, finished_at: new Date().toISOString() })
    .eq('id', id);
  if (error) console.error('[leads-sync] could not record run result', error);
}
