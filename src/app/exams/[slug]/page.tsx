import { notFound } from "next/navigation";
import { exams } from "@/lib/data";
import ExamDetailContent from "./ExamDetailContent";
import { entityMetadata, examSeo } from "@/lib/seo";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";

export async function generateMetadata({ params }: PageProps) {
    const resolvedParams = await params;
    const exam = exams.find((e) => e.slug === resolvedParams.slug);

    if (!exam) {
        return {
            title: "Exam Not Found",
            description: "The requested exam page could not be found.",
        };
    }

    return entityMetadata(examSeo(exam));
}

// SSG: Only allow known slugs, return 404 for others
export const dynamicParams = false;

export function generateStaticParams() {
    return exams.map((exam) => ({
        slug: exam.slug,
    }));
}

// In Next.js 15+, params is a Promise
interface PageProps {
    params: Promise<{
        slug: string;
    }>;
}

function ExamJsonLd({ exam }: { exam: typeof exams[0] }) {
    return (
        <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(examSeo(exam).jsonLd) }}
        />
    );
}

export default async function ExamDetailPage(props: PageProps) {
    const params = await props.params;
    const exam = exams.find((e) => e.slug === params.slug);

    if (!exam) {
        notFound();
    }

    return (
        <>
            <ExamJsonLd exam={exam} />
            <div className="w-full px-4 md:px-8 pt-8">
                <Breadcrumbs items={[
                    { name: "Home", href: "/" },
                    { name: "Exams", href: "/exams" },
                    { name: exam.name },
                ]} />
            </div>
            <ExamDetailContent exam={exam} />

            {/* Related Admission Guides - Contextual Internal Links for SEO */}
            <div className="w-full px-4 md:px-8 py-8 border-t border-border/50 bg-muted/20">
                <div className="max-w-7xl mx-auto">
                    <h2 className="text-2xl font-bold mb-2">Essential Admission & Counselling Guides</h2>
                    <p className="text-sm text-muted-foreground mb-6">Explore cutoff analysis, direct admission procedures, and fee calculators verified by Akash Talks counsellors.</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        <a
                            href="/guides/direct-admission"
                            className="block p-5 border rounded-xl bg-card hover:border-[#f6c804] hover:shadow-md transition-all group"
                        >
                            <span className="text-xs font-semibold px-2 py-0.5 rounded bg-[#f6c804]/10 text-[#f6c804]">Admissions</span>
                            <h3 className="font-semibold text-base mt-2 mb-1 group-hover:text-[#f6c804] transition-colors">IEM Kolkata Direct Admission 2027</h3>
                            <p className="text-xs text-muted-foreground line-clamp-2">Fees, eligibility criteria, management quota rules, and verified seat procedures.</p>
                            <p className="text-xs text-[#f6c804] mt-3 font-medium">Read Guide →</p>
                        </a>
                        <a
                            href="/guides/iem-wbjee-route"
                            className="block p-5 border rounded-xl bg-card hover:border-[#f6c804] hover:shadow-md transition-all group"
                        >
                            <span className="text-xs font-semibold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-500">WBJEE Route</span>
                            <h3 className="font-semibold text-base mt-2 mb-1 group-hover:text-[#f6c804] transition-colors">IEM Salt Lake WBJEE Cutoffs</h3>
                            <p className="text-xs text-muted-foreground line-clamp-2">Historical opening and closing rank benchmarks across CSE, IT, ECE, and core branches.</p>
                            <p className="text-xs text-[#f6c804] mt-3 font-medium">View Cutoffs →</p>
                        </a>
                        <a
                            href="/tools/admission-budget"
                            className="block p-5 border rounded-xl bg-card hover:border-[#f6c804] hover:shadow-md transition-all group"
                        >
                            <span className="text-xs font-semibold px-2 py-0.5 rounded bg-blue-500/10 text-blue-500">Free Tool</span>
                            <h3 className="font-semibold text-base mt-2 mb-1 group-hover:text-[#f6c804] transition-colors">B.Tech Budget Planner</h3>
                            <p className="text-xs text-muted-foreground line-clamp-2">Calculate your complete 4-year tuition, hostel, and living expenses across colleges.</p>
                            <p className="text-xs text-[#f6c804] mt-3 font-medium">Calculate Now →</p>
                        </a>
                        <a
                            href="/colleges/institute-of-engineering-management-kolkata"
                            className="block p-5 border rounded-xl bg-card hover:border-[#f6c804] hover:shadow-md transition-all group"
                        >
                            <span className="text-xs font-semibold px-2 py-0.5 rounded bg-purple-500/10 text-purple-500">College Profile</span>
                            <h3 className="font-semibold text-base mt-2 mb-1 group-hover:text-[#f6c804] transition-colors">IEM Kolkata Full Review</h3>
                            <p className="text-xs text-muted-foreground line-clamp-2">Placements, NIRF statistics, campus infrastructure at Sector V, and course list.</p>
                            <p className="text-xs text-[#f6c804] mt-3 font-medium">Explore Campus →</p>
                        </a>
                    </div>
                </div>
            </div>

            {/* Related Exams - Internal linking for SEO */}
            {(() => {
                const relatedExams = exams.filter(e => e.slug !== exam.slug).slice(0, 4);
                if (relatedExams.length === 0) return null;
                return (
                    <div className="w-full px-4 md:px-8 py-12">
                        <h2 className="text-2xl font-bold mb-6">Other Exams You Should Know About</h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                            {relatedExams.map((re) => (
                                <a
                                    key={re.slug}
                                    href={`/exams/${re.slug}`}
                                    className="block p-4 border rounded-xl bg-card hover:border-[#f6c804]/50 hover:shadow-md transition-all"
                                >
                                    <h3 className="font-semibold text-sm mb-1">{re.name}</h3>
                                    <p className="text-xs text-muted-foreground line-clamp-2">{re.fullName}</p>
                                    <p className="text-xs text-[#f6c804] mt-2">View Details →</p>
                                </a>
                            ))}
                        </div>
                    </div>
                );
            })()}
        </>
    );
}

