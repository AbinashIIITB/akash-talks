// Entry points used by the API routes: scheduled/manual sheet sync, and one-off imports.
import { assertReady } from '@/lib/cms/store';
import { parseSheetTabs, type SheetTab } from './sheet-parser';
import { resolveSheetSource, type SheetSource } from './sheet-source';
import { mergeSheetLeads, type MergeResult } from './sync-engine';
import { finishRun, lastSuccessfulRun, startRun, type SyncRun, type SyncTrigger } from './sync-runs';

/** Opening the Leads screen re-syncs only when the last good sync is older than this. */
export const AUTO_SYNC_AFTER_MS = 2 * 60 * 1000;

export type SyncOutcome =
  | { status: 'ok'; source: string; result: MergeResult; title: string | null }
  | { status: 'fresh'; lastRun: SyncRun }
  | { status: 'busy' }
  | { status: 'not-configured'; reason: string };

async function run(trigger: SyncTrigger, source: SheetSource | { kind: string; tabs: SheetTab[] }, markMissing: boolean) {
  const runId = await startRun(trigger, source.kind);
  if (runId === null) return { status: 'busy' } as const;
  try {
    const snapshot = 'read' in source ? await source.read() : { title: null, tabs: source.tabs };
    const parsed = parseSheetTabs(snapshot.tabs);
    const result = await mergeSheetLeads(parsed, { leadSource: trigger === 'import' ? 'import' : 'sheet', markMissing });
    await finishRun(runId, result);
    return { status: 'ok', source: source.kind, result, title: snapshot.title } as const;
  } catch (err) {
    await finishRun(runId, null, err instanceof Error ? err.message : String(err));
    throw err;
  }
}

/** Full sync from the configured Google Sheet. `auto` skips when the data is already fresh. */
export async function syncFromSheet(trigger: Exclude<SyncTrigger, 'import'>): Promise<SyncOutcome> {
  assertReady();
  const { source, reason } = resolveSheetSource();
  if (!source) return { status: 'not-configured', reason };
  if (trigger === 'auto') {
    const last = await lastSuccessfulRun();
    if (last && Date.now() - Date.parse(last.started_at) < AUTO_SYNC_AFTER_MS) return { status: 'fresh', lastRun: last };
  }
  return run(trigger, source, true);
}

/** Merge rows from an uploaded CSV or a pasted public sheet link. Never flags missing leads. */
export async function importTabs(kind: string, tabs: SheetTab[]): Promise<SyncOutcome> {
  assertReady();
  return run('import', { kind, tabs }, false);
}

export async function importFromSource(source: SheetSource): Promise<SyncOutcome> {
  assertReady();
  return run('import', source, false);
}

export function describeResult(r: MergeResult): string {
  const parts = [
    r.inserted && `${r.inserted} new`,
    r.updated && `${r.updated} updated`,
    r.linked && `${r.linked} matched to website leads`,
    r.unchanged && `${r.unchanged} unchanged`,
    r.skipped && `${r.skipped} rows without a phone skipped`,
    r.missing && `${r.missing} in admin but not in the sheet`,
  ].filter(Boolean);
  return parts.length ? parts.join(', ') : 'No lead rows found';
}
