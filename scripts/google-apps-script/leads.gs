/**
 * AkashTalks leads: Google Apps Script for the leads Google Sheet.
 *
 * WHERE THIS GOES: open the leads Google Sheet -> Extensions -> Apps Script -> replace everything
 * in Code.gs with this file -> Save. (Free. It runs on Google, not on GitHub or Vercel.)
 *
 * doPost : the website sends every new enquiry here; it is appended as a row (matched to your headers).
 * doGet  : the admin panel reads the whole sheet from here to sync leads (needs SYNC_TOKEN).
 *
 * DEPLOY: Deploy -> Manage deployments -> pencil (Edit) -> Version: New version -> Deploy.
 *   Keep "Execute as: Me" and "Who has access: Anyone". Editing the existing deployment keeps the same URL.
 *   First time ever (no deployment yet): Deploy -> New deployment -> Web app, same settings, then put the
 *   URL in GOOGLE_SHEETS_WEBHOOK_URL on Vercel.
 */

// Long random string. Put the SAME value in LEADS_SYNC_TOKEN on Vercel and in .env.local.
const SYNC_TOKEN = 'PASTE-A-LONG-RANDOM-STRING-HERE';

// Tab that receives new website leads. Empty = the first tab.
const LEADS_TAB = '';

// Which payload field goes into which header (headers are compared ignoring case, spaces and symbols).
const COLUMN_FIELDS = {
  leadid: 'leadId',
  leadtype: 'leadType', type: 'leadType',
  firstname: 'firstName',
  lastname: 'lastName',
  name: 'fullName', fullname: 'fullName', studentname: 'fullName',
  phone: 'phone', phonenumber: 'phone', mobile: 'phone', mobilenumber: 'phone', contactnumber: 'phone',
  email: 'email', emailaddress: 'email',
  message: 'message', query: 'message',
  interestedcollege: 'interestedCollege', intrestedcollege: 'interestedCollege', college: 'interestedCollege',
  sourcepage: 'sourcePage', utm: 'utm', attribution: 'utm',
  submittedat: 'submittedAt', date: 'submittedAt', timestamp: 'submittedAt',
};

function norm_(v) {
  return String(v || '').toLowerCase().replace(/[^a-z0-9]/g, '');
}

function leadsSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  return (LEADS_TAB && ss.getSheetByName(LEADS_TAB)) || ss.getSheets()[0];
}

/** Row number (1-based) of the header row: the first of the top 15 rows that has a phone-like header. */
function headerRow_(sheet) {
  const top = sheet.getRange(1, 1, Math.min(15, Math.max(1, sheet.getLastRow())), Math.max(1, sheet.getLastColumn())).getValues();
  for (let r = 0; r < top.length; r++) {
    if (top[r].some(function (c) { return COLUMN_FIELDS[norm_(c)] === 'phone'; })) return r + 1;
  }
  return 0;
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const data = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    const sheet = leadsSheet_();
    let hr = headerRow_(sheet);
    if (!hr) {
      // Empty sheet: create a header row.
      sheet.appendRow(['Lead ID', 'Lead Type', 'First Name', 'Last Name', 'Phone', 'Email', 'Message', 'Interested College', 'Submitted At']);
      hr = sheet.getLastRow();
    }
    const headers = sheet.getRange(hr, 1, 1, Math.max(1, sheet.getLastColumn())).getValues()[0];
    const existing = headers.map(norm_);
    ['Lead ID', 'Source Page', 'UTM'].forEach(function (required) {
      if (existing.indexOf(norm_(required)) !== -1) return;
      if (required === 'UTM' && existing.indexOf('attribution') !== -1) return;
      const col = sheet.getLastColumn() + 1;
      const capacity = sheet.getMaxColumns();
      if (col > capacity) sheet.insertColumnsAfter(capacity, col - capacity);
      sheet.getRange(hr, col).setValue(required);
      headers.push(required);
      existing.push(norm_(required));
    });
    const row = headers.map(function (h) {
      const field = COLUMN_FIELDS[norm_(h)];
      const raw = field && data[field] != null ? data[field] : '';
      const v = field === 'utm' && typeof raw !== 'string' ? JSON.stringify(raw) : String(raw);
      // A cell starting with = + - @ would run as a formula: the apostrophe keeps it plain text.
      return /^[=+\-@]/.test(v) && field !== 'phone' ? "'" + v : v;
    });
    sheet.appendRow(row);
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function doGet(e) {
  const p = (e && e.parameter) || {};
  if (p.action !== 'leads') return ContentService.createTextOutput('ok');
  if (!SYNC_TOKEN || SYNC_TOKEN.indexOf('PASTE') === 0 || p.token !== SYNC_TOKEN) return json_({ error: 'unauthorized' });
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheets = ss.getSheets().map(function (s) {
    const range = s.getDataRange();
    const values = range.getValues();
    const shown = range.getDisplayValues();
    return {
      name: s.getName(),
      rows: values.map(function (row, r) {
        return row.map(function (v, c) { return v instanceof Date ? v.toISOString() : shown[r][c]; });
      }),
    };
  });
  return json_({ ok: true, title: ss.getName(), sheets: sheets });
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
