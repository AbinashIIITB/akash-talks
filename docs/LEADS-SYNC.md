# Leads: Google Sheet sync

The leads Google Sheet is the source of truth. The admin **Leads** screen mirrors every row of every tab, and
also holds website enquiries the moment they are submitted.

## What a sync does

- Reads every tab (or only `LEADS_SHEET_TABS`). In each tab it finds the header row: the first row that names a phone
  column plus at least one other known column. A header row repeated further down (a new batch) re-maps the columns from there.
- **Never duplicates.** Each row gets a key: last 10 phone digits + submission time to the second
  (rows without a date are keyed by phone + name + college + tab). Re-syncing the same sheet changes nothing.
- **Website leads are matched to their sheet row.** The site writes the row and the admin lead with the same timestamp
  (and a `leadId`, see below). A sync links the two, using a 15-minute window for the same phone number.
- **Every column is kept** in `sheet_data`, so the drawer shows the whole row ("Google Sheet row"), even columns the
  admin does not know about.
- **Recognised columns** (case and spacing ignored): phone / mobile / contact number, name / full name / first + last name,
  email, interested college / college, lead type / type / source, submitted at / timestamp / date, status / call status,
  remarks / notes / follow up, caller / assigned to / counsellor, completed, lead id.
- **Status, notes and caller.** The sheet sets them when a row first arrives. After that a sheet value is copied only when
  that cell changes in the sheet, so changes made in the admin are not overwritten on every sync. Free-text call statuses
  are mapped: "DNP", "busy", "not reachable" -> Contacted; "interested", "follow up" -> Interested; "admitted", "paid" -> Admitted;
  "not interested", "wrong number", "junk" -> Closed.
- **Leads not in the sheet** are flagged:
  - *Never reached the sheet*: a website enquiry the sheet webhook did not accept. "Add to sheet" appends them, once.
  - *Removed from the sheet*: was synced, then the row was deleted in the sheet. It stays in the admin and is never re-added.
- Each run is logged in `lead_sync_runs` ("History" on the Leads screen). Runs take a lock, so two syncs never overlap.

**When it runs:** opening the Leads screen (skipped if the last sync is under 2 minutes old), every 2 minutes while the screen
is open, every 30 minutes from `.github/workflows/leads-sync.yml`, and with **Sync now**.

## One-time setup

1. **Database.** Supabase -> SQL Editor: run `supabase/migrations/akashtalks_cms.sql` (if not done yet), then
   `supabase/migrations/20261118_leads_sheet_sync.sql`. Both are safe to re-run.
2. **Connect the sheet.** Pick one option.

### Option A: Apps Script (uses the webhook you already have)

In the sheet: **Extensions -> Apps Script**. Keep your existing `doPost`. Add this code below it, and set `SYNC_TOKEN` to a long random
string (`openssl rand -hex 24`):

```js
const SYNC_TOKEN = 'paste-a-long-random-string-here';

function doGet(e) {
  const p = (e && e.parameter) || {};
  if (p.action !== 'leads') return ContentService.createTextOutput('ok');
  if (!SYNC_TOKEN || p.token !== SYNC_TOKEN) return json_({ error: 'unauthorized' });
  const ss = SpreadsheetApp.getActiveSpreadsheet(); // standalone script: SpreadsheetApp.openById('<sheet id>')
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
```

Then **Deploy -> Manage deployments -> (pencil) Edit -> Version: New version -> Deploy**. The URL stays the same. Choosing
"New deployment" instead creates a new URL, which would then have to replace `GOOGLE_SHEETS_WEBHOOK_URL`.

Set on Vercel (and in `.env.local`): `LEADS_SYNC_TOKEN` = the same string.

Optional: if your `doPost` writes columns by name, add a **Lead ID** column to the sheet and write `data.leadId` into it. Website
leads then match their row exactly instead of by phone + time.

### Option B: Google service account

Create a service account in Google Cloud, enable the Sheets API, share the sheet with the service account email as **Viewer**,
and set `GOOGLE_SERVICE_ACCOUNT_EMAIL`, `GOOGLE_PRIVATE_KEY`, `GOOGLE_SHEET_ID`. If these are set they take priority over option A.

### Option C: public link (not recommended)

`GOOGLE_SHEET_URL` = a sheet shared as "Anyone with the link can view". This makes every student's phone number public to anyone
who has the link, and only the first tab (or the `gid` in the link) is read.

3. **Schedule.** Set `CRON_SECRET` (`openssl rand -hex 32`) on Vercel, and add the same value as the GitHub repository secret
   `CRON_SECRET` (optional secret `SITE_URL`, default `https://www.akashtalks.in`). Vercel Pro users can use Vercel Cron on
   `/api/cron/leads-sync` instead. It sends the same Bearer header.

## Endpoints

| Method | Path | Notes |
|---|---|---|
| GET | `/api/admin/leads/sync-from-sheet` | connection + last 8 runs |
| POST | `/api/admin/leads/sync-from-sheet` | `{ mode: 'manual' \| 'auto' }` full sync; `{ sheetUrl }` one-off import of a public sheet |
| POST | `/api/admin/leads/sync` | `{ id }` add one lead to the sheet; `{ missing: true }` add every "never reached the sheet" lead |
| POST | `/api/admin/leads/import` | CSV upload, same matching (no duplicates) |
| GET/POST | `/api/cron/leads-sync` | `Authorization: Bearer $CRON_SECRET` |
| GET/PATCH/DELETE | `/api/admin/leads` | list (+ `facets`, `stats`), `PATCH {id \| ids, status?, notes?, caller?}`, `DELETE ?id=` or `{ids}` |

All `/api/admin/leads/**` calls need the admin session and the Leads unlock cookie.
