import { notFound } from "next/navigation";
import { jsonLdText } from "@/lib/content";
import ExamDetailContent from "./ExamDetailContent";
import { entityMetadata, examSeo } from "@/lib/seo";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { getContent } from "@/lib/cms/content";
import { JsonLd } from "@/lib/cms/seo";
import { overlaySeo } from "@/lib/cms/record-seo";
import { fill } from "@/lib/cms/record-labels";
import { getRecordIds } from "@/lib/cms/records";
import { loadExam, loadRelatedExams } from "@/lib/cms/record-server";
import type { ExamRecord } from "@/lib/cms/record-shapes";
import { GUIDE_TONES, type ExamPageContent } from "@/content/cms/exam-page";
import { examListingPath } from "@/content/cms/exams-index.defaults";

export async function generateMetadata({ params }: PageProps) {
    const resolvedParams = await params;
    const exam = await loadExam(resolvedParams.slug);

    if (!exam) {
        const L = await getContent<ExamPageContent>("exam-page");
        return {
            title: L.notFoundTitle,
            description: L.notFoundDescription,
        };
    }

    return overlaySeo(entityMetadata(examSeo(exam)), exam.seo);
}

// Records added in the admin render on demand; slugs that exist nowhere (or are hidden) still return 404.
export const dynamic = 'force-dynamic';
export const dynamicParams = true;

export async function generateStaticParams() {
    return (await getRecordIds("exams")).map((slug) => ({ slug }));
}

// In Next.js 15+, params is a Promise
interface PageProps {
    params: Promise<{
        slug: string;
    }>;
}

function ExamJsonLd({ exam }: { exam: ExamRecord }) {
    return (
        <>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: jsonLdText(examSeo(exam).jsonLd) }}
            />
            <JsonLd seo={exam.seo} />
        </>
    );
}

export default async function ExamDetailPage(props: PageProps) {
    const params = await props.params;
    const exam = await loadExam(params.slug);

    if (!exam) {
        notFound();
    }

    const [L, relatedExams] = await Promise.all([getContent<ExamPageContent>("exam-page"), loadRelatedExams(exam.slug)]);

    return (
        <>
            <ExamJsonLd exam={exam} />
            <div className="w-full px-4 md:px-8 pt-8">
                <Breadcrumbs ariaLabel={L.breadcrumbAria} items={[
                    { name: L.breadcrumbHome, href: "/" },
                    { name: L.breadcrumbParent, href: "/exams" },
                    { name: exam.name },
                ]} />
            </div>
            <ExamDetailContent exam={exam} labels={L} />

            {/* Related Admission Guides - Contextual Internal Links for SEO */}
            <div className="w-full px-4 md:px-8 py-8 border-t border-border/50 bg-muted/20">
                <div className="max-w-7xl mx-auto">
                    <h2 className="text-2xl font-bold mb-2">{L.guidesTitle}</h2>
                    <p className="text-sm text-muted-foreground mb-6">{L.guidesText}</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        {L.guideCards.map((card, i) => (
                            <a
                                key={i}
                                href={card.href}
                                className="block p-5 border rounded-xl bg-card hover:border-[#f6c804] hover:shadow-md transition-all group"
                            >
                                <span className={`text-xs font-semibold px-2 py-0.5 rounded ${GUIDE_TONES[card.tone] ?? GUIDE_TONES.gold}`}>{card.badge}</span>
                                <h3 className="font-semibold text-base mt-2 mb-1 group-hover:text-[#f6c804] transition-colors">{card.title}</h3>
                                <p className="text-xs text-muted-foreground line-clamp-2">{card.text}</p>
                                <p className="text-xs text-[#f6c804] mt-3 font-medium">{card.cta}</p>
                            </a>
                        ))}
                    </div>
                </div>
            </div>

            {/* Related Exams - Internal linking for SEO */}
            {(() => {
                if (relatedExams.length === 0) return null;
                return (
                    <div className="w-full px-4 md:px-8 py-12">
                        <h2 className="text-2xl font-bold mb-6">{L.relatedExamsTitle}</h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                            {relatedExams.map((re) => (
                                <a
                                    key={re.slug}
                                    href={examListingPath(re.slug)}
                                    className="block p-4 border rounded-xl bg-card hover:border-[#f6c804]/50 hover:shadow-md transition-all"
                                >
                                    <h3 className="font-semibold text-sm mb-1">{re.name}</h3>
                                    <p className="text-xs text-muted-foreground line-clamp-2">{re.fullName}</p>
                                    <p className="text-xs text-[#f6c804] mt-2">{L.viewDetails}</p>
                                </a>
                            ))}
                        </div>
                    </div>
                );
            })()}
        </>
    );
}

