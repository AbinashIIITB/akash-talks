import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

function inviteBuilder(mode) {
  const source = readFileSync(new URL('../src/lib/team/guard.ts', import.meta.url), 'utf8');
  const { outputText } = ts.transpileModule(source, {compilerOptions: {module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022}});
  const api = {};
  const site = 'https://www.akashtalks.in';
  new Function('exports', 'require', 'process', outputText)(api, id => id === '@/lib/seo' ? {SITE_URL: site} : {}, {env: {NODE_ENV: mode}});
  return api.inviteUrl;
}

test('new and regenerated production invites use the canonical HTTPS site behind a proxy', () => {
  for (const path of ['/api/admin/team', '/api/admin/team/123']) {
    const req = new Request('http://localhost:3000' + path, {headers: {'x-forwarded-host':'localhost:3000'}});
    const link = new URL(inviteBuilder('production')(req, 'sample+token&value'));
    assert.equal(link.origin + link.pathname, 'https://www.akashtalks.in/admin/invite');
    assert.equal(link.search, '');
    assert.equal(new URLSearchParams(link.hash.slice(1)).get('token'), 'sample+token&value');
  }
});

test('development invites retain the local port', () => {
  assert.equal(inviteBuilder('development')(new Request('http://localhost:3030/api/admin/team'), 'abc'), 'http://localhost:3030/admin/invite#token=abc');
});
