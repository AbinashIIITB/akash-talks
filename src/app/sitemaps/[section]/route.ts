import { sitemapSections, xmlEscape, xmlResponse } from "@/lib/sitemap-data";
import { getRuntimeSitemapInput } from "@/lib/cms/site-data";
// Static + revalidated: records-store calls revalidatePath('/sitemaps', 'layout'), which tags every section.
// dynamicParams lets a chunk that only exists after an admin addition (e.g. guides-2) render on demand.
export const dynamic = "force-static";
export const dynamicParams = true;
export const revalidate = 3600;
export async function generateStaticParams() { return sitemapSections(await getRuntimeSitemapInput()).map((s) => ({ section: `${s.id}.xml` })); }
export async function GET(_request: Request, context: { params: Promise<{ section: string }> }) {
 const { section } = await context.params;
 const group = sitemapSections(await getRuntimeSitemapInput()).find((s) => `${s.id}.xml` === section);
 if (!group) return xmlResponse("<error>Sitemap not found</error>", 404);
 return xmlResponse(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${group.entries.map((e) => `<url><loc>${xmlEscape(e.url)}</loc><lastmod>${e.lastModified}</lastmod></url>`).join("")}</urlset>`);
}
