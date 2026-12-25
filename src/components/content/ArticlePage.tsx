import { Fragment } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, BookOpen, Sparkles, GraduationCap } from "lucide-react";
import { Article, articleBreadcrumbTrail, articleDisplayTitle, publishedArticles, findArticle, jsonLdText, readingMinutes, sectionId, sources as bundledSources } from "@/lib/content";
import { definition as articlePageDefinition } from "@/content/cms/article-page";
import { articleSchemaWithSources, type SourceMap } from "@/lib/cms/record-seo";
import { fill } from "@/lib/cms/record-labels";
import { JsonLd } from "@/lib/cms/seo";
import type { SeoFields } from "@/lib/cms/types";
import { GuideAdmissionsCard } from "./GuideAdmissionsCard";
import { IemProgrammeEnquiryForm } from "@/components/ui/IemProgrammeEnquiryForm";
import { getGuideContext } from "@/lib/guide-elevate";
import { getGuideEnquiry, iemFeesGuidePath, iemFeesPlannerLink } from "@/lib/guide-enquiry";

type ArticleCard = Pick<Article, "path" | "category" | "title" | "description">;
type ArticleLike = Article & { seo?: SeoFields };

import { IemAdmissionTopics, iemAdmissionGroups } from "./IemAdmissionTopics";

const iemAdmissionLinks = [
    { href: "/iem", label: "IEM admission 2027 by course" },
    { href: "/iem/exams/iemjee", label: "IEMJEE 2027 exam and registration" },
    { href: "/guides/iem-exam-counselling", label: "IEM direct admission and offer checks" },
];
const iemAdmissionNavigationPaths = new Set([
    ...iemAdmissionLinks.map(({ href }) => href),
    "/iem/exams/iemjee/eligibility",
    "/guides/iem-exam-dates",
    "/guides/iem-exam-apply",
    "/guides/iem-2027",
    "/guides/iemjee-2027-form-complete-application-guide-and-exam-process",
    "/iem/salt-lake",
    "/iem/salt-lake/fees",
]);

const DEFAULT_LABELS = articlePageDefinition.defaults;

const formatReviewed = (iso: string, monthNames: string) => {
    const [year, month, day] = iso.split("-").map(Number);
    const months = monthNames.split(",").map((m) => m.trim());
    return months[month - 1] ? `${day} ${months[month - 1]} ${year}` : iso;
};

export function ArticlePage({
    item,
    labels = DEFAULT_LABELS,
    related: relatedProp,
    topics: topicsProp,
    sources = bundledSources as SourceMap,
}: {
    item: ArticleLike;
    /** Template texts (content doc "article-page"); defaults to today's wording. */
    labels?: Record<string, string>;
    /** Related-reading cards; resolved from the bundled catalogue when omitted. */
    related?: ArticleCard[];
    /** Hub topic links (for /iem and /uem); resolved from the bundled catalogue when omitted. */
    topics?: Pick<Article, "path" | "title">[];
    /** Source catalogue by key; defaults to the bundled one. */
    sources?: SourceMap;
}) {
    const L = { ...DEFAULT_LABELS, ...labels };
    const isHub = item.path === "/iem" || item.path === "/uem";
    const isIemjeeOverview = item.path === "/iem/exams/iemjee";
    const breadcrumbTrail = articleBreadcrumbTrail(item).map((crumb, index) => index === 0 ? { ...crumb, label: L.breadcrumbHome } : crumb);
    const related: ArticleCard[] = relatedProp ?? item.related.map(findArticle).filter((value): value is Article => Boolean(value));
    const featuredIemPaths = new Set<string>(iemAdmissionGroups.flatMap((group) => group.links.map((link) => link.href)));
    const topics = (topicsProp ?? publishedArticles.filter((a) => a.path.startsWith(`${item.path}/`) && a.category !== "Blog"))
        .filter((a) => item.path !== "/iem" || !featuredIemPaths.has(a.path));
    const reviewedDate = item.updated ? formatReviewed(item.updated, L.monthNames) : L.reviewedDate;
    const ctx = getGuideContext(item);
    const displayFaqs = ctx.faqs;
    const enquiry = getGuideEnquiry(item.path);
    const showForm = Boolean(enquiry) || /^\/iem(?:\/|$)|^\/guides\/(?:iem-exam-|mba-.*iem-uem$)/.test(item.path);
    const programme = item.path === "/iem" ? "Admission" : item.path.includes("mba-") ? "MBA" : ctx.isIemjee || item.path.startsWith("/iem/salt-lake") ? "B.Tech" : "Admission";
    const isIemFees = item.path === iemFeesGuidePath;
    const nextHref = isIemFees ? iemFeesPlannerLink : `/contact?guide=${encodeURIComponent(item.path)}`;
    const mbaPortal = item.path === "/guides/mba-iem-uem" ? sources["iem-mba-2027"]?.url : undefined;

    const faqSchema = displayFaqs.length > 0 ? {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "mainEntity": displayFaqs.map((faq) => ({
            "@type": "Question",
            "name": faq.question,
            "acceptedAnswer": {
                "@type": "Answer",
                "text": faq.answer,
            },
        })),
    } : null;

    return (
        <div className="reading-surface">
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdText(articleSchemaWithSources(item, sources)) }} />
            {faqSchema && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdText(faqSchema) }} />}
            <JsonLd seo={item.seo} />
            <div className={showForm ? "reading-shell admission-entry" : "reading-shell"}>
                <nav aria-label={L.breadcrumbAria} className="reading-breadcrumb">
                    {breadcrumbTrail.map((crumb, index) => (
                        <span className="contents-inline" key={`${crumb.href ?? crumb.label}-${index}`}>
                            {index > 0 && <span aria-hidden="true">/</span>}
                            {crumb.href && index < breadcrumbTrail.length - 1
                                ? <Link href={crumb.href}>{crumb.label}</Link>
                                : <span aria-current="page">{crumb.label}</span>}
                        </span>
                    ))}
                </nav>
                <header className={isHub || showForm ? "reading-hero reading-hub-hero" : "reading-hero"}>
                    <div>
                        {!showForm && !isHub && ctx.relevant && (
                            <div className="mb-4 flex flex-wrap items-center gap-2 text-xs">
                                <span className="inline-flex items-center gap-1.5 rounded-full bg-adm-royal/10 px-3 py-1 font-semibold text-adm-royal border border-adm-royal/20">
                                    <GraduationCap className="h-3.5 w-3.5" /> {ctx.examBadge}
                                </span>
                                <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 font-medium text-slate-700 border border-slate-200">
                                    🏛️ {ctx.campusBadge}
                                </span>
                                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 font-semibold text-emerald-800 border border-emerald-200">
                                    ⚡ {ctx.routeBadge}
                                </span>
                            </div>
                        )}
                        <h1>{articleDisplayTitle(item.path, item.title)}</h1>
                        <p className="reading-deck">{item.summary}</p>
                        {isIemFees && <Link className="reading-button mt-5" href={iemFeesPlannerLink}>Plan your IEM B.Tech budget <ArrowUpRight size={17} aria-hidden="true" /></Link>}
                        {showForm && <p className="mt-3 text-sm text-slate-600">Independent counselling by Akash Talks. Apply through IEM’s official portal.</p>}
                        <p className="reading-byline"><Link href="/editorial-policy">{item.author}</Link><span>{`${L.reviewedPrefix} `}<time dateTime={item.updated}>{reviewedDate}</time></span><span>{fill(L.readTime, { minutes: readingMinutes(item) })}</span></p>
                    </div>
                    {showForm && <IemProgrammeEnquiryForm language="en" programme={programme} guidePath={item.path}
                        heading={programme === "Admission" ? "Ask about IEM admission" : `Ask about IEM ${programme}`} />}
                    {isHub && !showForm && <Image src={L.hubImage} width={760} height={500} alt={L.hubImageAlt} className="reading-campus-image" sizes="(max-width: 767px) 100vw, 45vw" priority />}
                </header>
                <div className="reading-layout">
                    <aside className="reading-toc">
                        <nav aria-label={L.tocTitle}>
                            <strong>{L.tocTitle}</strong>
                            {item.sections.map((block) => <a key={block.heading} href={`#${sectionId(block.heading)}`}>{block.heading}</a>)}
                            <a href="#sources">{L.tocSources}</a>
                            {displayFaqs.length > 0 && <a href="#faqs">{L.faqHeading}</a>}
                        </nav>
                        <Link href={L.budgetLinkHref} className="reading-tool-link">{`${L.budgetLink} `}<ArrowUpRight size={17} aria-hidden="true" /></Link>
                        {(item.path === "/blog/salt-lake-new-town-commute" || item.path === "/blog/autonomous-vs-makaut-colleges") && (
                            <Link href="/iem" className="reading-tool-link">IEM admission 2027 guide <ArrowUpRight size={17} aria-hidden="true" /></Link>
                        )}
                        {(isIemFees || item.path === "/iem" || isIemjeeOverview || item.path === "/guides/iem-exam-counselling") && (
                            <Link href="/tools/iem-admission-checklist" className="reading-tool-link">IEM B.Tech admission checklist <ArrowUpRight size={17} aria-hidden="true" /></Link>
                        )}
                        {isIemjeeOverview && (
                            <Link href="/tools/iemjee-study-planner" className="reading-tool-link">IEMJEE weekly study planner <ArrowUpRight size={17} aria-hidden="true" /></Link>
                        )}
                    </aside>
                    <article className="reading-article">
                        {!showForm && !isHub && ctx.relevant && (
                            <div className="mb-8 rounded-2xl border border-sky-100 bg-gradient-to-br from-sky-50/80 via-white to-blue-50/40 p-5 shadow-xs">
                                <div className="flex items-center gap-2 font-semibold text-adm-navy text-sm">
                                    <Sparkles className="h-4 w-4 text-adm-royal" />
                                    <span>{ctx.contextTitle}</span>
                                </div>
                                <p className="mt-2 text-sm text-slate-600 leading-relaxed">{ctx.contextText}</p>
                                <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-sky-100/80 pt-3 text-xs text-slate-500">
                                    <span>✓ <strong>Target Intake:</strong> 2027 Admissions Session</span>
                                    <Link href={isIemjeeOverview ? "/iem/exams/iemjee/pattern" : "/iem/exams/iemjee"} className="font-semibold text-adm-royal hover:underline inline-flex items-center gap-1">
                                        {isIemjeeOverview ? "Check the IEMJEE exam pattern" : "Check the IEMJEE B.Tech route"} <ArrowUpRight size={13} />
                                    </Link>
                                </div>
                            </div>
                        )}
                        {(item.path === "/guides/iem-exam-dates" || isIemjeeOverview) && (
                            <p><a href="https://iem.edu.in/iemjee-2027/">Check IEM’s exam notice</a> or follow the <Link href="/guides/iem-exam-apply">IEMJEE registration steps</Link>.</p>
                        )}
                        {item.path === "/guides/iem-exam-apply" && (
                            <p><a href="https://exam.iem.edu.in/">Open the official registration portal</a> or check <Link href="/guides/iem-exam-dates">exam dates and available modes</Link> before choosing a slot.</p>
                        )}
                        <p className="reading-disclosure">{`${L.disclosure} `}<Link href={L.disclosureLinkHref}>{L.disclosureLink}</Link></p>
                        {iemAdmissionNavigationPaths.has(item.path) && (
                            <nav aria-label="IEM admission guides" className="mb-6">
                                <ul className="flex flex-wrap gap-x-5 gap-y-2">
                                    {iemAdmissionLinks.filter(({ href }) => href !== item.path).map(({ href, label }) => (
                                        <li key={href}><Link href={href}>{label}</Link></li>
                                    ))}
                                </ul>
                            </nav>
                        )}
                        {item.sections.map((block, index) => <Fragment key={block.heading}><section id={sectionId(block.heading)}>
                            <h2>{block.heading}</h2>
                            {block.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                            {"bullets" in block && block.bullets && <ul>{block.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul>}
                            {"table" in block && block.table && <div className="reading-table-wrap" role="region" aria-label={block.heading} tabIndex={0}><table><caption>{fill(L.tableCaption, { heading: block.heading })}</caption><thead><tr>{block.table.columns.map((column) => <th scope="col" key={column}>{column}</th>)}</tr></thead><tbody>{block.table.rows.map((row) => <tr key={row[0]}>{row.map((cell, index) => index === 0 ? <th scope="row" key={index}>{cell}</th> : <td key={index}>{cell}</td>)}</tr>)}</tbody></table></div>}
                        </section>
                        {item.path === "/iem" && index === 0 && (
                            <>
                                <p>For B.Tech, check the <Link href="/guides/iem-exam-dates">IEMJEE 2027 exam dates</Link> and <Link href="/guides/iem-exam-apply">registration steps</Link>. MBA applicants can check the <a href="https://mba.iem.edu.in/apply/">official MBA application</a>.</p>
                                <IemAdmissionTopics />
                            </>
                        )}
                        </Fragment>)}
                        {item.path === "/iem" && (
                            <section id="iem-kolkata-ranking">
                                <h2>IEM Kolkata ranking in NIRF Engineering</h2>
                                <p>The Ministry of Education lists the Institute of Engineering &amp; Management, Kolkata in the <strong>151–200 band</strong> for NIRF Engineering 2025. The institutions in this band are listed alphabetically. <a href="https://www.nirfindia.org/Rankings/2025/EngineeringRanking200.html">See the official 2025 rank band</a>.</p>
                                <p>Use this institution-level ranking alongside the branch, campus and costs in your offer. Review <Link href="/iem/salt-lake/placements">IEM Salt Lake placement data</Link> and the <Link href="/iem/salt-lake/fees">published B.Tech fees</Link> before deciding.</p>
                            </section>
                        )}
                        {(item.path === "/iem/salt-lake/fees" || item.path === "/uem/kolkata/fees" || item.path === "/iem/compare/salt-lake-vs-new-town") && (
                            <section>
                                <h2>Estimate your full B.Tech cost</h2>
                                <p>Use the <Link href="/tools/admission-budget">IEM and UEM B.Tech budget planner</Link> with your written tuition amount, travel or hostel costs, and refundable deposits.</p>
                            </section>
                        )}
                        {isHub && <section><h2>{item.path === "/iem" ? "More IEM admission and exam guides" : fill(L.hubTopics, { hub: L.hubUem })}</h2><div className="reading-topic-list">{topics.map((a) => <Link key={a.path} href={a.path}><span>{articleDisplayTitle(a.path, a.title)}</span><ArrowUpRight size={18} aria-hidden="true" /></Link>)}</div></section>}
                        {!isHub && !isIemFees && (
                            <GuideAdmissionsCard guidePath={item.path} isIemjee={ctx.isIemjee} isIemcet={ctx.isIemcet} />
                        )}
                        <section id="sources"><h2>{L.sourcesHeading}</h2><p>{L.sourcesIntro}</p><ol className="reading-sources">{item.sources.map((key) => { const source = sources[key]; if (!source) return null; return <li key={key}><a href={source.url} target="_blank" rel="noopener noreferrer">{source.title}<ArrowUpRight size={14} aria-hidden="true" /></a><p>{source.scope}</p></li>; })}</ol><p>{`${L.discrepancy} `}<Link href={L.discrepancyLinkHref}>{L.discrepancyLink}</Link></p></section>
                        {displayFaqs.length > 0 && <section id="faqs"><h2>{L.faqHeading}</h2>{displayFaqs.map((faq) => <div key={faq.question} className="reading-faq"><h3>{faq.question}</h3><p>{faq.answer}</p></div>)}</section>}
                        <section className="reading-next"><BookOpen size={24} aria-hidden="true" /><div><h2>{L.nextHeading}</h2><p>{L.nextText}</p><Link className="reading-button" data-counselling-context={isIemFees ? undefined : item.path} href={nextHref}>{isIemFees ? "Open the budget calculator" : L.nextButton} <ArrowUpRight size={17} aria-hidden="true" /></Link><Link className="reading-text-link" href={mbaPortal ?? L.portalLinkHref} target="_blank" rel="noopener noreferrer">{mbaPortal ? "Open the official IEM Kolkata MBA application" : L.portalLink}</Link></div></section>
                    </article>
                </div>

                {!showForm && !isHub && ctx.relevant && (
                    <section className="my-12 rounded-2xl border border-slate-200 bg-slate-50/70 p-6 md:p-8">
                        <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2">
                            <div>
                                <h2 className="!mb-1 font-adm-display text-xl font-bold text-adm-navy md:text-2xl">
                                    IEM and UEM admission guides
                                </h2>
                                <p className="text-xs text-slate-500">
                                    Compare campuses, published fees and application routes.
                                </p>
                            </div>
                            <Link href="/iem" className="text-xs font-bold text-adm-royal hover:underline inline-flex items-center gap-1">
                                Explore IEM admission 2027 <ArrowUpRight size={14} />
                            </Link>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                            <Link
                                href="/iem/salt-lake"
                                className="group rounded-xl border border-white bg-white p-4 shadow-xs transition hover:border-adm-royal/30 hover:shadow-md"
                            >
                                <span className="text-xl">🏛️</span>
                                <h3 className="mt-2 text-sm font-bold text-adm-navy group-hover:text-adm-royal">
                                    IEM Salt Lake Gurukul
                                </h3>
                                <p className="mt-1 text-xs text-slate-500 leading-normal">
                                    Salt Lake B.Tech campus, published fee reference, and IEMJEE route.
                                </p>
                            </Link>

                            <Link
                                href="/uem/kolkata"
                                className="group rounded-xl border border-white bg-white p-4 shadow-xs transition hover:border-adm-royal/30 hover:shadow-md"
                            >
                                <span className="text-xl">🏢</span>
                                <h3 className="mt-2 text-sm font-bold text-adm-navy group-hover:text-adm-royal">
                                    UEM Kolkata New Town
                                </h3>
                                <p className="mt-1 text-xs text-slate-500 leading-normal">
                                    New Town B.Tech location, IEMJEE route, and campus-specific checks.
                                </p>
                            </Link>

                            <Link
                                href="/iem/salt-lake/fees"
                                className="group rounded-xl border border-white bg-white p-4 shadow-xs transition hover:border-adm-royal/30 hover:shadow-md"
                            >
                                <span className="text-xl">💰</span>
                                <h3 className="mt-2 text-sm font-bold text-adm-navy group-hover:text-adm-royal">
                                    IEM Salt Lake B.Tech fees
                                </h3>
                                <p className="mt-1 text-xs text-slate-500 leading-normal">
                                    Published semester schedule, extra costs, and written-offer checks.
                                </p>
                            </Link>

                            <Link
                                href={isIemjeeOverview ? "/iem/compare/salt-lake-vs-new-town" : "/iem/exams/iemjee"}
                                className="group rounded-xl border border-white bg-white p-4 shadow-xs transition hover:border-adm-royal/30 hover:shadow-md"
                            >
                                <span className="text-xl">🎯</span>
                                <h3 className="mt-2 text-sm font-bold text-adm-navy group-hover:text-adm-royal">
                                    {isIemjeeOverview ? "Compare Salt Lake and New Town" : "IEM B.Tech admission route"}
                                </h3>
                                <p className="mt-1 text-xs text-slate-500 leading-normal">
                                    {isIemjeeOverview ? "Compare the teaching campus, branch and written offer." : "IEMJEE details and what to verify with IEM."}
                                </p>
                            </Link>
                        </div>
                    </section>
                )}

                <nav className="reading-related" aria-label={L.relatedAria}><h2>{L.relatedHeading}</h2><div>{related.map((a) => <Link key={a.path} href={a.path}><span>{a.category}</span><h3>{articleDisplayTitle(a.path, a.title)}</h3><p>{a.description}</p><ArrowUpRight size={20} aria-hidden="true" /></Link>)}</div></nav>
            </div>
        </div>
    );
}
