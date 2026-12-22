import ExamsPageClient from "./ExamsPageClient";
import { jsonLdText } from "@/lib/content";
import { getListingExams } from "@/lib/cms/listing-data";
import { getContent } from "@/lib/cms/content";
import { listingMetadata } from "@/content/cms/p2a-helpers";
import { examListingPath, examsIndexDefaults } from "@/content/cms/exams-index.defaults";
import type { ExamsIndexContent } from "@/content/cms/exams-index";
import { examDirectoryJsonLd, sitePageByPath, sitePageMetadata, SITE_URL } from "@/lib/seo";

export const dynamic = 'force-dynamic';

export async function generateMetadata() {
    const content = await getContent<ExamsIndexContent>("exams-index");
    const page = sitePageByPath("/exams");
    return listingMetadata(sitePageMetadata(page), content.seo, page, {
        titles: [
            "IEMJEE WEBJEE & IEMCET Entrance 2027 | Akash Talks",
            "WBJEE, BITSAT, SRMJEEE & IEM Entrance 2027 | Akash Talks",
        ],
        descriptions: ["Dates, eligibility, pattern, and counselling for WBJEE, BITSAT, SRMJEEE, IEM CET, and IEMJEE. Use the guide, then book admission counseling."],
    });
}

export default async function ExamsPage() {
    const savedContent = await getContent<ExamsIndexContent>("exams-index");
    const content = {
        ...savedContent,
        deck: savedContent.deck === "Stay updated with the latest entrance exam dates, syllabus, and application details for top engineering colleges."
            ? examsIndexDefaults.deck : savedContent.deck,
    };
    const exams = await getListingExams();
    const items = exams.map((exam) => ({
        name: exam.name,
        url: `${SITE_URL}${examListingPath(exam.slug)}`,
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
