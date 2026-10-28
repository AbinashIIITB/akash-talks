import { findArticle } from "@/lib/content";
import ContactPageClient from "./ContactPageClient";
import { sitePageByPath, sitePageMetadata } from "@/lib/seo";

export const metadata = sitePageMetadata(sitePageByPath("/contact"));

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ guide?: string }> }) {
    const { guide } = await searchParams;
    const item = typeof guide === "string" ? findArticle(guide) : undefined;
    return <ContactPageClient guideTitle={item?.title} guidePath={item?.path} />;
}
