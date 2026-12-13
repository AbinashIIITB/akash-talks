// Topic queue (table content_topics). Server-only.
import { supabaseAdmin } from '@/lib/supabase';
import { CmsStoreError, assertReady, toStoreError } from '@/lib/cms/store';

export const ENGINE_MIGRATION_MESSAGE =
  'Content engine table is missing: run supabase/migrations/20261118c_content_engine.sql in the Supabase SQL editor.';

export type TopicStatus = 'queued' | 'writing' | 'published' | 'held' | 'failed' | 'skipped';

export interface TopicRow {
  id: number;
  topic: string;
  keyword: string | null;
  cluster: string | null;
  angle: string | null;
  priority: number;
  status: TopicStatus;
  attempts: number;
  article_path: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
  published_at: string | null;
}

const MAX_ATTEMPTS = 3;
/** A topic stuck in "writing" longer than this (crashed run) is picked up again. */
const STALE_WRITING_MS = 10 * 60 * 1000;

export function engineError(err: unknown): CmsStoreError {
  const e = (err ?? {}) as { code?: string; message?: string };
  if (e.code === 'PGRST205' || e.code === '42P01' || /content_topics/.test(e.message ?? '')) {
    return new CmsStoreError('table_missing', 503, ENGINE_MIGRATION_MESSAGE);
  }
  return toStoreError(err);
}

export async function publishedToday(): Promise<number> {
  const start = new Date(Date.now() + 5.5 * 3600 * 1000);
  start.setUTCHours(0, 0, 0, 0);
  const since = new Date(start.getTime() - 5.5 * 3600 * 1000).toISOString();
  const { count, error } = await supabaseAdmin
    .from('content_topics')
    .select('id', { count: 'exact', head: true })
    .eq('status', 'published')
    .gte('published_at', since);
  if (error) throw engineError(error);
  return count ?? 0;
}

/** A count-only queue check keeps idle cron runs from loading articles or topic history. */
export async function openTopicCount(): Promise<number> {
  const { count, error } = await supabaseAdmin
    .from('content_topics')
    .select('id', { count: 'exact', head: true })
    .in('status', ['queued', 'writing']);
  if (error) throw engineError(error);
  return count ?? 0;
}

/** Auto-generated briefs awaiting a person prevent repeated cron refills while the queue stays empty. */
export async function pendingAutoBriefCount(): Promise<number> {
  const { count, error } = await supabaseAdmin
    .from('content_topics')
    .select('id', { count: 'exact', head: true })
    .eq('status', 'held')
    .or('notes.ilike.%[auto-refill]%,angle.ilike.%[auto-refill]%');
  if (error) throw engineError(error);
  return count ?? 0;
}

/** Atomically claims the next topic (queued, or stale "writing"), highest priority first. */
export async function claimNext(): Promise<TopicRow | null> {
  const staleBefore = new Date(Date.now() - STALE_WRITING_MS).toISOString();
  for (let tries = 0; tries < 5; tries++) {
    const { data, error } = await supabaseAdmin
      .from('content_topics')
      .select('*')
      .or(`status.eq.queued,and(status.eq.writing,updated_at.lt.${staleBefore})`)
      .lt('attempts', MAX_ATTEMPTS)
      .order('priority', { ascending: false })
      .order('id', { ascending: true })
      .limit(1);
    if (error) throw engineError(error);
    const row = (data ?? [])[0] as TopicRow | undefined;
    if (!row) return null;
    // Compare-and-set on updated_at so two runs never take the same topic.
    const { data: claimed, error: claimErr } = await supabaseAdmin
      .from('content_topics')
      .update({ status: 'writing', attempts: row.attempts + 1, updated_at: new Date().toISOString() })
      .eq('id', row.id)
      .eq('updated_at', row.updated_at)
      .select('*')
      .maybeSingle();
    if (claimErr) throw engineError(claimErr);
    if (claimed) return claimed as TopicRow;
  }
  return null;
}

/** Atomically claims a specific topic (by id) to run immediately. */
export async function claimTopic(id: number): Promise<TopicRow | null> {
  assertReady();
  const { data: row, error } = await supabaseAdmin.from('content_topics').select('*').eq('id', id).maybeSingle();
  if (error) throw engineError(error);
  if (!row) return null;
  const { data: claimed, error: claimErr } = await supabaseAdmin
    .from('content_topics')
    .update({ status: 'writing', attempts: (row.attempts ?? 0) + 1, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select('*')
    .maybeSingle();
  if (claimErr) throw engineError(claimErr);
  return (claimed as TopicRow) ?? null;
}

export async function getTopic(id: number): Promise<TopicRow | null> {
  assertReady();
  const { data, error } = await supabaseAdmin.from('content_topics').select('*').eq('id', id).maybeSingle();
  if (error) throw engineError(error);
  return (data as TopicRow) ?? null;
}

export async function editTopicDetails(
  id: number,
  patch: { topic?: string; keyword?: string | null; cluster?: string | null; priority?: number },
): Promise<void> {
  assertReady();
  const update: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (patch.topic !== undefined) update.topic = patch.topic.trim().slice(0, 300);
  if (patch.keyword !== undefined) update.keyword = patch.keyword ? patch.keyword.trim().slice(0, 120) : null;
  if (patch.cluster !== undefined) update.cluster = patch.cluster ? patch.cluster.trim().slice(0, 40) : null;
  if (patch.priority !== undefined) update.priority = Math.max(0, Math.min(100, Math.round(patch.priority)));
  const { error } = await supabaseAdmin.from('content_topics').update(update).eq('id', id);
  if (error) throw engineError(error);
}

export async function finishTopic(
  id: number,
  patch: { status: TopicStatus; article_path?: string | null; notes?: string | null; attemptsFloor?: boolean },
): Promise<void> {
  const update: Record<string, unknown> = {
    status: patch.status,
    updated_at: new Date().toISOString(),
    ...(patch.article_path !== undefined ? { article_path: patch.article_path } : {}),
    ...(patch.notes !== undefined ? { notes: patch.notes?.slice(0, 2000) ?? null } : {}),
    ...(patch.status === 'published' ? { published_at: new Date().toISOString() } : {}),
  };
  const { error } = await supabaseAdmin.from('content_topics').update(update).eq('id', id);
  if (error) throw engineError(error);
}

export interface NewTopic {
  topic: string;
  keyword?: string | null;
  cluster?: string | null;
  angle?: string | null;
  priority?: number;
  status?: TopicStatus;
  notes?: string | null;
}

/** Adds topics, skipping ones whose text already exists (case-insensitive). Returns how many were added. */
export async function addTopics(items: NewTopic[]): Promise<number> {
  assertReady();
  const clean = items
    .map((t) => ({
      topic: String(t.topic ?? '').trim().slice(0, 300),
      keyword: t.keyword ? String(t.keyword).trim().slice(0, 120) : null,
      cluster: t.cluster ? String(t.cluster).trim().slice(0, 40) : null,
      angle: t.angle ? String(t.angle).trim().slice(0, 300) : null,
      priority: Number.isFinite(t.priority) ? Math.max(0, Math.min(100, Number(t.priority))) : 50,
      status: t.status ?? 'queued',
      notes: t.notes?.slice(0, 2000) ?? null,
    }))
    .filter((t) => t.topic.length >= 8);
  const existing = new Set((await allTopicTexts()).map((t) => t.toLowerCase()));
  const unique = clean.filter((t) => !existing.has(t.topic.toLowerCase()) && existing.add(t.topic.toLowerCase()));
  let added = 0;
  for (let i = 0; i < unique.length; i += 200) {
    const { data, error } = await supabaseAdmin.from('content_topics').insert(unique.slice(i, i + 200)).select('id');
    if (error) throw engineError(error);
    added += data?.length ?? 0;
  }
  return added;
}

export async function listTopics(f: { status?: string; q?: string; page?: number; size?: number }) {
  assertReady();
  const size = Math.min(200, Math.max(1, f.size ?? 50));
  const page = Math.max(1, f.page ?? 1);
  let q = supabaseAdmin.from('content_topics').select('*', { count: 'exact' });
  if (f.status) q = q.eq('status', f.status);
  const term = (f.q ?? '').trim().replace(/[,()%*\\]/g, ' ').trim();
  if (term) q = q.or(`topic.ilike.%${term}%,keyword.ilike.%${term}%`);
  const { data, error, count } = await q
    .order(f.status === 'published' ? 'published_at' : 'priority', { ascending: false })
    .order('id', { ascending: f.status !== 'published' })
    .range((page - 1) * size, page * size - 1);
  if (error) throw engineError(error);
  return { items: (data ?? []) as TopicRow[], total: count ?? 0 };
}

export async function statusCounts(): Promise<Record<TopicStatus, number>> {
  const statuses: TopicStatus[] = ['queued', 'writing', 'published', 'held', 'failed', 'skipped'];
  const entries = await Promise.all(
    statuses.map(async (s) => {
      const { count, error } = await supabaseAdmin.from('content_topics').select('id', { count: 'exact', head: true }).eq('status', s);
      if (error) throw engineError(error);
      return [s, count ?? 0] as const;
    }),
  );
  return Object.fromEntries(entries) as Record<TopicStatus, number>;
}

export async function updateTopic(id: number, patch: { status?: TopicStatus; priority?: number }): Promise<void> {
  assertReady();
  const update: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (patch.status === 'queued') {
    update.status = 'queued';
    update.attempts = 0;
    update.notes = null;
  } else if (patch.status === 'skipped') update.status = 'skipped';
  if (patch.priority !== undefined) update.priority = Math.max(0, Math.min(100, Math.round(patch.priority)));
  const { error } = await supabaseAdmin.from('content_topics').update(update).eq('id', id);
  if (error) throw engineError(error);
}

export async function deleteTopic(id: number): Promise<void> {
  assertReady();
  const { error } = await supabaseAdmin.from('content_topics').delete().eq('id', id);
  if (error) throw engineError(error);
}

export async function allTopicTexts(): Promise<string[]> {
  const out: string[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await supabaseAdmin.from('content_topics').select('topic').range(from, from + 999);
    if (error) throw engineError(error);
    out.push(...(data ?? []).map((r: { topic: string }) => r.topic));
    if (!data || data.length < 1000) return out;
  }
}

export { MAX_ATTEMPTS };
