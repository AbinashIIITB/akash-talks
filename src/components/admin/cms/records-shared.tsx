'use client';

import { AlertTriangle } from 'lucide-react';
import { cn } from './util';

export const COLLECTION_META = [
  { key: 'colleges', title: 'Colleges', singular: 'college' },
  { key: 'medical-colleges', title: 'Medical colleges', singular: 'medical college' },
  { key: 'exams', title: 'Exams', singular: 'exam' },
  { key: 'articles', title: 'Articles & guides', singular: 'article' },
  { key: 'sources', title: 'Sources', singular: 'source' },
] as const;

export function collectionMeta(key: string) {
  return COLLECTION_META.find((c) => c.key === key);
}

export const DB_SETUP_MESSAGE =
  'Database not connected yet: add NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY, then run supabase/migrations/akashtalks_cms.sql';

export interface RecordListItem {
  id: string;
  title: string;
  subtitle?: string;
  publicPath: string | null;
  status: 'published' | 'hidden';
  edited: boolean;
  hasDraft: boolean;
  isNew: boolean;
  updated_at: string | null;
}

export interface RecordListResponse {
  items: RecordListItem[];
  total: number;
  tableMissing?: boolean;
}

export function recordHref(collection: string, id: string): string {
  return `/admin/records/${collection}/${encodeURIComponent(id)}`;
}

export function safeDecode(v: string): string {
  try {
    return decodeURIComponent(v);
  } catch {
    return v;
  }
}

export function StatusBadges({ item }: { item: Pick<RecordListItem, 'status' | 'edited' | 'hasDraft' | 'isNew'> }) {
  const b: { label: string; cls: string }[] = [];
  if (item.status === 'hidden') b.push({ label: 'Hidden', cls: 'bg-gray-100 text-gray-700 border-gray-300' });
  if (item.isNew) b.push({ label: 'New', cls: 'bg-sky-50 text-sky-800 border-sky-200' });
  else if (item.edited) b.push({ label: 'Edited', cls: 'bg-emerald-50 text-emerald-800 border-emerald-200' });
  if (item.hasDraft) b.push({ label: 'Draft', cls: 'bg-amber-50 text-amber-800 border-amber-200' });
  if (b.length === 0) return <span className="text-[11px] text-gray-400">Original</span>;
  return (
    <span className="inline-flex flex-wrap gap-1">
      {b.map((x) => (
        <span key={x.label} className={cn('px-2 py-0.5 rounded-full border text-[10px] font-bold', x.cls)}>
          {x.label}
        </span>
      ))}
    </span>
  );
}

export function DbBanner({ message }: { message?: string }) {
  return (
    <div role="alert" className="rounded-2xl border border-amber-300 bg-amber-50 p-5 flex gap-3 text-sm text-amber-900 max-w-3xl">
      <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5 text-amber-600" aria-hidden />
      <div>
        <p className="font-bold mb-1">Database not connected yet</p>
        <p className="leading-relaxed">{message || DB_SETUP_MESSAGE}. You can browse everything, but changes cannot be saved until then.</p>
      </div>
    </div>
  );
}

const codeCls = 'font-mono text-xs bg-white/70 px-1 rounded';

/** Setup steps shown while the database is not connected. */
export function SetupChecklist() {
  const steps = [
    <>
      Add <code className={codeCls}>NEXT_PUBLIC_SUPABASE_URL</code> + <code className={codeCls}>SUPABASE_SERVICE_ROLE_KEY</code> to the server environment.
    </>,
    <>
      Run <code className={codeCls}>supabase/migrations/akashtalks_cms.sql</code> in the Supabase SQL editor.
    </>,
    <>
      Set <code className={codeCls}>ADMIN_PASSWORD</code> / <code className={codeCls}>LEADS_PASSWORD</code> / <code className={codeCls}>ADMIN_JWT_SECRET</code>.
    </>,
  ];
  return (
    <div role="region" aria-label="Setup checklist" className="rounded-2xl border border-amber-300 bg-amber-50 p-6 text-amber-950">
      <div className="flex items-center gap-2 mb-1">
        <AlertTriangle className="w-5 h-5 text-amber-600" aria-hidden />
        <h2 className="font-adm-display font-bold text-lg">Finish setup to start saving changes</h2>
      </div>
      <p className="text-sm mb-4">The database is not connected yet. The website keeps showing the bundled content, and the admin cannot save until these steps are done.</p>
      <ol className="space-y-2 text-sm">
        {steps.map((s, i) => (
          <li key={i} className="flex gap-3">
            <span className="shrink-0 w-6 h-6 rounded-full bg-amber-200 text-amber-900 text-xs font-bold flex items-center justify-center">{i + 1}</span>
            <span className="pt-0.5">{s}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
