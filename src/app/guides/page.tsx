import { GuideLibraryPage } from "@/components/content/GuideLibraryPage";
import { contentMetadata } from "@/lib/content";
import { getListingArticles } from "@/lib/cms/listing-data";
import { getContent } from "@/lib/cms/content";
import { LISTING_META, listingSeo } from "@/content/cms/page-seo";
import { listingMetadata } from "@/content/cms/p2a-helpers";
import { guidesIndexDefaults } from "@/content/cms/guides-index.defaults";
import type { GuidesIndexContent } from "@/content/cms/guides-index";

export const dynamic = 'force-static';
export const revalidate = 3600;

export async function generateMetadata() {
    const content = await getContent<GuidesIndexContent>("guides-index");
    const defaults = listingSeo(LISTING_META.guides);
    return listingMetadata(
        contentMetadata("/guides", LISTING_META.guides.title, LISTING_META.guides.description),
        content.seo,
        { title: defaults.title!, description: defaults.description! },
        {
            titles: ["IEM and UEM admission and exam preparation library | Akash Talks", "IEM and UEM admission and exam preparation library"],
            descriptions: ["Browse IEM/UEM admission decisions, fees, course comparisons and original IEMJEE/IEMCET preparation lessons with scoped sources."],
        },
    );
}
export default async function Page() {
    const [content, articles] = await Promise.all([getContent<GuidesIndexContent>("guides-index"), getListingArticles()]);
    const updatedContent = {
        ...content,
        title: content.title === "Your IEM & UEM research starts here." ? guidesIndexDefaults.title : content.title,
        deck: content.deck === "Find the right campus. Understand the offer. Prepare for the examination." ? guidesIndexDefaults.deck : content.deck,
    };
    return <GuideLibraryPage content={updatedContent} guides={articles.filter((item) => item.category !== "Blog")} />;
}
