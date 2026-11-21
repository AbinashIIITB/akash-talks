import { sitePageByPath, sitePageMetadata } from "@/lib/seo";
import { getContent } from "@/lib/cms/content";
import { buildMetadata } from "@/lib/cms/seo";
import { LegalPage } from "@/components/content/LegalPage";
import type { LegalContent } from "@/content/cms/legal-schema";

export const dynamic = 'force-dynamic';

export async function generateMetadata() {
    const content = await getContent<LegalContent>("privacy-policy");
    return { ...sitePageMetadata(sitePageByPath("/privacy-policy")), ...buildMetadata(content.seo) };
}

export default async function PrivacyPolicyPage() {
    return <LegalPage content={await getContent<LegalContent>("privacy-policy")} />;
}
