import { GuideLibraryPage } from "@/components/content/GuideLibraryPage";
import { contentMetadata } from "@/lib/content";
import { getListingArticles } from "@/lib/cms/listing-data";
import { getContent } from "@/lib/cms/content";
import { buildMetadata } from "@/lib/cms/seo";
import { LISTING_META, listingSeo } from "@/content/cms/page-seo";
import { seoOverrides } from "@/content/cms/p2a-helpers";
import type { GuidesIndexContent } from "@/content/cms/guides-index";

export const dynamic = 'force-static';
export const revalidate = 3600;

export async function generateMetadata() {
    const content = await getContent<GuidesIndexContent>("guides-index");
    return { ...contentMetadata("/guides", LISTING_META.guides.title, LISTING_META.guides.description), ...buildMetadata(seoOverrides(content.seo, listingSeo(LISTING_META.guides))) };
}
export default async function Page() {
    const [content, articles] = await Promise.all([getContent<GuidesIndexContent>("guides-index"), getListingArticles()]);
    return <GuideLibraryPage content={content} guides={articles.filter((item) => item.category !== "Blog")} />;
}
