import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import ts from 'typescript';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
function loadTs(relPath) {
  const content = fs.readFileSync(path.resolve(root, relPath), 'utf8');
  const { outputText } = ts.transpileModule(content, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const module = { exports: {} };
  new Function('require', 'module', 'exports', outputText)(require, module, module.exports);
  return module.exports;
}

const originals = { fetch: globalThis.fetch };
const fakeHtml = '<!doctype html><html><head><title>hidden</title><script>bad()</script><style>.x{}</style></head><body><nav>Menu</nav><main><h1>IEMJEE &amp; Admissions</h1><p>Applications open for B.Tech.</p><p>Read the official notice.</p></main></body></html>';
const response = (body = fakeHtml, options = {}) => new Response(body, {
  status: options.status ?? 200,
  headers: { 'content-type': options.type ?? 'text/html; charset=utf-8', ...(options.headers ?? {}) },
});

test.afterEach(() => { globalThis.fetch = originals.fetch; });

test('collectSources fetches only fixed official sources and hashes normalized visible text', async () => {
  const calls = [];
  globalThis.fetch = async (url, options) => { calls.push({ url, options }); return response(); };
  const { collectSources } = loadTs('src/lib/growth/sources.ts');
  const rows = await collectSources();

  assert.equal(rows.length, 3);
  assert.equal(calls.length, rows.length);
  for (const { url, options } of calls) {
    assert.match(url, /^https:\/\/(iem\.edu\.in|exam\.iem\.edu\.in|uem\.edu\.in)\//);
    assert.equal(options.redirect, 'manual');
    assert.equal(options.method, 'GET');
  }
  assert.ok(rows.every((row) => /^[a-f0-9]{64}$/.test(row.hash)));
  assert.ok(rows.every((row) => row.excerpt.includes('IEMJEE & Admissions')));
  assert.ok(rows.every((row) => !/bad\(\)|hidden|\.x\{\}/.test(row.excerpt)));
});

test('collectSources rejects redirects and non-HTML responses without following them', async () => {
  let calls = 0;
  globalThis.fetch = async () => { calls++; return response('', { status: 302, headers: { location: 'https://attacker.example/' } }); };
  const { collectSources } = loadTs('src/lib/growth/sources.ts');
  const rows = await collectSources();
  assert.equal(calls, 3);
  assert.ok(rows.every((row) => row.error === 'Redirect rejected' && row.hash === '' && row.excerpt === ''));

  globalThis.fetch = async () => response('not html', { type: 'application/pdf' });
  const nonHtmlRows = await collectSources();
  assert.ok(nonHtmlRows.every((row) => row.error === 'Unexpected content type'));
});

test('collectSources bounds response size and reports per-source fetch failures', async () => {
  globalThis.fetch = async () => new Response(new ReadableStream({
    start(controller) { controller.enqueue(new Uint8Array(1_000_001)); },
  }), { headers: { 'content-type': 'text/html' } });
  const { collectSources } = loadTs('src/lib/growth/sources.ts');
  const rows = await collectSources();
  assert.ok(rows.every((row) => row.error === 'Response exceeded size limit'));
  assert.ok(rows.every((row) => row.hash === '' && row.excerpt === ''));
});
