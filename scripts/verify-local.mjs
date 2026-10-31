import { writeFileSync } from "node:fs";
import assert from "node:assert/strict";
const origin = process.env.TEST_ORIGIN || "http://127.0.0.1:3189";
const site = "https://www.akashtalks.in";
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
const titles = new Set();
let cursor = 0;
async function worker() {
 while (cursor < urls.length) {
  const url = urls[cursor++]; const path = new URL(url).pathname;
  const response = await get(path); assert.equal(response.status, 200, `${path}: redirected or failed`);
  const html = await response.text();
  const canonical = html.match(/<link[^>]+rel="canonical"[^>]+href="([^"]+)"/);
  assert(canonical, `Missing canonical: ${path}`); assert.equal(decode(canonical[1]), url, `Canonical mismatch: ${path}`);
  const h1s = [...html.matchAll(/<h1(?:\s[^>]*)?>/g)].length; assert.equal(h1s, 1, `Expected one h1: ${path}`);
  const title = html.match(/<title>(.*?)<\/title>/s)?.[1]; assert(title, `Missing title: ${path}`); assert(!titles.has(title), `Duplicate title: ${path}`); titles.add(title);
  assert(!/<meta[^>]+name="robots"[^>]+content="[^"]*noindex/.test(html), `Sitemap URL noindexed: ${path}`);
  const scripts = [...html.matchAll(/<script[^>]+type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)];
  assert(scripts.length, `Missing JSON-LD: ${path}`); scripts.forEach(m => JSON.parse(m[1]));
  report.pages.push({ path, status: response.status, canonical: url, h1s, jsonLdBlocks: scripts.length });
 }
}
await Promise.all(Array.from({ length: 4 }, worker));
report.checks.push(`Crawled ${urls.length} sitemap URLs: 200, one h1, matching canonical, unique title, parseable JSON-LD, indexable.`);
for (const path of ['/llms.txt', '/llms-full.txt']) { const r = await get(path); assert.equal(r.status, 200); assert((await r.text()).includes('Akash Talks')); }
const contextualContact = await get('/contact?guide=%2Fuem%2Fkolkata'); assert.equal(contextualContact.status, 200); assert((await contextualContact.text()).includes('Your enquiry:'));
const robots = await (await get('/robots.txt')).text(); assert(!robots.includes('Disallow: /_next/')); assert(robots.includes(`${site}/sitemap.xml`));
const feed = await get('/feed.xml'); assert.equal(feed.status, 200); assert.match(feed.headers.get('content-type'), /rss\+xml/); assert.equal([...(await feed.text()).matchAll(/<item>/g)].length, 10);
for (const path of ['/iem/not-a-guide', '/iem/from/patna/salt-lake/btech/cse/fees', '/guides/nonexistent', '/blog/nonexistent', '/sitemaps/nonexistent.xml']) { const r = await get(path); assert.equal(r.status, 404, path); if (!path.endsWith('.xml')) assert.match(await r.text(), /name="robots" content="noindex"/); }
for (const [old, target] of [['/iem/new-town','/uem/kolkata'], ['/iem/exams/iemjee-2027/dates','/guides/iem-exam-dates'], ['/exams/iemjee','/iem/exams/iemjee'], ['/iem/salt-lake','/colleges/institute-of-engineering-management-kolkata']]) { const r = await get(old); assert.equal(r.status, 308, old); assert.equal(new URL(r.headers.get('location'), origin).pathname, target); }
const unauthorized = await get('/api/indexnow', { method: 'POST' }); assert.equal(unauthorized.status, 401);
const image = await get('/opengraph-image'); assert.equal(image.status, 200); assert.match(image.headers.get('content-type'), /image\/png/); const png = Buffer.from(await image.arrayBuffer()); assert.equal(png.readUInt32BE(16), 1200); assert.equal(png.readUInt32BE(20), 630);
report.checks.push('Robots asset access, RSS, unknown-route 404/noindex, four legacy redirects, unauthorized IndexNow and 1200×630 social image passed.');
report.pages.sort((a,b)=>a.path.localeCompare(b.path));
writeFileSync('output/local-verification.json', `${JSON.stringify(report,null,2)}\n`);
console.log(report.checks.join('\n'));
