import { contentMetadata } from "@/lib/content";
import { getListingSources } from "@/lib/cms/listing-data";
import { getContent } from "@/lib/cms/content";
import { buildMetadata } from "@/lib/cms/seo";
import { LISTING_META, listingSeo } from "@/content/cms/page-seo";
import { seoOverrides } from "@/content/cms/p2a-helpers";
import { InlineText } from "@/components/content/InlineText";
import type { SourcesPageContent } from "@/content/cms/sources-page";

export const dynamic = 'force-dynamic';

export async function generateMetadata() {
    const content = await getContent<SourcesPageContent>("sources-page");
    return { ...contentMetadata("/sources", LISTING_META.sources.title, LISTING_META.sources.description), ...buildMetadata(seoOverrides(content.seo, listingSeo(LISTING_META.sources))) };
}
export default async function Page() {
    const [content, sources] = await Promise.all([getContent<SourcesPageContent>("sources-page"), getListingSources()]);
    return <div className="reading-surface"><div className="reading-shell"><header className="reading-hero"><h1><InlineText text={content.title} /></h1><p className="reading-deck"><InlineText text={content.deck} /></p></header><article className="reading-article"><ol className="reading-sources">{Object.entries(sources).map(([key, source]) => <li key={key}><a href={source.url} target="_blank" rel="noopener noreferrer">{source.title}</a><p>{source.scope}</p></li>)}</ol><p><InlineText text={content.bottomNote} /></p></article></div></div>;
}
