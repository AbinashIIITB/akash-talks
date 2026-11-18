import { sitemapIndexXml, xmlResponse } from "@/lib/sitemap-data";
import { getRuntimeSitemapInput } from "@/lib/cms/site-data";
// Static, rebuilt hourly and whenever a record is saved (records-store calls revalidatePath('/sitemap.xml')).
export const dynamic = "force-static";
export const revalidate = 3600;
export async function GET() { return xmlResponse(sitemapIndexXml(await getRuntimeSitemapInput())); }
