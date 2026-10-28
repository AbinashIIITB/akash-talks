import { notFound, permanentRedirect } from "next/navigation";
import { GuideLibraryPage } from "@/components/content/GuideLibraryPage";
import { contentMetadata } from "@/lib/content";
import { guidePageCount, guidePageItems, guidePagePath } from "@/lib/guide-directory";
type Props = { params: Promise<{ page: string }> };
export const dynamicParams = false;
export function generateStaticParams() { return Array.from({ length: guidePageCount }, (_, index) => ({ page: String(index + 1) })); }
export async function generateMetadata({ params }: Props) {
    const { page } = await params;
    const number = Number(page);
    return guidePageItems(number) ? contentMetadata(guidePagePath(number), `IEM and UEM guide library — page ${number}`, `Explore page ${number} of the IEM/UEM admission and preparation library, with original lessons, course decisions and scoped official references.`) : { title: "Library page not found", robots: { index: false } };
}
export default async function Page({ params }: Props) {
    const { page } = await params;
    if (!/^[1-9]\d*$/.test(page)) notFound();
    const number = Number(page);
    if (!guidePageItems(number)) notFound();
    if (number === 1) permanentRedirect("/guides");
    return <GuideLibraryPage page={number} />;
}
