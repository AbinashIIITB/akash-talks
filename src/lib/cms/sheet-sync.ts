// Utilities to parse and synchronize leads from Google Sheets into Supabase
import { supabaseAdmin, isSupabaseConfigured } from '@/lib/supabase';

export interface SheetLeadRow {
  lead_type: string;
  first_name: string;
  last_name: string | null;
  full_name: string;
  phone: string;
  email: string | null;
  message: string | null;
  interested_college: string | null;
  status: 'New' | 'Contacted' | 'Interested' | 'Admitted' | 'Closed';
  notes: string | null;
  created_at: string;
}

/** Parses standard CSV with support for quoted strings */
export function parseCsv(text: string): string[][] {
  const lines: string[][] = [];
  let row: string[] = [];
  let curr = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const next = text[i + 1];

    if (char === '"') {
      if (inQuotes && next === '"') {
        curr += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      row.push(curr.trim());
      curr = '';
    } else if ((char === '\r' || char === '\n') && !inQuotes) {
      if (char === '\r' && next === '\n') i++;
      row.push(curr.trim());
      if (row.some((cell) => cell.length > 0)) {
        lines.push(row);
      }
      row = [];
      curr = '';
    } else {
      curr += char;
    }
  }
  if (curr.length > 0 || row.length > 0) {
    row.push(curr.trim());
    if (row.some((cell) => cell.length > 0)) lines.push(row);
  }
  return lines;
}

/** Parses Indian date format (e.g. "15/11/2026, 6:21:28 pm") into standard ISO string */
export function parseIndianDate(rawStr: string): string {
  if (!rawStr) return new Date().toISOString();
  const trimmed = rawStr.trim();
  const m = trimmed.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})(?:[,\s]+(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(am|pm)?)?/i);
  if (m) {
    const day = parseInt(m[1], 10);
    const month = parseInt(m[2], 10) - 1; // 0-indexed
    const year = parseInt(m[3], 10);
    let hour = m[4] ? parseInt(m[4], 10) : 12;
    const minute = m[5] ? parseInt(m[5], 10) : 0;
    const second = m[6] ? parseInt(m[6], 10) : 0;
    const ampm = m[7] ? m[7].toLowerCase() : null;

    if (ampm === 'pm' && hour < 12) hour += 12;
    if (ampm === 'am' && hour === 12) hour = 0;

    // Convert IST (UTC+5:30) to UTC
    const istOffsetMs = 5.5 * 60 * 60 * 1000;
    const utcDate = new Date(Date.UTC(year, month, day, hour, minute, second) - istOffsetMs);
    if (!isNaN(utcDate.getTime())) {
      return utcDate.toISOString();
    }
  }
  const fallback = new Date(trimmed);
  return !isNaN(fallback.getTime()) ? fallback.toISOString() : new Date().toISOString();
}

export function parseRowsToLeads(rows: (string | number | boolean)[][]): { leads: SheetLeadRow[]; skipped: number } {
  if (rows.length < 2) return { leads: [], skipped: 0 };

  // 1. Dynamically find the real header row within the first 15 rows
  // Google Sheets often have titles, banner rows (e.g. "WEBSITE LEADS", "NEW SERIES LEADS FOR 2027") on Row 1
  let headerRowIndex = -1;
  for (let i = 0; i < Math.min(rows.length, 15); i++) {
    const rowNorm = rows[i].map((c) => String(c || '').toLowerCase().replace(/[^a-z0-9]/g, ''));
    const hasPhone = rowNorm.some((c) => c.includes('phone') || c.includes('mobile') || c.includes('contact'));
    const hasLeadColumns = rowNorm.some(
      (c) => c.includes('leadtype') || c.includes('firstname') || c.includes('fullname') || c.includes('pending')
    );
    if (hasPhone || (hasLeadColumns && rowNorm.some((c) => c.includes('college') || c.includes('submitted')))) {
      headerRowIndex = i;
      break;
    }
  }

  if (headerRowIndex === -1) {
    headerRowIndex = 0;
  }

  const header = rows[headerRowIndex].map((h) => String(h || '').toLowerCase().replace(/[^a-z0-9]/g, ''));

  const findCol = (...aliases: string[]) => {
    return header.findIndex((h) => aliases.some((alias) => h.includes(alias.toLowerCase().replace(/[^a-z0-9]/g, ''))));
  };

  const idxPending = findCol('pending');
  const idxCompleted = findCol('completed');
  const idxType = findCol('leadtype', 'type', 'source', 'form');
  const idxFirst = findCol('firstname', 'first');
  const idxLast = findCol('lastname', 'last');
  const idxName = findCol('fullname', 'name', 'student');
  const idxPhone = findCol('phone', 'mobile', 'contact', 'number', 'tel');
  const idxEmail = findCol('email', 'mail');
  const idxMsg = findCol('message', 'query', 'note', 'comment');
  const idxCollege = findCol('intrestedcollege', 'interestedcollege', 'college', 'institute', 'target');
  const idxDate = findCol('submittedat', 'submitted', 'date', 'time', 'timestamp');
  const idxRemarks = findCol('remarks', 'remark', 'notes', 'followup');
  const idxCallStatus = findCol('callstatus', 'status', 'stage');

  const leads: SheetLeadRow[] = [];
  let skipped = 0;

  for (let i = headerRowIndex + 1; i < rows.length; i++) {
    const r = rows[i];
    const rawPhoneVal = idxPhone !== -1 && r[idxPhone] != null ? String(r[idxPhone]).trim() : '';

    // Strip non-digit characters except leading +
    const cleanPhone = rawPhoneVal.replace(/[^\d+]/g, '');

    // Phone MUST contain at least 7 digits. Skips text headers, empty rows, or status cells.
    if (!cleanPhone || cleanPhone.replace(/\D/g, '').length < 7) {
      skipped++;
      continue;
    }

    let fullName = idxName !== -1 && r[idxName] != null ? String(r[idxName]).trim() : '';
    let firstName = idxFirst !== -1 && r[idxFirst] != null ? String(r[idxFirst]).trim() : '';
    let lastName = idxLast !== -1 && r[idxLast] != null ? String(r[idxLast]).trim() : null;

    if (!fullName && firstName) {
      fullName = [firstName, lastName].filter(Boolean).join(' ').trim();
    } else if (fullName && !firstName) {
      const parts = fullName.split(' ');
      firstName = parts[0] || fullName;
      lastName = parts.slice(1).join(' ') || null;
    } else if (!fullName && !firstName) {
      fullName = 'Student Lead';
      firstName = 'Student Lead';
    }

    const email = idxEmail !== -1 && r[idxEmail] != null ? String(r[idxEmail]).trim() : null;
    const college = idxCollege !== -1 && r[idxCollege] != null ? String(r[idxCollege]).trim() : null;
    const message = idxMsg !== -1 && r[idxMsg] != null ? String(r[idxMsg]).trim() : null;
    const leadType = (idxType !== -1 && r[idxType] != null ? String(r[idxType]).trim() : 'Website Form') || 'Website Form';

    // Status mapping
    let status: 'New' | 'Contacted' | 'Interested' | 'Admitted' | 'Closed' = 'New';
    const isCompleted =
      idxCompleted !== -1 && r[idxCompleted] != null
        ? String(r[idxCompleted]).toLowerCase() === 'true' || String(r[idxCompleted]) === '1'
        : false;

    const callStatusRaw = idxCallStatus !== -1 && r[idxCallStatus] != null ? String(r[idxCallStatus]).trim() : '';

    if (isCompleted) {
      status = 'Closed';
    } else if (callStatusRaw) {
      const cs = callStatusRaw.toLowerCase();
      if (cs.includes('dnp') || cs.includes('contact') || cs.includes('call') || cs.includes('ring') || cs.includes('busy')) {
        status = 'Contacted';
      } else if (cs.includes('interest')) {
        status = 'Interested';
      } else if (cs.includes('admit')) {
        status = 'Admitted';
      } else if (cs.includes('close') || cs.includes('drop') || cs.includes('not interest')) {
        status = 'Closed';
      }
    }

    // Notes mapping (combines remarks and call status if available)
    const remarks = idxRemarks !== -1 && r[idxRemarks] != null ? String(r[idxRemarks]).trim() : '';
    const noteItems: string[] = [];
    if (remarks) noteItems.push(remarks);
    if (callStatusRaw && !remarks.toLowerCase().includes(callStatusRaw.toLowerCase())) {
      noteItems.push(`Call Status: ${callStatusRaw}`);
    }
    const finalNotes = noteItems.length > 0 ? noteItems.join(' | ') : null;

    // Date parsing
    const rawDateStr = idxDate !== -1 && r[idxDate] != null ? String(r[idxDate]).trim() : '';
    const createdAt = parseIndianDate(rawDateStr);

    leads.push({
      lead_type: leadType,
      first_name: firstName,
      last_name: lastName || null,
      full_name: fullName,
      phone: cleanPhone,
      email: email && email.includes('@') ? email : null,
      message: message || null,
      interested_college: college || null,
      status,
      notes: finalNotes,
      created_at: createdAt,
    });
  }

  return { leads, skipped };
}

export async function insertLeadsToSupabase(leads: SheetLeadRow[]) {
  if (!isSupabaseConfigured) throw new Error('Supabase is not configured');
  if (leads.length === 0) return { inserted: 0 };

  let inserted = 0;
  const batchSize = 50;
  for (let i = 0; i < leads.length; i += batchSize) {
    const batch = leads.slice(i, i + batchSize);
    const { data, error } = await supabaseAdmin.from('leads').insert(batch).select('id');
    if (error) {
      console.error('Failed to insert leads batch:', error);
      throw error;
    }
    inserted += (data || []).length;
  }
  return { inserted };
}
