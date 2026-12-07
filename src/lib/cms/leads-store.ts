// Supabase storage for enquiries (table `leads`). Server-only (service-role client).
// Website forms insert here; the Google Sheet sync (src/lib/leads/*) keeps it in step with the sheet.
import { supabaseAdmin, isSupabaseConfigured } from '@/lib/supabase';
import { CmsStoreError, CMS_TABLE_MISSING_MESSAGE, assertReady } from './store';
import { leadsError } from '@/lib/leads/errors';
import { LEAD_STATUSES, type LeadStatus } from '@/lib/leads/sheet-parser';
import { extractLeadAttribution, extractLeadSourcePage, type LeadAttribution } from '@/lib/leads/attribution';
import { isBTechQualification, type BTechQualification } from '@/lib/leads/qualification';

export { LEAD_STATUSES, type LeadStatus };

export interface LeadInput {
  leadType: string;
  firstName: string;
  lastName?: string;
  phone: string;
  email?: string;
  message?: string;
  interestedCollege?: string;
  sourcePage?: string;
  utm?: LeadAttribution;
}

export interface LeadRow {
  id: string;
  lead_type: string | null;
  first_name: string | null;
  last_name: string | null;
  full_name: string | null;
  phone: string | null;
  email: string | null;
  message: string | null;
  interested_college: string | null;
  source_page: string | null;
  utm: Record<string, string> | null;
  status: LeadStatus;
  btech_qualification?: BTechQualification | null;
  mba_qualification?: BTechQualification | null;
  notes: string | null;
  caller: string | null;
  updated_by: string | null;
  source: string | null;
  in_sheet: boolean | null;
  sync_key: string | null;
  sheet_tab: string | null;
  sheet_row: number | null;
  sheet_data: { cells?: Record<string, string> } | null;
  last_synced_at: string | null;
  created_at: string;
  updated_at: string | null;
}

const LEAD_COLUMNS =
  'id, lead_type, first_name, last_name, full_name, phone, email, message, interested_college, source_page, utm, status, notes, caller, updated_by, source, in_sheet, sync_key, sheet_tab, sheet_row, sheet_data, last_synced_at, created_at, updated_at';

const LEAD_COLUMNS_WITH_QUALIFICATION = `${LEAD_COLUMNS}, btech_qualification`;

const LEAD_COLUMNS_WITH_BOTH_REVIEWS = `${LEAD_COLUMNS_WITH_QUALIFICATION}, mba_qualification`;

function missingQualificationColumn(error: { code?: string; message?: string } | null, column = "btech_qualification"): boolean {
  return !!error && ['42703', 'PGRST204'].includes(error.code ?? '') && (error.message ?? "").includes(column);
}

let warned = false;

export interface SaveLeadMeta {
  /** Same id is sent to the sheet ("Lead ID" column) so the sync can match exactly. */
  id: string;
  /** Same instant the sheet row is stamped with. */
  createdAt: Date;
}

/**
 * Best-effort insert of a submitted lead. No-op when Supabase is not configured; swallows "table missing"
 * (logged once) so the form keeps working before the SQL is run. Real failures reject so the route logs them.
 */
export async function saveLeadToSupabase(lead: LeadInput, request?: Request, body?: unknown, meta?: SaveLeadMeta): Promise<boolean> {
  if (!isSupabaseConfigured) return false;
  const sourcePage = lead.sourcePage || extractLeadSourcePage(request, body);
  const { error } = await supabaseAdmin.from('leads').insert({
    ...(meta ? { id: meta.id, created_at: meta.createdAt.toISOString() } : {}),
    lead_type: lead.leadType,
    first_name: lead.firstName,
    last_name: lead.lastName || null,
    full_name: [lead.firstName, lead.lastName].filter(Boolean).join(' ').trim() || null,
    phone: lead.phone,
    email: lead.email || null,
    message: lead.message || null,
    interested_college: lead.interestedCollege || null,
    source_page: sourcePage || null,
    utm: lead.utm || extractLeadAttribution(request, body),
  });
  if (error) {
    const e = leadsError(error);
    if (e.code === 'table_missing' || e.code === 'unavailable') {
      if (!warned) {
        warned = true;
        console.warn('[leads] not stored in Supabase:', e.message);
      }
      return false;
    }
    throw error;
  }
  return true;
}

/** After a website submission: remember whether the sheet webhook accepted it. Never throws. */
export async function markLeadSheetState(id: string, inSheet: boolean): Promise<void> {
  if (!isSupabaseConfigured) return;
  const patch = inSheet ? { in_sheet: true, pushed_to_sheet_at: new Date().toISOString() } : { in_sheet: false };
  const { error } = await supabaseAdmin.from('leads').update(patch).eq('id', id);
  if (error) console.warn('[leads] could not record sheet state:', error.message);
}

// ---------------------------------------------------------------- admin

export const SHEET_FILTERS = ['in', 'missing', 'removed'] as const;

export interface LeadQuery {
  q?: string;
  type?: string;
  status?: string;
  college?: string;
  caller?: string;
  source?: string;
  sheet?: string; // in | missing (never reached the sheet) | removed (was in the sheet, now gone)
  from?: string; // YYYY-MM-DD (inclusive, IST)
  to?: string; // YYYY-MM-DD (inclusive, IST)
  page?: number;
  size?: number;
}

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const clean = (s: string) => s.trim().replace(/[,()%*\\]/g, ' ').trim();

// The PostgREST builder's generics are too deep for tsc here, so filters are applied through a loose type.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function applyFilters(query: any, f: LeadQuery): any {
  let q = query;
  const term = clean(f.q ?? '');
  if (term) {
    const like = `%${term}%`;
    const digits = term.replace(/\D/g, '');
    const cols = ['full_name', 'phone', 'email', 'message', 'interested_college', 'notes', 'caller'].map((c) => `${c}.ilike.${like}`);
    if (digits.length >= 4) cols.push(`phone_norm.like.%${digits.slice(-10)}%`);
    q = q.or(cols.join(','));
  }
  if (f.type) q = q.eq('lead_type', f.type);
  if (f.status && (LEAD_STATUSES as readonly string[]).includes(f.status)) q = q.eq('status', f.status);
  if (f.source) q = q.eq('source', f.source);
  if (f.college) {
    const col = clean(f.college);
    if (col) q = q.ilike('interested_college', `%${col}%`);
  }
  if (f.caller) {
    const c = f.caller.trim();
    if (c.toLowerCase() === 'unassigned') q = q.is('caller', null);
    else if (c) q = q.eq('caller', c);
  }
  if (f.sheet === 'in') q = q.eq('in_sheet', true);
  else if (f.sheet === 'missing') q = q.eq('in_sheet', false).is('sync_key', null);
  else if (f.sheet === 'removed') q = q.eq('in_sheet', false).not('sync_key', 'is', null);
  if (f.from && DATE_RE.test(f.from)) q = q.gte('created_at', `${f.from}T00:00:00+05:30`);
  if (f.to && DATE_RE.test(f.to)) {
    const next = new Date(`${f.to}T00:00:00+05:30`);
    next.setUTCDate(next.getUTCDate() + 1);
    q = q.lt('created_at', next.toISOString());
  }
  return q;
}

export interface LeadFacets {
  types: string[];
  colleges: string[];
  callers: string[];
  sources: string[];
  statusCounts: Record<string, number>;
}

/** Status counts for one caller (the facets view counts every lead). */
export async function scopedStatusCounts(caller: string): Promise<Record<string, number>> {
  const entries = await Promise.all(
    LEAD_STATUSES.map(async (st) => {
      const { count, error } = await supabaseAdmin
        .from('leads')
        .select('id', { count: 'exact', head: true })
        .eq('caller', caller)
        .eq('status', st);
      if (error) throw leadsError(error);
      return [st, count ?? 0] as const;
    }),
  );
  return Object.fromEntries(entries);
}

export async function leadFacets(): Promise<LeadFacets> {
  const { data, error } = await supabaseAdmin.from('lead_facets').select('facet, value, n').limit(5000);
  if (error) throw leadsError(error);
  const rows = (data ?? []) as { facet: string; value: string; n: number }[];
  const values = (facet: string) =>
    rows
      .filter((r) => r.facet === facet && r.value)
      .sort((a, b) => b.n - a.n || a.value.localeCompare(b.value))
      .map((r) => r.value);
  const statusCounts: Record<string, number> = {};
  for (const r of rows) if (r.facet === 'status') statusCounts[r.value] = r.n;
  return { types: values('type'), colleges: values('college'), callers: values('caller'), sources: values('source'), statusCounts };
}

export interface LeadStats {
  total: number;
  today: number;
  week: number;
  missing: number;
  removed: number;
  unassigned: number;
}

function istDayStart(offsetDays = 0): string {
  const now = new Date(Date.now() + 5.5 * 3600 * 1000);
  now.setUTCHours(0, 0, 0, 0);
  now.setUTCDate(now.getUTCDate() - offsetDays);
  return new Date(now.getTime() - 5.5 * 3600 * 1000).toISOString();
}

/** `scopeCaller`: count only this caller's leads (team members limited to their assigned leads). */
export async function leadStats(scopeCaller?: string): Promise<LeadStats> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const count = async (build: (q: any) => any) => {
    const base = supabaseAdmin.from('leads').select('id', { count: 'exact', head: true });
    const { count: n, error } = await build(scopeCaller ? base.eq('caller', scopeCaller) : base);
    if (error) throw leadsError(error);
    return n ?? 0;
  };
  const [total, today, week, missing, removed, unassigned] = await Promise.all([
    count((q) => q),
    count((q) => q.gte('created_at', istDayStart(0))),
    count((q) => q.gte('created_at', istDayStart(6))),
    count((q) => q.eq('in_sheet', false).is('sync_key', null)),
    count((q) => q.eq('in_sheet', false).not('sync_key', 'is', null)),
    count((q) => q.is('caller', null).neq('status', 'Closed')),
  ]);
  return { total, today, week, missing, removed, unassigned };
}

export async function listLeads(f: LeadQuery): Promise<{ items: LeadRow[]; total: number }> {
  assertReady();
  const size = Math.min(200, Math.max(1, Math.floor(f.size ?? 25) || 25));
  const page = Math.max(1, Math.floor(f.page ?? 1) || 1);
  const query = (columns: string) => applyFilters(supabaseAdmin.from('leads').select(columns, { count: 'exact' }), f)
    .order('created_at', { ascending: false })
    .order('id', { ascending: false })
    .range((page - 1) * size, page * size - 1);
  let { data, error, count } = await query(LEAD_COLUMNS_WITH_BOTH_REVIEWS);
  if (missingQualificationColumn(error, "mba_qualification")) ({ data, error, count } = await query(LEAD_COLUMNS_WITH_QUALIFICATION));
  if (missingQualificationColumn(error)) ({ data, error, count } = await query(LEAD_COLUMNS));
  if (error) throw leadsError(error);
  return { items: (data ?? []) as LeadRow[], total: count ?? 0 };
}

/** Every lead matching the filters (up to 50,000), newest first, for CSV export. */
export async function exportLeads(f: LeadQuery): Promise<LeadRow[]> {
  assertReady();
  const out: LeadRow[] = [];
  for (let from = 0; from < 50000; from += 1000) {
    const { data, error } = await applyFilters(supabaseAdmin.from('leads').select(LEAD_COLUMNS), f)
      .order('created_at', { ascending: false })
      .order('id', { ascending: false })
      .range(from, from + 999);
    if (error) throw leadsError(error);
    const batch = (data ?? []) as LeadRow[];
    out.push(...batch);
    if (batch.length < 1000) break;
  }
  return out;
}

export interface LeadPatch {
  status?: unknown;
  notes?: unknown;
  caller?: unknown;
  btechQualification?: unknown;
  mbaQualification?: unknown;
}

function buildPatch(patch: LeadPatch): Record<string, unknown> {
  const update: Record<string, unknown> = {};
  if (patch.status !== undefined) {
    if (typeof patch.status !== 'string' || !(LEAD_STATUSES as readonly string[]).includes(patch.status)) {
      throw new CmsStoreError('bad_request', 400, `status must be one of ${LEAD_STATUSES.join(', ')}`);
    }
    update.status = patch.status;
  }
  if (patch.notes !== undefined) {
    if (typeof patch.notes !== 'string' || patch.notes.length > 5000) {
      throw new CmsStoreError('bad_request', 400, 'notes must be text of 5000 characters or fewer');
    }
    update.notes = patch.notes;
  }
  if (patch.caller !== undefined) {
    if (typeof patch.caller !== 'string' || patch.caller.length > 200) {
      throw new CmsStoreError('bad_request', 400, 'caller must be text of 200 characters or fewer');
    }
    update.caller = patch.caller.trim() || null;
  }
  if (patch.btechQualification !== undefined) {
    if (patch.btechQualification !== null && !isBTechQualification(patch.btechQualification)) {
      throw new CmsStoreError('bad_request', 400, 'Unknown B.Tech qualification');
    }
    update.btech_qualification = patch.btechQualification;
  }
  if (patch.mbaQualification !== undefined) {
    if (patch.mbaQualification !== null && !isBTechQualification(patch.mbaQualification)) {
      throw new CmsStoreError('bad_request', 400, 'Unknown MBA qualification');
    }
    update.mba_qualification = patch.mbaQualification;
  }
  if (Object.keys(update).length === 0) throw new CmsStoreError('bad_request', 400, 'Nothing to update');
  return update;
}

export interface LeadActor {
  name: string;
  /** Set for team members who may only touch leads assigned to them. */
  scopeCaller?: string;
}

export async function updateLead(id: string, patch: LeadPatch, actor?: LeadActor): Promise<LeadRow> {
  assertReady();
  const update = { ...buildPatch(patch), updated_by: actor?.name ?? null };
  const query = (columns: string) => {
    const q = supabaseAdmin.from('leads').update(update).eq('id', id);
    return (actor?.scopeCaller ? q.eq('caller', actor.scopeCaller) : q).select(columns).maybeSingle()
      .overrideTypes<LeadRow, { merge: false }>();
  };
  let { data, error } = await query(LEAD_COLUMNS_WITH_BOTH_REVIEWS);
  if (missingQualificationColumn(error, "mba_qualification")) {
    if (patch.mbaQualification !== undefined) {
      throw new CmsStoreError('unavailable', 503, 'MBA qualification requires the CRM migration.');
    }
    ({ data, error } = await query(LEAD_COLUMNS_WITH_QUALIFICATION));
  }
  if (missingQualificationColumn(error)) {
    if (patch.btechQualification !== undefined) {
      throw new CmsStoreError('unavailable', 503, 'B.Tech qualification requires the 20261124_lead_btech_qualification.sql migration.');
    }
    ({ data, error } = await query(LEAD_COLUMNS));
  }
  if (error) throw leadsError(error);
  if (!data) throw new CmsStoreError('not_found', 404, 'Lead not found');
  return data;
}

/** Same change to many leads (bulk status / caller). */
export async function updateLeads(ids: string[], patch: LeadPatch, actor?: LeadActor): Promise<number> {
  assertReady();
  if (patch.btechQualification !== undefined || patch.mbaQualification !== undefined) throw new CmsStoreError('bad_request', 400, 'Review qualification on each enquiry individually');
  if (ids.length === 0 || ids.length > 500) throw new CmsStoreError('bad_request', 400, 'Select between 1 and 500 leads');
  let q = supabaseAdmin.from('leads').update({ ...buildPatch(patch), updated_by: actor?.name ?? null }).in('id', ids);
  if (actor?.scopeCaller) q = q.eq('caller', actor.scopeCaller);
  const { data, error } = await q.select('id');
  if (error) throw leadsError(error);
  return data?.length ?? 0;
}

export async function deleteLeads(ids: string[]): Promise<number> {
  assertReady();
  if (ids.length === 0 || ids.length > 500) throw new CmsStoreError('bad_request', 400, 'Select between 1 and 500 leads');
  const { data, error } = await supabaseAdmin.from('leads').delete().in('id', ids).select('id');
  if (error) throw leadsError(error);
  return data?.length ?? 0;
}

export { CMS_TABLE_MISSING_MESSAGE };

const CSV_COLUMNS: [string, string, (r: LeadRow) => unknown][] = [
  ['created_at', 'Submitted at', (r) => r.created_at],
  ['lead_type', 'Type', (r) => r.lead_type],
  ['status', 'Status', (r) => r.status],
  ['full_name', 'Name', (r) => r.full_name],
  ['phone', 'Phone', (r) => r.phone],
  ['email', 'Email', (r) => r.email],
  ['interested_college', 'Interested college', (r) => r.interested_college],
  ['caller', 'Assigned Caller', (r) => r.caller],
  ['message', 'Message', (r) => r.message],
  ['notes', 'Notes', (r) => r.notes],
  ['updated_by', 'Last changed by', (r) => r.updated_by],
  ['source', 'Source', (r) => r.source],
  ['in_sheet', 'In Google Sheet', (r) => (r.in_sheet === null ? '' : r.in_sheet ? 'Yes' : 'No')],
  ['sheet_tab', 'Sheet tab', (r) => r.sheet_tab],
  ['sheet_row', 'Sheet row', (r) => r.sheet_row],
  ['source_page', 'Source page', (r) => r.source_page],
  ['utm', 'UTM', (r) => (r.utm && Object.keys(r.utm).length ? r.utm : '')],
  ['id', 'ID', (r) => r.id],
];

function csvCell(value: unknown): string {
  let text = value === null || value === undefined ? '' : typeof value === 'object' ? JSON.stringify(value) : String(value);
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`; // spreadsheet formula injection guard
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function leadsToCsv(rows: LeadRow[]): string {
  const head = CSV_COLUMNS.map(([, label]) => label).join(',');
  const body = rows.map((r) => CSV_COLUMNS.map(([, , get]) => csvCell(get(r))).join(','));
  return `﻿${[head, ...body].join('\r\n')}\r\n`;
}
