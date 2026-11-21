import ExamsPageClient from "./ExamsPageClient";
import { jsonLdText } from "@/lib/content";
import { getListingExams } from "@/lib/cms/listing-data";
import { getContent } from "@/lib/cms/content";
import { buildMetadata } from "@/lib/cms/seo";
import type { ExamsIndexContent } from "@/content/cms/exams-index";
import { examDirectoryJsonLd, sitePageByPath, sitePageMetadata, SITE_URL } from "@/lib/seo";

export const dynamic = 'force-dynamic';

export async function generateMetadata() {
    const content = await getContent<ExamsIndexContent>("exams-index");
    return { ...sitePageMetadata(sitePageByPath("/exams")), ...buildMetadata(content.seo) };
}

export default async function ExamsPage() {
    const content = await getContent<ExamsIndexContent>("exams-index");
    const exams = await getListingExams();
    const items = exams.map((exam) => ({
        name: exam.name,
        url: `${SITE_URL}/exams/${exam.slug}`,
    }));

    return (
        <>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: jsonLdText(examDirectoryJsonLd(items)) }}
            />
            <ExamsPageClient content={content} exams={exams} />
        </>
    );
}
