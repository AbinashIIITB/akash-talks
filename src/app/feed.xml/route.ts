import { blogPosts } from "@/lib/content";
import { SITE_URL } from "@/lib/seo";
import { xmlEscape } from "@/lib/sitemap-data";
export const dynamic = "force-static";
export function GET() {
 const items = blogPosts.map((a) => `<item><title>${xmlEscape(a.title)}</title><link>${SITE_URL}${a.path}</link><guid isPermaLink="true">${SITE_URL}${a.path}</guid><pubDate>${new Date(`${a.published}T00:00:00+05:30`).toUTCString()}</pubDate><description>${xmlEscape(a.summary)}</description></item>`).join("");
 return new Response(`<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>Akash Talks Blog</title><link>${SITE_URL}/blog</link><description>Independent IEM and UEM admissions, course and college decision guides.</description><language>en-IN</language><atom:link href="${SITE_URL}/feed.xml" rel="self" type="application/rss+xml"/>${items}</channel></rss>`, { headers: { "Content-Type": "application/rss+xml; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
}
