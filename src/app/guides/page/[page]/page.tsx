import { notFound, permanentRedirect } from "next/navigation";
import { GuideLibraryPage } from "@/components/content/GuideLibraryPage";
import { contentMetadata } from "@/lib/content";
import { getListingArticles } from "@/lib/cms/listing-data";
import { getContent } from "@/lib/cms/content";
import type { GuidesIndexContent } from "@/content/cms/guides-index";
import { GUIDE_PAGE_SIZE, guidePageCount, guidePagePath } from "@/lib/guide-directory";
import { fill } from "@/lib/cms/record-labels";
type Props = { params: Promise<{ page: string }> };
export const dynamicParams = true;
export function generateStaticParams() { return Array.from({ length: guidePageCount }, (_, index) => ({ page: String(index + 1) })); }
export async function generateMetadata({ params }: Props) {
    const { page } = await params;
    const number = Number(page);
    const [articles, content] = await Promise.all([getListingArticles(), getContent<GuidesIndexContent>("guides-index")]);
    const guides = articles.filter((item) => item.category !== "Blog");
    return Number.isInteger(number) && number >= 1 && number <= Math.ceil(guides.length / GUIDE_PAGE_SIZE) ? contentMetadata(guidePagePath(number), fill(content.pagedSeoTitle, { page: number }), fill(content.pagedSeoDescription, { page: number })) : { title: content.notFoundTitle, robots: { index: false } };
}
export default async function Page({ params }: Props) {
    const { page } = await params;
    if (!/^[1-9]\d*$/.test(page)) notFound();
    const number = Number(page);
    const guides = (await getListingArticles()).filter((item) => item.category !== "Blog");
    if (number < 1 || number > Math.ceil(guides.length / GUIDE_PAGE_SIZE)) notFound();
    if (number === 1) permanentRedirect("/guides");
    return <GuideLibraryPage page={number} guides={guides} content={await getContent<GuidesIndexContent>("guides-index")} />;
}
