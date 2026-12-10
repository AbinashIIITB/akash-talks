// Runtime read API for record collections (colleges, medical colleges, exams, articles, sources).
// Server-only, never throws, works with no Supabase (returns the bundled data untouched).
// NOTE: `import 'server-only'` is intentionally omitted (package not in package-lock.json); this module imports
// next/headers (via ./draft) and the service-role client, so it cannot be bundled for the browser anyway.
//
// Model (see records-types.ts): bundled records + rows of `site_records`:
//   - row for a bundled id  -> row.data is a DIFF deep-merged over the bundled record; status 'hidden' removes it
//   - row for an unknown id -> a new record (row.data = the full record); invisible until published (data != null)
//   - draft (row.draft) is only visible while Next draftMode is on (admin preview)
import { cache } from 'react';
import { createHash } from 'node:crypto';
import { unstable_cache } from 'next/cache';
import { supabaseAdmin, isSupabaseConfigured } from '@/lib/supabase';
import { getCollectionDef } from '@/collections';
import guideRedirects from '@/content/guide-redirects.json';
import { hiddenArticlePaths as bundledHiddenArticlePaths } from '@/lib/content';
import type { CollectionDefinition, CollectionKey, RecordStatus, StoredRecordRow } from './records-types';
import { deepMerge, isPlainObject } from './merge';
import { isDraftMode } from './draft';
import { articleReadCacheConfig, withArticleReadCache } from './article-read-cache';

/** Row as returned by the store (adds created_at, which only orders new records). */
export type RecordRow = StoredRecordRow & { created_at?: string | null };

const TTL_MS = 5_000;
/** After a DB failure (missing table, network) serve bundled data for this long without retrying. */
const FAILURE_BACKOFF_MS = 30_000;
const PAGE = 1000; // PostgREST returns at most 1000 rows per request

interface Entry {
  at: number;
  rows: Map<string, RecordRow>;
  /** Published merged list, computed lazily and kept for the life of the entry. */
  published?: unknown[];
}
type CacheState = {
  entries: Map<string, Entry>;
  inflight: Map<string, Promise<Entry>>;
  failedUntil: number;
  warned: boolean;
};
// Kept on globalThis so route handlers (which clear it after a save) and pages share one cache
// even when the bundler loads this module more than once in the same server process.
const g = globalThis as typeof globalThis & { __akashRecordsCache?: CacheState };
const state: CacheState = (g.__akashRecordsCache ??= { entries: new Map(), inflight: new Map(), failedUntil: 0, warned: false });

function warnOnce(message: string, err?: unknown): void {
  if (state.warned) return;
  state.warned = true;
  console.warn(`[cms] ${message}; serving bundled records.`, err ?? '');
}

/** Drops the per-instance cache. Called by records-store.ts after every write. */
export function clearRecordsCache(key?: string): void {
  if (key) state.entries.delete(key);
  else state.entries.clear();
  state.failedUntil = 0;
}

// ---------------------------------------------------------------- bundled data

interface BundledIndex {
  list: unknown[];
  byId: Map<string, unknown>;
}
const bundledCache = new Map<string, BundledIndex>();

/** The id of a record (its `idField` value as a string). */
export function idOfRecord(def: CollectionDefinition, record: unknown): string {
  return isPlainObject(record) ? String(record[def.idField] ?? '') : '';
}

/** Bundled records plus an id lookup, computed once per server process. */
export function bundledIndex(def: CollectionDefinition): BundledIndex {
  let hit = bundledCache.get(def.key);
  if (!hit) {
    let list: unknown[] = [];
    try {
      list = def.bundled() as unknown[];
    } catch (err) {
      console.warn(`[cms] bundled() failed for ${def.key}`, err);
    }
    const byId = new Map<string, unknown>();
    for (const record of list) byId.set(idOfRecord(def, record), record);
    hit = { list, byId };
    bundledCache.set(def.key, hit);
  }
  return hit;
}

// ---------------------------------------------------------------- rows

function toRow(raw: Record<string, unknown>): RecordRow {
  return {
    collection: raw.collection as CollectionKey,
    id: String(raw.id),
    data: isPlainObject(raw.data) ? raw.data : null,
    draft: isPlainObject(raw.draft) ? raw.draft : null,
    status: (raw.status === 'hidden' ? 'hidden' : 'published') as RecordStatus,
    updated_at: typeof raw.updated_at === 'string' ? raw.updated_at : null,
    updated_by: typeof raw.updated_by === 'string' ? raw.updated_by : null,
    created_at: typeof raw.created_at === 'string' ? raw.created_at : null,
  };
}

async function queryRows(key: CollectionKey, includeDraft: boolean): Promise<RecordRow[]> {
  const rows: RecordRow[] = [];
  const fields = includeDraft
    ? 'collection, id, data, draft, status, updated_at, updated_by, created_at'
    : 'id, data, status';
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await supabaseAdmin
      .from('site_records')
      .select(fields)
      .eq('collection', key)
      .order('created_at', { ascending: true })
      .order('id', { ascending: true })
      .range(from, from + PAGE - 1);
    if (error) throw error;
    const batch = (data ?? []) as unknown as Record<string, unknown>[];
    for (const raw of batch) {
      const row = toRow({ ...raw, collection: key });
      if (!includeDraft && row.status === 'hidden') row.data = null;
      rows.push(row);
    }
    if (batch.length < PAGE) break;
  }
  return rows;
}

/** Admin and preview reads go directly to the database, including unpublished fields. */
export async function readRowsFresh(key: CollectionKey): Promise<Map<string, RecordRow>> {
  if (!isSupabaseConfigured) return new Map();
  return new Map((await queryRows(key, true)).map((row) => [row.id, row]));
}

export const recordsCacheTag = (key: CollectionKey) => `cms-records:${key}`;

async function readArticleIndex() {
  const hash = createHash('sha256').update(process.env.NEXT_PUBLIC_SUPABASE_URL ?? '');
  const rows: { id: string; status: string }[] = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await supabaseAdmin.from('site_records')
      .select('id, status, updated_at')
      .eq('collection', 'articles')
      .order('created_at', { ascending: true })
      .order('id', { ascending: true })
      .range(from, from + PAGE - 1);
    if (error) throw error;
    hash.update(JSON.stringify(data));
    rows.push(...data);
    if (data.length < PAGE) return { revision: hash.digest('hex'), rows };
  }
}

async function readPublishedArticles(): Promise<RecordRow[]> {
  const cacheConfig = articleReadCacheConfig();
  if (!cacheConfig) return queryRows('articles', false);
  const index = await readArticleIndex().catch(() => null);
  if (!index) return queryRows('articles', false);
  const published = await withArticleReadCache(cacheConfig, index.revision, async () =>
    (await queryRows('articles', false)).filter((row) => row.status === 'published' && row.data),
  );
  const byId = new Map(published.map((row) => [row.id, row]));
  return index.rows.map(({ id, status }) =>
    (status === 'published' ? byId.get(id) : undefined) ?? toRow({ collection: 'articles', id, status }),
  );
}

function readPublishedRows(key: CollectionKey): Promise<RecordRow[]> {
  return unstable_cache(() => key === 'articles' ? readPublishedArticles() : queryRows(key, false), ['cms-records-v2', key], {
    revalidate: 600,
    tags: [recordsCacheTag(key)],
  })();
}

const EMPTY: Entry = { at: 0, rows: new Map() };

async function fetchEntry(key: CollectionKey, fresh: boolean): Promise<Entry> {
  if (!isSupabaseConfigured || Date.now() < state.failedUntil) return EMPTY;
  if (fresh) return { at: Date.now(), rows: await readRowsFresh(key) };
  const hit = state.entries.get(key);
  if (hit && Date.now() - hit.at < TTL_MS) return hit;
  let pending = state.inflight.get(key);
  if (!pending) {
    const run = (async (): Promise<Entry> => {
      try {
        const rows = await readPublishedRows(key);
        const entry = { at: Date.now(), rows: new Map(rows.map((row) => [row.id, row])) };
        state.entries.set(key, entry);
        return entry;
      } catch (err) {
        state.failedUntil = Date.now() + FAILURE_BACKOFF_MS;
        warnOnce('could not read site_records', err);
        return EMPTY;
      } finally {
        state.inflight.delete(key);
      }
    })();
    state.inflight.set(key, run);
    pending = run;
  }
  return pending;
}

// Per-request dedupe (primitive args so React cache() matches by value).
const loadEntry = cache(async (key: CollectionKey, fresh: boolean) => fetchEntry(key, fresh));

// ---------------------------------------------------------------- merge

/**
 * One record for a (bundled, row) pair, or null when it does not exist / is not visible.
 * `draft`: apply row.draft over row.data; `ignoreStatus`: return hidden records too (admin, preview of one record).
 */
export function resolveRecord<T = unknown>(
  bundled: T | undefined,
  row: RecordRow | undefined,
  draft: boolean,
  ignoreStatus = false,
): T | null {
  if (row && row.status === 'hidden' && !ignoreStatus) return null;
  const stored = draft && row?.draft ? row.draft : (row?.data ?? null);
  if (bundled !== undefined) return stored ? deepMerge(bundled, stored) : bundled;
  // New record: only visible once published (data) or, in preview, as a draft.
  return stored ? (deepMerge({} as T, stored) as T) : null;
}

/** All visible records of a collection (hidden removed, drafts applied when `draft`), bundled order kept. */
export function mergeCollection(def: CollectionDefinition, rows: Map<string, RecordRow>, draft: boolean): unknown[] {
  const { list, byId } = bundledIndex(def);
  const out: unknown[] = [];
  for (const b of list) {
    const id = idOfRecord(def, b);
    if (def.key === 'articles' && Object.hasOwn(guideRedirects, id)) continue;
    const row = rows.get(id);
    if (def.key === 'articles' && !row && bundledHiddenArticlePaths.has(id)) continue;
    if (!row) {
      out.push(b);
      continue;
    }
    const merged = resolveRecord(b, row, draft);
    if (merged) out.push(merged);
  }
  for (const [id, row] of rows) {
    if (byId.has(id) || (def.key === 'articles' && Object.hasOwn(guideRedirects, id))) continue;
    const merged = resolveRecord(undefined, row, draft);
    if (merged) out.push(merged);
  }
  return out;
}

function publishedOf(def: CollectionDefinition, entry: Entry): unknown[] {
  if (entry.rows.size === 0) return mergeCollection(def, entry.rows, false); // also covers the shared EMPTY entry (never cache on it)
  if (!entry.published) entry.published = mergeCollection(def, entry.rows, false);
  return entry.published;
}

// ---------------------------------------------------------------- public API

/** Published + merged records (hidden removed, new records appended, bundled order kept); drafts in draftMode. Never throws. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function getCollection<T = any>(key: CollectionKey): Promise<T[]> {
  const def = getCollectionDef(key);
  if (!def) return [];
  try {
    const draft = await isDraftMode();
    const entry = await loadEntry(key, draft);
    return (draft ? mergeCollection(def, entry.rows, true) : publishedOf(def, entry)) as T[];
  } catch (err) {
    warnOnce(`getCollection("${key}") failed`, err);
    return mergeCollection(def, new Map(), false) as T[];
  }
}

/** Same as getCollection but never shows drafts (sitemaps, feed, search index, IndexNow). Never throws. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function getPublishedCollection<T = any>(key: CollectionKey): Promise<T[]> {
  const def = getCollectionDef(key);
  if (!def) return [];
  try {
    return publishedOf(def, await loadEntry(key, false)) as T[];
  } catch (err) {
    warnOnce(`getPublishedCollection("${key}") failed`, err);
    return mergeCollection(def, new Map(), false) as T[];
  }
}

/** One record by id (its `idField` value), or null. Draft-aware: in draftMode returns the draft, even for hidden records. Never throws. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function getRecordById<T = any>(key: CollectionKey, id: string): Promise<T | null> {
  const def = getCollectionDef(key);
  if (!def) return null;
  const bundled = bundledIndex(def).byId.get(id);
  try {
    const draft = await isDraftMode();
    const entry = await loadEntry(key, draft);
    if (key === 'articles' && !entry.rows.has(id) && bundledHiddenArticlePaths.has(id)) return null;
    return resolveRecord(bundled, entry.rows.get(id), draft, draft) as T | null;
  } catch (err) {
    warnOnce(`getRecordById("${key}") failed`, err);
    if (key === 'articles' && bundledHiddenArticlePaths.has(id)) return null;
    return (bundled ?? null) as T | null;
  }
}

/** Ids of the published records (for generateStaticParams and sitemaps). Never throws. */
export async function getRecordIds(key: CollectionKey): Promise<string[]> {
  const def = getCollectionDef(key);
  if (!def) return [];
  const { list, byId } = bundledIndex(def);
  try {
    const entry = await loadEntry(key, false);
    if (entry.rows.size === 0) return list.map((b) => idOfRecord(def, b)).filter((id) => key !== 'articles' || (!Object.hasOwn(guideRedirects, id) && !bundledHiddenArticlePaths.has(id)));
    const ids: string[] = [];
    for (const b of list) {
      const id = idOfRecord(def, b);
      const row = entry.rows.get(id);
      if (key === 'articles' && Object.hasOwn(guideRedirects, id)) continue;
      if (row?.status === 'hidden') continue;
      if (key === 'articles' && !row && bundledHiddenArticlePaths.has(id)) continue;
      ids.push(id);
    }
    for (const [id, row] of entry.rows) {
      if (byId.has(id) || (key === 'articles' && Object.hasOwn(guideRedirects, id))) continue;
      if (row.status === 'published' && row.data) ids.push(id);
    }
    return ids;
  } catch (err) {
    warnOnce(`getRecordIds("${key}") failed`, err);
    return list.map((b) => idOfRecord(def, b)).filter((id) => key !== 'articles' || (!Object.hasOwn(guideRedirects, id) && !bundledHiddenArticlePaths.has(id)));
  }
}
