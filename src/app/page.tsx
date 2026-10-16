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
        <HomeClient
            recentVideos={recentVideos}
            popularVideos={popularVideos}
        />
    );
}
