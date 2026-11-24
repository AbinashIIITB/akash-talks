import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = fs.readFileSync(path.resolve(root, 'src/lib/leads/attribution.ts'), 'utf8');
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
});
const module = { exports: {} };
new Function('module', 'exports', outputText)(module, module.exports);
const { extractLeadAttribution, extractLeadSourcePage, formatLeadAttribution } = module.exports;

test('keeps first-touch attribution when the form is submitted from another page', () => {
  const request = new Request('https://akashtalks.in/api/contact', {
    headers: { referer: 'https://akashtalks.in/contact?utm_source=internal&utm_campaign=contact' },
  });
  const body = {
    sourcePage: '/contact',
    utm: {
      utm_source: 'google',
      utm_medium: 'cpc',
      utm_campaign: 'iemjee_2027',
      utm_content: 'fees_sitelink',
      gclid: 'click-123',
      landing_page: '/iem/exams/iemjee?utm_source=google',
      referrer_host: 'www.google.com',
    },
  };

  assert.deepEqual(extractLeadAttribution(request, body), {
    gclid: 'click-123',
    utm_source: 'google',
    utm_medium: 'cpc',
    utm_campaign: 'iemjee_2027',
    utm_content: 'fees_sitelink',
    landing_page: '/iem/exams/iemjee',
    referrer_host: 'www.google.com',
  });
  assert.equal(extractLeadSourcePage(request, body), '/contact');
  assert.deepEqual(formatLeadAttribution(body.utm, '/contact'), [
    'Submission page: /contact',
    'First-touch landing page: /iem/exams/iemjee',
    'Acquisition: gclid=click-123; utm_source=google; utm_medium=cpc; utm_campaign=iemjee_2027; utm_content=fees_sitelink; referrer_host=www.google.com',
  ]);
});

test('supports referrer query strings and legacy top-level form payloads', () => {
  const request = new Request('https://akashtalks.in/api/contact', {
    headers: { referer: 'https://akashtalks.in/iem/exams/iemjee?utm_source=bing&utm_medium=organic&utm_term=iemjee' },
  });
  assert.deepEqual(extractLeadAttribution(request, {
    source: 'legacy_source', campaign: 'legacy_campaign', landingPage: '/legacy',
  }), {
    utm_source: 'bing',
    utm_medium: 'organic',
    utm_term: 'iemjee',
    utm_campaign: 'legacy_campaign',
    landing_page: '/legacy',
  });
  assert.equal(extractLeadSourcePage(request, {}), '/iem/exams/iemjee');
});

test('retains paid click identifiers from first touch across navigation', () => {
  const source = fs.readFileSync(path.resolve(root, 'src/lib/utm.ts'), 'utf8');
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const browser = { location: new URL('https://akashtalks.in/iem/exams/iemjee?gbraid=app-click&wbraid=web-click&msclkid=bing-click') };
  const browserExports = {};
  new Function('exports', 'window', 'document', 'sessionStorage', outputText)(
    browserExports, browser, { referrer: 'https://www.google.co.in/' }, { getItem: () => null, setItem: () => {} },
  );
  browserExports.captureUtm();
  browser.location = new URL('https://akashtalks.in/contact');
  const body = { sourcePage: '/contact', utm: browserExports.getStoredUtm() };
  assert.deepEqual(extractLeadAttribution(undefined, body), {
    gbraid: 'app-click', wbraid: 'web-click', msclkid: 'bing-click',
    landing_page: '/iem/exams/iemjee', referrer_host: 'www.google.co.in',
  });
  assert.equal(extractLeadSourcePage(undefined, body), '/contact');
});

test('ignores unknown attribution fields and sanitizes unsafe paths and values', () => {
  const output = extractLeadAttribution(undefined, {
    utm: { utm_source: '  google\nads ', admin_token: 'secret', landing_page: 'https://evil.test/path?q=1' },
    sourcePage: 'https://evil.test/contact?private=1',
  });
  assert.deepEqual(output, { utm_source: 'google ads', landing_page: '/path' });
  assert.equal(extractLeadSourcePage(undefined, { sourcePage: 'https://evil.test/contact?private=1' }), '/contact');
});
