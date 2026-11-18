import { getRuntimeSearchIndex } from "@/lib/cms/site-data";
// Merged article index (same shape as src/content/search-index.json). Static, revalidated hourly and on every record save.
export const dynamic = "force-static";
export const revalidate = 3600;
export async function GET() {
 return Response.json(await getRuntimeSearchIndex(), { headers: { "Cache-Control": "public, max-age=60, s-maxage=3600, stale-while-revalidate=86400" } });
}
