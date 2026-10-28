import Link from "next/link";
import HomeClient from "./HomeClient";
import { getRecentVideos, getPopularVideos } from "@/lib/youtube";
import { sitePageByPath, sitePageMetadata } from "@/lib/seo";

export const metadata = sitePageMetadata(sitePageByPath("/"));

export default async function Home() {
    // Fetch YouTube data on the server
    const [recentVideos, popularVideos] = await Promise.all([
        getRecentVideos(6),
        getPopularVideos(6),
    ]);

    return (
        <>
        <HomeClient
            recentVideos={recentVideos}
            popularVideos={popularVideos}
        />
        <section className="reading-surface"><div className="reading-shell"><h2 className="text-3xl font-bold mb-4">Research IEM and UEM with official sources</h2><p className="reading-deck">Understand campuses, fees, course choices and entrance examinations before choosing an offer.</p><nav className="reading-shortcuts" aria-label="IEM and UEM resources"><Link href="/iem">IEM admission guide</Link><Link href="/uem">UEM campuses</Link><Link href="/iem/exams/iemjee">IEMJEE</Link><Link href="/iem/exams/iemcet">IEMCET</Link><Link href="/guides">All guides</Link><Link href="/blog">Admission blog</Link><Link href="/tools/admission-budget">Budget planner</Link></nav></div></section>
        </>
    );
}
