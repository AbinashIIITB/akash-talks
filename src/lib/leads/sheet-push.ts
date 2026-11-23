// Sends admin leads that are not in the Google Sheet (the webhook was down when the student submitted,
// or the row was deleted from the sheet). Leads linked to a sheet row are never appended again.
import { supabaseAdmin } from '@/lib/supabase';
import { appendToGoogleSheet } from '@/lib/google-sheets';
import { CmsStoreError, assertReady } from '@/lib/cms/store';
import { leadsError } from './errors';
import type { LeadAttribution } from './attribution';

const PUSH_LIMIT = 100;
/** Don't re-send a lead pushed this recently: the next sync will link it to its new row. */
const REPUSH_AFTER_MS = 60 * 60 * 1000;

interface PushRow {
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
  utm: LeadAttribution | null;
  sync_key: string | null;
  pushed_to_sheet_at: string | null;
  created_at: string;
}

const COLUMNS = 'id, lead_type, first_name, last_name, full_name, phone, email, message, interested_college, source_page, utm, sync_key, pushed_to_sheet_at, created_at';
const ist = (iso: string) => new Date(iso).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });

async function pushOne(lead: PushRow): Promise<void> {
  const [first, ...rest] = (lead.full_name || '').split(/\s+/);
  await appendToGoogleSheet({
    leadId: lead.id,
    leadType: lead.lead_type || 'Contact Us',
    firstName: lead.first_name || first || 'Lead',
    lastName: lead.last_name || rest.join(' '),
    phone: lead.phone || '',
    email: lead.email || '',
    message: lead.message || '',
    interestedCollege: lead.interested_college || '',
    sourcePage: lead.source_page || undefined,
    utm: lead.utm || undefined,
    submittedAt: ist(lead.created_at),
  });
  const { error } = await supabaseAdmin
    .from('leads')
    .update({ in_sheet: true, pushed_to_sheet_at: new Date().toISOString() })
    .eq('id', lead.id);
  if (error) throw leadsError(error);
}

export async function pushLeadToSheet(id: string, force = false): Promise<void> {
  assertReady();
  const { data, error } = await supabaseAdmin.from('leads').select(COLUMNS).eq('id', id).maybeSingle();
  if (error) throw leadsError(error);
  if (!data) throw new CmsStoreError('not_found', 404, 'Lead not found');
  const lead = data as PushRow;
  if (lead.sync_key && !force) throw new CmsStoreError('conflict', 409, 'This lead is already in the Google Sheet.');
  await pushOne(lead);
}

/** Leads flagged "not in sheet" (failed webhook, or missing at the last full sync), max 100 per call. */
export async function pushMissingToSheet(): Promise<{ pushed: number; failed: number; remaining: boolean; errors: string[] }> {
  assertReady();
  const cutoff = new Date(Date.now() - REPUSH_AFTER_MS).toISOString();
  const { data, error } = await supabaseAdmin
    .from('leads')
    .select(COLUMNS)
    .is('sync_key', null)
    .eq('in_sheet', false)
    .or(`pushed_to_sheet_at.is.null,pushed_to_sheet_at.lt.${cutoff}`)
    .order('created_at', { ascending: true })
    .limit(PUSH_LIMIT + 1);
  if (error) throw leadsError(error);
  const rows = (data ?? []) as PushRow[];
  const batch = rows.slice(0, PUSH_LIMIT);
  let pushed = 0;
  const errors: string[] = [];
  for (const lead of batch) {
    try {
      await pushOne(lead);
      pushed++;
    } catch (err) {
      errors.push(`${lead.full_name || lead.phone}: ${err instanceof Error ? err.message : String(err)}`);
    }
  }
  return { pushed, failed: errors.length, remaining: rows.length > PUSH_LIMIT, errors: errors.slice(0, 10) };
}
