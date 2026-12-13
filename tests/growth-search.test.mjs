import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { generateKeyPairSync } from 'node:crypto';
import ts from 'typescript';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const source = fs.readFileSync(path.join(root, 'src/lib/growth/search.ts'), 'utf8');
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
});
const loaded = { exports: {} };
new Function('module', 'exports', 'require', outputText)(loaded, loaded.exports, require);
const { collectSearch } = loaded.exports;

test('collects filtered India query and page rows across paired complete 28-day windows', async () => {
  const previousFetch = globalThis.fetch;
  const previousEnv = { json: process.env.GSC_SERVICE_ACCOUNT_JSON, site: process.env.GSC_SITE_URL };
  const { privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
  process.env.GSC_SERVICE_ACCOUNT_JSON = JSON.stringify({
    client_email: 'gsc@example.iam.gserviceaccount.com', private_key: privateKey.export({ type: 'pkcs8', format: 'pem' }).toString(),
  });
  process.env.GSC_SITE_URL = 'sc-domain:akash.example';
  const calls = [];
  globalThis.fetch = async (url, init = {}) => {
    if (String(url).includes('oauth2.googleapis.com')) return new Response(JSON.stringify({ access_token: 'test-token' }), { status: 200 });
    const body = JSON.parse(init.body);
    calls.push(body);
    const isCurrent = body.startDate === '2026-11-13';
    return new Response(JSON.stringify({ rows: isCurrent ? [
      { keys: ['IEM Kolkata fees', 'https://akash.example/iem/fees'], clicks: 4, impressions: 100, position: 8 },
      { keys: ['বাংলায় IEM ভর্তি', 'https://akash.example/iem/admission'], clicks: 0, impressions: 50, position: 14 },
      { keys: ['football results', 'https://akash.example/iem/fees'], clicks: 50, impressions: 1000, position: 1 },
    ] : [
      { keys: ['IEM Kolkata fees', 'https://akash.example/iem/fees'], clicks: 2, impressions: 80, position: 10 },
    ] }), { status: 200 });
  };
  try {
    const result = await collectSearch(new Date('2026-12-13T18:00:00Z'));
    assert.deepEqual([result.start, result.end, result.previousStart, result.previousEnd], ['2026-11-13', '2026-12-10', '2026-10-16', '2026-11-12']);
    assert.equal(calls.length, 2);
    assert.ok(calls.every((call) => call.dimensions.join(',') === 'query,page'));
    assert.ok(calls.every((call) => call.dimensionFilterGroups[0].filters[0].expression === 'ind'));
    assert.equal(result.rows.length, 2);
    const fees = result.rows.find((row) => row.query === 'IEM Kolkata fees');
    assert.equal(fees.previousClicks, 2);
    assert.equal(fees.previousPosition, 10);
    assert.equal(fees.path, '/iem/fees');
    assert.ok(fees.priority > 0);
    const bengali = result.rows.find((row) => row.query.includes('বাংলায়'));
    assert.equal(bengali.previousClicks, null);
    assert.equal(bengali.previousPosition, null);
    assert.ok(bengali.priority > 0);
  } finally {
    globalThis.fetch = previousFetch;
    if (previousEnv.json === undefined) delete process.env.GSC_SERVICE_ACCOUNT_JSON; else process.env.GSC_SERVICE_ACCOUNT_JSON = previousEnv.json;
    if (previousEnv.site === undefined) delete process.env.GSC_SITE_URL; else process.env.GSC_SITE_URL = previousEnv.site;
  }
});

test('paginates Search Console results and validates required configuration', async () => {
  const previousFetch = globalThis.fetch;
  const previousEnv = { json: process.env.GSC_SERVICE_ACCOUNT_JSON, site: process.env.GSC_SITE_URL };
  const { privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
  process.env.GSC_SERVICE_ACCOUNT_JSON = JSON.stringify({ client_email: 'gsc@example.com', private_key: privateKey.export({ type: 'pkcs8', format: 'pem' }).toString() });
  process.env.GSC_SITE_URL = 'https://akash.example/';
  const starts = [];
  let requestNumber = 0;
  globalThis.fetch = async (url, init = {}) => {
    if (String(url).includes('oauth2.googleapis.com')) return new Response(JSON.stringify({ access_token: 'token' }), { status: 200 });
    const body = JSON.parse(init.body);
    starts.push(body.startRow);
    requestNumber += 1;
    if (body.startRow === 0) return new Response(JSON.stringify({ rows: new Array(25_000).fill({ keys: ['IEM fee', 'https://akash.example/iem'], clicks: 0, impressions: 1, position: 10 }) }), { status: 200 });
    return new Response(JSON.stringify({ rows: [] }), { status: 200 });
  };
  try {
    await collectSearch(new Date('2026-12-13T00:00:00Z'));
    assert.equal(requestNumber, 4);
    assert.deepEqual(starts.sort((a, b) => a - b), [0, 0, 25_000, 25_000]);
    delete process.env.GSC_SERVICE_ACCOUNT_JSON;
    await assert.rejects(collectSearch(), /GSC_SERVICE_ACCOUNT_JSON and GSC_SITE_URL are required/);
  } finally {
    globalThis.fetch = previousFetch;
    if (previousEnv.json === undefined) delete process.env.GSC_SERVICE_ACCOUNT_JSON; else process.env.GSC_SERVICE_ACCOUNT_JSON = previousEnv.json;
    if (previousEnv.site === undefined) delete process.env.GSC_SITE_URL; else process.env.GSC_SITE_URL = previousEnv.site;
  }
});

test('refreshes read-only OAuth and rejects excess scopes before querying', async (t) => {
  const saved = {...process.env};
  t.after(() => { process.env = saved; });
  delete process.env.GSC_SERVICE_ACCOUNT_JSON;
  process.env.GSC_SITE_URL = 'sc-domain:akash.example';
  process.env.GSC_READONLY_OAUTH_JSON = JSON.stringify({client_id:'test',client_secret:'test',refresh_token:'test'});
  let scope = 'https://www.googleapis.com/auth/webmasters.readonly';
  let queries = 0;
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    if (url === 'https://oauth2.googleapis.com/token') {
      assert.equal(init.body.get('grant_type'), 'refresh_token');
      assert.equal(init.redirect, 'error');
      return Response.json({access_token:'test', scope});
    }
    queries++;
    return Response.json({rows:[]});
  });
  await collectSearch();
  assert.equal(queries, 2);
  scope += ' other';
  await assert.rejects(collectSearch(), /read-only/);
  assert.equal(queries, 2);
});
