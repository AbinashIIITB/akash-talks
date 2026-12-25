import { colleges, exams, medicalColleges } from "@/lib/data";
import { GUIDE_PAGE_SIZE, guidePagePath } from "@/lib/guide-directory";
import { publishedArticles, CONTENT_UPDATED } from "@/lib/content";
import { SEO_UPDATED, SITE_URL } from "@/lib/seo";
import guideRedirects from "@/content/guide-redirects.json";
import { examListingPath } from "@/content/cms/exams-index.defaults";

export type SitemapEntry = { url: string; lastModified: string };
export const SITEMAP_CHUNK_SIZE = 2000;
// Significant changes to rendered pages outside the CMS record itself.
const pageUpdates: Record<string, string> = {
 "/": "2026-12-22",
 "/colleges/institute-of-engineering-management-kolkata": "2026-12-25",
 "/guides/iemjee-2027-form-complete-application-guide-and-exam-process": "2026-12-25",
};
const entry = (path: string, date = SEO_UPDATED): SitemapEntry => ({ url: `${SITE_URL}${path === "/" ? "" : path}`, lastModified: pageUpdates[path] > date ? pageUpdates[path] : date });
/** What the sitemap is built from. The default is the bundled data; src/lib/cms/site-data.ts feeds merged (edited / added / hidden) records. */
export type SitemapInput = {
 articles: { path: string; category: string; updated: string }[];
 colleges: { slug: string }[];
 medicalColleges: { slug: string }[];
 exams: { slug: string }[];
};
const bundledInput: SitemapInput = { articles: publishedArticles, colleges, medicalColleges, exams };
const sitemapRedirectSources = new Set(Object.keys(guideRedirects));
const normalizedPath = (value: string) => {
 try { return new URL(value, SITE_URL).pathname.replace(/\/+$/, "") || "/"; }
 catch { return value.split(/[?#]/, 1)[0].replace(/\/+$/, "") || "/"; }
};
const canonicalArticles = (list: SitemapInput["articles"]) => list.filter((article) => {
 const path = normalizedPath(article.path);
 return !sitemapRedirectSources.has(path);
});
const guidePaths = (list: SitemapInput["articles"]) => Array.from({ length: Math.ceil(list.filter((a) => a.category !== "Blog").length / GUIDE_PAGE_SIZE) }, (_, i) => guidePagePath(i + 1));
export function sitemapSections(input: SitemapInput = bundledInput) {
 const { articles, colleges, medicalColleges, exams } = input;
 const indexableArticles = canonicalArticles(articles);
 const core = ["/", "/colleges", "/exams", "/about", "/contact", "/privacy-policy", "/terms"].map((path) => entry(path));
 core.push(...colleges.map((c) => entry(`/colleges/${c.slug}`, SEO_UPDATED)), ...medicalColleges.map((c) => entry(`/medical-colleges/${c.slug}`)), ...exams.filter((e) => examListingPath(e.slug) === `/exams/${e.slug}`).map((e) => entry(examListingPath(e.slug))));
 const groups = [
  { id: "core", entries: core },
  { id: "guides", entries: [...[...guidePaths(indexableArticles), "/sources", "/editorial-policy", "/sitemap"].map((p) => entry(p, CONTENT_UPDATED)), entry("/tools/admission-budget", "2026-11-27"), entry("/tools/iem-admission-checklist", "2026-12-07"), entry("/tools/iemjee-study-planner", "2026-12-13"), entry("/tools/iem-course-fit", "2026-12-13"), ...indexableArticles.filter((a) => a.category !== "Blog" && !a.category.endsWith(" preparation")).map((a) => entry(a.path, a.updated))] },
  { id: "preparation", entries: indexableArticles.filter((a) => a.category.endsWith(" preparation")).map((a) => entry(a.path, a.updated)) },
  { id: "blog", entries: [entry("/blog", CONTENT_UPDATED), ...indexableArticles.filter((a) => a.category === "Blog").map((a) => entry(a.path, a.updated))] },
 ];
 return groups.flatMap((group) => Array.from({ length: Math.ceil(group.entries.length / SITEMAP_CHUNK_SIZE) }, (_, i) => ({ id: `${group.id}-${i + 1}`, entries: group.entries.slice(i * SITEMAP_CHUNK_SIZE, (i + 1) * SITEMAP_CHUNK_SIZE) })));
}
export const liveSitemapUrls = (input?: SitemapInput) => sitemapSections(input).flatMap((section) => section.entries.map((item) => item.url));
export const xmlEscape = (value: string) => value.replace(/[<>&"']/g, (char) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&apos;" }[char]!));
export const xmlResponse = (body: string, status = 200) => new Response(body, { status, headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=0, s-maxage=3600" } });
export function sitemapIndexXml(input?: SitemapInput) {
 return `<?xml version="1.0" encoding="UTF-8"?><sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${sitemapSections(input).map((s) => `<sitemap><loc>${SITE_URL}/sitemaps/${s.id}.xml</loc><lastmod>${s.entries.map((e) => e.lastModified).sort().at(-1)}</lastmod></sitemap>`).join("")}</sitemapindex>`;
}
