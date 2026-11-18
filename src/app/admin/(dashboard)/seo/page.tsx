'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { AlertTriangle, ChevronLeft, ChevronRight, Loader2, Pencil, Search } from 'lucide-react';
import type { Field, SchemaSection, SeoFields } from '@/lib/cms/types';
import { ApiError, api, cn, getIn, jsonInit } from '@/components/admin/cms/util';
import { Skeleton, Toaster, btnGhost, btnPrimary, inputCls, useToasts } from '@/components/admin/cms/ui';
import { COLLECTION_META, DbBanner, recordHref, type RecordListItem, type RecordListResponse } from '@/components/admin/cms/records-shared';

const PAGE_SIZE = 25;
const TITLE_RANGE: [number, number] = [50, 60];
const DESC_RANGE: [number, number] = [120, 160];

type Scope = 'pages' | (typeof COLLECTION_META)[number]['key'];

interface Row {
  id: string;
  label: string;
  href: string;
  title: string;
  description: string;
  noindex: boolean;
  /** True when the title/description come from the SEO override. */
  overridden: boolean;
  /** Present for records: the base documents used by quick edit. */
  base?: { merged: any; mergedDraft: any };
  fromDefault?: boolean;
}

function lengthStatus(text: string, [min, max]: [number, number]): { label: string; tone: 'ok' | 'warn' | 'bad' } {
  const n = text.trim().length;
  if (n === 0) return { label: 'Missing', tone: 'bad' };
  if (n < min) return { label: `Short (${n})`, tone: 'warn' };
  if (n > max) return { label: `Long (${n})`, tone: 'warn' };
  return { label: `Good (${n})`, tone: 'ok' };
}

function Tone({ s }: { s: { label: string; tone: 'ok' | 'warn' | 'bad' } }) {
  const cls = { ok: 'bg-emerald-50 text-emerald-800 border-emerald-200', warn: 'bg-amber-50 text-amber-800 border-amber-200', bad: 'bg-red-50 text-red-700 border-red-200' }[s.tone];
  return <span className={cn('inline-block px-2 py-0.5 rounded-full border text-[10px] font-bold whitespace-nowrap', cls)}>{s.label}</span>;
}

function str(v: unknown): string {
  return typeof v === 'string' ? v : '';
}

/** Locate a top-level or group-nested `seo` field; returns its path in the document. */
function findSeoPath(sections: SchemaSection[]): string[] | null {
  const walk = (fields: Field[], prefix: string[]): string[] | null => {
    for (const f of fields) {
      if (f.type === 'seo') return [...prefix, f.key];
      if (f.type === 'group') {
        const r = walk(f.fields, [...prefix, f.key]);
        if (r) return r;
      }
    }
    return null;
  };
  for (const s of sections) {
    const r = walk(s.fields, []);
    if (r) return r;
  }
  return null;
}

function recordRow(collection: string, item: RecordListItem, merged: any, mergedDraft: any): Row {
  const seo: SeoFields = (merged && typeof merged === 'object' && merged.seo) || {};
  const title = str(seo.title) || str(merged?.title) || str(merged?.name) || item.title;
  const description =
    str(seo.description) || str(merged?.description) || str(merged?.metaDescription) || str(merged?.excerpt) || str(merged?.summary) || '';
  return {
    id: `${collection}:${item.id}`,
    label: item.title || item.id,
    href: recordHref(collection, item.id),
    title,
    description,
    noindex: seo.robots?.index === false,
    overridden: Boolean(seo.title || seo.description),
    base: { merged, mergedDraft },
  };
}

async function pool<T, R>(items: T[], size: number, fn: (x: T) => Promise<R>, onEach: (r: R, x: T) => void, alive: () => boolean) {
  let i = 0;
  const worker = async () => {
    while (alive()) {
      const idx = i++;
      if (idx >= items.length) return;
      try {
        onEach(await fn(items[idx]), items[idx]);
      } catch {
        /* skip rows that fail to load */
      }
    }
  };
  await Promise.all(Array.from({ length: Math.min(size, items.length) }, worker));
}

export default function SeoStudioPage() {
  const [scope, setScope] = useState<Scope>('pages');
  const [q, setQ] = useState('');
  const [debouncedQ, setDebouncedQ] = useState('');
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState<Row[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [detailLoading, setDetailLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dbMissing, setDbMissing] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);
  const pageDocs = useRef<Row[] | null>(null);
  const { toasts, push, dismiss } = useToasts();

  useEffect(() => {
    const t = window.setTimeout(() => setDebouncedQ(q.trim()), 250);
    return () => window.clearTimeout(t);
  }, [q]);
  useEffect(() => setPage(1), [scope, debouncedQ]);
  useEffect(() => {
    setEditing(null);
  }, [scope, page, debouncedQ]);

  useEffect(() => {
    let alive = true;
    const isAlive = () => alive;
    setLoading(true);
    setError(null);

    (async () => {
      if (scope === 'pages') {
        // Content documents: load every definition once (27 small requests, 6 at a time).
        if (!pageDocs.current) {
          const list = await api<{ items: { key: string; title: string; tableMissing?: boolean }[]; tableMissing?: boolean }>('/api/admin/content');
          if (list.tableMissing) setDbMissing(true);
          const acc: Row[] = [];
          await pool(
            list.items,
            6,
            (it) => api<{ definition: { sections: SchemaSection[] }; merged: any; defaults: any }>(`/api/admin/content/${encodeURIComponent(it.key)}`),
            (res, it) => {
              const path = findSeoPath(res.definition.sections || []);
              if (!path) return;
              const seo: SeoFields = getIn(res.merged, path) || {};
              const base: SeoFields = getIn(res.defaults, path) || {};
              const custom = str(seo.title) !== str(base.title) || str(seo.description) !== str(base.description);
              acc.push({
                id: `c:${it.key}`,
                label: it.title,
                href: `/admin/content/${it.key}`,
                title: str(seo.title),
                description: str(seo.description),
                noindex: seo.robots?.index === false,
                overridden: custom,
                fromDefault: !custom,
              });
            },
            isAlive,
          );
          if (!alive) return;
          pageDocs.current = acc.sort((a, b) => a.label.localeCompare(b.label));
        }
        const s = debouncedQ.toLowerCase();
        const filtered = pageDocs.current.filter((r) => !s || `${r.label} ${r.title} ${r.description}`.toLowerCase().includes(s));
        setTotal(filtered.length);
        setRows(filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE));
        setLoading(false);
        return;
      }

      const qs = new URLSearchParams({ page: String(page), size: String(PAGE_SIZE) });
      if (debouncedQ) qs.set('q', debouncedQ);
      const list = await api<RecordListResponse>(`/api/admin/records/${scope}?${qs.toString()}`);
      if (!alive) return;
      if (list.tableMissing) setDbMissing(true);
      setTotal(list.total);
      // Show the list immediately with titles, then fill in SEO details row by row.
      setRows(list.items.map((it) => ({ id: `${scope}:${it.id}`, label: it.title || it.id, href: recordHref(scope, it.id), title: it.title, description: '', noindex: false, overridden: false })));
      setLoading(false);
      setDetailLoading(true);
      await pool(
        list.items,
        6,
        (it) => api<{ merged: any; mergedDraft: any }>(`/api/admin/records/${scope}/${encodeURIComponent(it.id)}`),
        (res, it) => {
          const row = recordRow(scope, it, res.merged, res.mergedDraft);
          setRows((prev) => prev.map((r) => (r.id === row.id ? row : r)));
        },
        isAlive,
      );
      if (alive) setDetailLoading(false);
    })().catch((e) => {
      if (!alive) return;
      if (e instanceof ApiError && e.status === 503) setDbMissing(true);
      setError(e instanceof Error ? e.message : 'Could not load');
      setLoading(false);
      setDetailLoading(false);
    });

    return () => {
      alive = false;
    };
  }, [scope, debouncedQ, page, reloadTick]);

  // Duplicate titles among everything currently known in this scope.
  const dupes = useMemo(() => {
    const pool = scope === 'pages' ? pageDocs.current ?? rows : rows;
    const count = new Map<string, number>();
    for (const r of pool) {
      const t = r.title.trim().toLowerCase();
      if (t) count.set(t, (count.get(t) ?? 0) + 1);
    }
    return count;
  }, [rows, scope]);

  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const scopes: { key: Scope; label: string }[] = [{ key: 'pages', label: 'Pages & templates' }, ...COLLECTION_META.map((c) => ({ key: c.key as Scope, label: c.title }))];

  const saveQuick = useCallback(
    async (row: Row, vals: { title: string; description: string; noindex: boolean }, mode: 'draft' | 'publish') => {
      const [collection, ...rest] = row.id.split(':');
      const id = rest.join(':');
      const base = mode === 'publish' ? row.base?.merged : row.base?.mergedDraft ?? row.base?.merged;
      if (!base) throw new Error('Record is still loading');
      const prevSeo: SeoFields = base.seo || {};
      const seo: SeoFields = {
        ...prevSeo,
        title: vals.title.trim() || undefined,
        description: vals.description.trim() || undefined,
        robots: { ...(prevSeo.robots || {}), index: vals.noindex ? false : prevSeo.robots?.index === false ? undefined : prevSeo.robots?.index },
      };
      if (seo.robots && seo.robots.index === undefined && seo.robots.follow === undefined) delete seo.robots;
      const data = { ...base, seo };
      try {
        await api(`/api/admin/records/${collection}/${encodeURIComponent(id)}`, jsonInit('PUT', { data, mode }));
        push('success', mode === 'publish' ? 'Published.' : 'Draft saved.');
        setEditing(null);
        setReloadTick((n) => n + 1);
      } catch (e) {
        if (e instanceof ApiError && e.status === 503) setDbMissing(true);
        throw e;
      }
    },
    [push],
  );

  return (
    <div className="w-full max-w-7xl font-adm-sans pb-20 space-y-5">
      <div>
        <h1 className="text-2xl md:text-3xl font-adm-display font-bold text-adm-navy">SEO Studio</h1>
        <p className="text-xs text-gray-500 mt-1">
          Titles and descriptions across the site. Aim for titles of {TITLE_RANGE[0]} to {TITLE_RANGE[1]} characters and descriptions of {DESC_RANGE[0]} to {DESC_RANGE[1]}.
        </p>
      </div>

      {dbMissing && <DbBanner />}

      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Content type">
        {scopes.map((s) => (
          <button
            key={s.key}
            type="button"
            role="tab"
            aria-selected={scope === s.key}
            onClick={() => setScope(s.key)}
            className={cn(
              'px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors outline-none focus-visible:ring-2 focus-visible:ring-adm-royal/40',
              scope === s.key ? 'bg-adm-navy text-white border-adm-navy' : 'bg-white text-adm-navy border-gray-200 hover:bg-gray-50',
            )}
          >
            {s.label}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative w-full md:w-96">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" aria-hidden />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name, title or description" aria-label="Search" className={cn(inputCls, 'pl-9')} />
        </div>
        {detailLoading && (
          <span className="inline-flex items-center gap-1.5 text-xs text-gray-500">
            <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden /> Reading SEO details
          </span>
        )}
        {!loading && <span className="text-xs text-gray-500">{total.toLocaleString('en-IN')} items</span>}
      </div>

      {error && !dbMissing && (
        <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
        {loading ? (
          <div className="p-4 space-y-2">
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} className="h-14" />
            ))}
          </div>
        ) : rows.length === 0 ? (
          <p className="py-14 text-center text-sm font-semibold text-gray-500">Nothing found</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-[11px] uppercase tracking-wider text-gray-500 border-b border-gray-200 bg-gray-50">
                  <th className="px-4 py-2.5 font-bold">Item</th>
                  <th className="px-4 py-2.5 font-bold">Title</th>
                  <th className="px-4 py-2.5 font-bold">Description</th>
                  <th className="px-4 py-2.5 font-bold">Flags</th>
                  <th className="px-4 py-2.5 font-bold text-right">Edit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {rows.map((r) => {
                  const isDupe = r.title.trim() !== '' && (dupes.get(r.title.trim().toLowerCase()) ?? 0) > 1;
                  const isRecord = scope !== 'pages';
                  const isEditing = editing === r.id;
                  return (
                    <RowView
                      key={r.id}
                      row={r}
                      isDupe={isDupe}
                      canQuickEdit={isRecord && !!r.base}
                      isEditing={isEditing}
                      onToggle={() => setEditing(isEditing ? null : r.id)}
                      onSave={saveQuick}
                    />
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {!loading && total > PAGE_SIZE && (
        <div className="flex items-center justify-between text-xs text-gray-600">
          <span>
            Page {page} of {pages}
          </span>
          <div className="flex gap-2">
            <button type="button" className={btnGhost} disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>
              <ChevronLeft className="w-3.5 h-3.5" aria-hidden /> Previous
            </button>
            <button type="button" className={btnGhost} disabled={page >= pages} onClick={() => setPage((p) => Math.min(pages, p + 1))}>
              Next <ChevronRight className="w-3.5 h-3.5" aria-hidden />
            </button>
          </div>
        </div>
      )}
      <Toaster toasts={toasts} dismiss={dismiss} />
    </div>
  );
}

function RowView({
  row,
  isDupe,
  canQuickEdit,
  isEditing,
  onToggle,
  onSave,
}: {
  row: Row;
  isDupe: boolean;
  canQuickEdit: boolean;
  isEditing: boolean;
  onToggle: () => void;
  onSave: (row: Row, vals: { title: string; description: string; noindex: boolean }, mode: 'draft' | 'publish') => Promise<void>;
}) {
  const [title, setTitle] = useState(row.title);
  const [description, setDescription] = useState(row.description);
  const [noindex, setNoindex] = useState(row.noindex);
  const [busy, setBusy] = useState<null | 'draft' | 'publish'>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (isEditing) {
      setTitle(row.title);
      setDescription(row.description);
      setNoindex(row.noindex);
      setErr(null);
    }
    // Reset the form only when the editor opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isEditing]);

  const go = async (mode: 'draft' | 'publish') => {
    setBusy(mode);
    setErr(null);
    try {
      await onSave(row, { title, description, noindex }, mode);
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Save failed');
    } finally {
      setBusy(null);
    }
  };

  const ts = row.fromDefault ? null : lengthStatus(row.title, TITLE_RANGE);
  const ds = row.fromDefault ? null : lengthStatus(row.description, DESC_RANGE);

  return (
    <>
      <tr className="align-top hover:bg-gray-50/70">
        <td className="px-4 py-3 max-w-[220px]">
          <span className="font-semibold text-adm-navy block overflow-hidden text-ellipsis whitespace-nowrap">{row.label}</span>
        </td>
        <td className="px-4 py-3 max-w-[280px]">
          {row.fromDefault ? (
            <span className="text-xs italic text-gray-500">Using the page&apos;s built-in title</span>
          ) : (
            <>
              <p className="text-[13px] text-gray-800 line-clamp-2">{row.title || <span className="text-gray-400">(none)</span>}</p>
              {ts && <Tone s={ts} />}
            </>
          )}
        </td>
        <td className="px-4 py-3 max-w-[340px]">
          {row.fromDefault ? (
            <span className="text-xs italic text-gray-500">Using the built-in description</span>
          ) : (
            <>
              <p className="text-[13px] text-gray-700 line-clamp-2">{row.description || <span className="text-gray-400">(none)</span>}</p>
              {ds && <Tone s={ds} />}
            </>
          )}
        </td>
        <td className="px-4 py-3">
          <div className="flex flex-col items-start gap-1">
            {row.noindex && <span className="px-2 py-0.5 rounded-full border border-gray-300 bg-gray-100 text-gray-800 text-[10px] font-bold">noindex</span>}
            {isDupe && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full border border-amber-200 bg-amber-50 text-amber-800 text-[10px] font-bold">
                <AlertTriangle className="w-3 h-3" aria-hidden /> Duplicate title
              </span>
            )}
            {row.overridden && <span className="px-2 py-0.5 rounded-full border border-sky-200 bg-sky-50 text-sky-800 text-[10px] font-bold">Custom SEO</span>}
          </div>
        </td>
        <td className="px-4 py-3">
          <div className="flex justify-end gap-1">
            {canQuickEdit && (
              <button type="button" className={btnGhost} onClick={onToggle} aria-expanded={isEditing}>
                Quick edit
              </button>
            )}
            <Link href={row.href} className={btnGhost} aria-label={`Open ${row.label} in the editor`}>
              <Pencil className="w-3.5 h-3.5" aria-hidden /> Open
            </Link>
          </div>
        </td>
      </tr>
      {isEditing && (
        <tr className="bg-adm-ice/40">
          <td colSpan={5} className="px-4 py-4">
            <div className="grid gap-3 max-w-3xl">
              <label className="block text-xs font-semibold text-adm-navy">
                SEO title <span className="font-normal text-gray-500">({title.trim().length} characters)</span>
                <input value={title} onChange={(e) => setTitle(e.target.value)} className={cn(inputCls, 'mt-1')} />
              </label>
              <label className="block text-xs font-semibold text-adm-navy">
                Meta description <span className="font-normal text-gray-500">({description.trim().length} characters)</span>
                <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} className={cn(inputCls, 'mt-1')} />
              </label>
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-adm-navy">
                <input type="checkbox" checked={noindex} onChange={(e) => setNoindex(e.target.checked)} /> Hide from search engines (noindex)
              </label>
              {err && (
                <p role="alert" className="text-xs text-red-700">
                  {err}
                </p>
              )}
              <div className="flex flex-wrap gap-2">
                <button type="button" className={btnGhost} disabled={!!busy} onClick={() => void go('draft')}>
                  {busy === 'draft' && <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden />} Save draft
                </button>
                <button type="button" className={btnPrimary} disabled={!!busy} onClick={() => void go('publish')}>
                  {busy === 'publish' && <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden />} Publish
                </button>
                <button type="button" className={btnGhost} onClick={onToggle}>
                  Cancel
                </button>
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}
