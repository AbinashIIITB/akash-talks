import { readFileSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";
const origin = process.env.TEST_ORIGIN || "http://127.0.0.1:3189";
const site = "https://www.akashtalks.in";
const publishedCms = process.argv.includes("--published-cms");
const focused = process.argv.includes("--iem") || publishedCms;
const iemCollegeProfile = "/colleges/institute-of-engineering-management-kolkata";
const aptitudeGuide = "/guides/iemjee-syllabus-aptitude-prep-guide-for-2027";
const cmsDraftPaths = new Set([
 "/iem/exams/iemjee",
 aptitudeGuide,
 ...[
  "iem-admission-through-iemjee-or-wbjee-a-decision-guide",
  "iemjee-2027-b-tech-laptop-specs-and-software-guide",
  "iemjee-counselling-seat-acceptance-fee-payment-guide",
  "iemjee-2027-refund-rules-switching-to-govt-colleges",
  "iem-kolkata-branch-change-rules-internal-sliding-guide",
  "iemjee-counselling-choice-filling-iem-vs-uem-strategy",
  "iemjee-minimum-board-percentage-requirement-guide",
  "iemjee-spot-round-counselling-b-tech-vacancy-guide",
  "iemjee-online-exam-from-home-requirements-and-rules",
  "can-i-give-iemjee-twice-multiple-attempts-and-best-score-rules",
  "iemjee-difficulty-level-compared-to-wbjee-a-guide",
  "iemjee-2027-how-10th-and-12th-marks-impact-placements",
  "iemjee-syllabus-role-of-english-and-communication",
  "iemjee-registration-2027-how-to-fix-application-errors",
  "iemjee-syllabus-class-11-vs-class-12-pcm-split",
  "iemjee-counselling-choosing-between-uem-kolkata-and-jaipur",
  "iemjee-2027-tie-breaking-and-class-12-marks-rules",
  "iemjee-counselling-2027-cse-seat-allotment-at-iem-salt-lake",
  "iemjee-2027-vidya-lakshmi-loan-guide-for-iem-and-uem-admissions",
  "iemjee-registration-2027-nios-and-open-schooling-guide",
  "iemjee-2027-iem-salt-lake-hostels-pgs-and-commute",
  "iemjee-2027-is-phase-1-easier-to-crack",
  "iemjee-registration-2027-photo-and-signature-rules",
  "iemjee-2027-are-scientific-calculators-allowed",
  "iemjee-2027-how-75-attendance-affects-placements",
  "iemjee-counselling-managing-pending-class-12-results",
 ].map(slug => `/guides/${slug}`),
]);
const oldFeeQuote = /10,05,000|10\.05 lakh/i;
const oldNewTownLink = /href="(?:https:\/\/www\.akashtalks\.in)?\/iem\/new-town(?:[?#][^"]*)?"/;
const priorityPaths = [
 iemCollegeProfile,
 "/iem", "/uem", "/iem/salt-lake", "/uem/kolkata", "/iem/fees", "/iem/direct-admission", "/sitemap",
 "/iem/management-quota",
 "/iem/salt-lake/fees", "/uem/kolkata/fees", "/guides/mba-iem-uem",
 "/iem/exams/iemjee", "/iem/exams/iemjee/eligibility", "/iem/exams/iemjee/centres",
 "/iem/exams/iemcet", "/guides/iem-exam-dates", "/guides/iem-exam-apply",
 "/guides/iem-exam-admit-card", "/guides/iem-exam-result",
 "/guides/admission-gap-year", "/blog/salt-lake-new-town-commute",
 "/guides/iemjee-counselling-seat-acceptance-fee-payment-guide",
 "/guides/iemjee-2027-refund-rules-switching-to-govt-colleges",
 "/guides/iem-kolkata-branch-change-rules-internal-sliding-guide",
 "/guides/iemjee-counselling-choice-filling-iem-vs-uem-strategy",
 "/guides/iemjee-minimum-board-percentage-requirement-guide",
 "/guides/iemjee-spot-round-counselling-b-tech-vacancy-guide",
 "/guides/iemjee-online-exam-from-home-requirements-and-rules",
 "/guides/can-i-give-iemjee-twice-multiple-attempts-and-best-score-rules",
 "/guides/iem-admission-through-iemjee-or-wbjee-a-decision-guide",
 "/guides/iem-wbjee-route", "/guides/kolkata-course-fees", "/iem/exams/iemjee/sample-paper",
];
const redirects = new Map([
 ['/IEM/Admissions', '/iem'],
 ['/iem/new-town', '/uem/kolkata'],
 ['/guides/direct-admission', '/iem/direct-admission'],
 ['/iem/routes/direct-counselling', '/iem/direct-admission'],
 ['/iem/exams/iemjee-2027/dates', '/guides/iem-exam-dates'],
 ['/iem/exams/iemjee-2027/eligibility', '/iem/exams/iemjee/eligibility'],
 ['/exams/iemjee', '/iem/exams/iemjee'],
 ['/iem/routes/wbjee', '/guides/iem-wbjee-route'],
 ['/iem/exams/iemjee-2027/sample-paper', '/iem/exams/iemjee/sample-paper'],
 ...Object.entries(JSON.parse(readFileSync(new URL('../src/content/guide-redirects.json', import.meta.url), 'utf8'))),
]);
const canonicalPaths = (paths) => new Set([...paths].map((path) => redirects.get(path) ?? path));
const report = { origin, checkedAt: new Date().toISOString(), pages: [], checks: [] };
const get = (path, options = {}) => fetch(`${origin}${path}`, { redirect: "manual", signal: AbortSignal.timeout(20000), ...options });
const locs = (xml) => [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1]);
const decode = (s) => s.replaceAll("&amp;", "&").replaceAll("&quot;", '"').replaceAll("&#x27;", "'");
const index = await get('/sitemap.xml'); assert.equal(index.status, 200);
assert.match(index.headers.get('content-type'), /xml/);
const inventories = locs(await index.text()); assert(inventories.length >= 3);
let urls = [];
for (const sitemap of inventories) { const r = await get(new URL(sitemap).pathname); assert.equal(r.status, 200, sitemap); const text = await r.text(); assert.match(text, /<urlset/); urls.push(...locs(text)); }
assert.equal(new Set(urls).size, urls.length);
const requiredPaths = canonicalPaths(publishedCms ? [...priorityPaths, ...cmsDraftPaths] : priorityPaths);
for (const path of requiredPaths) assert(urls.includes(site + path), `Missing priority guide in sitemap: ${path}`);
for (const [old] of redirects) assert(!urls.includes(site + old), `Redirecting URL appears in sitemap: ${old}`);
if (focused) urls = Array.from(requiredPaths, path => site + path);
const titles = new Set();
let cursor = 0;
async function worker() {
 while (cursor < urls.length) {
  const url = urls[cursor++]; const path = new URL(url).pathname;
  const response = await get(path); assert.equal(response.status, 200, `${path}: redirected or failed`);
  const html = await response.text();
  if (path === "/iem" || path === "/uem/kolkata" || path === "/sitemap") {
   assert(!oldNewTownLink.test(html), `${path}: links to the legacy New Town URL`);
  }
  const canonical = html.match(/<link[^>]+rel="canonical"[^>]+href="([^"]+)"/);
  assert(canonical, `Missing canonical: ${path}`); assert.equal(decode(canonical[1]), url, `Canonical mismatch: ${path}`);
  const h1s = [...html.matchAll(/<h1(?:\s[^>]*)?>/g)].length; assert.equal(h1s, 1, `Expected one h1: ${path}`);
  const title = html.match(/<title>(.*?)<\/title>/s)?.[1]; assert(title, `Missing title: ${path}`); assert(!titles.has(title), `Duplicate title: ${path}`); titles.add(title);
  assert(!/<meta[^>]+name="robots"[^>]+content="[^"]*noindex/.test(html), `Sitemap URL noindexed: ${path}`);
  const scripts = [...html.matchAll(/<script[^>]+type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)];
  assert(scripts.length, `Missing JSON-LD: ${path}`);
  const structuredData = scripts.map(m => JSON.parse(m[1]));
  if (publishedCms && cmsDraftPaths.has(path)) {
   const nodes = structuredData.flatMap(data => Array.isArray(data?.["@graph"]) ? data["@graph"] : []);
   const article = nodes.find(node => node?.["@id"] === `${url}#article`);
   assert(typeof article?.dateModified === "string" && article.dateModified.slice(0, 10) >= "2026-11-24", `${path}: corrected article revision is not public`);
   assert(!oldFeeQuote.test(html), `${path}: unsupported fee quote is still present`);
  }
  report.pages.push({ path, status: response.status, canonical: url, h1s, jsonLdBlocks: scripts.length });
 }
}
await Promise.all(Array.from({ length: 4 }, worker));
report.checks.push(`Crawled ${urls.length} sitemap URLs: 200, one h1, matching canonical, unique title, parseable JSON-LD, indexable.`);
for (const path of ['/llms.txt', '/llms-full.txt']) {
 const r = await get(path);
 assert.equal(r.status, 200);
 const content = await r.text();
 assert(content.includes('Akash Talks'));
 if (publishedCms && path === '/llms-full.txt') {
  assert(!oldFeeQuote.test(content), 'The generated reading file still contains the unsupported fee quote');
  assert(!content.includes(site + aptitudeGuide), 'The generated reading file still lists the retired aptitude guide');
 }
}
if (publishedCms) report.checks.push(`Verified ${[...cmsDraftPaths].filter(path => !redirects.has(path)).length} revised CMS articles and the regenerated full reading file.`);
const contextualContact = await get('/contact?guide=%2Fiem%2Fexams%2Fiemjee%2Feligibility');
assert.equal(contextualContact.status, 200);
const contactHtml = await contextualContact.text();
assert(/Your enquiry:[^<]*IEMJEE/i.test(contactHtml.replaceAll('<!-- -->', '')), 'Missing IEMJEE enquiry context');
for (const [old, target] of redirects) {
 const r = await get(old + '?utm_source=qa_navigation');
 assert.equal(r.status, 308, old);
 const dest = new URL(r.headers.get('location'), origin);
 assert.equal(dest.pathname, target, old);
 assert.equal(dest.searchParams.get('utm_source'), 'qa_navigation', old);
}
report.checks.push(`Priority pages are in the sitemap, the selected guide is shown on the contact form, and ${redirects.size} legacy redirects preserve attribution.`);

if (focused) {
 const bilingualGuides = [
  '/iem/exams/iemjee/eligibility', '/guides/iem-exam-counselling', '/guides/iem-exam-apply',
  '/guides/iem-exam-admit-card', '/blog/wbjee-vs-iemjee-admission-strategy',
  '/guides/admission-gap-year', '/blog/salt-lake-new-town-commute', '/iem/salt-lake/fees',
  '/guides/iem-wbjee-route',
 ];
 for (const path of bilingualGuides) {
  const html = await (await get(path)).text();
  const anchor = html.match(/id="([^"]*[\u0980-\u09ff][^"]*)"/)?.[1]
   ?? html.match(/<section[^>]*\bid="([^"]+)"[^>]*>\s*<h2>[^<]*in Bengali<\/h2>/i)?.[1];
  assert(anchor && html.includes(`href="#${anchor}"`), `${path}: missing Bengali section link or target`);
  assert(html.includes('"inLanguage":["en-IN","bn-IN"]'), `${path}: missing bilingual metadata`);
 }
 assert(contactHtml.includes('\\"analyticsId\\":\\"G-QJ1M0Z9R9W\\"'), 'Akash Talks GA4 web stream is not configured on the contact form');
 const adminLogin = await get('/admin/login');
 assert.equal(adminLogin.status, 200);
 const googleNoScript = /<iframe[^>]+src="https:\/\/www\.googletagmanager\.com\/ns\.html/;
 assert.match(contactHtml, googleNoScript, 'Contact form is missing the Google Tag Manager fallback');
 assert.doesNotMatch(await adminLogin.text(), googleNoScript, 'Admin login embeds the public Google Tag Manager fallback');
 report.checks.push(`${bilingualGuides.length} guides include Bengali section links and bilingual metadata. The contact form includes the expected GA4 configuration.`);
 const enquiryRoutes = [
  ['/iem', 'Ask about IEM B.Tech', 'IEM B.Tech counselling enquiry'],
  ['/iem/exams/iemjee', 'Ask about IEM B.Tech', 'IEM B.Tech counselling enquiry'],
  ['/guides/iem-exam-dates', 'Ask about IEM B.Tech', 'IEM B.Tech counselling enquiry'],
  ['/guides/iem-exam-counselling', 'Ask about IEM B.Tech', 'IEM B.Tech counselling enquiry'],
  ['/guides/mba-iem-uem', 'Ask about IEM MBA', 'IEM Kolkata MBA counselling enquiry'],
  ['/guides/mba-eligibility-documents-iem-uem', 'Ask about IEM MBA', 'IEM Kolkata MBA counselling enquiry'],
 ];
 for (const [guide, label, heading] of enquiryRoutes) {
  const contactPath = `/contact?guide=${encodeURIComponent(guide)}`;
  const guideHtml = await (await get(guide)).text();
  assert(guideHtml.includes(`href="${contactPath}#enquiry"`) && guideHtml.includes(label), `${guide}: missing direct enquiry link`);
  const enquiry = await get(contactPath);
  assert.equal(enquiry.status, 200, contactPath);
  const html = await enquiry.text();
  assert(html.includes('id="enquiry"') && html.includes(heading), `${guide}: missing course-specific form destination`);
  assert(html.includes('Independent Counselling in Kolkata') && html.includes('Admission offers come from the institution.'), `${guide}: missing independent counselling identity`);
  assert(/href="tel:\+?\d{7,15}"/.test(html) && /href="mailto:[^"]+"/.test(html), `${guide}: missing tap-to-call or email link`);
 }
 report.checks.push(`${enquiryRoutes.length} IEM guides link to their course-specific enquiry form with callable phone and email links.`);
 const feesGuideHtml = await (await get('/iem/salt-lake/fees')).text();
 assert(feesGuideHtml.includes('href="/tools/admission-budget#budget-calculator"'), 'IEM fees guide is missing its calculator link');
 const budgetHtml = await (await get('/tools/admission-budget')).text();
 assert(budgetHtml.includes('id="budget-calculator"') && budgetHtml.includes('Request a B.Tech counselling callback'), 'Budget calculator is missing the fees enquiry action');
 const decisionSources = [
  ['/iem/salt-lake/fees', 'https://iem.edu.in/admissions/'],
  ['/guides/iem-exam-counselling', 'https://iem.edu.in/admissions/'],
  ['/iem/exams/iemjee/eligibility', 'https://iem.edu.in/admissions/'],
  ['/iem/exams/iemjee', 'https://iem.edu.in/iemjee-2027/'],
  ['/guides/iem-exam-admit-card', 'https://exam.iem.edu.in/hall-ticket'],
  ['/guides/iem-wbjee-route', 'https://wbjeeb.nic.in/ewbjee/'],
 ];
 for (const [path, source] of decisionSources) {
  const html = await (await get(path)).text();
  assert(html.includes(`href="${source}"`), `${path}: missing official decision source`);
  assert(!oldFeeQuote.test(html), `${path}: unsupported fee quote is still present`);
 }
 report.checks.push(`${decisionSources.length} admissions decision guides link to their official sources and omit the unsupported fee quote.`);
 const profile = await (await get(iemCollegeProfile)).text();
 for (const href of ["https://exam.iem.edu.in/", "/iem/exams/iemjee/eligibility", "/iem/salt-lake/fees", "https://media.iem.edu.in/uploads/2026/03/NIRF2026-ENGG.pdf"]) {
  assert(profile.includes(`href="${href}"`), `IEM College profile missing resource: ${href}`);
 }
 assert(profile.includes('lang="bn-IN"'), 'IEM College profile missing Bengali admissions guidance');
 assert(profile.includes('Median annual salary among placed graduates') && !profile.includes('95%+'), 'IEM College profile has stale placement figures');
 report.checks.push('IEM College profile includes Bengali guidance, official resources, and the placement figures from IEM’s NIRF submission.');
 console.log(report.checks.join('\n'));
 process.exit(0);
}
const robots = await (await get('/robots.txt')).text(); assert(!robots.includes('Disallow: /_next/')); assert(robots.includes(`${site}/sitemap.xml`));
const feed = await get('/feed.xml'); assert.equal(feed.status, 200); assert.match(feed.headers.get('content-type'), /rss\+xml/); assert.equal([...(await feed.text()).matchAll(/<item>/g)].length, 10);
for (const path of ['/iem/not-a-guide', '/iem/from/patna/salt-lake/btech/cse/fees', '/guides/nonexistent', '/blog/nonexistent', '/sitemaps/nonexistent.xml']) { const r = await get(path); assert.equal(r.status, 404, path); if (!path.endsWith('.xml')) assert.match(await r.text(), /name="robots" content="noindex"/); }
const unauthorized = await get('/api/indexnow', { method: 'POST' }); assert.equal(unauthorized.status, 401);
const image = await get('/opengraph-image'); assert.equal(image.status, 200); assert.match(image.headers.get('content-type'), /image\/png/); const png = Buffer.from(await image.arrayBuffer()); assert.equal(png.readUInt32BE(16), 1200); assert.equal(png.readUInt32BE(20), 630);
report.checks.push('Robots asset access, RSS, unknown-route 404/noindex, unauthorized IndexNow and 1200×630 social image passed.');
report.pages.sort((a,b)=>a.path.localeCompare(b.path));
writeFileSync('output/local-verification.json', `${JSON.stringify(report,null,2)}\n`);
console.log(report.checks.join('\n'));
