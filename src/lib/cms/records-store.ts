// Admin-side persistence for record collections (writes + admin reads). Server-only (service-role client).
// See records.ts for the storage model. All failures surface as CmsStoreError (use cmsErrorResponse in routes):
//   503 database not connected / tables missing   400 bad body   404 unknown record
//   409 id already exists                         422 validation (with `fields`)
import { revalidatePath, revalidateTag } from 'next/cache';
import { supabaseAdmin, isSupabaseConfigured } from '@/lib/supabase';
import { COLLECTIONS } from '@/collections';
import type { CollectionDefinition, CollectionKey, RecordStatus } from './records-types';
import { deepMerge, diff, isPlainObject } from './merge';
import {
  CmsStoreError,
  CMS_TABLE_MISSING_MESSAGE,
  assertPayload,
  assertReady,
  isTableMissing,
  toStoreError,
} from './store';
import {
  bundledIndex,
  clearRecordsCache,
  idOfRecord,
  mergeCollection,
  readRowsFresh,
  recordsCacheTag,
  resolveRecord,
  type RecordRow,
} from './records';

export const ARTICLE_PATH_RE = /^\/(iem|uem|guides|blog)(\/[a-z0-9-]+)*$/;
const SLUG_RE = /^[a-z0-9][a-z0-9-]{0,119}$/;
const SOURCE_KEY_RE = /^[a-z0-9][a-z0-9_-]{0,63}$/;
/** Routes that already exist and must not be shadowed by a record. */
const RESERVED_ARTICLE_PATHS = new Set(['/guides', '/blog']);
const MAX_VERSIONS = 50;

// ---------------------------------------------------------------- shapes

export interface RecordView {
  id: string;
  bundled: unknown | null;
  row: RecordRow | null;
  /** Published record (hidden status ignored), null for a new record that was never published. */
  merged: unknown | null;
  /** Draft applied over the published record (equals `merged` when there is no draft). */
  mergedDraft: unknown | null;
  isNew: boolean;
}

export interface RecordListItem {
  id: string;
  title: string;
  subtitle: string;
  publicPath: string | null;
  status: RecordStatus;
  edited: boolean;
  hasDraft: boolean;
  isNew: boolean;
  updated_at: string | null;
}

export interface RecordVersion {
  id: number;
  created_at: string;
  created_by: string | null;
}

// ---------------------------------------------------------------- helpers

const nowIso = () => new Date().toISOString();
const hasKeys = (o: unknown): boolean => isPlainObject(o) && Object.keys(o).length > 0;

function guard(err: unknown): never {
  throw toStoreError(err);
}

/** Rows of one collection straight from the database. With no database: empty rows + the reason. */
export async function readRowsSafe(
  key: CollectionKey,
): Promise<{ rows: Map<string, RecordRow>; unavailable: string | null }> {
  if (!isSupabaseConfigured) return { rows: new Map(), unavailable: CMS_TABLE_MISSING_MESSAGE };
  try {
    return { rows: await readRowsFresh(key), unavailable: null };
  } catch (err) {
    if (isTableMissing(err)) return { rows: new Map(), unavailable: CMS_TABLE_MISSING_MESSAGE };
    return guard(err);
  }
}

async function getRowFresh(key: CollectionKey, id: string): Promise<RecordRow | null> {
  const { data, error } = await supabaseAdmin
    .from('site_records')
    .select('collection, id, data, draft, status, updated_at, updated_by, created_at')
    .eq('collection', key)
    .eq('id', id)
    .maybeSingle();
  if (error) guard(error);
  if (!data) return null;
  const raw = data as Record<string, unknown>;
  return {
    collection: key,
    id,
    data: isPlainObject(raw.data) ? raw.data : null,
    draft: isPlainObject(raw.draft) ? raw.draft : null,
    status: raw.status === 'hidden' ? 'hidden' : 'published',
    updated_at: (raw.updated_at as string) ?? null,
    updated_by: (raw.updated_by as string) ?? null,
    created_at: (raw.created_at as string) ?? null,
  };
}

function viewOf(def: CollectionDefinition, id: string, row: RecordRow | null): RecordView {
  const bundled = bundledIndex(def).byId.get(id) ?? null;
  const r = row ?? undefined;
  const merged = resolveRecord(bundled ?? undefined, r, false, true);
  const mergedDraft = resolveRecord(bundled ?? undefined, r, true, true) ?? merged;
  return { id, bundled, row, merged, mergedDraft, isNew: bundled === null };
}

// ---------------------------------------------------------------- reads (admin)

/** The admin editor payload for one record, or null when the id is unknown. */
export async function getRecordView(
  def: CollectionDefinition,
  id: string,
): Promise<{ view: RecordView | null; unavailable: string | null }> {
  let unavailable = isSupabaseConfigured ? null : CMS_TABLE_MISSING_MESSAGE;
  let row: RecordRow | null = null;
  if (isSupabaseConfigured) {
    try {
      row = await getRowFresh(def.key, id);
    } catch (err) {
      if (!isTableMissing(err)) throw err;
      unavailable = CMS_TABLE_MISSING_MESSAGE;
    }
  }
  if (!bundledIndex(def).byId.has(id) && !row) return { view: null, unavailable };
  return { view: viewOf(def, id, row), unavailable };
}

export type RecordFilter = 'all' | 'published' | 'edited' | 'drafts' | 'hidden' | 'new';

export async function listRecordItems(
  def: CollectionDefinition,
  opts: { q?: string; page?: number; size?: number; filter?: string; sort?: string },
): Promise<{ items: RecordListItem[]; total: number; unavailable: string | null }> {
  const { rows, unavailable } = await readRowsSafe(def.key);
  const { list, byId } = bundledIndex(def);
  const all: RecordListItem[] = [];
  const records = new Map<string, Record<string, unknown>>();
  const seen = new Set<string>();

  const push = (id: string, bundled: unknown | undefined, row: RecordRow | undefined) => {
    if (seen.has(id)) return;
    seen.add(id);
    const record = (resolveRecord(bundled, row, true, true) ?? bundled) as unknown;
    if (record === undefined || record === null) return;
    let title = id;
    let subtitle = '';
    let publicPath: string | null = null;
    try {
      title = def.titleOf(record) || id;
      subtitle = def.subtitleOf?.(record) ?? '';
      publicPath = def.publicPath(record);
    } catch {
      /* keep fallbacks */
    }
    const isNew = bundled === undefined;
    if (isPlainObject(record)) records.set(id, record);
    all.push({
      id,
      title,
      subtitle,
      publicPath,
      status: row?.status ?? 'published',
      edited: Boolean(row) && (hasKeys(row?.data) || row?.status === 'hidden'),
      hasDraft: Boolean(row?.draft),
      isNew,
      updated_at: row?.updated_at ?? null,
    });
  };
  for (const b of list) {
    const id = idOfRecord(def, b);
    push(id, b, rows.get(id));
  }
  for (const [id, row] of rows) if (!byId.has(id)) push(id, undefined, row);

  const q = (opts.q ?? '').trim().toLowerCase();
  const rawFilter = (opts.filter ?? 'all').trim();
  const STATUS_FILTERS = ['all', 'published', 'edited', 'drafts', 'hidden', 'new'];
  const filter = (STATUS_FILTERS.includes(rawFilter) ? rawFilter : 'custom') as RecordFilter | 'custom';
  const rawLower = rawFilter.toLowerCase();
  const filtered = all.filter((item) => {
    if (q && !`${item.id} ${item.title} ${item.subtitle}`.toLowerCase().includes(q)) return false;
    switch (filter) {
      case 'custom': {
        // '/guides', '/iem', ... -> match the public path / id prefix; anything else -> a category/type/stream/state value.
        if (rawFilter.startsWith('/')) {
          const p = item.publicPath ?? item.id;
          return p === rawFilter || p.startsWith(`${rawFilter}/`);
        }
        const rec = records.get(item.id);
        return ['category', 'type', 'stream', 'state'].some((k) => String(rec?.[k] ?? '').toLowerCase() === rawLower);
      }
      case 'published':
        return item.status === 'published' && (!item.isNew || Boolean(rows.get(item.id)?.data));
      case 'edited':
        return item.edited;
      case 'drafts':
        return item.hasDraft;
      case 'hidden':
        return item.status === 'hidden';
      case 'new':
        return item.isNew;
      default:
        return true;
    }
  });

  if (opts.sort === 'updated') {
    // Stored rows first, most recently updated first; untouched bundled records keep their order after them.
    const stamp = (i: RecordListItem) => (i.updated_at ? Date.parse(i.updated_at) || 0 : 0);
    filtered.sort((a, b) => stamp(b) - stamp(a)); // Array.sort is stable
  }

  const size = Math.min(200, Math.max(1, Math.floor(opts.size ?? 50) || 50));
  const page = Math.max(1, Math.floor(opts.page ?? 1) || 1);
  return { items: filtered.slice((page - 1) * size, page * size), total: filtered.length, unavailable };
}

export async function collectionSummaries(): Promise<{
  collections: { key: CollectionKey; title: string; singular: string; count: number; edited: number }[];
  unavailable: string | null;
}> {
  let unavailable: string | null = null;
  const collections = await Promise.all(
    COLLECTIONS.map(async (def) => {
      const { rows, unavailable: u } = await readRowsSafe(def.key);
      if (u) unavailable = u;
      const { list, byId } = bundledIndex(def);
      let edited = 0;
      let added = 0;
      for (const [id, row] of rows) {
        if (!byId.has(id)) added += 1;
        else if (hasKeys(row.data) || row.draft || row.status === 'hidden') edited += 1;
      }
      return { key: def.key, title: def.title, singular: def.singular, count: list.length + added, edited: edited + added };
    }),
  );
  return { collections, unavailable };
}

// ---------------------------------------------------------------- validation

function idProblem(def: CollectionDefinition, id: string): string | null {
  if (!id) return `${def.idField} is required`;
  if (def.key === 'articles') {
    if (id.length > 200) return 'path is too long (200 characters max)';
    if (!ARTICLE_PATH_RE.test(id)) {
      return 'path must start with /iem, /uem, /guides or /blog and use only lowercase letters, numbers and hyphens (e.g. /guides/my-new-guide)';
    }
    if (RESERVED_ARTICLE_PATHS.has(id) || id.startsWith('/guides/page/')) return `${id} is a reserved page and cannot be used`;
    return null;
  }
  const re = def.key === 'sources' ? SOURCE_KEY_RE : SLUG_RE;
  return re.test(id) ? null : `${def.idField} must be lowercase letters, numbers and hyphens (e.g. my-new-${def.singular.replace(/\s+/g, '-')})`;
}

/** Throws 422 with `fields` when the full record is not valid to publish. */
function assertPublishable(
  def: CollectionDefinition,
  id: string,
  full: unknown,
  rows: Map<string, RecordRow>,
  checkId: boolean,
): void {
  const errors: Record<string, string> = {};
  if (checkId) {
    const p = idProblem(def, id);
    if (p) errors[def.idField] = p;
  }
  if (def.validate) {
    try {
      Object.assign(errors, def.validate(full as never) ?? {});
    } catch (err) {
      errors._ = err instanceof Error ? err.message : 'Validation failed';
    }
  }
  if (def.key === 'articles' && isPlainObject(full) && typeof full.title === 'string' && full.title.trim()) {
    const title = full.title.trim().toLowerCase();
    const clash = mergeCollection(def, rows, false).find((other) => {
      return isPlainObject(other) && String(other.path) !== id && String(other.title ?? '').trim().toLowerCase() === title;
    });
    if (clash) errors.title = 'Another article already uses this title. Titles must be unique.';
  }
  const keys = Object.keys(errors);
  if (keys.length) {
    throw new CmsStoreError('validation', 422, `${keys.length} field${keys.length === 1 ? '' : 's'} need attention: ${errors[keys[0]]}`, errors);
  }
}

// ---------------------------------------------------------------- revalidation

const LISTING_PATHS: Record<CollectionKey, string[]> = {
  colleges: ['/colleges'],
  'medical-colleges': ['/colleges'],
  exams: ['/exams'],
  articles: ['/guides', '/blog', '/sitemap'],
  sources: ['/sources'],
};

function safeRevalidate(path: string, type?: 'page' | 'layout'): void {
  try {
    if (type) revalidatePath(path, type);
    else revalidatePath(path);
  } catch (err) {
    console.warn('[cms] revalidatePath failed', path, err);
  }
}

/**
 * Clears the in-process cache and revalidates every static output a record can appear in:
 * its page, the collection listings, sitemaps, feed, search index and the home page.
 * Route handlers are matched by their URL path tag (`/sitemap.xml`, `/feed.xml`, `/api/search-index`); the dynamic
 * `/sitemaps/[section]` handler is matched through its parent layout tag (`revalidatePath('/sitemaps', 'layout')`).
 */
export function afterRecordWrite(def: CollectionDefinition, id: string, records: unknown[]): void {
  clearRecordsCache(def.key);
  try {
    revalidateTag(recordsCacheTag(def.key), { expire: 0 });
  } catch (err) {
    console.warn('[cms] could not revalidate record collection', def.key, err);
  }
  const paths = new Set<string>(['/', '/sitemap.xml', '/feed.xml', '/api/search-index', ...LISTING_PATHS[def.key]]);
  for (const record of records) {
    if (!record) continue;
    try {
      const p = def.publicPath(record);
      if (p) paths.add(p);
    } catch {
      /* no page */
    }
  }
  for (const p of paths) safeRevalidate(p);
  safeRevalidate('/sitemaps', 'layout');
  if (def.key === 'articles') safeRevalidate('/guides/page/[page]', 'page');
  if (def.key === 'sources') {
    // Every article page cites sources.
    for (const p of ['/guides/[slug]', '/blog/[slug]', '/iem/[[...slug]]', '/uem/[[...slug]]']) safeRevalidate(p, 'page');
  }
}

function revalidateFor(def: CollectionDefinition, id: string, before: RecordView, after: RecordView | null): void {
  afterRecordWrite(def, id, [before.merged ?? before.bundled, after?.merged, after?.mergedDraft]);
}

// ---------------------------------------------------------------- writes

async function insertVersion(def: CollectionDefinition, id: string, data: Record<string, unknown>, user: string): Promise<void> {
  const { error } = await supabaseAdmin
    .from('site_record_versions')
    .insert({ collection: def.key, record_id: id, data, created_by: user });
  if (error) console.warn('[cms] could not append record version row', error); // the record is already live
}

async function upsertRow(def: CollectionDefinition, id: string, fields: Record<string, unknown>, user: string): Promise<void> {
  const { error } = await supabaseAdmin
    .from('site_records')
    .upsert({ collection: def.key, id, ...fields, updated_at: nowIso(), updated_by: user }, { onConflict: 'collection,id' });
  if (error) guard(error);
}

async function deleteRow(def: CollectionDefinition, id: string): Promise<void> {
  const { error } = await supabaseAdmin.from('site_records').delete().eq('collection', def.key).eq('id', id);
  if (error) guard(error);
}

function requireBody(def: CollectionDefinition, id: string, data: unknown): Record<string, unknown> {
  if (!isPlainObject(data)) throw new CmsStoreError('payload', 400, 'data must be a JSON object (the full record)');
  assertPayload(data);
  if (String(data[def.idField] ?? '') !== id) {
    throw new CmsStoreError('bad_request', 400, `data.${def.idField} must equal the record id (${id}); ids cannot be changed`);
  }
  return data;
}

/** Saves a draft (admin preview only) or publishes. Only the diff vs the bundled record is stored. */
export async function saveRecord(
  def: CollectionDefinition,
  id: string,
  input: unknown,
  mode: 'draft' | 'publish',
  user: string,
): Promise<RecordView> {
  assertReady();
  const data = requireBody(def, id, input);
  const bundled = bundledIndex(def).byId.get(id) as Record<string, unknown> | undefined;
  const existing = await getRowFresh(def.key, id);
  if (!bundled && !existing) throw new CmsStoreError('not_found', 404, `Unknown ${def.singular}: ${id}`);
  const before = viewOf(def, id, existing);
  const patch = bundled ? diff(bundled, data) : data;

  if (mode === 'draft') {
    if (!existing && bundled && !hasKeys(patch)) return before; // nothing to draft
    await upsertRow(def, id, { draft: patch }, user);
  } else {
    const full = bundled ? deepMerge(bundled, patch) : patch;
    const { rows } = def.key === 'articles' ? await readRowsSafe(def.key) : { rows: new Map<string, RecordRow>() };
    assertPublishable(def, id, full, rows, false);
    if (!existing && bundled && !hasKeys(patch)) return before; // identical to bundled
    await upsertRow(def, id, { data: patch, draft: null }, user);
    await insertVersion(def, id, patch, user);
  }
  const after = viewOf(def, id, await getRowFresh(def.key, id));
  revalidateFor(def, id, before, after);
  return after;
}

/** Creates a new record. By default as a draft (not public until published); `publish: true` makes it live. */
export async function createRecord(
  def: CollectionDefinition,
  input: unknown,
  user: string,
  publish = false,
): Promise<RecordView> {
  assertReady();
  if (!isPlainObject(input)) throw new CmsStoreError('payload', 400, 'data must be a JSON object (the full record)');
  assertPayload(input);
  const id = String(input[def.idField] ?? '').trim();
  const problem = idProblem(def, id);
  if (problem) throw new CmsStoreError('validation', 422, problem, { [def.idField]: problem });
  const record = { ...input, [def.idField]: id };

  if (bundledIndex(def).byId.has(id) || (await getRowFresh(def.key, id))) {
    throw new CmsStoreError('conflict', 409, `A ${def.singular} with ${def.idField} "${id}" already exists`);
  }
  if (publish) {
    const { rows } = def.key === 'articles' ? await readRowsSafe(def.key) : { rows: new Map<string, RecordRow>() };
    assertPublishable(def, id, record, rows, false);
  }
  const { error } = await supabaseAdmin.from('site_records').insert({
    collection: def.key,
    id,
    data: publish ? record : null,
    draft: publish ? null : record,
    status: 'published',
    updated_at: nowIso(),
    updated_by: user,
  });
  if (error) {
    if ((error as { code?: string }).code === '23505') {
      throw new CmsStoreError('conflict', 409, `A ${def.singular} with ${def.idField} "${id}" already exists`);
    }
    guard(error);
  }
  if (publish) await insertVersion(def, id, record, user);
  const after = viewOf(def, id, await getRowFresh(def.key, id));
  afterRecordWrite(def, id, [after.merged, after.mergedDraft]);
  return after;
}

/** Shows ('published') or hides ('hidden') a record on the public site. */
export async function setRecordStatus(def: CollectionDefinition, id: string, status: unknown, user: string): Promise<RecordView> {
  assertReady();
  if (status !== 'published' && status !== 'hidden') {
    throw new CmsStoreError('bad_request', 400, "status must be 'published' or 'hidden'");
  }
  const bundled = bundledIndex(def).byId.get(id);
  const existing = await getRowFresh(def.key, id);
  if (!bundled && !existing) throw new CmsStoreError('not_found', 404, `Unknown ${def.singular}: ${id}`);
  const before = viewOf(def, id, existing);
  if (status === 'published' && bundled && existing && !existing.data && !existing.draft) {
    await deleteRow(def, id); // nothing left to remember about this bundled record
  } else if (status === 'published' && !existing) {
    return before; // bundled and already visible
  } else {
    await upsertRow(def, id, { status }, user);
  }
  const after = viewOf(def, id, await getRowFresh(def.key, id));
  revalidateFor(def, id, before, after);
  return after;
}

/** Drops the draft only. */
export async function discardRecordDraft(def: CollectionDefinition, id: string): Promise<RecordView> {
  assertReady();
  const existing = await getRowFresh(def.key, id);
  if (!existing) {
    if (bundledIndex(def).byId.has(id)) return viewOf(def, id, null);
    throw new CmsStoreError('not_found', 404, `Unknown ${def.singular}: ${id}`);
  }
  const before = viewOf(def, id, existing);
  const isNew = !bundledIndex(def).byId.has(id);
  if ((isNew && !existing.data) || (!isNew && !existing.data && existing.status === 'published')) {
    await deleteRow(def, id); // an unpublished new record, or an empty override: nothing remains
  } else {
    const { error } = await supabaseAdmin.from('site_records').update({ draft: null }).eq('collection', def.key).eq('id', id);
    if (error) guard(error);
  }
  const after = viewOf(def, id, await getRowFresh(def.key, id));
  revalidateFor(def, id, before, after);
  return after;
}

/** Deletes the stored row: a bundled record returns to its bundled content, a new record is deleted. */
export async function revertRecord(def: CollectionDefinition, id: string): Promise<{ deleted: boolean; view: RecordView | null }> {
  assertReady();
  const existing = await getRowFresh(def.key, id);
  const bundled = bundledIndex(def).byId.has(id);
  if (!existing && !bundled) throw new CmsStoreError('not_found', 404, `Unknown ${def.singular}: ${id}`);
  const before = viewOf(def, id, existing);
  if (existing) await deleteRow(def, id);
  const view = bundled ? viewOf(def, id, null) : null;
  revalidateFor(def, id, before, view);
  return { deleted: !bundled, view };
}

// ---------------------------------------------------------------- versions

export async function listRecordVersions(def: CollectionDefinition, id: string): Promise<RecordVersion[]> {
  assertReady();
  const { data, error } = await supabaseAdmin
    .from('site_record_versions')
    .select('id, created_at, created_by')
    .eq('collection', def.key)
    .eq('record_id', id)
    .order('created_at', { ascending: false })
    .order('id', { ascending: false })
    .limit(MAX_VERSIONS);
  if (error) guard(error);
  return (data ?? []) as RecordVersion[];
}

/** Copies a version's stored data into the draft (does not publish). */
export async function restoreRecordVersion(
  def: CollectionDefinition,
  id: string,
  versionId: number,
  user: string,
): Promise<RecordView> {
  assertReady();
  const { data, error } = await supabaseAdmin
    .from('site_record_versions')
    .select('data')
    .eq('collection', def.key)
    .eq('record_id', id)
    .eq('id', versionId)
    .maybeSingle();
  if (error) guard(error);
  const version = data as { data: unknown } | null;
  if (!version || !isPlainObject(version.data)) throw new CmsStoreError('not_found', 404, 'Version not found');
  const existing = await getRowFresh(def.key, id);
  const before = viewOf(def, id, existing);
  await upsertRow(def, id, { draft: version.data }, user);
  const after = viewOf(def, id, await getRowFresh(def.key, id));
  revalidateFor(def, id, before, after);
  return after;
}
