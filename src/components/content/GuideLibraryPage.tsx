import Link from "next/link";
import { GuideDirectory } from "@/components/content/GuideDirectory";
import { collectionSchema, jsonLdText } from "@/lib/content";
import { directoryGuides, GUIDE_PAGE_SIZE, guidePageCount, guidePageItems, guidePagePath } from "@/lib/guide-directory";

export function GuideLibraryPage({ page = 1 }: { page?: number }) {
    const items = guidePageItems(page) || [];
    return <div className="reading-surface"><div className="reading-shell">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdText(collectionSchema(guidePagePath(page), `IEM and UEM guide library${page > 1 ? ` — page ${page}` : ""}`, items)) }} />
        <header className="reading-hero"><h1>{page === 1 ? "Your IEM & UEM research starts here." : `IEM & UEM guide library — page ${page}`}</h1><p className="reading-deck">Find the right campus. Understand the offer. Prepare for the examination.</p><nav className="reading-shortcuts" aria-label="Popular guides"><Link href="/iem">IEM Kolkata</Link><Link href="/uem">UEM campuses</Link><Link href="/iem/exams/iemjee">IEMJEE</Link><Link href="/iem/exams/iemcet">IEMCET</Link><Link href="/tools/admission-budget">Budget planner</Link></nav></header>
        <GuideDirectory items={items.map(({ path, title, description, category }) => ({ path, title, description, category }))} start={(page - 1) * GUIDE_PAGE_SIZE + 1} total={directoryGuides.length} />
        <nav className="reading-shortcuts" aria-label="Guide library pages">{page > 1 && <Link href={guidePagePath(page - 1)} rel="prev">Previous page</Link>}{Array.from({ length: guidePageCount }, (_, i) => i + 1).map((number) => <Link key={number} href={guidePagePath(number)} aria-current={number === page ? "page" : undefined}>Page {number}</Link>)}{page < guidePageCount && <Link href={guidePagePath(page + 1)} rel="next">Next page</Link>}</nav>
        <p className="reading-bottom-note">Independent guidance, original learning material and clearly scoped primary references. <Link href="/editorial-policy">Read our editorial policy.</Link></p>
    </div></div>;
}
