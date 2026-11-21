import { sitePageByPath, sitePageMetadata } from "@/lib/seo";
import { getContent } from "@/lib/cms/content";
import { buildMetadata } from "@/lib/cms/seo";
import { LegalPage } from "@/components/content/LegalPage";
import type { LegalContent } from "@/content/cms/legal-schema";

export const dynamic = 'force-dynamic';

export async function generateMetadata() {
    const content = await getContent<LegalContent>("terms");
    return { ...sitePageMetadata(sitePageByPath("/terms")), ...buildMetadata(content.seo) };
}

export default async function TermsPage() {
    return <LegalPage content={await getContent<LegalContent>("terms")} />;
}
