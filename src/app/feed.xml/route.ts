import { SITE_URL } from "@/lib/seo";
import { xmlEscape } from "@/lib/sitemap-data";
import { getRuntimeArticles } from "@/lib/cms/site-data";
import { getContent } from "@/lib/cms/content";
import type { BlogIndexContent } from "@/content/cms/blog-index";
// Static, rebuilt hourly and whenever a record is saved (records-store calls revalidatePath('/feed.xml')).
export const dynamic = "force-static";
export const revalidate = 3600;
export async function GET() {
 const [articles, content] = await Promise.all([getRuntimeArticles(), getContent<BlogIndexContent>("blog-index")]);
 const blogPosts = articles.filter((a) => a.path.startsWith("/blog/"));
 const items = blogPosts.map((a) => `<item><title>${xmlEscape(a.title)}</title><link>${SITE_URL}${a.path}</link><guid isPermaLink="true">${SITE_URL}${a.path}</guid><pubDate>${new Date(`${a.published}T00:00:00+05:30`).toUTCString()}</pubDate><description>${xmlEscape(a.summary)}</description></item>`).join("");
 return new Response(`<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>${xmlEscape(content.feedTitle)}</title><link>${SITE_URL}/blog</link><description>${xmlEscape(content.feedDescription)}</description><language>en-IN</language><atom:link href="${SITE_URL}/feed.xml" rel="self" type="application/rss+xml"/>${items}</channel></rss>`, { headers: { "Content-Type": "application/rss+xml; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
}
