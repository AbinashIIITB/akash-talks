import CollegesPageClient, { type CollegeType } from "./CollegesPageClient";
import { colleges, medicalColleges } from "@/lib/data";
import { directoryJsonLd, sitePageByPath, sitePageMetadata, SITE_URL } from "@/lib/seo";

export const metadata = sitePageMetadata(sitePageByPath("/colleges"));

export default async function CollegesPage({ searchParams }: { searchParams: Promise<{ type?: string; state?: string }> }) {
    const query = await searchParams;
    const initialType: CollegeType = query.type === "Medical" || query.type === "All" ? query.type : "Engineering";
    const items = [
        ...colleges.map((college) => ({
            name: college.name,
            url: college.id === "1" ? `${SITE_URL}/iem/salt-lake` : `${SITE_URL}/colleges/${college.slug}`,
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
            <CollegesPageClient initialType={initialType} initialState={query.state || "All"} />
        </>
    );
}
