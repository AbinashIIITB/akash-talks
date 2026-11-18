'use client';

import { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { notFound, useParams, useRouter, useSearchParams } from 'next/navigation';
import { ChevronLeft, ChevronRight, Eye, EyeOff, ExternalLink, Pencil, Plus, RefreshCw, Search, Undo2 } from 'lucide-react';
import { ApiError, api, cn, fmtDate, jsonInit } from '@/components/admin/cms/util';
import { Skeleton, Toaster, btnGhost, btnPrimary, inputCls, useToasts } from '@/components/admin/cms/ui';
import {
  DbBanner,
  StatusBadges,
  collectionMeta,
  recordHref,
  type RecordListItem,
  type RecordListResponse,
} from '@/components/admin/cms/records-shared';
import type { Field, SchemaSection } from '@/lib/cms/types';

const PAGE_SIZE = 25;
const ARTICLE_ROOTS = ['/guides', '/iem', '/uem', '/blog'];
const CHIP_KEYS = ['category', 'type', 'stream', 'state'];

interface Chip {
  label: string;
  value: string;
}

/** Accepts "blog" or "/blog" in the URL and returns the canonical filter value. */
function normaliseFilter(collection: string, raw: string): string {
  if (!raw) return '';
  const bare = raw.replace(/^\//, '');
  if (collection === 'articles' && ARTICLE_ROOTS.includes(`/${bare}`)) return `/${bare}`;
  return raw;
}

function chipsFromSections(sections: SchemaSection[]): Chip[] {
  for (const sec of sections) {
    for (const f of sec.fields as Field[]) {
      if (f.type === 'select' && CHIP_KEYS.includes(f.key)) {
        return f.options.filter((o) => o.value).map((o) => ({ label: o.label || o.value, value: o.value }));
      }
    }
  }
  return [];
}

function RecordsList() {
  const params = useParams<{ collection: string }>();
  const collection = Array.isArray(params.collection) ? params.collection[0] : params.collection;
  const meta = collectionMeta(collection);
  if (!meta) notFound();

  const router = useRouter();
  const search = useSearchParams();
  const filter = normaliseFilter(collection, search.get('filter') || '');

  const [q, setQ] = useState('');
  const [debouncedQ, setDebouncedQ] = useState('');
  const [page, setPage] = useState(1);
  const [data, setData] = useState<RecordListResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dbMissing, setDbMissing] = useState(false);
  const [categoryChips, setCategoryChips] = useState<Chip[]>([]);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);
  const { toasts, push, dismiss } = useToasts();

  // Category chips come from the collection's own schema.
  useEffect(() => {
    let alive = true;
    setCategoryChips([]);
    api<{ definition: { sections: SchemaSection[] } }>(`/api/admin/records/${collection}/new`)
      .then((r) => alive && setCategoryChips(chipsFromSections(r.definition.sections || [])))
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [collection]);

  useEffect(() => {
    const t = window.setTimeout(() => setDebouncedQ(q.trim()), 250);
    return () => window.clearTimeout(t);
  }, [q]);

  useEffect(() => setPage(1), [debouncedQ, filter, collection]);

  useEffect(() => {
    let alive = true;
    setError(null);
    const qs = new URLSearchParams({ page: String(page), size: String(PAGE_SIZE) });
    if (debouncedQ) qs.set('q', debouncedQ);
    if (filter) qs.set('filter', filter);
    api<RecordListResponse>(`/api/admin/records/${collection}?${qs.toString()}`)
      .then((r) => {
        if (!alive) return;
        setData(r);
        setDbMissing(Boolean(r.tableMissing));
      })
      .catch((e) => {
        if (!alive) return;
        if (e instanceof ApiError && e.status === 503) setDbMissing(true);
        setError(e instanceof Error ? e.message : 'Could not load records');
        setData((d) => d ?? { items: [], total: 0 });
      });
    return () => {
      alive = false;
    };
  }, [collection, debouncedQ, filter, page, reloadTick]);

  const setFilter = useCallback(
    (v: string) => {
      const qs = new URLSearchParams(search.toString());
      if (v) qs.set('filter', v);
      else qs.delete('filter');
      router.replace(qs.toString() ? `?${qs.toString()}` : `/admin/records/${collection}`);
    },
    [router, search, collection],
  );

  const chips = useMemo<Chip[]>(() => {
    const out: Chip[] = [{ label: 'All', value: '' }];
    if (collection === 'articles') {
      out.push(...ARTICLE_ROOTS.map((r) => ({ label: r, value: r })));
    }
    out.push(...categoryChips);
    return out;
  }, [collection, categoryChips]);

  const total = data?.total ?? 0;
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const act = async (item: RecordListItem, what: 'toggle' | 'revert') => {
    if (what === 'revert') {
      const msg = item.isNew
        ? `Delete the new ${meta.singular} "${item.title}"? This removes it permanently.`
        : `Revert "${item.title}" to the original ${meta.singular}? All saved edits and drafts will be lost.`;
      if (!window.confirm(msg)) return;
    }
    setBusyId(item.id);
    try {
      const base = `/api/admin/records/${collection}/${encodeURIComponent(item.id)}`;
      if (what === 'toggle') {
        await api(`${base}/status`, jsonInit('POST', { status: item.status === 'hidden' ? 'published' : 'hidden' }));
        push('success', item.status === 'hidden' ? 'Now visible on the site.' : 'Hidden from the site.');
      } else {
        await api(`${base}/revert`, { method: 'POST' });
        push('success', item.isNew ? 'Deleted.' : 'Reverted to the original.');
      }
      setReloadTick((n) => n + 1);
    } catch (e) {
      if (e instanceof ApiError && e.status === 503) setDbMissing(true);
      push('error', e instanceof Error ? e.message : 'Action failed');
    } finally {
      setBusyId(null);
    }
  };

  const iconBtn =
    'p-2 rounded-lg text-gray-600 hover:bg-gray-100 hover:text-adm-navy disabled:opacity-40 outline-none focus-visible:ring-2 focus-visible:ring-adm-royal/40';

  return (
    <div className="w-full max-w-7xl font-adm-sans pb-20 space-y-5">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-adm-display font-bold text-adm-navy">{meta.title}</h1>
          <p className="text-xs text-gray-500 mt-1">
            {data ? `${total.toLocaleString('en-IN')} ${total === 1 ? 'record' : 'records'}` : 'Loading'}
            {filter ? ` matching ${filter}` : ''}
          </p>
        </div>
        <Link href={`/admin/records/${collection}/new`} className={btnPrimary}>
          <Plus className="w-3.5 h-3.5" aria-hidden /> Add new {meta.singular}
        </Link>
      </div>

      {dbMissing && <DbBanner />}

      <div className="flex flex-col gap-3">
        <div className="relative w-full md:w-96">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" aria-hidden />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Search ${meta.title.toLowerCase()}`} aria-label={`Search ${meta.title}`} className={cn(inputCls, 'pl-9')} />
        </div>
        {chips.length > 1 && (
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter">
            {chips.map((c) => {
              const on = filter === c.value;
              return (
                <button
                  key={c.value || 'all'}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setFilter(c.value)}
                  className={cn(
                    'px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors outline-none focus-visible:ring-2 focus-visible:ring-adm-royal/40',
                    on ? 'bg-adm-navy text-white border-adm-navy' : 'bg-white text-adm-navy border-gray-200 hover:bg-gray-50',
                  )}
                >
                  {c.label}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {error && !dbMissing && (
        <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 flex items-center justify-between gap-3">
          <span>{error}</span>
          <button type="button" className={btnGhost} onClick={() => setReloadTick((n) => n + 1)}>
            <RefreshCw className="w-3.5 h-3.5" aria-hidden /> Retry
          </button>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
        {!data ? (
          <div className="p-4 space-y-2">
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} className="h-12" />
            ))}
          </div>
        ) : data.items.length === 0 ? (
          <p className="py-14 text-center text-sm font-semibold text-gray-500">No {meta.title.toLowerCase()} found</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-[11px] uppercase tracking-wider text-gray-500 border-b border-gray-200 bg-gray-50">
                  <th className="px-4 py-2.5 font-bold">Title</th>
                  <th className="px-4 py-2.5 font-bold hidden lg:table-cell">Address</th>
                  <th className="px-4 py-2.5 font-bold">Status</th>
                  <th className="px-4 py-2.5 font-bold hidden xl:table-cell">Updated</th>
                  <th className="px-4 py-2.5 font-bold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {data.items.map((it) => (
                  <tr key={it.id} className={cn('hover:bg-gray-50/70', it.status === 'hidden' && 'opacity-70')}>
                    <td className="px-4 py-2.5 max-w-[360px]">
                      <Link href={recordHref(collection, it.id)} className="font-semibold text-adm-navy hover:text-adm-royal block overflow-hidden text-ellipsis whitespace-nowrap">
                        {it.title || it.id}
                      </Link>
                      {it.subtitle && <span className="text-[11px] text-gray-500 block overflow-hidden text-ellipsis whitespace-nowrap">{it.subtitle}</span>}
                    </td>
                    <td className="px-4 py-2.5 hidden lg:table-cell font-mono text-[11px] text-gray-500 max-w-[240px] overflow-hidden text-ellipsis whitespace-nowrap">{it.publicPath ?? it.id}</td>
                    <td className="px-4 py-2.5">
                      <StatusBadges item={it} />
                    </td>
                    <td className="px-4 py-2.5 hidden xl:table-cell text-[11px] text-gray-500 whitespace-nowrap">{it.updated_at ? fmtDate(it.updated_at) : 'Original'}</td>
                    <td className="px-4 py-2.5">
                      <div className="flex justify-end gap-0.5">
                        <Link href={recordHref(collection, it.id)} className={iconBtn} aria-label={`Edit ${it.title}`} title="Open editor">
                          <Pencil className="w-4 h-4" />
                        </Link>
                        {it.publicPath && (
                          <a href={it.publicPath} target="_blank" rel="noopener noreferrer" className={iconBtn} aria-label={`View ${it.title} live`} title="View live">
                            <ExternalLink className="w-4 h-4" />
                          </a>
                        )}
                        <button type="button" className={iconBtn} disabled={busyId === it.id} onClick={() => void act(it, 'toggle')} aria-label={it.status === 'hidden' ? `Show ${it.title}` : `Hide ${it.title}`} title={it.status === 'hidden' ? 'Show on site' : 'Hide from site'}>
                          {it.status === 'hidden' ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                        </button>
                        {(it.edited || it.isNew || it.hasDraft) && (
                          <button type="button" className={cn(iconBtn, 'hover:text-red-700')} disabled={busyId === it.id} onClick={() => void act(it, 'revert')} aria-label={it.isNew ? `Delete ${it.title}` : `Revert ${it.title} to original`} title={it.isNew ? 'Delete' : 'Revert to original'}>
                            <Undo2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {data && total > PAGE_SIZE && (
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

export default function RecordsListPage() {
  return (
    <Suspense fallback={<Skeleton className="h-64" />}>
      <RecordsList />
    </Suspense>
  );
}
