// Build-time snapshot: folds the published CMS edits (Supabase table `site_records`) for articles and sources
// into src/content/admissions.json, so that `npm run content:sync` regenerates src/content/search-index.json and
// public/llms*.txt from the live content. Runs automatically before `next build` (see "prebuild" in package.json).
//
//  - No NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY -> prints a message and exits 0 (bundled content kept).
//  - Any network / table error -> prints a warning and exits 0: a build must never fail because the CMS is down.
//  - Colleges, medical colleges and exams are NOT written here (they stay runtime-only overrides; src/lib/data.ts is untouched).
//  - Only published `data` is used (drafts never reach a build). New records that are hidden are skipped. Bundled
//    records that are hidden stay in the file (they are removed at runtime from pages, sitemaps, the feed and search),
//    which keeps "un-hide" lossless. Their paths are emitted as metadata so content-sync also omits them from
//    the static search index and public llms*.txt feeds.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

const ROOT = new URL('../', import.meta.url);
const FILE = new URL('src/content/admissions.json', ROOT);
const guideRedirects = JSON.parse(readFileSync(new URL('src/content/guide-redirects.json', ROOT), 'utf8'));
const PATH_RE = /^\/(iem|uem|guides|blog)(\/[a-z0-9-]+)*$/;

function skip(message) {
  console.log(`cms-pull: ${message}`);
  process.exit(0);
}

// Locally the variables live in .env.local; on the host they are real environment variables. Values are never printed.
if (!process.env.NEXT_PUBLIC_SUPABASE_URL && existsSync(new URL('.env.local', ROOT))) {
  try {
    process.loadEnvFile(new URL('.env.local', ROOT));
  } catch {
    /* unreadable env file: treated as "not configured" below */
  }
}
const url = (process.env.NEXT_PUBLIC_SUPABASE_URL || '').replace(/\/+$/, '');
const key = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
if (!url || !key || url.includes('placeholder') || key.includes('placeholder')) {
  skip('Supabase not configured, keeping bundled content');
}

// ---- same merge rules as src/lib/cms/merge.ts (objects merge, arrays/scalars replace, null keeps the default)
const isPlain = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
function merge(base, stored) {
  if (stored === null || stored === undefined) return clone(base);
  if (isPlain(stored) && isPlain(base)) {
    const out = {};
    for (const k of Object.keys(base)) out[k] = clone(base[k]);
    for (const k of Object.keys(stored)) out[k] = merge(base[k], stored[k]);
    return out;
  }
  return clone(stored);
}
const clone = (v) => (v === undefined ? v : JSON.parse(JSON.stringify(v)));

// ---- admin shape (table rows as { cells }) <-> public shape (rows as string[][]), see src/collections/articles.ts
function toAdminShape(article) {
  return {
    ...article,
    sections: (article.sections || []).map((s) =>
      s.table ? { ...s, table: { columns: s.table.columns, rows: s.table.rows.map((cells) => ({ cells })) } } : s,
    ),
  };
}
const nonBlank = (v) => typeof v === 'string' && v.trim() !== '';
function toPublicShape(record) {
  const { seo, sections, ...rest } = record; // eslint-disable-line no-unused-vars
  const out = { ...rest };
  for (const k of ['path', 'title', 'description', 'category', 'published', 'updated', 'author', 'summary']) out[k] = out[k] ?? '';
  out.sources = (out.sources ?? []).filter(nonBlank);
  out.faqs = out.faqs ?? [];
  out.related = [...new Set((out.related ?? []).filter(nonBlank)
    .map((path) => Object.hasOwn(guideRedirects, path) ? guideRedirects[path] : path)
    .filter((path) => path !== out.path))];
  out.sections = (sections ?? []).map((raw) => {
    const s = { heading: raw.heading ?? '', paragraphs: (raw.paragraphs ?? []).filter(nonBlank) };
    const bullets = (raw.bullets ?? []).filter(nonBlank);
    if (bullets.length) s.bullets = bullets;
    const columns = (raw.table?.columns ?? []).filter(nonBlank);
    if (raw.table && columns.length) {
      const rows = (raw.table.rows ?? [])
        .map((row) => (Array.isArray(row) ? row : (row?.cells ?? [])))
        .filter((row) => row.some(nonBlank));
      s.table = { columns, rows };
    }
    return s;
  });
  return out;
}

// ---- fetch the published rows
async function fetchRows() {
  const rows = [];
  for (let offset = 0; ; offset += 1000) {
    const query = `select=collection,id,data,status&collection=in.(articles,sources)&order=created_at.asc,id.asc&limit=1000&offset=${offset}`;
    const res = await fetch(`${url}/rest/v1/site_records?${query}`, {
      headers: { apikey: key, Authorization: `Bearer ${key}` },
      signal: AbortSignal.timeout(20000),
    });
    if (!res.ok) throw new Error(`Supabase answered ${res.status}`);
    const batch = await res.json();
    rows.push(...batch);
    if (batch.length < 1000) return rows;
  }
}

let rows;
try {
  rows = await fetchRows();
} catch (err) {
  skip(`could not read site_records (${err instanceof Error ? err.message : 'network error'}), keeping bundled content`);
}

const original = readFileSync(FILE, 'utf8');
const catalogue = JSON.parse(original);
const articleRows = new Map(rows.filter((r) => r.collection === 'articles').map((r) => [r.id, r]));
const sourceRows = new Map(rows.filter((r) => r.collection === 'sources').map((r) => [r.id, r]));
// Preserve CMS visibility state so generated public search and AI text feeds omit hidden pages.
const hiddenArticlePaths = rows.filter((r) => r.collection === 'articles' && r.status === 'hidden').map((r) => r.id).sort();
const cmsContentAuthorityPaths = new Set(catalogue.cmsContentAuthorityPaths ?? []);

// ---- articles: edits to bundled ones, then new published ones appended (creation order)
let edited = 0;
let added = 0;
const seen = new Set();
const articles = catalogue.articles.map((bundled) => {
  seen.add(bundled.path);
  const row = articleRows.get(bundled.path);
  if (!row || !row.data || Object.keys(row.data).length === 0 || cmsContentAuthorityPaths.has(bundled.path)) return bundled;
  edited += 1;
  return toPublicShape(merge(toAdminShape(bundled), row.data));
});
for (const [id, row] of articleRows) {
  if (seen.has(id) || Object.hasOwn(guideRedirects, id) || row.status === 'hidden' || !row.data) continue;
  const record = toPublicShape(row.data);
  if (!PATH_RE.test(record.path) || record.path !== id || !record.title || record.sections.length === 0) {
    console.warn(`cms-pull: skipping incomplete article row ${id}`);
    continue;
  }
  articles.push(record);
  added += 1;
}

// ---- sources: { key: { title, url, scope } }
const sources = { ...catalogue.sources };
for (const [id, row] of sourceRows) {
  if (!row.data) continue;
  const bundled = catalogue.sources[id];
  if (!bundled && row.status === 'hidden') continue;
  const merged = merge(bundled ? { key: id, ...bundled } : { key: id }, row.data);
  if (!merged.title || !merged.url) {
    console.warn(`cms-pull: skipping incomplete source row ${id}`);
    continue;
  }
  sources[id] = { title: merged.title, url: merged.url, scope: merged.scope ?? '' };
  if (bundled) edited += 1;
  else added += 1;
}

const next = `${JSON.stringify({ ...catalogue, articles, sources, hiddenArticlePaths }, null, 2)}\n`;
if (next === original) {
  console.log(`cms-pull: content already matches the database (${articles.length} articles); nothing to write.`);
} else {
  writeFileSync(FILE, next);
  console.log(`cms-pull: merged ${edited} edited and ${added} new records from the database into src/content/admissions.json (${articles.length} articles).`);
}
