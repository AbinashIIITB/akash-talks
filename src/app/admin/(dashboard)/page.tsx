'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, FileText, ImageIcon, PenSquare, Sparkles, Users } from 'lucide-react';
import { ApiError, api, fmtDate } from '@/components/admin/cms/util';
import { Skeleton } from '@/components/admin/cms/ui';
import {
  COLLECTION_META,
  SetupChecklist,
  recordHref,
  type RecordListResponse,
} from '@/components/admin/cms/records-shared';

interface ContentItem {
  key: string;
  title: string;
  group: string;
  updated_at: string | null;
  hasDraft: boolean;
}
interface CollectionSummary {
  key: string;
  title: string;
  singular: string;
  count: number;
  edited: number;
}
interface Recent {
  id: string;
  label: string;
  kind: string;
  href: string;
  at: string;
  draft: boolean;
}

const QUICK = [
  { href: '/admin/content/home', label: 'Edit home page', icon: PenSquare },
  { href: '/admin/records/articles/new', label: 'Add an article', icon: FileText },
  { href: '/admin/seo', label: 'SEO Studio', icon: Sparkles },
  { href: '/admin/media', label: 'Media library', icon: ImageIcon },
  { href: '/admin/leads', label: 'View leads', icon: Users },
];

export default function DashboardPage() {
  const [content, setContent] = useState<ContentItem[] | null>(null);
  const [collections, setCollections] = useState<CollectionSummary[] | null>(null);
  const [recent, setRecent] = useState<Recent[]>([]);
  const [recordDrafts, setRecordDrafts] = useState<Record<string, number>>({});
  const [dbMissing, setDbMissing] = useState(false);
  const [failed, setFailed] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      let missing = false;
      const [c, r] = await Promise.allSettled([
        api<{ items: ContentItem[]; tableMissing?: boolean }>('/api/admin/content'),
        api<{ collections: CollectionSummary[]; tableMissing?: boolean; dbConnected?: boolean }>('/api/admin/records'),
      ]);
      if (!alive) return;
      const items: ContentItem[] = c.status === 'fulfilled' ? c.value.items || [] : [];
      if (c.status === 'fulfilled' && c.value.tableMissing) missing = true;
      if (c.status === 'rejected' && c.reason instanceof ApiError && c.reason.status === 503) missing = true;
      let summaries: CollectionSummary[] = [];
      if (r.status === 'fulfilled') {
        summaries = r.value.collections || [];
        if (r.value.tableMissing || r.value.dbConnected === false) missing = true;
      } else if (r.reason instanceof ApiError && r.reason.status === 503) missing = true;
      else setFailed(r.reason instanceof Error ? r.reason.message : 'Could not load collections');
      setContent(items);
      setCollections(summaries);
      setDbMissing(missing);

      // Recent record changes: the newest rows of each collection.
      const lists = await Promise.allSettled(
        COLLECTION_META.map((m) => api<RecordListResponse>(`/api/admin/records/${m.key}?size=50&sort=updated`)),
      );
      if (!alive) return;
      const rec: Recent[] = [];
      const drafts: Record<string, number> = {};
      lists.forEach((l, i) => {
        const meta = COLLECTION_META[i];
        if (l.status === 'rejected') {
          if (l.reason instanceof ApiError && l.reason.status === 503) setDbMissing(true);
          return;
        }
        if (l.value.tableMissing) setDbMissing(true);
        drafts[meta.key] = l.value.items.filter((x) => x.hasDraft).length;
        for (const it of l.value.items) {
          if (it.updated_at) rec.push({ id: `${meta.key}:${it.id}`, label: it.title, kind: meta.singular, href: recordHref(meta.key, it.id), at: it.updated_at, draft: it.hasDraft });
        }
      });
      setRecordDrafts(drafts);
      const docs: Recent[] = items
        .filter((d) => d.updated_at)
        .map((d) => ({ id: `c:${d.key}`, label: d.title, kind: 'page', href: `/admin/content/${d.key}`, at: d.updated_at as string, draft: d.hasDraft }));
      const mergedRecent = [...rec, ...docs].sort((a, b) => b.at.localeCompare(a.at));
      const seenIds = new Set<string>();
      const dedupedRecent: Recent[] = [];
      for (const item of mergedRecent) {
        if (!seenIds.has(item.id)) {
          seenIds.add(item.id);
          dedupedRecent.push(item);
        }
      }
      setRecent(dedupedRecent.slice(0, 8));
    })().catch((e) => alive && setFailed(e instanceof Error ? e.message : 'Failed to load'));
    return () => {
      alive = false;
    };
  }, []);

  const contentDrafts = (content || []).filter((d) => d.hasDraft).length;
  const contentEdited = (content || []).filter((d) => d.updated_at).length;
  const loading = content === null || collections === null;

  return (
    <div className="w-full max-w-7xl font-adm-sans pb-20 space-y-8">
      <div>
        <h1 className="text-2xl md:text-3xl font-adm-display font-bold text-adm-navy">Dashboard</h1>
        <p className="text-xs text-gray-500 mt-1">Everything on the AkashTalks website, in one place.</p>
      </div>

      {dbMissing && <SetupChecklist />}
      {failed && (
        <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {failed}
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        {loading
          ? Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-28" />)
          : (
            <>
              <Link href="/admin/content" className="bg-white rounded-2xl border border-gray-200 p-4 hover:border-adm-royal/50 hover:shadow-sm transition-all outline-none focus-visible:ring-2 focus-visible:ring-adm-royal/40">
                <p className="text-[11px] uppercase tracking-widest font-bold text-gray-500">Pages & site</p>
                <p className="text-3xl font-adm-display font-bold text-adm-navy mt-1">{content?.length ?? 0}</p>
                <p className="text-[11px] text-gray-500 mt-2">
                  {contentEdited} edited &middot; {contentDrafts} draft{contentDrafts === 1 ? '' : 's'}
                </p>
              </Link>
              {COLLECTION_META.map((m) => {
                const s = collections?.find((x) => x.key === m.key);
                const d = recordDrafts[m.key];
                return (
                  <Link key={m.key} href={`/admin/records/${m.key}`} className="bg-white rounded-2xl border border-gray-200 p-4 hover:border-adm-royal/50 hover:shadow-sm transition-all outline-none focus-visible:ring-2 focus-visible:ring-adm-royal/40">
                    <p className="text-[11px] uppercase tracking-widest font-bold text-gray-500">{s?.title ?? m.title}</p>
                    <p className="text-3xl font-adm-display font-bold text-adm-navy mt-1">{s ? s.count.toLocaleString('en-IN') : '-'}</p>
                    <p className="text-[11px] text-gray-500 mt-2">
                      {s ? `${s.edited} edited` : 'Unavailable'}
                      {d !== undefined && <> &middot; {d} draft{d === 1 ? '' : 's'}</>}
                    </p>
                  </Link>
                );
              })}
            </>
          )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="lg:col-span-2 bg-white rounded-2xl border border-gray-200 p-5" aria-labelledby="recent-h">
          <h2 id="recent-h" className="font-adm-display font-bold text-adm-navy text-lg mb-3">Recent changes</h2>
          {loading ? (
            <Skeleton className="h-40" />
          ) : recent.length === 0 ? (
            <p className="text-sm text-gray-500 py-8 text-center">No edits yet. Everything is showing the original content.</p>
          ) : (
            <ul className="divide-y divide-gray-100">
              {recent.map((r) => (
                <li key={r.id}>
                  <Link href={r.href} className="flex items-center justify-between gap-3 py-2.5 group outline-none focus-visible:ring-2 focus-visible:ring-adm-royal/40 rounded">
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold text-adm-navy group-hover:text-adm-royal overflow-hidden text-ellipsis whitespace-nowrap">{r.label}</span>
                      <span className="text-[11px] text-gray-500 capitalize">{r.kind}{r.draft ? ' · draft' : ''}</span>
                    </span>
                    <span className="text-[11px] text-gray-500 shrink-0">{fmtDate(r.at)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="bg-white rounded-2xl border border-gray-200 p-5" aria-labelledby="quick-h">
          <h2 id="quick-h" className="font-adm-display font-bold text-adm-navy text-lg mb-3">Quick links</h2>
          <ul className="space-y-2">
            {QUICK.map((q) => (
              <li key={q.href}>
                <Link href={q.href} className="flex items-center justify-between gap-2 rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm font-semibold text-adm-navy hover:border-adm-royal/50 hover:bg-gray-50 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-adm-royal/40">
                  <span className="flex items-center gap-2.5">
                    <q.icon className="w-4 h-4 text-adm-royal" aria-hidden /> {q.label}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-gray-400" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
