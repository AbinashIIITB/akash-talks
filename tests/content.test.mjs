import test from 'node:test';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const nodeRequire = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';
const root = path.resolve(__dirname, '..');
const cache = new Map();
function load(file) {
 const resolved = path.resolve(root, file);
 if (cache.has(resolved)) return cache.get(resolved).exports;
 const loadedModule = { exports: {} }; cache.set(resolved, loadedModule);
 const code = ts.transpileModule(fs.readFileSync(resolved, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true, resolveJsonModule: true } }).outputText;
 const scopedRequire = (id) => id.startsWith('@/') ? id.endsWith('.json') ? nodeRequire(path.join(root, 'src', id.slice(2))) : load(`src/${id.slice(2)}.ts`) : nodeRequire(id);
 new Function('require', 'module', 'exports', code)(scopedRequire, loadedModule, loadedModule.exports);
 return loadedModule.exports;
}
const { articles, publishedArticles, hiddenArticlePaths, canonicalArticlePath, findArticle, contentMetadata, articleSchema, articleBreadcrumbTrail, articleDisplayTitle, articleForDisplay, jsonLdText } = load('src/lib/content.ts');
const { calculateBudget, programmeFees } = load('src/lib/budget.ts');
const { sitemapSections, liveSitemapUrls, sitemapIndexXml, xmlEscape } = load('src/lib/sitemap-data.ts');
const { examListingPath } = load('src/content/cms/exams-index.defaults.ts');
const { sources } = nodeRequire('../src/content/admissions.json');

test('published pages have unique decisions, sources, dates and no orphan related links', () => {
 assert(publishedArticles.length >= 1000 && publishedArticles.length <= 2000);
 assert.equal(new Set(publishedArticles.map(a => a.path)).size, publishedArticles.length);
 assert.equal(new Set(publishedArticles.map(a => a.title)).size, publishedArticles.length);
 const bodies = new Set();
 for (const a of publishedArticles) {
  assert.match(a.path, /^\/(iem|uem|guides|blog)(\/[a-z0-9-]+)*$/);
  assert(a.sections.length >= 3, a.path);
  assert(a.sections.every(s => s.paragraphs.length && s.paragraphs.every(p => p.trim())), a.path);
  const body = JSON.stringify(a.sections); assert(!bodies.has(body), `Duplicate body: ${a.path}`); bodies.add(body);
  assert(a.sources.length && a.sources.every(key => sources[key]?.url.startsWith('https://')), a.path);
  assert(a.related.length && a.related.every(p => p !== a.path && canonicalArticlePath(p) === p && findArticle(p)), a.path);
  assert.match(a.updated, /^\d{4}-\d{2}-\d{2}$/);
  assert(a.published <= a.updated && a.updated <= new Date().toISOString().slice(0,10));
 }
});
test('metadata and article schema resolve each canonical page and visible sources', () => {
 assert.equal(canonicalArticlePath('/guides/iemjee-counselling-seat-acceptance-fee-payment-guide'), '/iem/salt-lake/fees');
 assert.equal(findArticle('/guides/iemjee-counselling-seat-acceptance-fee-payment-guide').path, '/iem/salt-lake/fees');
 for (const a of publishedArticles) {
  const meta = contentMetadata(a.path, a.title, a.description, a);
  assert.equal(meta.alternates.canonical, `https://www.akashtalks.in${a.path}`);
  assert.equal(meta.robots.index, true);
  assert.equal(meta.openGraph.url, meta.alternates.canonical);
  const schema = articleSchema(a)['@graph'][0];
  assert.equal(schema.headline, articleDisplayTitle(a.path, a.title));
  assert.equal(schema.citation.length, a.sources.length);
  assert.equal(schema.author.name, a.author);
  assert(!JSON.stringify(schema).includes('AggregateRating'));
 }
 assert.equal(findArticle('/iem/not-a-published-guide'), undefined);
 assert(!jsonLdText({ text: '</script><script>alert(1)</script>' }).includes('<'));
});
test('IEM and UEM article breadcrumbs describe the admission guide hierarchy', () => {
 const iemHub = findArticle('/iem');
 const iemGuide = findArticle('/iem/salt-lake/fees');
 const iemjeeGuide = findArticle('/iem/exams/iemjee');
 const uemGuide = publishedArticles.find(a => a.path.startsWith('/uem/'));
 assert.deepEqual(articleBreadcrumbTrail(iemHub).map(({ label, href }) => ({ label, href })), [
  { label: 'Home', href: '/' }, { label: 'IEM Kolkata Admission 2027: Courses, Eligibility & Fees', href: undefined },
 ]);
 assert.deepEqual(articleBreadcrumbTrail(iemGuide).map(({ label, href }) => ({ label, href })), [
  { label: 'Home', href: '/' }, { label: 'IEM Kolkata admission', href: '/iem' }, { label: articleDisplayTitle(iemGuide.path, iemGuide.title), href: undefined },
 ]);
 assert.equal(articleBreadcrumbTrail(uemGuide)[1].label, 'UEM admission guides');
 const iemjeeMetadata = contentMetadata(iemjeeGuide.path, iemjeeGuide.title, iemjeeGuide.description, iemjeeGuide);
 assert.equal(iemjeeMetadata.title.absolute, 'IEMJEE 2027: Exam Date, Registration & B.Tech Eligibility | Akash Talks');
 assert.equal((iemjeeMetadata.title.absolute.match(/Akash Talks/g) || []).length, 1);
 const crumbs = articleSchema(iemGuide)['@graph'].find(node => node['@type'] === 'BreadcrumbList').itemListElement;
 assert.equal(crumbs[1].item, 'https://www.akashtalks.in/iem');
 assert(!Object.hasOwn(crumbs.at(-1), 'item'));
 const examCrumbs = articleBreadcrumbTrail(findArticle('/guides/iem-exam-dates'));
 assert.equal(examCrumbs[1].href, '/iem');
 assert.equal(examCrumbs[2].href, '/iem/exams/iemjee');
 assert.equal(articleBreadcrumbTrail(findArticle('/guides/mba-iem-uem'))[1].href, '/iem');
 assert.equal(articleBreadcrumbTrail(findArticle('/blog/read-a-fee-letter'))[1].href, '/blog');
 const hub = articleForDisplay(iemHub);
 assert.match(hub.summary, /courses/);
 assert(hub.sections.some(section => section.paragraphs.some(paragraph => paragraph.includes('MBA'))));
 assert(hub.sources.includes('iem-mba-2027'));
 const feeFaqs = hub.faqs.filter(faq => faq.question === 'Where can I check IEM Kolkata B.Tech fees?');
 assert.equal(feeFaqs.length, 1);
 assert.match(feeFaqs[0].answer, /₹9\.66 lakh/);
 const editedHub = articleForDisplay({ ...iemHub, title: 'Editor title', sections: [{ heading: 'Editor section', paragraphs: ['Editor copy'] }] });
 assert.equal(editedHub.title, 'Editor title');
 assert.deepEqual(editedHub.sections, [{ heading: 'Editor section', paragraphs: ['Editor copy'] }]);
});
test('sitemaps contain canonical published URLs and separate blog inventory', () => {
 const urls = liveSitemapUrls();
 assert.equal(new Set(urls).size, urls.length);
 for (const a of publishedArticles) assert(urls.includes(`https://www.akashtalks.in${a.path}`), a.path);
 for (const path of hiddenArticlePaths) assert(!urls.includes(`https://www.akashtalks.in${path}`), path);
 for (const path of Object.keys(nodeRequire('../src/content/guide-redirects.json'))) assert(!urls.includes(`https://www.akashtalks.in${path}`), path);
 assert(!urls.some(u => u.includes('/from/') || u.includes('/rank/') || u.endsWith('/iemjee-2027') || u === 'https://www.akashtalks.in/exams/iemjee'));
 assert(urls.includes('https://www.akashtalks.in/colleges/institute-of-engineering-management-kolkata'));
 assert.equal(sitemapSections().flatMap(s => s.entries).find(e => e.url.endsWith('/tools/admission-budget'))?.lastModified, '2026-11-27');
 assert.equal(sitemapSections().flatMap(s => s.entries).find(e => e.url.endsWith('/tools/iemjee-study-planner'))?.lastModified, '2026-12-13');
 for (const s of sitemapSections()) { assert(s.entries.length <= 2000); assert(s.entries.every(e => e.lastModified && new URL(e.url).host === 'www.akashtalks.in')); }
 assert(sitemapSections().find(s => s.id.startsWith('blog-')).entries.every(e => e.url.includes('/blog')));
 assert.match(sitemapIndexXml(), /sitemapindex/);
 assert.equal(xmlEscape('A&B<"'), 'A&amp;B&lt;&quot;');
});
test('exam listing paths canonicalize aliases and exclude them from CMS sitemaps', () => {
 assert.equal(examListingPath('bitsat-2026'), '/exams/bitsat-2027');
 assert.equal(examListingPath('srmjeee-2026'), '/exams/srmjeee-2027');
 assert.equal(examListingPath('wbjee-2026'), '/exams/wbjee-2027');
 assert.equal(examListingPath('iemjee-2027'), '/iem/exams/iemjee');
 const urls = liveSitemapUrls({ articles: [], colleges: [], medicalColleges: [], exams: [
  { slug: 'bitsat-2026' }, { slug: 'bitsat-2027' }, { slug: 'srmjeee-2026' },
  { slug: 'srmjeee-2027' }, { slug: 'wbjee-2026' }, { slug: 'wbjee-2027' },
  { slug: 'iemjee-2027' }, { slug: 'iemcet-2027' }, { slug: 'iemjee' }, { slug: 'iemcet' }, { slug: 'iemcet-entrance-exam' },
 ] });
 for (const alias of ['bitsat-2026', 'srmjeee-2026', 'wbjee-2026', 'iemjee-2027', 'iemcet-2027', 'iemjee', 'iemcet', 'iemcet-entrance-exam']) {
  assert(!urls.includes(`https://www.akashtalks.in/exams/${alias}`), alias);
 }
 for (const canonical of ['bitsat-2027', 'srmjeee-2027', 'wbjee-2027']) {
  assert(urls.includes(`https://www.akashtalks.in/exams/${canonical}`), canonical);
 }
});
test('budget preserves cash-flow meaning and does not double-count refundable deposits', () => {
 assert.equal(161000 + 7 * 115000, programmeFees[0].total);
 const b = calculateBudget(945000, 4, 10000, 5000, 20000);
 assert.deepEqual(b, { living: 480000, other: 20000, deposit: 20000, cost: 1445000, cashNeeded: 1465000 });
 assert.deepEqual(calculateBudget(300000, 2, 0, 0, 0), { living: 0, other: 0, deposit: 0, cost: 300000, cashNeeded: 300000 });
 assert.equal(calculateBudget(100, 1, -10, NaN, Infinity).cashNeeded, 100);
});
test('generated search and optional directory match the published catalogue', () => {
 const index = nodeRequire('../src/content/search-index.json');
 assert.deepEqual(index.map(a => a.path), publishedArticles.map(a => a.path));
 const directory = fs.readFileSync(path.join(root, 'public/llms.txt'), 'utf8');
 for (const a of publishedArticles) assert(directory.includes(`https://www.akashtalks.in${a.path}`));
 const full = fs.readFileSync(path.join(root, 'public/llms-full.txt'), 'utf8');
 for (const a of publishedArticles) { assert(full.includes(a.title)); assert(full.includes(`Canonical: https://www.akashtalks.in${a.path}`)); }
});
test('IndexNow reports authorization and upstream failure without claiming indexing', async () => {
 const { POST } = load('src/app/api/indexnow/route.ts');
 const originalSecret = process.env.INDEXNOW_SUBMIT_SECRET;
 const originalKey = process.env.INDEXNOW_KEY;
 const originalFetch = global.fetch;
 process.env.INDEXNOW_SUBMIT_SECRET = 'local-test-only'; delete process.env.INDEXNOW_KEY;
 try {
  assert.equal((await POST(new Request('http://localhost/api/indexnow', { method: 'POST' }))).status, 401);
  const req = (urls) => new Request('http://localhost/api/indexnow', { method: 'POST', headers: { 'x-indexnow-secret': 'local-test-only', 'content-type': 'application/json' }, body: JSON.stringify({ urls }) });
  assert.equal((await POST(req(['https://unrelated.example/']))).status, 400);
  global.fetch = async () => new Response('', { status: 422 });
  const failed = await POST(req([liveSitemapUrls()[0]])); assert.equal(failed.status, 502); assert.equal((await failed.json()).accepted, 0);
  global.fetch = async () => new Response('', { status: 202 });
  const accepted = await POST(req([liveSitemapUrls()[0]])); assert.equal(accepted.status, 200);
  const data = await accepted.json(); assert.equal(data.accepted, 1); assert.equal(data.indexed, false);
  global.fetch = async () => { throw new Error('offline'); };
  assert.equal((await POST(req([liveSitemapUrls()[0]]))).status, 502);
 } finally {
  global.fetch = originalFetch;
  if (originalSecret === undefined) delete process.env.INDEXNOW_SUBMIT_SECRET; else process.env.INDEXNOW_SUBMIT_SECRET = originalSecret;
  if (originalKey === undefined) delete process.env.INDEXNOW_KEY; else process.env.INDEXNOW_KEY = originalKey;
 }
});

test('ad engagement stays distinct from successful lead conversions', async () => {
 const analytics = load('src/lib/gtag.ts');
 const events = [];
 global.window = { gtag: (...args) => events.push(args), location: new URL('https://www.akashtalks.in/uem/kolkata') };
 global.document = { referrer: '' };
 try {
  analytics.trackContentView('/uem/kolkata');
  analytics.trackCounsellingClick('/uem/kolkata');
  analytics.trackContactClick('phone');
  analytics.trackContactClick('email');
  analytics.trackContactClick('whatsapp');
  assert.equal(events[0][2].content_group, 'uem');
  const contactEvents = events.filter(event => event[1] === 'contact_click');
  assert.deepEqual(contactEvents.map(event => event[2].channel), ['phone', 'email', 'whatsapp']);
  assert(contactEvents.every(event => !Object.hasOwn(event[2], 'link_url')));
  assert(global.window.dataLayer.filter(event => event.event === 'contact_click').every(event => !Object.hasOwn(event, 'link_url')));
  await analytics.trackConversion({ leadType: 'Contact' });
  await analytics.trackConversion({ leadId: 'invalid', leadType: 'Contact' });
  assert(!events.some(event => event[1] === 'conversion' || event[1] === 'generate_lead'));
  assert(!global.window.dataLayer.some(event => event.event === 'generate_lead'));
  const leadId = 'a0350abe-47ca-4cfb-a929-8ad871a5754d';
  let completed = false;
  const processing = analytics.trackConversion({ leadId, leadType: 'Contact', college: 'UEM Kolkata', email: 'qa@example.com', phone: '+919999999999' })
   .then(() => { completed = true; });
  const ads = events.filter(event => event[1] === 'conversion');
  const ga4 = events.filter(event => event[1] === 'generate_lead');
  assert.equal(ads.length, 1);
  assert.equal(ga4.length, 1);
  assert.equal(ads[0][2].transaction_id, leadId);
  assert(!events.some(event => event[0] === 'set' && event[1] === 'user_data'));
  ads[0][2].event_callback();
  await Promise.resolve();
  assert.equal(completed, false);
  ga4[0][2].event_callback();
  await processing;
  assert.equal(completed, true);
 } finally { delete global.window; delete global.document; }
});

test('a blocked Google tag cannot hold a saved form on the page', async () => {
 const analytics = load('src/lib/gtag.ts');
 global.window = { gtag() {}, location: { href: 'https://www.akashtalks.in/contact' } };
 global.document = { referrer: '' };
 try {
  await analytics.trackConversion({ leadId: 'a0350abe-47ca-4cfb-a929-8ad871a5754d', redirectUrl: '/thank-you' });
  assert.equal(window.location.href, '/thank-you');
 } finally { delete global.window; delete global.document; }
});

test('large guide library pagination preserves complete coverage without huge rendered pages', () => {
 const { directoryGuides, GUIDE_PAGE_SIZE, guidePageCount, guidePageItems, guideDirectoryPagePaths } = load('src/lib/guide-directory.ts');
 const published = Array.from({ length: guidePageCount }, (_, i) => guidePageItems(i+1)).flat();
 assert.equal(published.length, directoryGuides.length);
 assert.equal(new Set(published.map(a=>a.path)).size, directoryGuides.length);
 assert(Array.from({ length: guidePageCount }, (_, i) => guidePageItems(i+1).length).every(n=>n<=GUIDE_PAGE_SIZE));
 assert.equal(guidePageItems(0), undefined);
 assert.equal(guidePageItems(guidePageCount+1), undefined);
 for (const p of guideDirectoryPagePaths()) assert(liveSitemapUrls().includes(`https://www.akashtalks.in${p}`));
});
test('preparation and course expansion records contain their actual learning or decision material', () => {
 const prepared = articles.filter(a=>a.category.endsWith(' preparation'));
 assert.equal(prepared.length, 732);
 for(const a of prepared) {
  const body = a.sections.flatMap(s=>s.paragraphs).join(' ');
  assert(body.split(/\s+/).length>=30,a.path);
  assert(a.sections.length>=4,a.path);
  assert(a.related.some(p=>p!==a.path&&p.includes('guides/')),a.path);
 }
 const decisions = articles.filter(a=>/eligibility-documents|fee-cashflow|campus-course|curriculum-inspection|placement-evidence|higher-study|compare-.*-vs-.*-iem-uem/.test(a.path));
 assert(decisions.length>=78);
});
test('preparation variants are distinct pages with their own titles, descriptions and sibling links', () => {
 const modes = ['concepts', 'worked-example', 'practice', 'mistakes'];
 const shingles = (a) => { const w = [a.title, a.summary, ...a.sections.flatMap(s => [s.heading, ...s.paragraphs])].join(' ').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim().split(/\s+/); return new Set(w.slice(4).map((_, i) => w.slice(i, i + 5).join(' '))); };
 const jaccard = (x, y) => { let n = 0; for (const v of x) if (y.has(v)) n++; return n / (x.size + y.size - n); };
 const units = new Map();
 for (const a of articles.filter(a => a.category.endsWith(' preparation'))) {
  const mode = modes.find(m => a.path.endsWith(`-${m}`)); assert(mode, a.path);
  const base = a.path.slice(0, -mode.length - 1);
  (units.get(base) ?? units.set(base, {}).get(base))[mode] = a;
  assert(a.title.length <= 60, a.title);
  assert(a.description.length <= 155 && a.description.endsWith('.') && !a.description.endsWith('...'), a.description);
  assert(a.related.includes('/iem/exams/iemjee'), a.path);
 }
 assert.equal(new Set(articles.filter(a => a.category.endsWith(' preparation')).map(a => a.description)).size, units.size * 4);
 for (const [base, unit] of units) {
  assert.deepEqual(Object.keys(unit).sort(), [...modes].sort(), base);
  for (const m of modes) for (const other of modes) if (m !== other) {
   assert(unit[m].related.includes(unit[other].path), `${unit[m].path} -> ${other}`);
   assert(jaccard(shingles(unit[m]), shingles(unit[other])) < 0.3, `${unit[m].path} overlaps ${other}`);
  }
 }
});

test('IEM schedule, course routes and sitemap dates stay consistent', () => {
 const hub = articleForDisplay(findArticle('/iem'));
 assert.deepEqual(hub.sections[0].table.rows.map(row => row[0]), ['B.Tech', 'BBA', 'BCA', 'MBA', 'MCA']);
 const dates = new Map(sitemapSections().flatMap(section => section.entries.map(entry => [new URL(entry.url).pathname, entry.lastModified])));
 for (const route of ['/iem', '/guides/iem-exam-dates', '/iem/exams/iemjee', '/guides/iem-exam-apply']) {
  const page = articleForDisplay(findArticle(route));
  assert.doesNotMatch(JSON.stringify(page), /11 am to 2 pm|runs backwards|8 December 2027/);
  assert.equal(dates.get(route), page.updated);
 }
 const schedule = findArticle('/guides/iem-exam-dates').sections[0].table.rows;
 assert.equal(schedule[0][1], '3 April 2027');
 assert.equal(schedule[0][2], 'Noon to 2 pm');
 assert.equal(schedule[1][1], '8 December 2026 to 30 May 2027');
 assert.notEqual(findArticle('/iem/exams/iemjee/syllabus').description, findArticle('/iem/exams/iemcet/syllabus').description);
});
