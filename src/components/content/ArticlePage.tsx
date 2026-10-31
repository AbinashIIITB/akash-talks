import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, BookOpen } from "lucide-react";
import { Article, articles, articleSchema, findArticle, jsonLdText, readingMinutes, sectionId, sourceFor } from "@/lib/content";

export function ArticlePage({ item }: { item: Article }) {
    const isHub = item.path === "/iem" || item.path === "/uem";
    const related = item.related.map(findArticle).filter((value): value is Article => Boolean(value));
    return (
        <div className="reading-surface">
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdText(articleSchema(item)) }} />
            <div className="reading-shell">
                <nav aria-label="Breadcrumb" className="reading-breadcrumb"><Link href="/">Home</Link><span>/</span><Link href={item.category === "Blog" ? "/blog" : "/guides"}>{item.category === "Blog" ? "Blog" : "Guides"}</Link><span>/</span><span aria-current="page">{item.title}</span></nav>
                <header className={isHub ? "reading-hero reading-hub-hero" : "reading-hero"}>
                    <div>
                        <h1>{item.title}</h1>
                        <p className="reading-deck">{item.summary}</p>
                        <p className="reading-byline"><Link href="/editorial-policy">{item.author}</Link><span>Reviewed <time dateTime={item.updated}>26 October 2026</time></span><span>{readingMinutes(item)} min read</span></p>
                    </div>
                    {isHub && <Image src="/images/colleges/iem-salt-lake.webp" width={760} height={500} alt="IEM Salt Lake campus; one of the campuses covered in these guides" className="reading-campus-image" sizes="(max-width: 767px) 100vw, 45vw" priority />}
                </header>
                <div className="reading-layout">
                    <aside className="reading-toc"><nav aria-label="On this page"><strong>On this page</strong>{item.sections.map((block) => <a key={block.heading} href={`#${sectionId(block.heading)}`}>{block.heading}</a>)}<a href="#sources">Official sources</a></nav><Link href="/tools/admission-budget" className="reading-tool-link">Plan your total budget <ArrowUpRight size={17} aria-hidden="true" /></Link></aside>
                    <article className="reading-article">
                        <p className="reading-disclosure">Independent Akash Talks guidance. Official application, admission and fee decisions belong to the institution. <Link href="/editorial-policy">How we verify information</Link></p>
                        {item.sections.map((block) => <section id={sectionId(block.heading)} key={block.heading}>
                            <h2>{block.heading}</h2>
                            {block.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                            {"bullets" in block && block.bullets && <ul>{block.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul>}
                            {"table" in block && block.table && <div className="reading-table-wrap" role="region" aria-label={block.heading} tabIndex={0}><table><caption>{block.heading} — source scope stated above</caption><thead><tr>{block.table.columns.map((column) => <th scope="col" key={column}>{column}</th>)}</tr></thead><tbody>{block.table.rows.map((row) => <tr key={row[0]}>{row.map((cell, index) => index === 0 ? <th scope="row" key={index}>{cell}</th> : <td key={index}>{cell}</td>)}</tr>)}</tbody></table></div>}
                        </section>)}
                        {isHub && <section><h2>Explore {item.path === "/iem" ? "IEM" : "UEM"} by topic</h2><div className="reading-topic-list">{articles.filter((a) => a.path.startsWith(`${item.path}/`) && a.category !== "Blog").map((a) => <Link key={a.path} href={a.path}><span>{a.title}</span><ArrowUpRight size={18} aria-hidden="true" /></Link>)}</div></section>}
                        <section id="sources"><h2>Official sources and verification</h2><p>Sources checked on 26 October 2026. A source’s date, programme and campus limit which claims it supports. Official pages may change after review.</p><ol className="reading-sources">{item.sources.map((key) => { const source = sourceFor(key); return <li key={key}><a href={source.url} target="_blank" rel="noopener noreferrer">{source.title}<ArrowUpRight size={14} aria-hidden="true" /></a><p>{source.scope}</p></li>; })}</ol><p>Found a discrepancy? <Link href="/contact">Send the page and the official notice for correction.</Link></p></section>
                        {item.faqs.length > 0 && <section><h2>Questions and answers</h2>{item.faqs.map((faq) => <div key={faq.question} className="reading-faq"><h3>{faq.question}</h3><p>{faq.answer}</p></div>)}</section>}
                        <section className="reading-next"><BookOpen size={24} aria-hidden="true" /><div><h2>Build your admission shortlist</h2><p>Bring your course, marks, entrance score and budget to an independent counselling conversation.</p><Link className="reading-button" data-counselling-context={item.path} href={`/contact?guide=${encodeURIComponent(item.path)}`}>Request counselling <ArrowUpRight size={17} aria-hidden="true" /></Link><Link className="reading-text-link" href="https://exam.iem.edu.in/" target="_blank" rel="noopener noreferrer">Open official exam portal</Link></div></section>
                    </article>
                </div>
                <nav className="reading-related" aria-label="Related reading"><h2>Continue your research</h2><div>{related.map((a) => <Link key={a.path} href={a.path}><span>{a.category}</span><h3>{a.title}</h3><p>{a.description}</p><ArrowUpRight size={20} aria-hidden="true" /></Link>)}</div></nav>
            </div>
        </div>
    );
}
