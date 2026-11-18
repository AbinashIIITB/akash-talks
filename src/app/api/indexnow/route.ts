import { liveSitemapUrls } from "@/lib/sitemap-data";
import { SITE_URL } from "@/lib/seo";
const DEFAULT_KEY = "a7c3e91b4d2f4086b5e1c0d9f8a27463";
export async function POST(request: Request) {
 const secret = process.env.INDEXNOW_SUBMIT_SECRET;
 if (!secret || request.headers.get("x-indexnow-secret") !== secret) return Response.json({ error: "IndexNow submit secret is not authorized." }, { status: 401 });
 const key = process.env.INDEXNOW_KEY || DEFAULT_KEY;
 if (!/^[a-zA-Z0-9-]{8,128}$/.test(key)) return Response.json({ error: "Invalid IndexNow key configuration." }, { status: 503 });
 const allowed = new Set(liveSitemapUrls());
 // Records added or edited in the admin: allow their URLs too (the import fails harmlessly outside Next, e.g. in unit tests).
 let urls = [...allowed];
 try { const { getRuntimeSitemapUrls } = await import("@/lib/cms/site-data"); const live = await getRuntimeSitemapUrls(); for (const u of live) allowed.add(u); urls = live; } catch { /* bundled list only */ }
 if (request.headers.get("content-type")?.includes("application/json")) {
  let body: unknown;
  try { body = await request.json(); } catch { return Response.json({ error: "Invalid JSON body." }, { status: 400 }); }
  if (!body || typeof body !== "object" || !("urls" in body) || !Array.isArray(body.urls) || !body.urls.length || body.urls.length > 10000 || body.urls.some((u: unknown) => typeof u !== "string" || !allowed.has(u))) return Response.json({ error: "Provide 1–10000 published canonical URLs in urls." }, { status: 400 });
  urls = [...new Set(body.urls as string[])];
 }
 const host = new URL(SITE_URL).host;
 const statuses: number[] = [];
 let accepted = 0;
 try {
  for (let i = 0; i < urls.length; i += 10000) {
   const batch = urls.slice(i, i + 10000);
   const response = await fetch("https://api.indexnow.org/indexnow", { method: "POST", headers: { "Content-Type": "application/json; charset=utf-8" }, signal: AbortSignal.timeout(10000), body: JSON.stringify({ host, key, keyLocation: `${SITE_URL}/${key}.txt`, urlList: batch }) });
   statuses.push(response.status);
   if (![200, 202].includes(response.status)) return Response.json({ error: "IndexNow rejected the submission.", requested: urls.length, accepted, statuses }, { status: 502 });
   accepted += batch.length;
  }
 } catch { return Response.json({ error: "IndexNow could not be reached.", requested: urls.length, accepted, statuses }, { status: 502 }); }
 return Response.json({ requested: urls.length, accepted, statuses, indexed: false, note: "Acceptance does not prove indexing.", sitemap: `${SITE_URL}/sitemap.xml` });
}
