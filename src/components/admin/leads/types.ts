import type { BTechQualification } from '@/lib/leads/qualification';

export const STATUSES = ['New', 'Contacted', 'Interested', 'Admitted', 'Closed'] as const;
export type Status = (typeof STATUSES)[number];

export interface Lead {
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
  status: Status;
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

export type LeadEdits = { notes?: string; caller?: string; btechQualification?: BTechQualification | null; mbaQualification?: BTechQualification | null };

export interface Facets {
  types: string[];
  colleges: string[];
  callers: string[];
  sources: string[];
  statusCounts: Record<string, number>;
}

export interface Stats {
  total: number;
  today: number;
  week: number;
  missing: number;
  removed: number;
  unassigned: number;
}

export interface ListResponse {
  items: Lead[];
  total: number;
  facets?: Facets;
  stats?: Stats;
  dbConnected: boolean;
  warning?: string;
  me?: { name: string; role: string; scope: 'all' | 'assigned'; canAdmin: boolean };
}

export interface SyncRun {
  id: number;
  started_at: string;
  finished_at: string | null;
  trigger: string | null;
  source: string | null;
  status: 'running' | 'ok' | 'error';
  rows_read: number;
  inserted: number;
  updated: number;
  linked: number;
  unchanged: number;
  skipped: number;
  missing: number;
  message: string | null;
}

export interface SyncStatus {
  configured: boolean;
  source: string | null;
  reason: string;
  runs: SyncRun[];
  migrationNeeded?: boolean;
}

export interface Filters {
  q: string;
  type: string;
  status: string;
  college: string;
  caller: string;
  source: string;
  sheet: string;
  from: string;
  to: string;
}

export const EMPTY_FILTERS: Filters = { q: '', type: '', status: '', college: '', caller: '', source: '', sheet: '', from: '', to: '' };

export const STATUS_STYLE: Record<Status, string> = {
  New: 'bg-adm-ice text-adm-royal border-adm-royal/20',
  Contacted: 'bg-sky-50 text-sky-700 border-sky-200',
  Interested: 'bg-amber-50 text-amber-700 border-amber-200',
  Admitted: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Closed: 'bg-gray-100 text-gray-600 border-gray-200',
};

export const SOURCE_LABEL: Record<string, string> = {
  website: 'Website',
  sheet: 'Google Sheet',
  import: 'Import',
};

const dateFmt = new Intl.DateTimeFormat('en-IN', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Asia/Kolkata',
});

export const fmtDate = (iso: string) => dateFmt.format(new Date(iso));

export function timeAgo(iso: string): string {
  const s = Math.max(0, Math.round((Date.now() - Date.parse(iso)) / 1000));
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  return `${Math.floor(s / 86400)} d ago`;
}

/** YYYY-MM-DD in IST, `offset` days ago. */
export function istDate(offset = 0): string {
  const d = new Date(Date.now() + 5.5 * 3600 * 1000 - offset * 86400000);
  return d.toISOString().slice(0, 10);
}

export const waLink = (phone: string) => `https://wa.me/91${phone.replace(/\D/g, '').slice(-10)}`;

export function formatLeadSummary(lead: Lead): string {
  return [
    `🎓 AkashTalks Lead Details`,
    `👤 Student: ${lead.full_name || 'Unnamed'}`,
    `📞 Phone: ${lead.phone || '-'}`,
    lead.email ? `✉️ Email: ${lead.email}` : null,
    lead.interested_college ? `🏛️ College: ${lead.interested_college}` : null,
    lead.lead_type ? `📋 Type: ${lead.lead_type}` : null,
    `📊 Status: ${lead.status}`,
    `👤 Assigned Caller: ${lead.caller || 'Unassigned'}`,
    `📅 Submitted: ${fmtDate(lead.created_at)}`,
    lead.notes ? `📝 Notes: ${lead.notes}` : null,
    lead.message ? `💬 Message: ${lead.message}` : null,
  ]
    .filter(Boolean)
    .join('\n');
}

export async function api<T>(url: string, init?: RequestInit): Promise<{ ok: boolean; status: number; body: T & { error?: string; message?: string } }> {
  const res = await fetch(url, { cache: 'no-store', ...init, headers: { 'Content-Type': 'application/json', ...init?.headers } });
  const body = await res.json().catch(() => ({}));
  return { ok: res.ok, status: res.status, body };
}
