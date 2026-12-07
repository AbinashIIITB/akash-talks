import type { Metadata } from "next";
import { loadArticle } from "@/lib/cms/record-server";
import ContactPageClient from "./ContactPageClient";
import { sitePageByPath, sitePageMetadata } from "@/lib/seo";
import { companyInfo } from "@/lib/data";
import { getContents } from "@/lib/cms/content";
import { overlaySeo } from "@/content/cms/p2a-helpers";
import type { ContactContent } from "@/content/cms/contact.defaults";

export const dynamic = 'force-dynamic';

export async function generateMetadata({ searchParams }: { searchParams: Promise<{ guide?: string }> }): Promise<Metadata> {
    const { contact } = await getContents(["contact"]);
    const metadata = overlaySeo(sitePageMetadata(sitePageByPath("/contact")), (contact as ContactContent).seo);
    const { guide } = await searchParams;
    return guide === undefined ? metadata : { ...metadata, robots: { index: false, follow: true } };
}

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ guide?: string }> }) {
    const { guide } = await searchParams;
    const guidePath = typeof guide === "string" && /^\/(?:iem|uem|guides|blog)(?:\/[a-z0-9-]+)*$/.test(guide)
        ? guide : undefined;
    const [item, docs] = await Promise.all([
        guidePath ? loadArticle(guidePath) : null,
        getContents(["contact", "site"]),
    ]);
    // Company info: lane P1's `site.company` when present, otherwise today's data.ts values.
    const siteCompany = (docs.site as { company?: Partial<typeof companyInfo> } | undefined)?.company;
    const company = { ...companyInfo, ...(siteCompany ?? {}) };
    return <ContactPageClient guideTitle={item?.title} guidePath={item?.path} content={docs.contact as ContactContent} company={company} />;
}
