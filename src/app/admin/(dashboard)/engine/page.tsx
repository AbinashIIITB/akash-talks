'use client';

import Growth from './Growth';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  EyeOff,
  FileText,
  Loader2,
  Pencil,
  Play,
  Plus,
  RotateCcw,
  Settings2,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { Modal, Toaster, btnGhost, btnPrimary, inputCls, useToasts } from '@/components/admin/cms/ui';

type Status = 'queued' | 'writing' | 'published' | 'held' | 'failed' | 'skipped';

interface Topic {
  id: number;
  topic: string;
  keyword: string | null;
  cluster: string | null;
  priority: number;
  status: Status;
  attempts: number;
  article_path: string | null;
  notes: string | null;
  published_at: string | null;
}

interface Data {
  geminiConfigured: boolean;
  cronConfigured: boolean;
  settings: { enabled: boolean; perDay: number; perRun: number; facts: number };
  counts: Record<Status, number>;
  today: number;
  clusters: { key: string; label: string }[];
  items: Topic[];
  total: number;
  error?: string;
}

const TABS: { key: Status | ''; label: string }[] = [
  { key: 'queued', label: 'Queue' },
  { key: 'published', label: 'Published' },
  { key: 'held', label: 'Held for review' },
  { key: 'failed', label: 'Failed' },
  { key: 'skipped', label: 'Skipped' },
  { key: '', label: 'All' },
];

const BADGE: Record<Status, string> = {
  queued: 'bg-gray-100 text-gray-700',
  writing: 'bg-sky-50 text-sky-700',
  published: 'bg-emerald-50 text-emerald-700',
  held: 'bg-amber-50 text-amber-800',
  failed: 'bg-red-50 text-red-700',
  skipped: 'bg-gray-50 text-gray-400',
};

const recordHref = (path: string) => `/admin/records/articles/${encodeURIComponent(path)}`;

export default function EnginePage() {
  const [tab, setTab] = useState<Status | ''>('queued');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [data, setData] = useState<Data | null>(null);
  const [busy, setBusy] = useState('');
  const [addOpen, setAddOpen] = useState(false);
  const [addText, setAddText] = useState('');
  const [addCluster, setAddCluster] = useState('');
  const [planCluster, setPlanCluster] = useState('iemjee');
  const [planCount, setPlanCount] = useState(40);
  const [editOpen, setEditOpen] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [editTopic, setEditTopic] = useState('');
  const [editKeyword, setEditKeyword] = useState('');
  const [editCluster, setEditCluster] = useState('');
  const [editPriority, setEditPriority] = useState(50);
  const { toasts, push, dismiss } = useToasts();

  const load = useCallback(async () => {
    const sp = new URLSearchParams({ page: String(page) });
    if (tab) sp.set('status', tab);
    if (q.trim()) sp.set('q', q.trim());
    const res = await fetch(`/api/admin/engine?${sp}`, { cache: 'no-store' });
    const body = await res.json().catch(() => ({}));
    setData(res.ok ? body : { ...(data ?? ({} as Data)), error: body.error || 'Could not load.' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, q, page]);

  useEffect(() => {
    const t = window.setTimeout(load, 250);
    return () => window.clearTimeout(t);
  }, [load]);

  async function act(action: string, payload: Record<string, unknown> = {}, label = action) {
    setBusy(label);
    try {
      const res = await fetch('/api/admin/engine', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action, ...payload }) });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error || 'Failed.');
      return body;
    } catch (err) {
      push('error', err instanceof Error ? err.message : 'Failed.');
      return null;
    } finally {
      setBusy('');
      load();
    }
  }

  async function runNow() {
    const r = await act('run', {}, 'run');
    if (!r) return;
    if (r.published?.length) push('success', `Published: ${r.published[0].title}`);
    else if (r.held?.length) push('error', `Held for review: ${r.held[0].reasons.join(' ')}`);
    else if (r.failed?.length) push('error', `Failed: ${r.failed[0].error}`);
    else push('error', r.skippedReason || 'Nothing to do.');
  }

  async function runTopic(id: number) {
    const r = await act('run', { id }, `run-${id}`);
    if (!r) return;
    if (r.published?.length) push('success', `Published: ${r.published[0].title}`);
    else if (r.held?.length) push('error', `Held for review: ${r.held[0].reasons.join(' ')}`);
    else if (r.failed?.length) push('error', `Failed: ${r.failed[0].error}`);
    else push('error', r.skippedReason || 'Run completed.');
  }

  async function takedownTopic(t: Topic) {
    if (!window.confirm(`Take down "${t.topic}" from the live site?\n\nThis will immediately hide the article from the public site and sitemap, and move the topic back to Held for review.`)) {
      return;
    }
    const r = await act('takedown', { id: t.id }, `takedown-${t.id}`);
    if (r) push('success', 'Article taken down from the live site.');
  }

  async function approveTopic(t: Topic) {
    if (!window.confirm('Have you reviewed the draft, checked dates and claims against official sources, and confirmed it adds a distinct answer? Approval publishes it immediately.')) return;
    const r = await act('approve', { id: t.id, reviewed: true }, `approve-${t.id}`);
    if (r) push('success', 'Approved! The article is now live on the site.');
  }

  function startEditTopic(t: Topic) {
    setEditId(t.id);
    setEditTopic(t.topic);
    setEditKeyword(t.keyword ?? '');
    setEditCluster(t.cluster ?? '');
    setEditPriority(t.priority ?? 50);
    setEditOpen(true);
  }

  const s = data?.settings;
  const counts = data?.counts;
  const ready = data?.geminiConfigured && s?.enabled && data?.cronConfigured;

  return (
    <div className="max-w-6xl space-y-6 pb-20 font-adm-sans">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-adm-display text-2xl font-bold text-adm-navy md:text-3xl">Content engine</h1>
          <p className="mt-1 text-sm text-gray-500">
            Scheduled runs request articles from Gemini twice an hour. Timing can vary. Review automatically suggested drafts before publication. Articles quoting fees, dates or
            ranks that aren&apos;t in your facts table are held for review instead.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/content/content-engine" className={btnGhost}>
            <Settings2 className="h-3.5 w-3.5" /> Settings & facts
          </Link>
          <button type="button" className={btnPrimary} disabled={Boolean(busy) || !data?.geminiConfigured} onClick={runNow}>
            {busy === 'run' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />} Write one now
          </button>
        </div>
      </div>

      {data?.error && <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">{data.error}</div>}

      <Growth />
      {data && !data.error && (
        <div className={`flex flex-wrap items-center gap-x-6 gap-y-2 rounded-2xl border px-4 py-3 text-sm ${ready ? 'border-emerald-200 bg-emerald-50/60' : 'border-amber-200 bg-amber-50'}`}>
          <span className="flex items-center gap-1.5 font-semibold text-adm-navy">
            {ready ? <CheckCircle2 className="h-4 w-4 text-emerald-600" /> : <AlertTriangle className="h-4 w-4 text-amber-600" />}
            {ready ? 'Running automatically' : 'Not running automatically yet'}
          </span>
          <span>Today: <strong>{data.today}</strong> / {s?.perDay}</span>
          <span>Queue: <strong>{counts?.queued ?? 0}</strong></span>
          {ready && counts?.queued === 0 && <span role="status" className="font-medium text-amber-800">No topics queued. Check held drafts before adding more topics.</span>}
          <span>Published: <strong>{counts?.published ?? 0}</strong></span>
          <span>Held: <strong>{counts?.held ?? 0}</strong></span>
          <span>Facts: {s?.facts}</span>
          {!data.geminiConfigured && <span className="text-amber-800">Add GEMINI_API_KEY on the server.</span>}
          {!s?.enabled && <span className="text-amber-800">Switch the engine on in Settings.</span>}
          {!data.cronConfigured && <span className="text-amber-800">Add CRON_SECRET (server + GitHub) for the schedule.</span>}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-3 rounded-2xl border border-gray-200 bg-white p-4 shadow-xs">
          <h2 className="flex items-center gap-2 font-semibold text-adm-navy">
            <Sparkles className="h-4 w-4 text-adm-royal" /> Plan topics with AI
          </h2>
          <p className="text-xs text-gray-500">Proposes distinct article ideas for a keyword cluster and skips anything too close to existing pages or queued topics.</p>
          <div className="flex flex-wrap gap-2">
            <select value={planCluster} onChange={(e) => setPlanCluster(e.target.value)} className={`${inputCls} max-w-full sm:!w-auto`} aria-label="Cluster">
              {(data?.clusters ?? []).map((c) => (
                <option key={c.key} value={c.key}>
                  {c.label}
                </option>
              ))}
            </select>
            <input type="number" min={5} max={80} value={planCount} onChange={(e) => setPlanCount(Number(e.target.value))} className={`${inputCls} !w-20`} aria-label="How many" />
            <button
              type="button"
              className={btnPrimary}
              disabled={Boolean(busy) || !data?.geminiConfigured}
              onClick={async () => {
                const r = await act('plan', { cluster: planCluster, count: planCount }, 'plan');
                if (r) push('success', `Added ${r.added} new topics (${r.proposed - r.added} skipped as duplicates).`);
              }}
            >
              {busy === 'plan' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />} Plan
            </button>
          </div>
        </div>
        <div className="space-y-3 rounded-2xl border border-gray-200 bg-white p-4 shadow-xs">
          <h2 className="flex items-center gap-2 font-semibold text-adm-navy">
            <Plus className="h-4 w-4 text-adm-royal" /> Add your own topics
          </h2>
          <p className="text-xs text-gray-500">One per line. Your topics go ahead of AI-planned ones.</p>
          <button type="button" className={btnGhost} onClick={() => setAddOpen(true)}>
            <Plus className="h-3.5 w-3.5" /> Add topics
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {TABS.map((t) => (
          <button
            key={t.label}
            type="button"
            onClick={() => {
              setTab(t.key);
              setPage(1);
            }}
            className={`rounded-full border px-3 py-1 text-xs font-semibold ${tab === t.key ? 'border-adm-royal bg-adm-royal text-white' : 'border-gray-200 bg-white text-gray-600 hover:border-adm-royal'}`}
          >
            {t.label}
            {t.key && counts ? ` (${counts[t.key]})` : ''}
          </button>
        ))}
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search topics…" className={`${inputCls} ml-auto sm:!w-64`} aria-label="Search topics" />
      </div>

      <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white shadow-xs">
        <table className="w-full text-left text-sm max-xl:block xl:min-w-[860px]">
          <thead className="border-b border-gray-100 bg-gray-50/70 text-[11px] font-bold uppercase tracking-wider text-gray-500 max-xl:sr-only">
            <tr>
              <th className="px-4 py-3">Topic</th>
              <th className="px-4 py-3">Cluster</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Notes</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 max-xl:block">
            {!data ? (
              <tr>
                <td colSpan={5} className="py-10 text-center text-gray-400">
                  <Loader2 className="mx-auto h-5 w-5 animate-spin" />
                </td>
              </tr>
            ) : data.items?.length ? (
              data.items.map((t) => (
                <tr key={t.id} className="max-xl:flex max-xl:flex-wrap max-xl:items-center max-xl:gap-2 max-xl:p-4">
                  <td className="max-xl:w-full xl:max-w-[360px] xl:px-4 xl:py-3">
                    <span className="block font-medium text-adm-navy">{t.topic}</span>
                    {t.keyword && <span className="block text-xs text-gray-600">{t.keyword}</span>}
                  </td>
                  <td className="text-xs text-gray-600 xl:px-4 xl:py-3">{t.cluster ?? '-'}</td>
                  <td className="xl:px-4 xl:py-3">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${BADGE[t.status]}`}>{t.status}</span>
                  </td>
                  <td className="text-xs text-gray-600 max-xl:w-full max-xl:empty:hidden xl:max-w-[280px] xl:px-4 xl:py-3">
                    {t.notes && <span className="xl:line-clamp-3" title={t.notes}>{t.notes}</span>}
                  </td>
                  <td className="max-xl:w-full xl:px-4 xl:py-3 xl:text-right">
                    <div className="inline-flex flex-wrap items-center gap-1.5 max-xl:[&>button]:min-h-11 max-xl:[&>button]:min-w-11 max-xl:[&>a]:min-h-11">
                      {/* QUEUED */}
                      {t.status === 'queued' && (
                        <>
                          <button
                            type="button"
                            className="inline-flex items-center gap-1 rounded-lg bg-adm-royal px-2.5 py-1 text-xs font-semibold text-white shadow-xs hover:bg-adm-navy transition disabled:opacity-50"
                            disabled={Boolean(busy) || !data?.geminiConfigured}
                            onClick={() => runTopic(t.id)}
                            title="Write and publish this article right now"
                          >
                            {busy === `run-${t.id}` ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5" />}
                            Write now
                          </button>
                          <button
                            type="button"
                            className={btnGhost}
                            onClick={() => startEditTopic(t)}
                            title="Edit topic headline, keyword, or cluster"
                          >
                            <Pencil className="h-3.5 w-3.5" /> Edit
                          </button>
                          <button
                            type="button"
                            className={btnGhost}
                            onClick={() => act('skip', { id: t.id })}
                            title="Move to skipped"
                          >
                            Skip
                          </button>
                        </>
                      )}

                      {/* PUBLISHED */}
                      {t.status === 'published' && (
                        <>
                          {t.article_path && (
                            <a
                              href={t.article_path}
                              target="_blank"
                              rel="noreferrer"
                              className={btnGhost}
                              title="Open public page on the site"
                            >
                              <ExternalLink className="h-3.5 w-3.5" /> View
                            </a>
                          )}
                          {t.article_path && (
                            <Link
                              href={recordHref(t.article_path)}
                              className={btnGhost}
                              title="Edit article headings, paragraphs, and FAQs in CMS"
                            >
                              <FileText className="h-3.5 w-3.5" /> Edit
                            </Link>
                          )}
                          <button
                            type="button"
                            className="inline-flex items-center gap-1 rounded-lg border border-amber-200 bg-amber-50 px-2 py-1 text-xs font-semibold text-amber-800 hover:bg-amber-100 transition disabled:opacity-50"
                            disabled={Boolean(busy)}
                            onClick={() => takedownTopic(t)}
                            title="Take down / unpublish this article from the live website"
                          >
                            {busy === `takedown-${t.id}` ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <EyeOff className="h-3.5 w-3.5" />}
                            Take down
                          </button>
                        </>
                      )}

                      {/* HELD FOR REVIEW */}
                      {t.status === 'held' && (
                        <>
                          {t.article_path && (
                            <Link
                              href={recordHref(t.article_path)}
                              className={btnGhost}
                              title="Review issues, edit text, and publish in CMS"
                            >
                              <FileText className="h-3.5 w-3.5" /> Review & edit
                            </Link>
                          )}
                          <button
                            type="button"
                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white shadow-xs hover:bg-emerald-700 transition disabled:opacity-50"
                            disabled={Boolean(busy)}
                            onClick={() => approveTopic(t)}
                            title="Approve draft and publish to live site immediately"
                          >
                            {busy === `approve-${t.id}` ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <CheckCircle2 className="h-3.5 w-3.5" />}
                            Approve
                          </button>
                        </>
                      )}

                      {/* FAILED OR SKIPPED */}
                      {(t.status === 'failed' || t.status === 'skipped') && (
                        <button
                          type="button"
                          className={btnGhost}
                          onClick={() => act('retry', { id: t.id })}
                          title="Re-queue this topic"
                        >
                          <RotateCcw className="h-3.5 w-3.5" /> Retry
                        </button>
                      )}

                      {/* DELETE */}
                      {t.status !== 'published' && (
                        <button
                          type="button"
                          aria-label="Delete topic"
                          className="rounded-lg border border-gray-200 bg-white p-1.5 text-gray-400 hover:border-red-200 hover:bg-red-50 hover:text-red-600 transition"
                          onClick={() => act('delete', { id: t.id })}
                          title="Delete topic"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={5} className="py-10 text-center text-sm text-gray-500">
                  Nothing here yet. Plan topics with AI or add your own.
                </td>
              </tr>
            )}
          </tbody>
        </table>
        {data && data.total > 50 && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-gray-100 px-4 py-3 text-xs text-gray-500">
            <span>
              Page {page} of {Math.ceil(data.total / 50)}
            </span>
            <div className="flex gap-2">
              <button type="button" className={btnGhost} disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                Previous
              </button>
              <button type="button" className={btnGhost} disabled={page >= Math.ceil(data.total / 50)} onClick={() => setPage((p) => p + 1)}>
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Add topics">
        <div className="space-y-3 p-5 text-sm">
          <p className="text-xs text-gray-500">
            One topic per line. Optionally add the search phrase after a <code>|</code>, e.g. <em>How to fill the IEMJEE 2027 form step by step | iemjee 2027 form</em>
          </p>
          <textarea value={addText} onChange={(e) => setAddText(e.target.value)} rows={10} className={inputCls} />
          <select value={addCluster} onChange={(e) => setAddCluster(e.target.value)} className={inputCls} aria-label="Cluster">
            <option value="">Cluster (optional)</option>
            {(data?.clusters ?? []).map((c) => (
              <option key={c.key} value={c.key}>
                {c.label}
              </option>
            ))}
          </select>
          <div className="flex justify-end gap-2">
            <button type="button" className={btnGhost} onClick={() => setAddOpen(false)}>
              Cancel
            </button>
            <button
              type="button"
              className={btnPrimary}
              disabled={!addText.trim() || Boolean(busy)}
              onClick={async () => {
                const r = await act('add', { topics: addText, cluster: addCluster }, 'add');
                if (r) {
                  push('success', `Added ${r.added} topics${r.ignored ? `, ${r.ignored} already existed` : ''}.`);
                  setAddText('');
                  setAddOpen(false);
                }
              }}
            >
              Add
            </button>
          </div>
        </div>
      </Modal>

      <Modal open={editOpen} onClose={() => setEditOpen(false)} title="Edit queued topic">
        <div className="space-y-4 p-5 text-sm">
          <div>
            <label className="mb-1 block text-xs font-semibold text-adm-navy">Topic / Headline</label>
            <input
              value={editTopic}
              onChange={(e) => setEditTopic(e.target.value)}
              className={inputCls}
              placeholder="e.g. Can You Appear for IEMJEE Multiple Times?"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-adm-navy">Target Search Keyword (optional)</label>
            <input
              value={editKeyword}
              onChange={(e) => setEditKeyword(e.target.value)}
              className={inputCls}
              placeholder="e.g. iemjee multiple attempts"
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-adm-navy">Cluster</label>
              <select value={editCluster} onChange={(e) => setEditCluster(e.target.value)} className={inputCls} aria-label="Cluster">
                <option value="">None / General</option>
                {(data?.clusters ?? []).map((c) => (
                  <option key={c.key} value={c.key}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-adm-navy">Priority (0 - 100)</label>
              <input
                type="number"
                min={0}
                max={100}
                value={editPriority}
                onChange={(e) => setEditPriority(Number(e.target.value))}
                className={inputCls}
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" className={btnGhost} onClick={() => setEditOpen(false)}>
              Cancel
            </button>
            <button
              type="button"
              className={btnPrimary}
              disabled={!editTopic.trim() || Boolean(busy)}
              onClick={async () => {
                if (!editId) return;
                const r = await act(
                  'update_topic',
                  { id: editId, topic: editTopic, keyword: editKeyword, cluster: editCluster, priority: editPriority },
                  'update_topic',
                );
                if (r) {
                  push('success', 'Topic updated.');
                  setEditOpen(false);
                }
              }}
            >
              Save changes
            </button>
          </div>
        </div>
      </Modal>

      <Toaster toasts={toasts} dismiss={dismiss} />
    </div>
  );
}
