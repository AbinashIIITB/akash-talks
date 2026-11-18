import { NextResponse } from 'next/server';
import { cmsErrorResponse } from '@/lib/cms/store';
import { isSupabaseConfigured } from '@/lib/supabase';
import { leadsError } from '@/lib/leads/errors';
import { leadsGuard, readJson } from '@/lib/leads/guard';
import { publicSheetSource, resolveSheetSource, SheetSourceError } from '@/lib/leads/sheet-source';
import { describeResult, importFromSource, syncFromSheet, type SyncOutcome } from '@/lib/leads/sync-service';
import { recentRuns } from '@/lib/leads/sync-runs';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

// GET -> { configured, source, reason, runs }
export async function GET() {
  const denied = await leadsGuard();
  if (denied) return denied;
  const { source, reason } = resolveSheetSource();
  if (!isSupabaseConfigured) return NextResponse.json({ configured: Boolean(source), source: source?.kind ?? null, reason, runs: [] });
  try {
    return NextResponse.json({ configured: Boolean(source), source: source?.kind ?? null, reason, runs: await recentRuns(8) });
  } catch (err) {
    const e = leadsError(err);
    return NextResponse.json({ configured: Boolean(source), source: source?.kind ?? null, reason: e.message, runs: [], migrationNeeded: e.code === 'table_missing' });
  }
}

function answer(outcome: SyncOutcome) {
  switch (outcome.status) {
    case 'ok':
      return NextResponse.json({ ok: true, status: 'ok', result: outcome.result, message: `Synced: ${describeResult(outcome.result)}.` });
    case 'fresh':
      return NextResponse.json({ ok: true, status: 'fresh', lastRun: outcome.lastRun });
    case 'busy':
      return NextResponse.json({ ok: true, status: 'busy', message: 'A sync is already running. Try again in a minute.' });
    case 'not-configured':
      return NextResponse.json({ ok: false, status: 'not-configured', error: outcome.reason, needsConfig: true }, { status: 400 });
  }
}

// POST { mode?: 'auto' | 'manual', sheetUrl?: string }
//   no sheetUrl: full sync from the configured sheet ('auto' skips when synced in the last 2 minutes)
//   sheetUrl   : one-off import from a public sheet link (does not flag missing leads)
export async function POST(req: Request) {
  const denied = await leadsGuard();
  if (denied) return denied;
  const body = await readJson<{ mode: string; sheetUrl: string }>(req);
  try {
    if (typeof body.sheetUrl === 'string' && body.sheetUrl.trim()) {
      const ownerOnly = await leadsGuard('leads:admin');
      if (ownerOnly) return ownerOnly;
      const source = publicSheetSource(body.sheetUrl);
      if (!source) return NextResponse.json({ error: 'That is not a Google Sheet link.' }, { status: 400 });
      return answer(await importFromSource(source));
    }
    return answer(await syncFromSheet(body.mode === 'auto' ? 'auto' : 'manual'));
  } catch (err) {
    if (err instanceof SheetSourceError) return NextResponse.json({ error: err.message }, { status: 502 });
    if (err instanceof Error && !('status' in err) && !('code' in err)) {
      return NextResponse.json({ error: err.message }, { status: 500 });
    }
    return cmsErrorResponse(leadsError(err));
  }
}
