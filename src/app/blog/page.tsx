import Link from "next/link";
import Image from "next/image";
import { collectionSchema, contentMetadata, jsonLdText } from "@/lib/content";
import { getListingArticles } from "@/lib/cms/listing-data";
import { getContent } from "@/lib/cms/content";
import { buildMetadata } from "@/lib/cms/seo";
import { LISTING_META, listingSeo } from "@/content/cms/page-seo";
import { seoOverrides } from "@/content/cms/p2a-helpers";
import { InlineText } from "@/components/content/InlineText";
import type { BlogIndexContent } from "@/content/cms/blog-index";

export const dynamic = 'force-dynamic';

export async function generateMetadata() {
    const [content, articles] = await Promise.all([getContent<BlogIndexContent>("blog-index"), getListingArticles()]);
 const blogPosts = articles.filter((item) => item.path.startsWith("/blog/"));
    return { ...contentMetadata("/blog", LISTING_META.blog.title, LISTING_META.blog.description), ...buildMetadata(seoOverrides(content.seo, listingSeo(LISTING_META.blog))) };
}
export default async function Page() {
 const [content, articles] = await Promise.all([getContent<BlogIndexContent>("blog-index"), getListingArticles()]);
 const blogPosts = articles.filter((item) => item.path.startsWith("/blog/"));
 const [lead, ...rest] = blogPosts;
  return <div className="reading-surface"><div className="reading-shell"><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdText(collectionSchema("/blog", content.schemaName, blogPosts)) }} /><header className="reading-hero"><h1><InlineText text={content.title} /></h1><p className="reading-deck"><InlineText text={content.deck} /></p></header>{lead && <article className="reading-feature"><Image src={content.featureImage} width={960} height={600} alt={content.featureImageAlt} sizes="(max-width: 767px) 100vw, 55vw" priority /><div><h2><Link href={lead.path}>{lead.title}</Link></h2><p>{lead.summary}</p><Link className="reading-button" href={lead.path}>{content.readButton}</Link></div></article>}<div className="reading-directory">{rest.map((item) => <Link key={item.path} href={item.path}><span>{content.reviewedLabel}</span><h2>{item.title}</h2><p>{item.summary}</p></Link>)}</div><p className="reading-bottom-note"><InlineText text={content.bottomNote} /></p></div></div>;
}
