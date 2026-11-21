import Link from "next/link";
import { contentMetadata } from "@/lib/content";
import { getListingArticles } from "@/lib/cms/listing-data";
import { getContent } from "@/lib/cms/content";
import { buildMetadata } from "@/lib/cms/seo";
import { LISTING_META, listingSeo } from "@/content/cms/page-seo";
import { seoOverrides } from "@/content/cms/p2a-helpers";
import { InlineText } from "@/components/content/InlineText";
import type { SitemapPageContent } from "@/content/cms/sitemap-page";

export const dynamic = 'force-dynamic';

export async function generateMetadata() {
    const content = await getContent<SitemapPageContent>("sitemap-page");
    return { ...contentMetadata("/sitemap", LISTING_META.sitemap.title, LISTING_META.sitemap.description), ...buildMetadata(seoOverrides(content.seo, listingSeo(LISTING_META.sitemap))) };
}
export default async function Page() {
    const [content, articles] = await Promise.all([getContent<SitemapPageContent>("sitemap-page"), getListingArticles()]);
    return <div className="reading-surface"><div className="reading-shell"><header className="reading-hero"><h1><InlineText text={content.title} /></h1><p className="reading-deck"><InlineText text={content.deck} /></p></header><article className="reading-article"><nav aria-label={content.shortcutsLabel} className="reading-shortcuts">{(content.shortcuts || []).map((s, i) => <Link key={i} href={s.href}>{s.label}</Link>)}</nav>{[...new Set(articles.map((a) => a.category))].map((category) => <section key={category}><h2>{category}</h2><ul>{articles.filter((a) => a.category === category).map((a) => <li key={a.path}><Link href={a.path}>{a.title}</Link></li>)}</ul></section>)}</article></div></div>;
}
