import type { MetadataRoute } from "next";
import { getSiteContent, buildRobots } from "@/lib/cms/site-server";
export default async function robots(): Promise<MetadataRoute.Robots> {
 return buildRobots(await getSiteContent());
}
