// Reads the leads Google Sheet. Three interchangeable sources, best first:
//   1. service-account : GOOGLE_SERVICE_ACCOUNT_EMAIL + GOOGLE_PRIVATE_KEY + GOOGLE_SHEET_ID (private, all tabs)
//   2. apps-script     : GOOGLE_SHEETS_WEBHOOK_URL + LEADS_SYNC_TOKEN, with the doGet in docs/LEADS-SYNC.md (private, all tabs)
//   3. public-csv      : GOOGLE_SHEET_URL shared as "anyone with the link" or published as CSV (first tab only, not private)
// LEADS_SHEET_TABS (comma separated, optional) limits which tabs are read.
import { parseCsv, type SheetTab } from './sheet-parser';

export type SheetSourceKind = 'service-account' | 'apps-script' | 'public-csv';

export interface SheetSnapshot {
  source: SheetSourceKind;
  title: string | null;
  tabs: SheetTab[];
}

export interface SheetSource {
  readonly kind: SheetSourceKind;
  read(): Promise<SheetSnapshot>;
}

export class SheetSourceError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'SheetSourceError';
  }
}

const FETCH_TIMEOUT_MS = 25_000;

function wantedTabs(): string[] {
  return (process.env.LEADS_SHEET_TABS || '')
    .split(',')
    .map((t) => t.trim().toLowerCase())
    .filter(Boolean);
}

function filterTabs(tabs: SheetTab[]): SheetTab[] {
  const wanted = wantedTabs();
  return wanted.length ? tabs.filter((t) => wanted.includes(t.name.trim().toLowerCase())) : tabs;
}

/** Only Google over https, checked on every redirect hop, so a pasted link can't make the server call anything else. */
function isGoogleUrl(raw: string): boolean {
  try {
    const u = new URL(raw);
    const host = u.hostname.toLowerCase();
    return (
      u.protocol === 'https:' &&
      !u.username &&
      !u.password &&
      (host === 'docs.google.com' || host === 'script.google.com' || host.endsWith('.googleusercontent.com'))
    );
  } catch {
    return false;
  }
}

async function fetchText(url: string): Promise<{ status: number; type: string; text: string }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    let current = url;
    for (let hop = 0; hop < 5; hop++) {
      if (!isGoogleUrl(current)) throw new SheetSourceError('Only Google Sheets links are allowed.');
      const res = await fetch(current, { redirect: 'manual', cache: 'no-store', signal: controller.signal });
      const next = res.status >= 300 && res.status < 400 ? res.headers.get('location') : null;
      if (next) {
        current = new URL(next, current).toString();
        continue;
      }
      return { status: res.status, type: res.headers.get('content-type') || '', text: await res.text() };
    }
    throw new SheetSourceError('Google redirected too many times.');
  } catch (err) {
    if (err instanceof SheetSourceError) throw err;
    throw new SheetSourceError('Could not reach Google. Try again in a minute.');
  } finally {
    clearTimeout(timer);
  }
}

function cleanSpreadsheetId(input: string): string {
  const s = String(input ?? '').trim();
  const match = s.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  if (match) return match[1];
  return s.replace(/^https?:\/\/[^/]+\//, '').split(/[/?#&]/)[0].trim() || s;
}

class ServiceAccountSource implements SheetSource {
  readonly kind = 'service-account' as const;
  constructor(private email: string, private key: string, private sheetId: string) {}

  async read(): Promise<SheetSnapshot> {
    const cleanId = cleanSpreadsheetId(this.sheetId);
    const [{ GoogleSpreadsheet }, { JWT }] = await Promise.all([import('google-spreadsheet'), import('google-auth-library')]);
    const auth = new JWT({ email: this.email, key: this.key, scopes: ['https://www.googleapis.com/auth/spreadsheets.readonly'] });
    const doc = new GoogleSpreadsheet(cleanId, auth);
    try {
      await doc.loadInfo();
    } catch (err) {
      // Fallback: If Apps Script is also configured, try it seamlessly
      const webhook = process.env.GOOGLE_SHEETS_WEBHOOK_URL || '';
      const token = process.env.LEADS_SYNC_TOKEN || '';
      if (webhook && token) {
        try {
          const fallback = new AppsScriptSource(webhook, token);
          return await fallback.read();
        } catch {
          // Ignore fallback error and throw informative service account error below
        }
      }
      throw new SheetSourceError(
        `Google refused the service account (${err instanceof Error ? err.message : String(err)}). Sheet ID: "${cleanId}". Share that sheet with ${this.email} as Viewer, or check GOOGLE_SHEET_ID on Vercel.`,
      );
    }
    const sheets = filterTabs(doc.sheetsByIndex.map((s) => ({ name: s.title, rows: [] })));
    const tabs: SheetTab[] = [];
    for (const { name } of sheets) {
      const sheet = doc.sheetsByTitle[name];
      if (!sheet || sheet.rowCount === 0) continue;
      const rows = (await sheet.getCellsInRange(`A1:${columnLetter(sheet.columnCount)}${sheet.rowCount}`)) as unknown[][] | undefined;
      tabs.push({ name, rows: (rows ?? []).map((r) => r.map((c) => (c == null ? '' : String(c)))) });
    }
    return { source: this.kind, title: doc.title, tabs };
  }
}

function columnLetter(n: number): string {
  let s = '';
  let x = Math.max(1, n);
  while (x > 0) {
    const m = (x - 1) % 26;
    s = String.fromCharCode(65 + m) + s;
    x = Math.floor((x - 1) / 26);
  }
  return s;
}

class AppsScriptSource implements SheetSource {
  readonly kind = 'apps-script' as const;
  constructor(private url: string, private token: string) {}

  async read(): Promise<SheetSnapshot> {
    const u = new URL(this.url);
    u.searchParams.set('action', 'leads');
    u.searchParams.set('token', this.token);
    const res = await fetchText(u.toString());
    let body: { ok?: boolean; error?: string; title?: string; sheets?: { name?: string; rows?: unknown[][] }[] };
    try {
      body = JSON.parse(res.text);
    } catch {
      if (/doGet/.test(res.text)) {
        throw new SheetSourceError('The Apps Script has no doGet yet. Add it from docs/LEADS-SYNC.md and deploy a new version.');
      }
      throw new SheetSourceError(`The Apps Script did not return JSON (HTTP ${res.status}). Deploy a new version after adding doGet.`);
    }
    if (body.error === 'unauthorized') throw new SheetSourceError('The Apps Script rejected LEADS_SYNC_TOKEN. Use the same value in both places.');
    if (!Array.isArray(body.sheets)) throw new SheetSourceError(body.error || 'The Apps Script answered without sheet data.');
    const tabs = body.sheets.map((s) => ({
      name: String(s.name ?? 'Sheet'),
      rows: (s.rows ?? []).map((r) => (Array.isArray(r) ? r.map((c) => (c == null ? '' : String(c))) : [])),
    }));
    return { source: this.kind, title: body.title ?? null, tabs: filterTabs(tabs) };
  }
}

class PublicCsvSource implements SheetSource {
  readonly kind = 'public-csv' as const;
  constructor(private url: string) {}

  static exportUrl(input: string): string | null {
    const s = input.trim();
    if (!s) return null;
    if (/output=csv|format=csv/.test(s)) return isGoogleUrl(s) ? s : null;
    const id = s.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/)?.[1] ?? (/^[a-zA-Z0-9-_]{20,}$/.test(s) ? s : null);
    if (!id) return null;
    const gid = s.match(/[#&?]gid=(\d+)/)?.[1];
    return `https://docs.google.com/spreadsheets/d/${id}/export?format=csv${gid ? `&gid=${gid}` : ''}`;
  }

  async read(): Promise<SheetSnapshot> {
    const res = await fetchText(this.url);
    if (res.status >= 400 || /<!DOCTYPE html>|accounts\.google\.com/i.test(res.text.slice(0, 2000))) {
      throw new SheetSourceError('Google asked for a login. The sheet is not shared as "Anyone with the link can view".');
    }
    return { source: this.kind, title: null, tabs: [{ name: 'Sheet1', rows: parseCsv(res.text) }] };
  }
}

/** The configured source, or null with the reason when nothing usable is set. */
export function resolveSheetSource(): { source: SheetSource | null; reason: string } {
  const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL || '';
  const key = (process.env.GOOGLE_PRIVATE_KEY || '').split(String.raw`\n`).join('\n');
  const sheetId = process.env.GOOGLE_SHEET_ID || '';
  if (email && key && sheetId) return { source: new ServiceAccountSource(email, key, sheetId), reason: '' };

  const webhook = process.env.GOOGLE_SHEETS_WEBHOOK_URL || '';
  const token = process.env.LEADS_SYNC_TOKEN || '';
  if (webhook && token) return { source: new AppsScriptSource(webhook, token), reason: '' };

  const csv = PublicCsvSource.exportUrl(process.env.GOOGLE_SHEET_URL || '');
  if (csv) return { source: new PublicCsvSource(csv), reason: '' };

  return {
    source: null,
    reason: webhook
      ? 'Add LEADS_SYNC_TOKEN and the doGet function to your Apps Script (see docs/LEADS-SYNC.md).'
      : 'No Google Sheet is connected. See docs/LEADS-SYNC.md.',
  };
}

/** One-off read of a pasted sheet link (manual import). */
export function publicSheetSource(input: string): SheetSource | null {
  const url = PublicCsvSource.exportUrl(input);
  return url ? new PublicCsvSource(url) : null;
}
