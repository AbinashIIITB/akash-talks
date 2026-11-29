// Merges parsed sheet rows into the `leads` table without duplicates.
// Match order per row: Lead ID column -> sync_key -> an unlinked website lead with the same phone
// submitted (or pushed to the sheet) within MATCH_WINDOW_MS. Unmatched rows are inserted.
// Sheet values win for contact fields when non-empty; status / notes / caller only change when the
// sheet's own cell changed since the last sync, so edits made in the admin are not overwritten.
import { supabaseAdmin } from '@/lib/supabase';
import { leadsError } from './errors';
import { extractLeadAttribution, extractLeadSourcePage, type LeadAttribution } from './attribution';
import type { LeadStatus, ParsedSheetLead, ParseResult } from './sheet-parser';

const MATCH_WINDOW_MS = 15 * 60 * 1000;
const PAGE = 1000;
const INSERT_BATCH = 200;
const UPDATE_CONCURRENCY = 8;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export interface MergeOptions {
  leadSource: 'sheet' | 'import';
  /** Full read of the sheet: flag leads that are no longer in it. Off for partial imports. */
  markMissing: boolean;
}

export interface MergeResult {
  rowsRead: number;
  inserted: number;
  updated: number;
  linked: number;
  unchanged: number;
  skipped: number;
  missing: number;
  errors: string[];
}

interface IndexRow {
  id: string;
  sync_key: string | null;
  phone_norm: string | null;
  source: string | null;
  created_at: string;
  pushed_to_sheet_at: string | null;
  sheet_hash: string | null;
  in_sheet: boolean | null;
}

interface FullRow extends IndexRow {
  status: LeadStatus;
  notes: string | null;
  caller: string | null;
  sheet_data: { workflow?: ParsedSheetLead['workflow'] } | null;
  source_page: string | null;
  utm: LeadAttribution | null;
}

type Patch = Record<string, unknown>;

async function loadIndex(): Promise<IndexRow[]> {
  const out: IndexRow[] = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await supabaseAdmin
      .from('leads')
      .select('id, sync_key, phone_norm, source, created_at, pushed_to_sheet_at, sheet_hash, in_sheet')
      .order('created_at', { ascending: true })
      .range(from, from + PAGE - 1);
    if (error) throw leadsError(error);
    out.push(...((data ?? []) as IndexRow[]));
    if (!data || data.length < PAGE) return out;
  }
}

async function loadFull(ids: string[]): Promise<Map<string, FullRow>> {
  const map = new Map<string, FullRow>();
  for (let i = 0; i < ids.length; i += 100) {
    const { data, error } = await supabaseAdmin
      .from('leads')
      .select('id, sync_key, phone_norm, source, created_at, pushed_to_sheet_at, sheet_hash, in_sheet, status, notes, caller, sheet_data, source_page, utm')
      .in('id', ids.slice(i, i + 100));
    if (error) throw leadsError(error);
    for (const r of (data ?? []) as FullRow[]) map.set(r.id, r);
  }
  return map;
}

function sheetFields(p: ParsedSheetLead): Patch {
  const patch: Patch = {
    sync_key: p.syncKey,
    sheet_hash: p.hash,
    sheet_tab: p.tab,
    sheet_row: p.row,
    sheet_data: {
      cells: p.data,
      workflow: p.workflow,
      ...(p.leadId && UUID_RE.test(p.leadId) ? { receiptId: p.leadId.toLowerCase() } : {}),
    },
    in_sheet: true,
    last_synced_at: new Date().toISOString(),
  };
  const set = (col: string, v: string | null) => {
    if (v) patch[col] = v;
  };
  set('lead_type', p.leadType);
  set('first_name', p.firstName === 'Unnamed lead' ? null : p.firstName);
  set('last_name', p.lastName);
  set('full_name', p.fullName === 'Unnamed lead' ? null : p.fullName);
  set('email', p.email);
  set('message', p.message);
  set('interested_college', p.college);
  return patch;
}

function workflowPatch(p: ParsedSheetLead, prev: FullRow | undefined): Patch {
  const before = prev?.sheet_data?.workflow;
  const patch: Patch = {};
  if (!before) {
    // First time this lead meets its sheet row: take whatever the sheet already says.
    if (p.status) patch.status = p.status;
    if (p.notes) patch.notes = p.notes;
    if (p.caller) patch.caller = p.caller;
    return patch;
  }
  if (p.workflow.status !== before.status && p.status) patch.status = p.status;
  if (p.workflow.notes !== before.notes) patch.notes = p.notes;
  if (p.workflow.caller !== before.caller) patch.caller = p.caller;
  return patch;
}

function sheetAttributionPatch(p: ParsedSheetLead, current?: FullRow): Patch {
  let sourcePage = '';
  let attribution: LeadAttribution = {};
  for (const [name, value] of Object.entries(p.data)) {
    const header = name.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (header === 'sourcepage' && /^\/(?!\/)/.test(value)) {
      sourcePage = extractLeadSourcePage(undefined, { sourcePage: value });
    }
    if ((header === 'utm' || header === 'attribution') && value.length <= 8192) {
      try {
        const parsed: unknown = JSON.parse(value);
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          const utm = parsed as Record<string, unknown>;
          attribution = { ...extractLeadAttribution(undefined, { utm, guidePath: utm.guide_path }), ...attribution };
        }
      } catch {
        // Older or manually edited cells can contain non-JSON text.
      }
    }
  }
  const patch: Patch = {};
  if (sourcePage && !current?.source_page) patch.source_page = sourcePage;
  const existing = current?.utm ?? {};
  const missing = Object.fromEntries(Object.entries(attribution).filter(([key]) => !existing[key as keyof LeadAttribution]));
  if (Object.keys(missing).length) patch.utm = { ...existing, ...missing };
  return patch;
}

function insertRow(p: ParsedSheetLead, leadSource: MergeOptions['leadSource']): Patch {
  return {
    ...sheetFields(p),
    ...sheetAttributionPatch(p),
    source: leadSource,
    lead_type: p.leadType || 'Google Sheet',
    first_name: p.firstName,
    full_name: p.fullName,
    phone: p.phone,
    status: p.status ?? 'New',
    notes: p.notes,
    caller: p.caller,
    ...(p.createdAt ? { created_at: p.createdAt } : {}),
  };
}

async function inChunks<T>(items: T[], size: number, fn: (item: T) => Promise<void>): Promise<void> {
  for (let i = 0; i < items.length; i += size) await Promise.all(items.slice(i, i + size).map(fn));
}

class Matcher {
  private byKey = new Map<string, IndexRow>();
  private byId = new Map<string, IndexRow>();
  private unlinkedByPhone = new Map<string, IndexRow[]>();
  readonly matched = new Set<string>();

  constructor(rows: IndexRow[]) {
    for (const r of rows) {
      this.byId.set(r.id, r);
      if (r.sync_key) this.byKey.set(r.sync_key, r);
      else if (r.phone_norm) {
        const list = this.unlinkedByPhone.get(r.phone_norm) ?? [];
        list.push(r);
        this.unlinkedByPhone.set(r.phone_norm, list);
      }
    }
  }

  find(p: ParsedSheetLead): { row: IndexRow; how: 'key' | 'link' } | null {
    if (p.leadId && UUID_RE.test(p.leadId)) {
      const r = this.byId.get(p.leadId);
      if (r && !this.matched.has(r.id) && (!r.sync_key || r.sync_key === p.syncKey)) return this.take(r, r.sync_key ? 'key' : 'link');
    }
    const keyed = this.byKey.get(p.syncKey);
    if (keyed && !this.matched.has(keyed.id)) return this.take(keyed, 'key');
    if (!p.createdAt) return null;

    const at = Date.parse(p.createdAt);
    let best: IndexRow | null = null;
    let bestGap = Infinity;
    for (const r of this.unlinkedByPhone.get(p.phone10) ?? []) {
      if (this.matched.has(r.id)) continue;
      const gaps = [r.created_at, r.pushed_to_sheet_at].filter(Boolean).map((t) => Math.abs(Date.parse(t!) - at));
      const gap = Math.min(...gaps);
      if (gap <= MATCH_WINDOW_MS && gap < bestGap) {
        best = r;
        bestGap = gap;
      }
    }
    return best ? this.take(best, 'link') : null;
  }

  private take(row: IndexRow, how: 'key' | 'link') {
    this.matched.add(row.id);
    return { row, how };
  }
}

export async function mergeSheetLeads(parsed: ParseResult, opts: MergeOptions): Promise<MergeResult> {
  const result: MergeResult = {
    rowsRead: parsed.rowsRead,
    inserted: 0,
    updated: 0,
    linked: 0,
    unchanged: 0,
    skipped: parsed.skipped,
    missing: 0,
    errors: [],
  };
  const index = await loadIndex();
  if (opts.markMissing && parsed.leads.length === 0 && index.some((r) => r.sync_key)) {
    throw new Error('The sheet returned no lead rows. Nothing was changed. Check the tab names and the header row.');
  }

  const matcher = new Matcher(index);
  const inserts: ParsedSheetLead[] = [];
  const changed: { p: ParsedSheetLead; row: IndexRow; how: 'key' | 'link' }[] = [];
  const confirmInSheet: string[] = [];

  for (const p of parsed.leads) {
    const hit = matcher.find(p);
    if (!hit) inserts.push(p);
    else if (hit.how === 'key' && hit.row.sheet_hash === p.hash) {
      result.unchanged++;
      if (hit.row.in_sheet !== true) confirmInSheet.push(hit.row.id);
    } else changed.push({ p, ...hit });
  }

  for (let i = 0; i < inserts.length; i += INSERT_BATCH) {
    const batch = inserts.slice(i, i + INSERT_BATCH).map((p) => insertRow(p, opts.leadSource));
    const { data, error } = await supabaseAdmin
      .from('leads')
      .upsert(batch, { onConflict: 'sync_key', ignoreDuplicates: true, defaultToNull: false })
      .select('id');
    if (error) throw leadsError(error);
    result.inserted += data?.length ?? 0;
  }

  const full = await loadFull(changed.map((c) => c.row.id));
  await inChunks(changed, UPDATE_CONCURRENCY, async ({ p, row, how }) => {
    const existing = full.get(row.id);
    const patch = { ...sheetFields(p), ...workflowPatch(p, existing), ...sheetAttributionPatch(p, existing) };
    const { error } = await supabaseAdmin.from('leads').update(patch).eq('id', row.id);
    if (error) {
      result.errors.push(`Row ${p.row} (${p.tab}): ${error.message}`);
      return;
    }
    if (how === 'link') result.linked++;
    else result.updated++;
  });

  for (let i = 0; i < confirmInSheet.length; i += 200) {
    const { error } = await supabaseAdmin.from('leads').update({ in_sheet: true }).in('id', confirmInSheet.slice(i, i + 200));
    if (error) throw leadsError(error);
  }

  if (opts.markMissing) {
    const graceCutoff = Date.now() - MATCH_WINDOW_MS;
    const missing = index
      .filter((r) => !matcher.matched.has(r.id))
      .filter((r) => r.sync_key || Date.parse(r.created_at) < graceCutoff);
    result.missing = missing.length;
    const flip = missing.filter((r) => r.in_sheet !== false).map((r) => r.id);
    for (let i = 0; i < flip.length; i += 200) {
      const { error } = await supabaseAdmin.from('leads').update({ in_sheet: false }).in('id', flip.slice(i, i + 200));
      if (error) throw leadsError(error);
    }
  }
  return result;
}
