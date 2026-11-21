import Link from "next/link";
import CollegesPageClient, { type CollegeType } from "./CollegesPageClient";
import { jsonLdText } from "@/lib/content";
import { getListingColleges, getListingMedicalColleges } from "@/lib/cms/listing-data";
import { getContent } from "@/lib/cms/content";
import { buildMetadata } from "@/lib/cms/seo";
import type { CollegesIndexContent } from "@/content/cms/colleges-index";
import { directoryJsonLd, sitePageByPath, sitePageMetadata, SITE_URL } from "@/lib/seo";

export const dynamic = 'force-dynamic';

export async function generateMetadata() {
    const content = await getContent<CollegesIndexContent>("colleges-index");
    return { ...sitePageMetadata(sitePageByPath("/colleges")), ...buildMetadata(content.seo) };
}

export default async function CollegesPage({ searchParams }: { searchParams: Promise<{ type?: string; state?: string }> }) {
    const query = await searchParams;
    const content = await getContent<CollegesIndexContent>("colleges-index");
    const initialType: CollegeType = query.type === "Medical" || query.type === "All" ? query.type : "Engineering";
    const [colleges, medicalColleges] = await Promise.all([getListingColleges(), getListingMedicalColleges()]);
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
                dangerouslySetInnerHTML={{ __html: jsonLdText(directoryJsonLd(items)) }}
            />
            <CollegesPageClient initialType={initialType} initialState={query.state || "All"} content={content} colleges={colleges} medicalColleges={medicalColleges} />

            {/* Server-rendered A-Z directory ensuring 100% crawl coverage for all medical and engineering college pages */}
            <section className="border-t border-slate-200 bg-slate-50 py-12 px-4">
                <div className="max-w-7xl mx-auto space-y-8">
                    <div>
                        <h2 className="text-xl font-bold text-slate-900 mb-4">MBBS & Medical Colleges Directory (A–Z)</h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 text-sm">
                            {medicalColleges.map((mc) => (
                                <Link
                                    key={mc.slug}
                                    href={`/medical-colleges/${mc.slug}`}
                                    className="text-slate-600 hover:text-blue-600 hover:underline py-1 truncate"
                                    title={`${mc.name} (${mc.location})`}
                                >
                                    {mc.name}
                                </Link>
                            ))}
                        </div>
                    </div>

                    <div>
                        <h2 className="text-xl font-bold text-slate-900 mb-4">Engineering Colleges Directory (A–Z)</h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 text-sm">
                            {colleges.map((c) => (
                                <Link
                                    key={c.slug}
                                    href={`/colleges/${c.slug}`}
                                    className="text-slate-600 hover:text-blue-600 hover:underline py-1 truncate"
                                    title={`${c.name} (${c.location})`}
                                >
                                    {c.name}
                                </Link>
                            ))}
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
}
