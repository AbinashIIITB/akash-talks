import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CollegeEnquiryForm } from "@/components/ui/CollegeEnquiryForm";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { iemIndexablePaths, iemLeadLabel, resolveIemPage } from "@/lib/iem-page";
import { DEFAULT_OG_IMAGE, SITE_NAME, SITE_URL, clip } from "@/lib/seo";

type PageProps = { params: Promise<{ slug?: string[] }> };

export const dynamicParams = true;
export const revalidate = 86400;

export function generateStaticParams() {
    return iemIndexablePaths().map((path) => ({
        slug: path === "/iem" ? [] : path.slice("/iem/".length).split("/"),
    }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    const { slug } = await params;
    const item = resolveIemPage(slug);
    if (!item) return { title: "IEM page not found" };

    const description = clip(item.description);
    const canonical = `${SITE_URL}${item.path}`;
    const robots = item.index
        ? { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large" as const, "max-snippet": -1, "max-video-preview": -1 } }
        : { index: false, follow: true };

    return {
        title: { absolute: item.title },
        description,
        robots,
        alternates: { canonical, languages: { "en-IN": canonical } },
        openGraph: {
            title: item.title,
            description,
            url: canonical,
            siteName: SITE_NAME,
            locale: "en_IN",
            type: "article",
            images: [{ url: DEFAULT_OG_IMAGE, width: 1200, height: 630, alt: item.h1 }],
        },
        twitter: { card: "summary_large_image", title: item.title, description, images: [DEFAULT_OG_IMAGE] },
        other: {
            "geo.region": item.geoRegion,
            "geo.placename": item.geoPlacename,
            "geo.country": "IN",
        },
    };
}

export default async function IemPage({ params }: PageProps) {
    const { slug } = await params;
    const item = resolveIemPage(slug);
    if (!item) notFound();

    const canonical = `${SITE_URL}${item.path}`;
    const jsonLd = {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "WebPage",
                "@id": `${canonical}#webpage`,
                url: canonical,
                name: item.title,
                description: clip(item.description),
                inLanguage: "en-IN",
                isPartOf: { "@type": "WebSite", name: SITE_NAME, url: SITE_URL },
                speakable: { "@type": "SpeakableSpecification", cssSelector: ["h1", "#about"] },
            },
            {
                "@type": "BreadcrumbList",
                itemListElement: item.breadcrumbs.map((crumb, index) => ({
                    "@type": "ListItem",
                    position: index + 1,
                    name: crumb.name,
                    ...(crumb.href ? { item: `${SITE_URL}${crumb.href}` } : { item: canonical }),
                })),
            },
            ...(item.faqs.length
                ? [{
                    "@type": "FAQPage",
                    mainEntity: item.faqs.map((faq) => ({
                        "@type": "Question",
                        name: faq.question,
                        acceptedAnswer: { "@type": "Answer", text: faq.answer },
                    })),
                }]
                : []),
        ],
    };

    return (
        <div className="min-h-screen bg-background pb-20">
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
            <div className="container px-4 md:px-8 pt-24 max-w-5xl">
                <Breadcrumbs items={item.breadcrumbs} />
                <p className="text-sm font-semibold text-[#a16207] mb-2">2027 batch</p>
                <h1 className="text-3xl md:text-5xl font-bold tracking-tight mb-4">{item.h1}</h1>
                <p id="about" className="text-lg text-muted-foreground mb-8">{item.description}</p>

                <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px]">
                    <div className="space-y-8">
                        {item.blocks.map((block) => (
                            <section key={block.heading}>
                                <h2 className="text-2xl font-semibold mb-3">{block.heading}</h2>
                                {block.paragraphs.map((paragraph, index) => (
                                    <p key={`${block.heading}-${index}`} className="text-muted-foreground mb-3 leading-relaxed">{paragraph}</p>
                                ))}
                                {block.bullets && (
                                    <ul className="list-disc pl-5 space-y-2 text-muted-foreground">
                                        {block.bullets.map((bullet) => (
                                            <li key={bullet}>{bullet}</li>
                                        ))}
                                    </ul>
                                )}
                            </section>
                        ))}

                        {item.faqs.length > 0 && (
                            <section>
                                <h2 className="text-2xl font-semibold mb-3">Questions</h2>
                                <div className="space-y-4">
                                    {item.faqs.map((faq) => (
                                        <div key={faq.question}>
                                            <h3 className="font-medium">{faq.question}</h3>
                                            <p className="text-muted-foreground mt-1">{faq.answer}</p>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        )}

                        {item.related.length > 0 && (
                            <nav aria-label="Related IEM pages">
                                <h2 className="text-2xl font-semibold mb-3">Related</h2>
                                <ul className="flex flex-wrap gap-3">
                                    {item.related.map((link) => (
                                        <li key={link.href}>
                                            <a href={link.href} className="inline-flex rounded-full border px-3 py-1 text-sm hover:border-[#f6c804]">
                                                {link.name}
                                            </a>
                                        </li>
                                    ))}
                                </ul>
                            </nav>
                        )}
                    </div>

                    <aside className="lg:sticky lg:top-24 h-fit rounded-2xl border bg-card p-5">
                        <h2 className="text-lg font-semibold mb-1">Check this 2027 seat</h2>
                        <p className="text-sm text-muted-foreground mb-4">
                            The form stores the campus, course, and city from this page.
                        </p>
                        <CollegeEnquiryForm collegeName={iemLeadLabel(item)} />
                    </aside>
                </div>
            </div>
        </div>
    );
}
