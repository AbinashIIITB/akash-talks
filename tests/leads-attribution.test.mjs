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

test('does not add later campaign tags to an untagged first touch', () => {
  const request = new Request('https://akashtalks.in/api/contact', {
    headers: {
      referer: 'https://akashtalks.in/contact?utm_source=internal&utm_medium=cpc&utm_campaign=contact&gclid=later-click',
    },
  });
  const body = {
    sourcePage: '/contact',
    guidePath: '/iem/exams/iemjee',
    campaign: 'legacy_later_campaign',
    utm: {
      landing_page: '/iem/exams/iemjee',
      referrer_host: 'www.google.co.in',
    },
  };
  assert.deepEqual(extractLeadAttribution(request, body), {
    landing_page: '/iem/exams/iemjee',
    referrer_host: 'www.google.co.in',
    guide_path: '/iem/exams/iemjee',
  });
  assert.equal(extractLeadSourcePage(request, body), '/contact');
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

for (const [route, name] of [['contact', { firstName: 'QA' }], ['counselling', { fullName: 'QA Lead' }]]) {
  test(`${route} returns the shared lead ID only when a primary store accepts the enquiry`, async () => {
    let sheetAccepts = false;
    let crmAccepts = false;
    let sheetLead;
    let crmReceipt;
    const pending = [];
    const sheetStates = [];
    const dependencies = {
      'next/server': { NextResponse: Response, after: (task) => pending.push(task) },
      'crypto': await import('node:crypto'),
      '@/lib/google-sheets': { appendToGoogleSheet: async (lead) => {
        sheetLead = lead;
        if (!sheetAccepts) throw new Error('Test sheet failure');
      } },
      '@/lib/notifications': { sendEmailNotification: async () => {}, sendTelegramNotification: async () => {} },
      '@/lib/zoho-crm': { pushLeadToZoho: async () => {} },
      '@/lib/attio': { pushLeadToAttio: async () => {} },
      '@/lib/validation': { validateIndianMobile: (phone) => ({ isValid: phone === '9123456789' }) },
      '@/lib/cms/leads-store': {
        saveLeadToSupabase: async (lead, _request, _body, meta) => {
          crmReceipt = { lead, id: meta.id };
          return crmAccepts;
        },
        markLeadSheetState: async (id, inSheet) => sheetStates.push({ id, inSheet }),
      },
      '@/lib/leads/form-input': {
        clean: { name: String, leadType: (_, fallback) => fallback, email: String, message: String, college: String },
        formRateLimit: async () => null,
        readFormBody: (request) => request.json(),
      },
      '@/lib/leads/attribution': module.exports,
    };
    const routeSource = fs.readFileSync(path.resolve(root, `src/app/api/${route}/route.ts`), 'utf8');
    const { outputText } = ts.transpileModule(routeSource, {
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
    });
    const routeExports = {};
    new Function('require', 'exports', 'console', outputText)((id) => dependencies[id], routeExports, { error() {} });
    const submit = (phone) => routeExports.POST(new Request(`https://akashtalks.in/api/${route}`, {
      method: 'POST',
      body: JSON.stringify({
        ...name, phone, sourcePage: '/contact', guidePath: '/iem/exams/iemjee/eligibility',
        utm: { utm_medium: 'referral', landing_page: '/iem/exams/iemjee' },
      }),
    }));

    assert.equal((await submit('bad-phone')).status, 400);
    assert.equal(sheetLead, undefined);
    const failed = await submit('9123456789');
    assert.equal(failed.status, 500);
    assert.equal((await failed.json()).leadId, undefined);

    crmAccepts = true;
    const stored = await submit('9123456789');
    assert.equal(stored.status, 200);
    const { leadId } = await stored.json();
    assert.equal(leadId, sheetLead.leadId);
    assert.equal(leadId, crmReceipt.id);
    assert.equal(crmReceipt.lead.sourcePage, '/contact');
    assert.deepEqual(crmReceipt.lead.utm, {
      utm_medium: 'referral', landing_page: '/iem/exams/iemjee', guide_path: '/iem/exams/iemjee/eligibility',
    });
    assert.equal(pending.length, 1);
    await pending.pop()();
    assert.deepEqual(sheetStates, [{ id: leadId, inSheet: false }]);

    crmAccepts = false;
    sheetAccepts = true;
    const sheetOnly = await submit('9123456789');
    assert.equal(sheetOnly.status, 200);
    assert.equal((await sheetOnly.json()).leadId, sheetLead.leadId);
    assert.equal(pending.length, 0);
  });
}
