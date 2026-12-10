import Link from "next/link";
import type { Metadata } from "next";
import HomeClient from "./HomeClient";
import { getRecentVideos, getPopularVideos } from "@/lib/youtube";
import { sitePageByPath, sitePageMetadata } from "@/lib/seo";
import { companyInfo } from "@/lib/data";
import { getContents } from "@/lib/cms/content";
import { getListingColleges } from "@/lib/cms/listing-data";
import { overlaySeo } from "@/content/cms/p2a-helpers";
import type { HomeContent } from "@/content/cms/home.defaults";
import type { TestimonialsContent } from "@/content/cms/testimonials";

export const dynamic = 'force-static';
export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
    const { home } = await getContents(["home"]);
    return overlaySeo(sitePageMetadata(sitePageByPath("/")), (home as HomeContent).seo);
}

export default async function Home() {
    // Fetch YouTube data on the server
    const [recentVideos, popularVideos, docs, colleges] = await Promise.all([
        getRecentVideos(6),
        getPopularVideos(6),
        getContents(["home", "testimonials", "site"]),
        getListingColleges(),
    ]);
    const content = docs.home as HomeContent;
    const testimonials = (docs.testimonials as TestimonialsContent).items;
    // Company info: lane P1's `site.company` when present, otherwise today's data.ts values.
    const siteCompany = (docs.site as { company?: Partial<typeof companyInfo> } | undefined)?.company;
    const company = { ...companyInfo, ...(siteCompany ?? {}) };
    const r = content.research;

    return (
        <>
        <HomeClient
            recentVideos={recentVideos}
            popularVideos={popularVideos}
            content={content}
            testimonials={testimonials}
            company={company}
            colleges={colleges}
        />
        {r.enabled && (
        <section className="reading-surface"><div className="reading-shell"><h2 className="text-3xl font-bold mb-4">{r.title}</h2><p className="reading-deck">{r.deck}</p><nav className="reading-shortcuts" aria-label={r.navLabel}>{r.links.map((l, i) => <Link key={i} href={l.href}>{l.label}</Link>)}</nav></div></section>
        )}
        </>
    );
}
