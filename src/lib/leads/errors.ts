import { CmsStoreError, toStoreError } from '@/lib/cms/store';

export const LEADS_MIGRATION_MESSAGE =
  'Leads sync tables are missing: run supabase/migrations/20261118_leads_sheet_sync.sql in the Supabase SQL editor.';

interface DbError {
  code?: string;
  message?: string;
}

/** Like toStoreError, but points at the leads migration when its columns/tables are missing. */
export function leadsError(err: unknown): CmsStoreError {
  if (err instanceof CmsStoreError) return err;
  const e = (err ?? {}) as DbError;
  const msg = typeof e.message === 'string' ? e.message : '';
  if (
    e.code === '42703' ||
    e.code === 'PGRST204' ||
    /lead_sync_runs|lead_facets|sync_key|sheet_hash|in_sheet|phone_norm|pushed_to_sheet_at|'caller' column/i.test(msg)
  ) {
    return new CmsStoreError('table_missing', 503, LEADS_MIGRATION_MESSAGE);
  }
  if (e.code === '23505') return new CmsStoreError('conflict', 409, msg || 'Duplicate lead');
  return toStoreError(err);
}
