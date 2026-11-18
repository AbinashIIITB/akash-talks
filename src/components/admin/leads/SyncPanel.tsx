'use client';

import { useState } from 'react';
import { AlertTriangle, CheckCircle2, CloudUpload, History, Loader2, RefreshCw, Settings2, Sheet } from 'lucide-react';
import { Modal, btnGhost } from '@/components/admin/cms/ui';
import { fmtDate, timeAgo, type SyncRun, type SyncStatus } from './types';

const SOURCE_NAME: Record<string, string> = {
  'service-account': 'Google service account',
  'apps-script': 'Apps Script',
  'public-csv': 'Public sheet link',
  'csv-file': 'CSV file',
};

function runSummary(r: SyncRun): string {
  if (r.status === 'running') return 'Running…';
  if (r.status === 'error') return r.message || 'Failed';
  const parts = [
    r.inserted && `${r.inserted} new`,
    r.updated && `${r.updated} updated`,
    r.linked && `${r.linked} matched`,
    `${r.unchanged} unchanged`,
    r.missing && `${r.missing} not in sheet`,
  ].filter(Boolean);
  return parts.join(' · ');
}

export function SyncPanel({
  status,
  syncing,
  pushing,
  missingCount,
  onSync,
  onPushMissing,
  onShowMissing,
}: {
  status: SyncStatus | null;
  syncing: boolean;
  pushing: boolean;
  missingCount: number;
  onSync: () => void;
  onPushMissing: () => void;
  onShowMissing: () => void;
}) {
  const [historyOpen, setHistoryOpen] = useState(false);
  const [setupOpen, setSetupOpen] = useState(false);
  const runs = status?.runs ?? [];
  const lastSync = runs.find((r) => r.trigger !== 'import');
  const lastOk = runs.find((r) => r.status === 'ok' && r.trigger !== 'import');
  const failing = lastSync?.status === 'error';

  const tone = !status ? 'border-gray-200 bg-white' : !status.configured || status.migrationNeeded ? 'border-amber-200 bg-amber-50' : failing ? 'border-red-200 bg-red-50' : 'border-emerald-200 bg-emerald-50/60';

  return (
    <div className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-sm ${tone}`}>
      <div className="flex min-w-0 items-start gap-3">
        <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-emerald-700 shadow-xs">
          <Sheet className="h-4 w-4" />
        </span>
        <div className="min-w-0">
          {!status ? (
            <p className="text-gray-500">Checking Google Sheet connection…</p>
          ) : status.migrationNeeded ? (
            <p className="font-semibold text-amber-900">{status.reason}</p>
          ) : !status.configured ? (
            <>
              <p className="font-semibold text-amber-900">Google Sheet not connected</p>
              <p className="text-xs text-amber-800">{status.reason}</p>
            </>
          ) : (
            <>
              <p className="flex items-center gap-1.5 font-semibold text-adm-navy">
                {failing ? <AlertTriangle className="h-4 w-4 text-red-600" /> : <CheckCircle2 className="h-4 w-4 text-emerald-600" />}
                Synced with Google Sheet
                <span className="font-normal text-gray-500">via {SOURCE_NAME[status.source ?? ''] ?? status.source}</span>
              </p>
              <p className="truncate text-xs text-gray-600" title={lastSync ? runSummary(lastSync) : ''}>
                {syncing
                  ? 'Syncing now…'
                  : lastOk
                    ? `Last sync ${timeAgo(lastOk.started_at)}: ${runSummary(lastOk)}`
                    : 'Not synced yet.'}
                {failing && lastSync && <span className="ml-1 text-red-700">Last attempt failed: {lastSync.message}</span>}
              </p>
            </>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {missingCount > 0 && (
          <span className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-white px-2 py-1 text-xs">
            <button type="button" onClick={onShowMissing} className="font-semibold text-amber-800 hover:underline">
              {missingCount} not in sheet
            </button>
            <button type="button" onClick={onPushMissing} disabled={pushing} className="ml-1 inline-flex items-center gap-1 rounded-md bg-amber-600 px-2 py-0.5 font-bold text-white hover:bg-amber-700 disabled:opacity-50" title="Append these leads to the Google Sheet">
              {pushing ? <Loader2 className="h-3 w-3 animate-spin" /> : <CloudUpload className="h-3 w-3" />} Add to sheet
            </button>
          </span>
        )}
        <button type="button" className={btnGhost} onClick={() => setHistoryOpen(true)} disabled={runs.length === 0}>
          <History className="h-3.5 w-3.5" /> History
        </button>
        <button type="button" className={btnGhost} onClick={() => setSetupOpen(true)}>
          <Settings2 className="h-3.5 w-3.5" /> Setup
        </button>
        <button
          type="button"
          onClick={onSync}
          disabled={syncing || !status?.configured || status.migrationNeeded}
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white shadow-xs hover:bg-emerald-700 disabled:opacity-50"
        >
          {syncing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />} Sync now
        </button>
      </div>

      <Modal open={historyOpen} onClose={() => setHistoryOpen(false)} title="Sync history" wide>
        <div className="max-h-[60vh] overflow-y-auto p-5">
          <table className="w-full text-left text-xs">
            <thead className="text-[11px] uppercase tracking-wider text-gray-500">
              <tr>
                <th className="py-2 pr-3">When</th>
                <th className="py-2 pr-3">Trigger</th>
                <th className="py-2 pr-3">Rows</th>
                <th className="py-2">Result</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {runs.map((r) => (
                <tr key={r.id} className={r.status === 'error' ? 'text-red-700' : 'text-gray-700'}>
                  <td className="whitespace-nowrap py-2 pr-3">{fmtDate(r.started_at)}</td>
                  <td className="py-2 pr-3 capitalize">{r.trigger}</td>
                  <td className="py-2 pr-3">{r.rows_read}</td>
                  <td className="whitespace-pre-wrap py-2">{runSummary(r)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Modal>

      <Modal open={setupOpen} onClose={() => setSetupOpen(false)} title="How the Google Sheet sync works" wide>
        <div className="max-h-[70vh] space-y-3 overflow-y-auto p-5 text-sm text-gray-700">
          <p>
            The Google Sheet is the source of truth. Every sync reads <strong>all tabs</strong>, adds new rows, updates changed rows and
            never creates duplicates. A row is matched by phone number and submission time. Website enquiries are matched to the row the website
            wrote for them.
          </p>
          <ul className="list-disc space-y-1 pl-5">
            <li>Syncs run automatically every 30 minutes and whenever this screen is opened.</li>
            <li>Every sheet column is kept. Open a lead to see the full row under “Google Sheet row”.</li>
            <li>
              Status, notes and caller you change here stay as they are until someone edits that cell in the sheet. The most recent change
              wins.
            </li>
            <li>
              <strong>Not in sheet</strong>: website enquiries the sheet never received (for example, the webhook was down). Use “Add to sheet”
              to append them. <strong>Removed from sheet</strong>: rows that were in the sheet and were deleted there. They are kept here and are
              never added back automatically.
            </li>
          </ul>
          <p className="text-xs text-gray-500">
            Connection options and the Apps Script code are in <code>docs/LEADS-SYNC.md</code> in the repository.
          </p>
        </div>
      </Modal>
    </div>
  );
}
