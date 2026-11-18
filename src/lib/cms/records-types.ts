// Records contract: collections of repeatable items (colleges, medical colleges, exams, articles, sources).
// The bundled data (src/lib/data.ts, src/content/admissions.json) stays the default. The Supabase table
// `site_records` holds per-record overrides and brand-new records, keyed by (collection, id):
//   - a stored row for a bundled id is deep-merged over the bundled record (objects merge, arrays/scalars replace)
//   - a stored row for an unknown id is a new record (must contain every required field)
//   - status 'hidden' removes the record from the public site; 'published' shows it
// Draft edits live in `draft` and are visible only in admin preview (Next draftMode).
import type { SchemaSection, SeoFields } from './types';

export type CollectionKey = 'colleges' | 'medical-colleges' | 'exams' | 'articles' | 'sources';

export type RecordStatus = 'published' | 'hidden';

export interface CollectionDefinition<T = any> {
  key: CollectionKey;
  title: string; // "Engineering colleges"
  singular: string; // "college"
  /** Property that identifies a record: 'slug' (colleges, exams), 'path' (articles: "/guides/x"), 'key' (sources). */
  idField: string;
  /** Admin form schema for one record. Include a section with `{ key: 'seo', type: 'seo' }` (per-record SEO overrides). */
  sections: SchemaSection[];
  /** The bundled records, exactly as the site uses them today. Must be pure (no Supabase / next imports). */
  bundled: () => T[];
  /** Template for "Add new" (required fields pre-filled with placeholders). */
  blank: () => Partial<T>;
  /** Public URL of a record, or null if it has no page (sources). */
  publicPath: (record: T) => string | null;
  /** Label shown in admin lists. */
  titleOf: (record: T) => string;
  /** Optional secondary text in admin lists (category, state, …). */
  subtitleOf?: (record: T) => string;
  /** Returns an error message per invalid field, or {} when the record is valid to publish. */
  validate?: (record: T) => Record<string, string>;
}

/** What every stored record may carry in addition to its collection's own fields. */
export interface RecordCmsExtras {
  /** Per-record SEO overrides; anything unset falls back to today's computed metadata (src/lib/seo.ts / content.ts). */
  seo?: SeoFields;
}

export interface StoredRecordRow {
  collection: CollectionKey;
  id: string;
  data: Record<string, unknown> | null;
  draft: Record<string, unknown> | null;
  status: RecordStatus;
  updated_at: string | null;
  updated_by: string | null;
}

/*
Server runtime (src/lib/cms/records.ts, server-only, never throws; with no Supabase it returns bundled data):
  getCollection<T>(key): Promise<T[]>                  published + merged; hidden removed; new records appended; bundled order kept
  getRecordById<T>(key, id): Promise<T | null>         draft-aware (admin preview)
  getRecordIds(key): Promise<string[]>                 for generateStaticParams / sitemaps

Admin HTTP API (all require checkAdminAuth):
  GET    /api/admin/records                              -> { collections: { key, title, singular, count, edited }[] }
  GET    /api/admin/records/[collection]?q=&page=&size=&filter=   -> { items: { id, title, subtitle, publicPath, status, edited, hasDraft, isNew, updated_at }[], total }
  GET    /api/admin/records/[collection]/[id]            -> { definition:{key,title,singular,idField,sections}, bundled, row, merged, mergedDraft, isNew }
  PUT    /api/admin/records/[collection]/[id]            body { data, mode: 'draft'|'publish' }  (data = full record; server stores only the diff vs bundled)
  POST   /api/admin/records/[collection]                 body { data } -> creates a new record (id from data[idField]); 409 if id exists
  POST   /api/admin/records/[collection]/[id]/status     body { status: 'published'|'hidden' }
  POST   /api/admin/records/[collection]/[id]/discard    -> drops draft
  POST   /api/admin/records/[collection]/[id]/revert     -> deletes the stored row (back to bundled; deletes new records)
  GET    /api/admin/records/[collection]/[id]/versions   -> { versions }
  POST   /api/admin/records/[collection]/[id]/versions/[vid] -> restore into draft
  [id] is URL-encoded (article ids contain slashes).
Missing table / no Supabase -> writes return 503 { error: "Database not connected yet: add NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY, then run supabase/migrations/akashtalks_cms.sql" }.
*/
