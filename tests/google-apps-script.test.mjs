import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

function mockSheet(initialRows) {
  const rows = initialRows.map((row) => [...row]);
  let maxColumns = Math.max(...rows.map((row) => row.length));
  return {
    rows,
    getLastRow: () => rows.length,
    getLastColumn: () => Math.max(0, ...rows.map((row) => row.length)),
    getMaxColumns: () => maxColumns,
    insertColumnsAfter(column, count) {
      assert.equal(column, maxColumns);
      maxColumns += count;
    },
    getRange(row, col, numRows = 1, numCols = 1) {
      return {
        getValues() {
          return Array.from({ length: numRows }, (_, r) =>
            Array.from({ length: numCols }, (_, c) => rows[row - 1 + r]?.[col - 1 + c] ?? ''),
          );
        },
        setValue(value) {
          rows[row - 1] ||= [];
          rows[row - 1][col - 1] = value;
        },
      };
    },
    appendRow(row) { rows.push([...row]); },
  };
}

test('Apps Script preserves first-touch attribution and adds missing sheet columns', () => {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const source = fs.readFileSync(path.join(root, 'scripts/google-apps-script/leads.gs'), 'utf8');
  const sheet = mockSheet([
    ['WEBSITE LEADS'],
    ['Lead Type', 'First Name', 'Last Name', 'Phone', 'Email', 'Message', 'Interested College', 'Submitted At'],
  ]);
  const context = {
    SpreadsheetApp: { getActiveSpreadsheet: () => ({ getSheets: () => [sheet], getSheetByName: () => sheet }) },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    ContentService: {
      MimeType: { JSON: 'application/json' },
      createTextOutput(content) { return { content, setMimeType() { return this; } }; },
    },
  };
  vm.runInNewContext(source, context);

  const result = context.doPost({ postData: { contents: JSON.stringify({
    leadId: 'qa-marker', leadType: 'IEM Admission Ad', firstName: 'Test', lastName: 'Lead',
    phone: '9000000001', submittedAt: '2026-11-24 12:00 IST', sourcePage: '/contact',
    utm: { utm_source: 'google', utm_medium: 'cpc', utm_campaign: 'iemjee_2027', landing_page: '/iem/exams/iemjee' },
  }) } });

  assert.deepEqual(JSON.parse(result.content), { ok: true });
  assert.equal(sheet.rows[1].at(-3), 'Lead ID');
  assert.equal(sheet.rows[2].at(-3), 'qa-marker');
  assert.equal(sheet.rows[1].at(-2), 'Source Page');
  assert.equal(sheet.rows[1].at(-1), 'UTM');
  assert.equal(sheet.rows[2].at(-2), '/contact');
  assert.deepEqual(JSON.parse(sheet.rows[2].at(-1)), {
    utm_source: 'google', utm_medium: 'cpc', utm_campaign: 'iemjee_2027', landing_page: '/iem/exams/iemjee',
  });
});
