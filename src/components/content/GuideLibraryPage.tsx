import Link from "next/link";
import { GuideDirectory } from "@/components/content/GuideDirectory";
import { InlineText } from "@/components/content/InlineText";
import { collectionSchema, jsonLdText, type Article } from "@/lib/content";
import { directoryGuides, GUIDE_PAGE_SIZE, guidePageItems, guidePagePath } from "@/lib/guide-directory";
import { guidesIndexDefaults, type GuidesIndexContent } from "@/content/cms/guides-index.defaults";

export function GuideLibraryPage({ page = 1, content = guidesIndexDefaults, guides = directoryGuides }: { page?: number; content?: GuidesIndexContent; guides?: Article[] }) {
    const pageCount = Math.ceil(guides.length / GUIDE_PAGE_SIZE);
    const items = guides === directoryGuides ? guidePageItems(page) || [] : guides.slice((page - 1) * GUIDE_PAGE_SIZE, page * GUIDE_PAGE_SIZE);
    return <div className="reading-surface"><div className="reading-shell">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdText(collectionSchema(guidePagePath(page), `IEM and UEM guide library${page > 1 ? ` — page ${page}` : ""}`, items)) }} />
        <header className="reading-hero"><h1>{page === 1 ? content.title : content.pagedTitle.replace("{page}", String(page))}</h1><p className="reading-deck">{content.deck}</p><nav className="reading-shortcuts" aria-label={content.shortcutsLabel}>{(content.shortcuts || []).map((s, i) => <Link key={i} href={s.href}>{s.label}</Link>)}</nav></header>
        <GuideDirectory labels={content} items={items.map(({ path, title, description, category }) => ({ path, title, description, category }))} start={(page - 1) * GUIDE_PAGE_SIZE + 1} total={guides.length} />
        <nav className="reading-shortcuts" aria-label={content.pagesNavLabel}>{page > 1 && <Link href={guidePagePath(page - 1)} rel="prev">{content.prevLabel}</Link>}{Array.from({ length: pageCount }, (_, i) => i + 1).map((number) => <Link key={number} href={guidePagePath(number)} aria-current={number === page ? "page" : undefined}>{content.pageLabel.replace("{page}", String(number))}</Link>)}{page < pageCount && <Link href={guidePagePath(page + 1)} rel="next">{content.nextLabel}</Link>}</nav>
        <p className="reading-bottom-note"><InlineText text={content.bottomNote} /></p>
    </div></div>;
}
