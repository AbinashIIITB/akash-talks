// Pure parsing of Google Sheet rows into leads. No imports: unit-tested directly (tests/leads-sheet.test.mjs).

export const LEAD_STATUSES = ['New', 'Contacted', 'Interested', 'Admitted', 'Closed'] as const;
export type LeadStatus = (typeof LEAD_STATUSES)[number];

export type SheetCell = string | number | boolean | null | undefined;

export interface SheetTab {
  name: string;
  rows: SheetCell[][];
}

export interface ParsedSheetLead {
  syncKey: string;
  hash: string;
  tab: string;
  row: number; // 1-based sheet row
  phone: string;
  phone10: string;
  leadId: string | null;
  leadType: string | null;
  firstName: string;
  lastName: string | null;
  fullName: string;
  email: string | null;
  message: string | null;
  college: string | null;
  createdAt: string | null; // ISO, null when the row has no readable date
  status: LeadStatus | null;
  notes: string | null;
  caller: string | null;
  /** Every non-empty cell keyed by its header, so the admin can show columns we don't map. */
  data: Record<string, string>;
  /** Raw values of the columns the admin can also edit; used to detect sheet-side changes. */
  workflow: { status: string; notes: string; caller: string };
}

export interface ParseResult {
  leads: ParsedSheetLead[];
  skipped: number;
  rowsRead: number;
}

type FieldKey =
  | 'phone' | 'leadId' | 'firstName' | 'lastName' | 'fullName' | 'email' | 'message' | 'college'
  | 'leadType' | 'date' | 'status' | 'notes' | 'caller' | 'completed';

const LEAD_ID_ALIASES = ['leadid', 'akashtalksid', 'refid', 'referenceid', 'id'];

// Ordered by priority: earlier fields claim a column first. Exact matches beat partial ones.
const ALIASES: [FieldKey, string[]][] = [
  ['leadId', LEAD_ID_ALIASES],
  ['phone', ['phone', 'phonenumber', 'phoneno', 'mobile', 'mobilenumber', 'mobileno', 'contactnumber', 'contactno', 'whatsapp', 'whatsappnumber', 'number', 'contact']],
  ['firstName', ['firstname', 'fname', 'first']],
  ['lastName', ['lastname', 'lname', 'surname', 'last']],
  ['fullName', ['fullname', 'name', 'studentname', 'candidatename', 'student', 'leadname']],
  ['email', ['email', 'emailaddress', 'emailid', 'mail']],
  ['college', ['interestedcollege', 'intrestedcollege', 'college', 'collegename', 'preferredcollege', 'institute']],
  ['leadType', ['leadtype', 'type', 'formtype', 'form', 'leadsource', 'source']],
  ['date', ['submittedat', 'submitted', 'timestamp', 'datetime', 'date', 'createdat', 'receivedat', 'time']],
  ['caller', ['caller', 'callername', 'assignedto', 'assigned', 'counsellor', 'counselor', 'executive', 'agent', 'calledby', 'owner']],
  ['status', ['callstatus', 'leadstatus', 'status', 'stage', 'disposition']],
  ['notes', ['remarks', 'remark', 'notes', 'note', 'followup', 'followupnotes', 'feedback']],
  ['message', ['message', 'query', 'enquiry', 'question', 'comments', 'comment', 'requirement']],
  ['completed', ['completed', 'done']],
];

const norm = (v: SheetCell) => String(v ?? '').toLowerCase().replace(/[^a-z0-9]/g, '');
const cell = (v: SheetCell) => String(v ?? '').trim();
const digits = (v: string) => v.replace(/\D/g, '');

export function phone10(raw: string): string {
  return digits(raw).slice(-10);
}

/** Small stable string hash (cyrb53). Enough to detect a changed row. */
export function hashString(str: string): string {
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
}

/** CSV with quoted fields, escaped quotes and CRLF. */
export function parseCsv(text: string): string[][] {
  const out: string[][] = [];
  let row: string[] = [];
  let curr = '';
  let quoted = false;
  const src = text.replace(/^﻿/, '');
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (quoted) {
      if (ch === '"' && src[i + 1] === '"') {
        curr += '"';
        i++;
      } else if (ch === '"') quoted = false;
      else curr += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ',') {
      row.push(curr);
      curr = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && src[i + 1] === '\n') i++;
      row.push(curr);
      out.push(row);
      row = [];
      curr = '';
    } else curr += ch;
  }
  if (curr.length > 0 || row.length > 0) {
    row.push(curr);
    out.push(row);
  }
  return out;
}

const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;
const MONTHS: Record<string, number> = { jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11 };

function istToIso(y: number, mo: number, d: number, h: number, mi: number, s: number): string | null {
  if (mo < 0 || mo > 11 || d < 1 || d > 31 || h > 23 || mi > 59 || s > 59) return null;
  const t = Date.UTC(y, mo, d, h, mi, s) - IST_OFFSET_MS;
  return Number.isNaN(t) ? null : new Date(t).toISOString();
}

function to24h(hour: number, ampm: string | undefined): number {
  const ap = ampm?.toLowerCase();
  if (ap === 'pm' && hour < 12) return hour + 12;
  if (ap === 'am' && hour === 12) return 0;
  return hour;
}

/**
 * Sheet date cell -> ISO string, or null when unreadable. Times without a zone are IST.
 * Handles "15/11/2026, 6:21:28 pm", "15-11-2026 18:21", "2026-11-15 18:21:28", full ISO, "15 Nov 2026 6:21 PM".
 */
export function parseSheetDate(raw: string): string | null {
  const s = raw.trim();
  if (!s) return null;
  if (/^\d{4}-\d{2}-\d{2}T.*(Z|[+-]\d{2}:?\d{2})$/i.test(s)) {
    const t = Date.parse(s);
    return Number.isNaN(t) ? null : new Date(t).toISOString();
  }
  let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})(?:[T ,]+(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(am|pm)?)?/i);
  if (m) return istToIso(+m[1], +m[2] - 1, +m[3], to24h(+(m[4] ?? 0), m[7]), +(m[5] ?? 0), +(m[6] ?? 0));
  m = s.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{2,4})(?:[,\s]+(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(am|pm)?)?/i);
  if (m) {
    const year = m[3].length === 2 ? 2000 + +m[3] : +m[3];
    let day = +m[1];
    let month = +m[2];
    if (month > 12 && day <= 12) [day, month] = [month, day]; // US-style sheet locale
    return istToIso(year, month - 1, day, to24h(+(m[4] ?? 0), m[7]), +(m[5] ?? 0), +(m[6] ?? 0));
  }
  m = s.match(/^(\d{1,2})[\s-]([a-z]{3})[a-z]*[\s-,]+(\d{4})(?:[,\s]+(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(am|pm)?)?/i);
  if (m && MONTHS[m[2].toLowerCase()] !== undefined) {
    return istToIso(+m[3], MONTHS[m[2].toLowerCase()], +m[1], to24h(+(m[4] ?? 0), m[7]), +(m[5] ?? 0), +(m[6] ?? 0));
  }
  return null;
}

/** Free-text call status from the sheet -> admin status. Order matters ("not interested" before "interested"). */
export function mapStatus(raw: string): LeadStatus | null {
  const s = raw.trim().toLowerCase();
  if (!s) return null;
  const exact = LEAD_STATUSES.find((x) => x.toLowerCase() === s);
  if (exact) return exact;
  if (/not\s*interest|close|drop|junk|wrong|invalid|false|fake|spam|lost|reject|cancel|repeat|duplicate/.test(s)) return 'Closed';
  if (/admit|enrol|convert|paid|booked|joined/.test(s)) return 'Admitted';
  if (/interest|hot|warm|callback|call back|visit/.test(s)) return 'Interested';
  if (/dnp|not\s*reach|unreach|switch|busy|ring|no answer|contacted|called|call|spoke|followed|follow\s*up/.test(s)) return 'Contacted';
  if (/new|fresh|pending|open/.test(s)) return 'New';
  return null;
}

type ColumnMap = Partial<Record<FieldKey, number>>;

function mapHeader(header: SheetCell[]): ColumnMap {
  const names = header.map(norm);
  const claimed = new Set<number>();
  const map: ColumnMap = {};
  const claim = (field: FieldKey, idx: number) => {
    map[field] = idx;
    claimed.add(idx);
  };
  for (const [field, aliases] of ALIASES) {
    const preferredLeadId = field === 'leadId' ? names.findIndex((n) => n === 'leadid') : -1;
    const exact = preferredLeadId >= 0 ? preferredLeadId : names.findIndex((n, i) => !claimed.has(i) && aliases.includes(n));
    if (exact !== -1) {
      claim(field, exact);
      continue;
    }
    const partial = names.findIndex(
      (n, i) => !claimed.has(i) && n.length > 0 && aliases.some((a) => a.length >= 5 && n.includes(a)),
    );
    if (partial !== -1) claim(field, partial);
  }
  return map;
}

const isBool = (v: string) => /^(true|false)$/i.test(v);
/** Cells a person typed (checkbox TRUE/FALSE don't count). */
const meaningful = (row: SheetCell[]) => row.map(cell).filter((v) => v && !isBool(v));
const MOBILE_RE = /(?:\+?91[\s-]?)?([6-9]\d{9})(?!\d)/;

/** A header row names a phone column plus at least one other known field, and holds no phone number itself. */
function isHeaderRow(row: SheetCell[]): boolean {
  if (row.some((c) => digits(cell(c)).length >= 7)) return false;
  const map = mapHeader(row);
  return map.phone !== undefined && Object.keys(map).length >= 2;
}

function headerLabels(header: SheetCell[]): string[] {
  const seen = new Map<string, number>();
  return header.map((h, i) => {
    const base = cell(h) || `Column ${i + 1}`;
    const n = (seen.get(base) ?? 0) + 1;
    seen.set(base, n);
    return n > 1 ? `${base} (${n})` : base;
  });
}

function splitName(full: string): { first: string; last: string | null } {
  const parts = full.split(/\s+/).filter(Boolean);
  return { first: parts[0] ?? full, last: parts.slice(1).join(' ') || null };
}

function isTruthy(v: string): boolean {
  return /^(true|yes|y|1|done|✓|✔)$/i.test(v.trim());
}

/**
 * Parses every tab. A tab without a recognisable header is ignored. A header row may repeat
 * mid-sheet (new batch with new columns): columns are re-mapped from that row on.
 */
export function parseSheetTabs(tabs: SheetTab[]): ParseResult {
  const leads: ParsedSheetLead[] = [];
  const keyCount = new Map<string, number>();
  let skipped = 0;
  let rowsRead = 0;

  for (const tab of tabs) {
    let map: ColumnMap | null = null;
    let labels: string[] = [];
    for (let r = 0; r < tab.rows.length; r++) {
      const row = tab.rows[r] ?? [];
      if (isHeaderRow(row)) {
        map = mapHeader(row);
        labels = headerLabels(row);
        continue;
      }
      if (!map) continue;
      const typed = meaningful(row);
      if (typed.length < 2 && !typed.some((v) => digits(v).length >= 7)) continue; // blank, checkbox-only or banner row
      rowsRead++;

      const get = (f: FieldKey) => (map![f] !== undefined ? cell(row[map![f]!]) : '');
      let rawPhone = get('phone');
      let fullName = get('fullName');
      let firstName = get('firstName');
      let lastName: string | null = get('lastName') || null;

      // Number typed into a name box: use it as the phone and drop it from the name.
      if (phone10(rawPhone).length < 10) {
        for (const f of ['firstName', 'lastName', 'fullName'] as const) {
          const hit = get(f).match(MOBILE_RE);
          if (!hit) continue;
          rawPhone = hit[1];
          const rest = get(f).replace(hit[0], '').trim();
          if (f === 'firstName') firstName = rest;
          else if (f === 'lastName') lastName = rest || null;
          else fullName = rest;
          break;
        }
      }
      const p10 = phone10(rawPhone);
      const validPhone = p10.length === 10;
      if (!validPhone && !rawPhone && !fullName && !firstName) {
        skipped++;
        continue;
      }
      if (!fullName && firstName) fullName = [firstName, lastName].filter(Boolean).join(' ');
      else if (fullName && !firstName) ({ first: firstName, last: lastName } = splitName(fullName));
      if (!fullName) {
        fullName = 'Unnamed lead';
        firstName = fullName;
      }

      const createdAt = parseSheetDate(get('date'));
      const statusRaw = get('status');
      const notesRaw = get('notes');
      const callerRaw = get('caller');
      const completed = isTruthy(get('completed'));
      const status = mapStatus(statusRaw) ?? (completed ? 'Contacted' : null);

      const data: Record<string, string> = {};
      labels.forEach((label, i) => {
        const v = cell(row[i]);
        if (v) data[label] = v;
      });
      const hash = hashString(JSON.stringify([tab.name, labels, row.map(cell)]));

      // Same phone + same second = same lead. Rows without a date are keyed by their content instead.
      // Invalid numbers get a content-based phone part so they never collide with real ones.
      const phonePart = validPhone ? p10 : `x${hashString(`${rawPhone}|${fullName.toLowerCase()}`)}`;
      const base = createdAt
        ? `${phonePart}|${Math.floor(Date.parse(createdAt) / 1000)}`
        : `${phonePart}|nodate|${hashString(`${fullName.toLowerCase()}|${get('college').toLowerCase()}|${tab.name}`)}`;
      const n = (keyCount.get(base) ?? 0) + 1;
      keyCount.set(base, n);

      const email = get('email');
      leads.push({
        syncKey: n > 1 ? `${base}#${n}` : base,
        hash,
        tab: tab.name,
        row: r + 1,
        phone: validPhone ? rawPhone.replace(/^'/, '').replace(/[^\d+]/g, '') : rawPhone.replace(/^'/, ''),
        phone10: p10,
        leadId: get('leadId') || cell(row[labels.findIndex((label) => {
          const name = norm(label);
          return name !== 'leadid' && LEAD_ID_ALIASES.includes(name);
        })]) || null,
        leadType: get('leadType') || null,
        firstName,
        lastName,
        fullName,
        email: email.includes('@') ? email : null,
        message: get('message') || null,
        college: get('college') || null,
        createdAt,
        status,
        notes: notesRaw || null,
        caller: callerRaw || null,
        data,
        workflow: { status: `${statusRaw}|${completed}`, notes: notesRaw, caller: callerRaw },
      });
    }
  }
  return { leads, skipped, rowsRead };
}
