import type { MetadataRoute } from "next";
import { colleges, exams, medicalColleges } from "@/lib/data";
import { iemIndexablePaths } from "@/lib/iem-page";
import { SEO_UPDATED, SITE_URL } from "@/lib/seo";

const LAST_MODIFIED = new Date(SEO_UPDATED);

type Entry = MetadataRoute.Sitemap[number];

function entry(path: string, priority: number, changeFrequency: Entry["changeFrequency"]): Entry {
    return {
        url: path === "/" ? SITE_URL : `${SITE_URL}${path}`,
        lastModified: LAST_MODIFIED,
        changeFrequency,
        priority,
    };
}

export function sitemapSections(): { id: number; entries: Entry[] }[] {
    const core: Entry[] = [
        entry("/", 1, "weekly"),
        entry("/colleges", 0.9, "weekly"),
        entry("/exams", 0.9, "weekly"),
        entry("/about", 0.8, "monthly"),
        entry("/contact", 0.7, "monthly"),
        entry("/privacy-policy", 0.2, "yearly"),
        entry("/terms", 0.2, "yearly"),
        ...colleges.map((college) => entry(`/colleges/${college.slug}`, 0.8, "weekly")),
        ...medicalColleges.map((college) => entry(`/medical-colleges/${college.slug}`, 0.8, "weekly")),
        ...exams.map((exam) => entry(`/exams/${exam.slug}`, 0.8, "weekly")),
    ];

    const sections = [{ id: 0, entries: core }];
    const iemPaths = iemIndexablePaths();
    for (let index = 0; index < iemPaths.length; index += 2500) {
        sections.push({
            id: sections.length,
            entries: iemPaths.slice(index, index + 2500).map((path) => entry(path, 0.7, "weekly")),
        });
    }
    return sections;
}

export function liveSitemapUrls(): string[] {
    return sitemapSections().flatMap((section) => section.entries.map((item) => item.url));
}
