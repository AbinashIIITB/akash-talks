import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, BookOpen } from "lucide-react";
import { Article, articles, findArticle, jsonLdText, readingMinutes, sectionId, sources as bundledSources } from "@/lib/content";
import { definition as articlePageDefinition } from "@/content/cms/article-page";
import { articleSchemaWithSources, type SourceMap } from "@/lib/cms/record-seo";
import { fill } from "@/lib/cms/record-labels";
import { JsonLd } from "@/lib/cms/seo";
import type { SeoFields } from "@/lib/cms/types";

type ArticleCard = Pick<Article, "path" | "category" | "title" | "description">;
type ArticleLike = Article & { seo?: SeoFields };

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
    const related: ArticleCard[] = relatedProp ?? item.related.map(findArticle).filter((value): value is Article => Boolean(value));
    const topics = topicsProp ?? articles.filter((a) => a.path.startsWith(`${item.path}/`) && a.category !== "Blog");
    const reviewedDate = L.reviewedDate.trim() ? L.reviewedDate : formatReviewed(item.updated, L.monthNames);
    return (
        <div className="reading-surface">
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdText(articleSchemaWithSources(item, sources)) }} />
            <JsonLd seo={item.seo} />
            <div className="reading-shell">
                <nav aria-label={L.breadcrumbAria} className="reading-breadcrumb"><Link href="/">{L.breadcrumbHome}</Link><span>/</span><Link href={item.category === "Blog" ? "/blog" : "/guides"}>{item.category === "Blog" ? L.breadcrumbBlog : L.breadcrumbGuides}</Link><span>/</span><span aria-current="page">{item.title}</span></nav>
                <header className={isHub ? "reading-hero reading-hub-hero" : "reading-hero"}>
                    <div>
                        <h1>{item.title}</h1>
                        <p className="reading-deck">{item.summary}</p>
                        <p className="reading-byline"><Link href="/editorial-policy">{item.author}</Link><span>{`${L.reviewedPrefix} `}<time dateTime={item.updated}>{reviewedDate}</time></span><span>{fill(L.readTime, { minutes: readingMinutes(item) })}</span></p>
                    </div>
                    {isHub && <Image src={L.hubImage} width={760} height={500} alt={L.hubImageAlt} className="reading-campus-image" sizes="(max-width: 767px) 100vw, 45vw" priority />}
                </header>
                <div className="reading-layout">
                    <aside className="reading-toc"><nav aria-label={L.tocTitle}><strong>{L.tocTitle}</strong>{item.sections.map((block) => <a key={block.heading} href={`#${sectionId(block.heading)}`}>{block.heading}</a>)}<a href="#sources">{L.tocSources}</a></nav><Link href={L.budgetLinkHref} className="reading-tool-link">{`${L.budgetLink} `}<ArrowUpRight size={17} aria-hidden="true" /></Link></aside>
                    <article className="reading-article">
                        <p className="reading-disclosure">{`${L.disclosure} `}<Link href={L.disclosureLinkHref}>{L.disclosureLink}</Link></p>
                        {item.sections.map((block) => <section id={sectionId(block.heading)} key={block.heading}>
                            <h2>{block.heading}</h2>
                            {block.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                            {"bullets" in block && block.bullets && <ul>{block.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul>}
                            {"table" in block && block.table && <div className="reading-table-wrap" role="region" aria-label={block.heading} tabIndex={0}><table><caption>{fill(L.tableCaption, { heading: block.heading })}</caption><thead><tr>{block.table.columns.map((column) => <th scope="col" key={column}>{column}</th>)}</tr></thead><tbody>{block.table.rows.map((row) => <tr key={row[0]}>{row.map((cell, index) => index === 0 ? <th scope="row" key={index}>{cell}</th> : <td key={index}>{cell}</td>)}</tr>)}</tbody></table></div>}
                        </section>)}
                        {isHub && <section><h2>{fill(L.hubTopics, { hub: item.path === "/iem" ? L.hubIem : L.hubUem })}</h2><div className="reading-topic-list">{topics.map((a) => <Link key={a.path} href={a.path}><span>{a.title}</span><ArrowUpRight size={18} aria-hidden="true" /></Link>)}</div></section>}
                        <section id="sources"><h2>{L.sourcesHeading}</h2><p>{L.sourcesIntro}</p><ol className="reading-sources">{item.sources.map((key) => { const source = sources[key]; if (!source) return null; return <li key={key}><a href={source.url} target="_blank" rel="noopener noreferrer">{source.title}<ArrowUpRight size={14} aria-hidden="true" /></a><p>{source.scope}</p></li>; })}</ol><p>{`${L.discrepancy} `}<Link href={L.discrepancyLinkHref}>{L.discrepancyLink}</Link></p></section>
                        {item.faqs.length > 0 && <section><h2>{L.faqHeading}</h2>{item.faqs.map((faq) => <div key={faq.question} className="reading-faq"><h3>{faq.question}</h3><p>{faq.answer}</p></div>)}</section>}
                        <section className="reading-next"><BookOpen size={24} aria-hidden="true" /><div><h2>{L.nextHeading}</h2><p>{L.nextText}</p><Link className="reading-button" data-counselling-context={item.path} href={`/contact?guide=${encodeURIComponent(item.path)}`}>{`${L.nextButton} `}<ArrowUpRight size={17} aria-hidden="true" /></Link><Link className="reading-text-link" href={L.portalLinkHref} target="_blank" rel="noopener noreferrer">{L.portalLink}</Link></div></section>
                    </article>
                </div>
                <nav className="reading-related" aria-label={L.relatedAria}><h2>{L.relatedHeading}</h2><div>{related.map((a) => <Link key={a.path} href={a.path}><span>{a.category}</span><h3>{a.title}</h3><p>{a.description}</p><ArrowUpRight size={20} aria-hidden="true" /></Link>)}</div></nav>
            </div>
        </div>
    );
}
