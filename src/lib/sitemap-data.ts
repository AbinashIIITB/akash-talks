import { colleges, exams, medicalColleges } from "@/lib/data";
import { guideDirectoryPagePaths } from "@/lib/guide-directory";
import { articles, CONTENT_UPDATED } from "@/lib/content";
import { SEO_UPDATED, SITE_URL } from "@/lib/seo";

export type SitemapEntry = { url: string; lastModified: string };
export const SITEMAP_CHUNK_SIZE = 2000;
const entry = (path: string, date = SEO_UPDATED): SitemapEntry => ({ url: `${SITE_URL}${path === "/" ? "" : path}`, lastModified: date });
export function sitemapSections() {
 const core = ["/", "/colleges", "/exams", "/about", "/contact", "/privacy-policy", "/terms"].map((path) => entry(path));
 core.push(...colleges.filter((c) => c.id !== "1").map((c) => entry(`/colleges/${c.slug}`, c.id === "1" ? CONTENT_UPDATED : SEO_UPDATED)), ...medicalColleges.map((c) => entry(`/medical-colleges/${c.slug}`)), ...exams.filter((e) => !["iemjee", "iemcet-entrance-exam"].includes(e.slug)).map((e) => entry(`/exams/${e.slug}`)));
 const groups = [
  { id: "core", entries: core },
  { id: "guides", entries: [...[...guideDirectoryPagePaths(), "/sources", "/editorial-policy", "/sitemap", "/tools/admission-budget"].map((p) => entry(p, CONTENT_UPDATED)), ...articles.filter((a) => a.category !== "Blog" && !a.category.endsWith(" preparation")).map((a) => entry(a.path, a.updated))] },
  { id: "preparation", entries: articles.filter((a) => a.category.endsWith(" preparation")).map((a) => entry(a.path, a.updated)) },
  { id: "blog", entries: [entry("/blog", CONTENT_UPDATED), ...articles.filter((a) => a.category === "Blog").map((a) => entry(a.path, a.updated))] },
 ];
 return groups.flatMap((group) => Array.from({ length: Math.ceil(group.entries.length / SITEMAP_CHUNK_SIZE) }, (_, i) => ({ id: `${group.id}-${i + 1}`, entries: group.entries.slice(i * SITEMAP_CHUNK_SIZE, (i + 1) * SITEMAP_CHUNK_SIZE) })));
}
export const liveSitemapUrls = () => sitemapSections().flatMap((section) => section.entries.map((item) => item.url));
export const xmlEscape = (value: string) => value.replace(/[<>&"']/g, (char) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&apos;" }[char]!));
export const xmlResponse = (body: string, status = 200) => new Response(body, { status, headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=0, s-maxage=3600" } });
export function sitemapIndexXml() {
 return `<?xml version="1.0" encoding="UTF-8"?><sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${sitemapSections().map((s) => `<sitemap><loc>${SITE_URL}/sitemaps/${s.id}.xml</loc><lastmod>${s.entries.map((e) => e.lastModified).sort().at(-1)}</lastmod></sitemap>`).join("")}</sitemapindex>`;
}
