import { Suspense } from "react";
import CollegesPageClient from "./CollegesPageClient";
import CollegesPageSkeleton from "@/components/colleges/CollegesPageSkeleton";
import { colleges, medicalColleges } from "@/lib/data";
import { directoryJsonLd, sitePageByPath, sitePageMetadata, SITE_URL } from "@/lib/seo";

export const metadata = sitePageMetadata(sitePageByPath("/colleges"));

export default function CollegesPage() {
    const items = [
        ...colleges.map((college) => ({
            name: college.name,
            url: `${SITE_URL}/colleges/${college.slug}`,
        })),
        ...medicalColleges.map((college) => ({
            name: college.name,
            url: `${SITE_URL}/medical-colleges/${college.slug}`,
        })),
    ];

    return (
        <>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(directoryJsonLd(items)) }}
            />
            <Suspense fallback={<CollegesPageSkeleton />}>
                <CollegesPageClient />
            </Suspense>
        </>
    );
}
