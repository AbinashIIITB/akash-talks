import ExamsPageClient from "./ExamsPageClient";
import { exams } from "@/lib/data";
import { examDirectoryJsonLd, sitePageByPath, sitePageMetadata, SITE_URL } from "@/lib/seo";

export const metadata = sitePageMetadata(sitePageByPath("/exams"));

export default function ExamsPage() {
    const items = exams.map((exam) => ({
        name: exam.name,
        url: `${SITE_URL}/exams/${exam.slug}`,
    }));

    return (
        <>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(examDirectoryJsonLd(items)) }}
            />
            <ExamsPageClient />
        </>
    );
}
