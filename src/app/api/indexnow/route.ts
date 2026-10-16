import { liveSitemapUrls } from "@/lib/sitemap-data";
import { SITE_URL } from "@/lib/seo";

export const INDEXNOW_KEY = "a7c3e91b4d2f4086b5e1c0d9f8a27463";

/**
 * Submits the live sitemap to IndexNow (Bing and partners).
 * Set INDEXNOW_SUBMIT_SECRET in the host environment, then:
 * POST /api/indexnow with header x-indexnow-secret.
 * Google Search Console has no ping API. Paste https://www.akashtalks.in/sitemap.xml there once.
 */
export async function POST(request: Request) {
    const secret = process.env.INDEXNOW_SUBMIT_SECRET;
    if (!secret || request.headers.get("x-indexnow-secret") !== secret) {
        return Response.json({ error: "IndexNow submit secret is not authorized." }, { status: 401 });
    }

    const host = new URL(SITE_URL).host;
    const key = process.env.INDEXNOW_KEY || INDEXNOW_KEY;
    const urls = liveSitemapUrls();
    const statuses: number[] = [];

    for (let index = 0; index < urls.length; index += 10000) {
        const urlList = urls.slice(index, index + 10000);
        const response = await fetch("https://api.indexnow.org/indexnow", {
            method: "POST",
            headers: { "Content-Type": "application/json; charset=utf-8" },
            body: JSON.stringify({
                host,
                key,
                keyLocation: `${SITE_URL}/${key}.txt`,
                urlList,
            }),
        });
        statuses.push(response.status);
    }

    return Response.json({
        submitted: urls.length,
        statuses,
        sitemap: `${SITE_URL}/sitemap.xml`,
    });
}
