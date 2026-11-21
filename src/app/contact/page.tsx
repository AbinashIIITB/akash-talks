import type { Metadata } from "next";
import { findArticle } from "@/lib/content";
import ContactPageClient from "./ContactPageClient";
import { sitePageByPath, sitePageMetadata } from "@/lib/seo";
import { companyInfo } from "@/lib/data";
import { getContents } from "@/lib/cms/content";
import { overlaySeo } from "@/content/cms/p2a-helpers";
import type { ContactContent } from "@/content/cms/contact.defaults";

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
    const { contact } = await getContents(["contact"]);
    return overlaySeo(sitePageMetadata(sitePageByPath("/contact")), (contact as ContactContent).seo);
}

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ guide?: string }> }) {
    const { guide } = await searchParams;
    const item = typeof guide === "string" ? findArticle(guide) : undefined;
    const docs = await getContents(["contact", "site"]);
    // Company info: lane P1's `site.company` when present, otherwise today's data.ts values.
    const siteCompany = (docs.site as { company?: Partial<typeof companyInfo> } | undefined)?.company;
    const company = { ...companyInfo, ...(siteCompany ?? {}) };
    return <ContactPageClient guideTitle={item?.title} guidePath={item?.path} content={docs.contact as ContactContent} company={company} />;
}
