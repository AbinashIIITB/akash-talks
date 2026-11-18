import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
function loadTs(rel) {
  const { outputText } = ts.transpileModule(fs.readFileSync(path.resolve(root, rel), 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const module = { exports: {} };
  new Function('module', 'exports', outputText)(module, module.exports);
  return module.exports;
}

const { parseSheetTabs, parseSheetDate, parseCsv, mapStatus } = loadTs('src/lib/leads/sheet-parser.ts');

const SHEET = [
  ['WEBSITE LEADS', '', '', ''],
  ['Lead Type', 'First Name', 'Last Name', 'Phone', 'Email', 'Intrested College', 'Submitted At', 'Call Status', 'Remarks', 'Assigned To'],
  ['Contact Us', 'Riya', 'Sen', "'+919876543210", 'riya@x.in', 'IEM Salt Lake', '15/11/2026, 6:21:28 pm', 'DNP', '', 'Pooja'],
  ['Free Counselling', 'Amit', '', '98300 12345', '', '', '16/11/2026, 9:05:00 am', 'Not interested', 'wrong course', ''],
  ['Website', 'Ghost', '', 'n/a', '', '', '', '', '', ''],
  ['NEW SERIES LEADS FOR 2027'],
  ['Name', 'Mobile', 'College', 'Timestamp'],
  ['Sourav Das', '9000000001', 'UEM Kolkata', '2026-11-17 10:00:00'],
];

test('parses rows across banner and repeated header rows', () => {
  const { leads, skipped, rowsRead } = parseSheetTabs([{ name: 'Leads', rows: SHEET }]);
  assert.equal(leads.length, 4);
  assert.equal(skipped, 0);
  assert.equal(rowsRead, 4);
  const [riya, amit, ghost, sourav] = leads;
  assert.equal(ghost.phone, 'n/a');
  assert.ok(ghost.syncKey.startsWith('x'));
  assert.equal(riya.fullName, 'Riya Sen');
  assert.equal(riya.phone10, '9876543210');
  assert.equal(riya.college, 'IEM Salt Lake');
  assert.equal(riya.createdAt, '2026-11-15T12:51:28.000Z');
  assert.equal(riya.status, 'Contacted');
  assert.equal(riya.caller, 'Pooja');
  assert.equal(riya.data['Call Status'], 'DNP');
  assert.equal(amit.status, 'Closed');
  assert.equal(amit.notes, 'wrong course');
  assert.equal(sourav.fullName, 'Sourav Das');
  assert.equal(sourav.college, 'UEM Kolkata');
  assert.equal(sourav.createdAt, '2026-11-17T04:30:00.000Z');
  assert.equal(sourav.row, 8);
});

test('real sheet quirks: checkbox-only rows, phone typed in name, Completed checkbox', () => {
  const rows = [
    ['WEBSITE LEADS'],
    ['Pending', 'Completed', 'Lead Type', 'First Name', 'Last Name', 'Phone', 'Submitted At', 'Remarks', 'Call Status'],
    ['FALSE', 'FALSE', '', '', '', '', '', '', ''],
    ['FALSE', 'TRUE', 'Opening Form', '8237599071', '', '123456', '2026-04-05T04:24:59.000Z', '', ''],
    ['FALSE', 'TRUE', 'Free Counselling', 'Asha', 'Roy', '9830011111', '2026-04-06T04:24:59.000Z', '', 'call cut'],
    ['FALSE', 'FALSE', 'Free Counselling', 'Bina', '', '9830022222', '2026-04-07T04:24:59.000Z', '', 'Repeat'],
  ];
  const { leads, skipped, rowsRead } = parseSheetTabs([{ name: 'Sheet1', rows }]);
  assert.equal(rowsRead, 3);
  assert.equal(skipped, 0);
  assert.equal(leads[0].phone10, '8237599071');
  assert.equal(leads[0].fullName, 'Unnamed lead');
  assert.equal(leads[0].status, 'Contacted');
  assert.equal(leads[1].status, 'Contacted');
  assert.equal(leads[2].status, 'Closed');
});

test('sync keys are stable and unique', () => {
  const a = parseSheetTabs([{ name: 'Leads', rows: SHEET }]).leads.map((l) => l.syncKey);
  const b = parseSheetTabs([{ name: 'Leads', rows: SHEET }]).leads.map((l) => l.syncKey);
  assert.deepEqual(a, b);
  assert.equal(new Set(a).size, a.length);
  const dup = [SHEET[1], SHEET[2], SHEET[2]];
  const keys = parseSheetTabs([{ name: 'T', rows: dup }]).leads.map((l) => l.syncKey);
  assert.equal(new Set(keys).size, 2);
});

test('undated rows get a stable key and no date', () => {
  const rows = [['Name', 'Phone'], ['X Y', '9123456789']];
  const one = parseSheetTabs([{ name: 'T', rows }]).leads[0];
  const two = parseSheetTabs([{ name: 'T', rows }]).leads[0];
  assert.equal(one.createdAt, null);
  assert.equal(one.syncKey, two.syncKey);
});

test('row hash changes when any cell changes', () => {
  const base = parseSheetTabs([{ name: 'T', rows: SHEET }]).leads[0];
  const edited = SHEET.map((r) => [...r]);
  edited[2][8] = 'call tomorrow';
  const after = parseSheetTabs([{ name: 'T', rows: edited }]).leads[0];
  assert.equal(base.syncKey, after.syncKey);
  assert.notEqual(base.hash, after.hash);
  assert.notEqual(base.workflow.notes, after.workflow.notes);
});

test('dates', () => {
  assert.equal(parseSheetDate('2026-11-15T12:51:28.000Z'), '2026-11-15T12:51:28.000Z');
  assert.equal(parseSheetDate('15-11-2026 18:21'), '2026-11-15T12:51:00.000Z');
  assert.equal(parseSheetDate('15 Nov 2026 6:21 PM'), '2026-11-15T12:51:00.000Z');
  assert.equal(parseSheetDate('11/25/2026'), '2026-11-24T18:30:00.000Z');
  assert.equal(parseSheetDate('soon'), null);
  assert.equal(parseSheetDate(''), null);
});

test('status mapping', () => {
  assert.equal(mapStatus('Not Interested'), 'Closed');
  assert.equal(mapStatus('interested - visit'), 'Interested');
  assert.equal(mapStatus('Switched off'), 'Contacted');
  assert.equal(mapStatus('Admitted'), 'Admitted');
  assert.equal(mapStatus('Followed Up'), 'Contacted');
  assert.equal(mapStatus('false number'), 'Closed');
  assert.equal(mapStatus(''), null);
  assert.equal(mapStatus('???'), null);
});

test('csv with quotes, commas and newlines', () => {
  const rows = parseCsv('﻿Name,Phone,Message\r\n"Sen, Riya",9876543210,"line1\nline ""2"""\r\n');
  assert.deepEqual(rows[1], ['Sen, Riya', '9876543210', 'line1\nline "2"']);
});

test('admin CSV export re-imports with the lead id', () => {
  const rows = [
    ['Submitted at', 'Type', 'Status', 'Name', 'Phone', 'Email', 'Interested college', 'Assigned Caller', 'Message', 'Notes', 'Source', 'In Google Sheet', 'Sheet tab', 'Sheet row', 'Source page', 'UTM', 'ID'],
    ['2026-11-15T12:51:28.000Z', 'Contact Us', 'Interested', 'Riya Sen', "'+919876543210", '', '', 'Pooja', '', '', 'website', 'Yes', '', '', '/contact', '', '0b5a3c1e-1111-4222-8333-944445555666'],
  ];
  const [lead] = parseSheetTabs([{ name: 'export.csv', rows }]).leads;
  assert.equal(lead.leadId, '0b5a3c1e-1111-4222-8333-944445555666');
  assert.equal(lead.status, 'Interested');
  assert.equal(lead.caller, 'Pooja');
  assert.equal(lead.leadType, 'Contact Us');
});
