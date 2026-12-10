import { contentMetadata } from "@/lib/content";
import { getContent } from "@/lib/cms/content";
import { buildMetadata } from "@/lib/cms/seo";
import { LISTING_META, listingSeo } from "@/content/cms/page-seo";
import { seoOverrides } from "@/content/cms/p2a-helpers";
import { InlineText } from "@/components/content/InlineText";
import type { EditorialPolicyContent } from "@/content/cms/editorial-policy";

export const dynamic = 'force-static';
export const revalidate = 3600;

export async function generateMetadata() {
    const content = await getContent<EditorialPolicyContent>("editorial-policy");
    return { ...contentMetadata("/editorial-policy", LISTING_META.editorialPolicy.title, LISTING_META.editorialPolicy.description), ...buildMetadata(seoOverrides(content.seo, listingSeo(LISTING_META.editorialPolicy))) };
}
export default async function Page() {
    const content = await getContent<EditorialPolicyContent>("editorial-policy");
    return <div className="reading-surface"><div className="reading-shell"><header className="reading-hero"><h1><InlineText text={content.title} /></h1><p className="reading-deck"><InlineText text={content.deck} /></p></header><article className="reading-article">{(content.sections || []).map((section, i) => <section key={i}><h2>{section.heading}</h2>{(section.paragraphs || []).map((p, j) => <p key={j}><InlineText text={p} /></p>)}</section>)}</article></div></div>;
}
