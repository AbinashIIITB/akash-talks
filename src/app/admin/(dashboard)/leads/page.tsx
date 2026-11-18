'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Database, Download, Inbox, Link2, Loader2, Lock, Trash2, Upload } from 'lucide-react';
import { LeadsGate } from '@/components/admin/LeadsGate';
import { Modal, Skeleton, Toaster, btnGhost, btnPrimary, inputCls, useToasts } from '@/components/admin/cms/ui';
import { BulkBar } from '@/components/admin/leads/BulkBar';
import { LeadDrawer } from '@/components/admin/leads/LeadDrawer';
import { LeadsFilters } from '@/components/admin/leads/LeadsFilters';
import { LeadsOverview } from '@/components/admin/leads/LeadsOverview';
import { LeadsTable } from '@/components/admin/leads/LeadsTable';
import { ShareLeadModal } from '@/components/admin/leads/ShareLeadModal';
import { SyncPanel } from '@/components/admin/leads/SyncPanel';
import { EMPTY_FILTERS, api, type Filters, type Lead, type ListResponse, type Status, type SyncStatus } from '@/components/admin/leads/types';

const PAGE_SIZE = 50;
const REFRESH_MS = 60_000;
const AUTO_SYNC_MS = 2 * 60_000;

function useDebounced<T>(value: T, ms: number): T {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = window.setTimeout(() => setV(value), ms);
    return () => window.clearTimeout(t);
  }, [value, ms]);
  return v;
}

function LeadsScreen() {
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);
  const debounced = useDebounced(filters, 300);
  const [page, setPage] = useState(1);
  const [data, setData] = useState<ListResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [locked, setLocked] = useState(false);
  const [sync, setSync] = useState<SyncStatus | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [pushing, setPushing] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [bulkBusy, setBulkBusy] = useState(false);
  const [open, setOpen] = useState<Lead | null>(null);
  const [sharing, setSharing] = useState<Lead | null>(null);
  const [toDelete, setToDelete] = useState<Lead[] | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [importUrl, setImportUrl] = useState('');
  const [importing, setImporting] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const seq = useRef(0);
  const { toasts, push, dismiss } = useToasts();

  const query = useMemo(() => {
    const sp = new URLSearchParams();
    for (const [k, v] of Object.entries(debounced)) if (v.trim()) sp.set(k, v.trim());
    return sp;
  }, [debounced]);

  useEffect(() => {
    setPage(1);
    setSelectedIds(new Set());
  }, [query]);

  const load = useCallback(
    async (quiet = false) => {
      const id = ++seq.current;
      if (!quiet) setLoading(true);
      try {
        const sp = new URLSearchParams(query);
        sp.set('page', String(page));
        sp.set('size', String(PAGE_SIZE));
        const res = await api<ListResponse>(`/api/admin/leads?${sp}`);
        if (id !== seq.current) return;
        if (res.status === 403) return setLocked(true);
        if (!res.ok) throw new Error(res.body.error || 'Could not load leads.');
        setData(res.body);
        setError('');
        setOpen((o) => (o ? res.body.items.find((l) => l.id === o.id) ?? o : o));
      } catch (err) {
        if (id === seq.current && !quiet) setError(err instanceof Error ? err.message : 'Could not load leads.');
      } finally {
        if (id === seq.current) setLoading(false);
      }
    },
    [query, page],
  );

  // Timers and the post-sync reload must use the current filters/page, not the ones from the first render.
  const loadRef = useRef(load);
  useEffect(() => {
    loadRef.current = load;
  }, [load]);

  const loadSync = useCallback(async () => {
    const res = await api<SyncStatus>('/api/admin/leads/sync-from-sheet');
    if (res.ok) setSync(res.body);
  }, []);

  const runSync = useCallback(
    async (mode: 'auto' | 'manual') => {
      if (mode === 'manual') setSyncing(true);
      try {
        const res = await api<{ status: string }>('/api/admin/leads/sync-from-sheet', { method: 'POST', body: JSON.stringify({ mode }) });
        if (res.body.status === 'not-configured') return;
        if (!res.ok) throw new Error(res.body.error || 'Sync failed.');
        if (mode === 'manual') push(res.body.status === 'busy' ? 'error' : 'success', res.body.message || 'Synced.');
        if (res.body.status === 'ok') await loadRef.current(true);
      } catch (err) {
        if (mode === 'manual') push('error', err instanceof Error ? err.message : 'Sync failed.');
      } finally {
        setSyncing(false);
        loadSync();
      }
    },
    [loadSync, push],
  );

  useEffect(() => {
    load();
  }, [load]);

  // Sync on open, then keep the list fresh while the tab is visible.
  useEffect(() => {
    loadSync().then(() => runSync('auto'));
    const refresh = window.setInterval(() => document.visibilityState === 'visible' && loadRef.current(true), REFRESH_MS);
    const autoSync = window.setInterval(() => document.visibilityState === 'visible' && runSync('auto'), AUTO_SYNC_MS);
    return () => {
      window.clearInterval(refresh);
      window.clearInterval(autoSync);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setF = (patch: Partial<Filters>) => setFilters((f) => ({ ...f, ...patch }));

  function replaceLead(lead: Lead) {
    setData((d) => (d ? { ...d, items: d.items.map((l) => (l.id === lead.id ? lead : l)) } : d));
    setOpen((o) => (o && o.id === lead.id ? lead : o));
    setSharing((s) => (s && s.id === lead.id ? lead : s));
  }

  async function patchLead(lead: Lead, patch: { status?: Status; notes?: string; caller?: string }): Promise<boolean> {
    const res = await api<{ lead: Lead }>('/api/admin/leads', { method: 'PATCH', body: JSON.stringify({ id: lead.id, ...patch }) });
    if (!res.ok) {
      push('error', res.body.error || 'Could not save.');
      return false;
    }
    replaceLead(res.body.lead);
    return true;
  }

  async function changeStatus(lead: Lead, status: Status) {
    if (await patchLead(lead, { status })) push('success', `${lead.full_name || 'Lead'} marked ${status}.`);
    load(true);
  }

  async function bulk(patch: { status?: Status; caller?: string }) {
    setBulkBusy(true);
    const res = await api<{ updated: number }>('/api/admin/leads', { method: 'PATCH', body: JSON.stringify({ ids: [...selectedIds], ...patch }) });
    setBulkBusy(false);
    if (!res.ok) return push('error', res.body.error || 'Could not update.');
    push('success', `Updated ${res.body.updated} lead${res.body.updated === 1 ? '' : 's'}.`);
    setSelectedIds(new Set());
    load(true);
  }

  async function confirmDelete() {
    if (!toDelete) return;
    setDeleting(true);
    const res = await api<{ deleted: number }>('/api/admin/leads', { method: 'DELETE', body: JSON.stringify({ ids: toDelete.map((l) => l.id) }) });
    setDeleting(false);
    if (!res.ok) return push('error', res.body.error || 'Could not delete.');
    push('success', `Deleted ${res.body.deleted} lead${res.body.deleted === 1 ? '' : 's'}.`);
    if (open && toDelete.some((l) => l.id === open.id)) setOpen(null);
    setToDelete(null);
    setSelectedIds(new Set());
    load(true);
  }

  async function pushToSheet(lead?: Lead) {
    setPushing(true);
    const res = await api<{ message: string }>('/api/admin/leads/sync', { method: 'POST', body: JSON.stringify(lead ? { id: lead.id } : { missing: true }) });
    setPushing(false);
    push(res.ok ? 'success' : 'error', res.body.message || res.body.error || 'Done.');
    load(true);
  }

  async function importFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setImporting(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/admin/leads/import', { method: 'POST', body: fd });
      const body = await res.json().catch(() => ({}));
      push(res.ok ? 'success' : 'error', body.message || body.error || 'Import finished.');
      if (res.ok) {
        setImportOpen(false);
        load(true);
        loadSync();
      }
    } finally {
      setImporting(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  }

  async function importLink() {
    setImporting(true);
    const res = await api<{ message: string }>('/api/admin/leads/sync-from-sheet', { method: 'POST', body: JSON.stringify({ sheetUrl: importUrl }) });
    setImporting(false);
    push(res.ok ? 'success' : 'error', res.body.message || res.body.error || 'Import finished.');
    if (res.ok) {
      setImportOpen(false);
      setImportUrl('');
      load(true);
      loadSync();
    }
  }

  const canAdmin = data?.me?.canAdmin ?? false;
  const scoped = data?.me?.scope === 'assigned';
  const items = data?.items ?? [];
  const total = data?.total ?? 0;
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const callers = data?.facets?.callers ?? [];
  const filtersActive = Object.values(debounced).some(Boolean);
  const csvHref = `/api/admin/leads?${new URLSearchParams([...query.entries(), ['format', 'csv']])}`;

  if (locked) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-xs">
        <Lock className="mx-auto h-8 w-8 text-adm-royal" />
        <h2 className="mt-3 font-adm-display text-lg font-bold text-adm-navy">Leads were locked</h2>
        <p className="mt-1 text-sm text-gray-500">The Leads password session ended. Reload the page to unlock again.</p>
        <button type="button" className={`${btnPrimary} mt-5`} onClick={() => window.location.reload()}>
          Reload
        </button>
      </div>
    );
  }

  return (
    <div className="w-full space-y-5 pb-20 font-adm-sans">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-adm-display text-2xl font-bold text-adm-navy md:text-3xl">Leads</h1>
          <p className="mt-1 text-xs text-gray-500">
            {scoped ? `Leads assigned to ${data?.me?.name}.` : 'Every row of the leads Google Sheet plus every website enquiry, in one place.'}
            {data?.dbConnected ? ` ${total.toLocaleString('en-IN')} ${filtersActive ? 'match your filters' : 'in total'}.` : ''}
          </p>
        </div>
        {canAdmin && <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => setImportOpen(true)} disabled={!data?.dbConnected} className={btnGhost}>
            <Upload className="h-3.5 w-3.5" /> Import
          </button>
          <a href={csvHref} className={`${btnGhost} ${!data?.dbConnected || total === 0 ? 'pointer-events-none opacity-50' : ''}`} aria-disabled={!data?.dbConnected || total === 0}>
            <Download className="h-3.5 w-3.5" /> Export CSV{filtersActive ? ' (filtered)' : ''}
          </a>
        </div>}
      </div>

      <SyncPanel
        status={sync}
        syncing={syncing}
        pushing={pushing}
        missingCount={canAdmin ? (data?.stats?.missing ?? 0) : 0}
        onSync={() => runSync('manual')}
        onPushMissing={() => pushToSheet()}
        onShowMissing={() => setF({ sheet: 'missing', source: '' })}
      />

      {data && !data.dbConnected && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <Database className="mt-0.5 h-4 w-4 shrink-0" />
          <div>
            <p className="font-semibold">Database not ready</p>
            <p className="mt-0.5 text-amber-800">{data.warning}</p>
          </div>
        </div>
      )}

      <LeadsOverview data={data} filters={filters} apply={setF} />
      <LeadsFilters filters={filters} facets={data?.facets} set={setF} clear={() => setFilters(EMPTY_FILTERS)} />

      {error && (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700" role="alert">
          <span>{error}</span>
          <button type="button" className={btnGhost} onClick={() => load()}>
            Try again
          </button>
        </div>
      )}

      <BulkBar
        count={selectedIds.size}
        callers={callers}
        busy={bulkBusy}
        onStatus={(status) => bulk({ status })}
        onCaller={(caller) => bulk({ caller })}
        onDelete={canAdmin ? () => setToDelete(items.filter((l) => selectedIds.has(l.id))) : undefined}
        onClear={() => setSelectedIds(new Set())}
      />

      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xs">
        {loading && !data ? (
          <div className="space-y-2 p-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-12" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-16 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-adm-ice text-adm-royal">
              {data?.dbConnected === false ? <Database className="h-6 w-6" /> : <Inbox className="h-6 w-6" />}
            </div>
            <h2 className="mt-4 font-adm-display text-base font-bold text-adm-navy">
              {data?.dbConnected === false ? 'No database yet' : filtersActive ? 'No leads match these filters' : 'No leads yet'}
            </h2>
            <p className="mt-1 max-w-sm text-sm text-gray-500">
              {filtersActive ? 'Clear a filter to see more.' : 'Leads appear here after the first Google Sheet sync and as students submit forms.'}
            </p>
          </div>
        ) : (
          <div className={`overflow-x-auto ${loading ? 'opacity-60' : ''}`}>
            <LeadsTable
              items={items}
              selected={selectedIds}
              toggle={(id) =>
                setSelectedIds((s) => {
                  const n = new Set(s);
                  if (n.has(id)) n.delete(id);
                  else n.add(id);
                  return n;
                })
              }
              toggleAll={() => setSelectedIds((s) => (items.every((l) => s.has(l.id)) ? new Set() : new Set(items.map((l) => l.id))))}
              onOpen={setOpen}
              onStatus={changeStatus}
              onShare={setSharing}
              onDelete={canAdmin ? (lead) => setToDelete([lead]) : undefined}
            />
          </div>
        )}

        {total > PAGE_SIZE && (
          <div className="flex items-center justify-between border-t border-gray-100 px-4 py-3 text-xs text-gray-500">
            <span>
              Page {page} of {pages} · {total.toLocaleString('en-IN')} leads
            </span>
            <div className="flex gap-2">
              <button type="button" className={btnGhost} disabled={page <= 1 || loading} onClick={() => setPage((p) => p - 1)}>
                <ChevronLeft className="h-3.5 w-3.5" /> Previous
              </button>
              <button type="button" className={btnGhost} disabled={page >= pages || loading} onClick={() => setPage((p) => p + 1)}>
                Next <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      <LeadDrawer
        lead={open}
        callers={callers}
        onClose={() => setOpen(null)}
        onStatus={changeStatus}
        onSave={async (lead, patch) => {
          const ok = await patchLead(lead, patch);
          if (ok) {
            push('success', 'Saved.');
            load(true);
          }
          return ok;
        }}
        onPushToSheet={canAdmin ? (lead) => pushToSheet(lead) : undefined}
        onShare={setSharing}
        onDelete={canAdmin ? (lead) => setToDelete([lead]) : undefined}
      />

      <ShareLeadModal lead={sharing} onClose={() => setSharing(null)} onCopied={() => push('success', 'Copied.')} />

      <Modal open={Boolean(toDelete)} onClose={() => !deleting && setToDelete(null)} title={toDelete && toDelete.length > 1 ? `Delete ${toDelete.length} leads?` : 'Delete this lead?'}>
        <div className="space-y-4 p-5">
          <p className="text-sm text-gray-600">
            {toDelete?.length === 1 ? (
              <>
                <span className="font-semibold text-adm-navy">{toDelete[0].full_name || 'This lead'}</span>
                {toDelete[0].phone ? ` (${toDelete[0].phone})` : ''} will be removed from the admin.
              </>
            ) : (
              `${toDelete?.length ?? 0} leads will be removed from the admin.`
            )}{' '}
            The Google Sheet is not changed, so a lead that is still in the sheet comes back on the next sync. Delete the row in the sheet to remove it for good.
          </p>
          <div className="flex justify-end gap-2">
            <button type="button" className={btnGhost} onClick={() => setToDelete(null)} disabled={deleting}>
              Cancel
            </button>
            <button
              type="button"
              onClick={confirmDelete}
              disabled={deleting}
              className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-red-700 disabled:opacity-50"
            >
              {deleting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />} Delete
            </button>
          </div>
        </div>
      </Modal>

      <Modal open={importOpen} onClose={() => !importing && setImportOpen(false)} title="Import leads">
        <div className="space-y-5 p-5 text-sm text-gray-600">
          <p>Rows are matched to existing leads by phone number and date, so importing the same file twice adds nothing new.</p>
          <div className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-gray-500">CSV file</p>
            <input type="file" ref={fileRef} onChange={importFile} accept=".csv,text/csv" className="hidden" />
            <button type="button" className={btnGhost} disabled={importing} onClick={() => fileRef.current?.click()}>
              {importing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />} Choose CSV…
            </button>
          </div>
          <div className="space-y-2 border-t border-gray-100 pt-4">
            <p className="text-xs font-bold uppercase tracking-wider text-gray-500">Another Google Sheet (one-off)</p>
            <p className="text-xs">The sheet must be shared as “Anyone with the link can view”. Only the tab in the link is read.</p>
            <div className="flex gap-2">
              <input type="url" placeholder="https://docs.google.com/spreadsheets/d/…/edit#gid=0" value={importUrl} onChange={(e) => setImportUrl(e.target.value)} className={inputCls} />
              <button type="button" onClick={importLink} disabled={importing || !importUrl.trim()} className={btnPrimary}>
                {importing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Link2 className="h-3.5 w-3.5" />} Import
              </button>
            </div>
          </div>
        </div>
      </Modal>

      <Toaster toasts={toasts} dismiss={dismiss} />
    </div>
  );
}

export default function LeadsPage() {
  return (
    <LeadsGate>
      <LeadsScreen />
    </LeadsGate>
  );
}
