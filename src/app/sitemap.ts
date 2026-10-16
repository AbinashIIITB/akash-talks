import type { MetadataRoute } from "next";
import { sitemapSections } from "@/lib/sitemap-data";

export default function sitemap(): MetadataRoute.Sitemap {
    return sitemapSections().flatMap((section) => section.entries);
}
