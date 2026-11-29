import type { Metadata } from "next";
import catalogue from "@/content/admissions.json";
import guideRedirects from "@/content/guide-redirects.json";
import { SITE_NAME, SITE_URL, clip } from "@/lib/seo";

export type Article = (typeof catalogue.articles)[number];
export const articles: Article[] = catalogue.articles;
/** CMS-hidden bundled articles retained for editor recovery but excluded from public fallback data. */
export const hiddenArticlePaths = new Set(catalogue.hiddenArticlePaths ?? []);
const redirectArticlePaths = new Set(Object.keys(guideRedirects));
/** Canonical bundled articles for public indexes, feeds and sitemaps. */
export const publishedArticles = articles.filter((item) => !hiddenArticlePaths.has(item.path) && !redirectArticlePaths.has(item.path));
/** Reviewed article snapshots that take precedence over stale live CMS bodies until those records are reconciled. */
export const cmsContentAuthorityPaths = new Set(catalogue.cmsContentAuthorityPaths ?? []);
export const sources = catalogue.sources;
export const CONTENT_UPDATED = "2026-10-26";
export const blogPosts = publishedArticles.filter((item) => item.path.startsWith("/blog/"));
export function articleBreadcrumbTrail(item: Pick<Article, "path" | "title" | "category">) {
    const isIem = item.path === "/iem" || item.path.startsWith("/iem/");
    const isUem = item.path === "/uem" || item.path.startsWith("/uem/");
    const section = isIem
        ? { path: "/iem", label: "IEM admission guides | Akash Talks" }
        : isUem
          ? { path: "/uem", label: "UEM admission guides | Akash Talks" }
          : item.category === "Blog"
            ? { path: "/blog", label: "Blog" }
            : { path: "/guides", label: "Guides" };
    const breadcrumbs: { label: string; href?: string }[] = [{ label: "Home", href: "/" }];
    if (item.path !== section.path) breadcrumbs.push({ label: section.label, href: section.path });
    breadcrumbs.push({ label: item.title });
    return breadcrumbs;
}
export function canonicalArticlePath(path: string): string | null {
    const seen = new Set<string>();
    let current = path;
    while (Object.hasOwn(guideRedirects, current)) {
        if (seen.has(current)) return null;
        seen.add(current);
        current = guideRedirects[current as keyof typeof guideRedirects];
    }
    return current;
}
export const findArticle = (path: string) => {
    const canonicalPath = canonicalArticlePath(path);
    if (!canonicalPath || hiddenArticlePaths.has(canonicalPath)) return undefined;
    return publishedArticles.find((item) => item.path === canonicalPath);
};
export const sourceFor = (key: string) => sources[key as keyof typeof sources];
export const readingMinutes = (item: Article) => Math.max(1, Math.ceil(JSON.stringify(item.sections).split(/\s+/).length / 200));
export const jsonLdText = (value: unknown) => JSON.stringify(value).replace(/</g, "\\u003c");
export const sectionId = (heading: string) => heading
    .normalize("NFC")
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "");

export function contentMetadata(path: string, title: string, description: string, article?: Article): Metadata {
    const canonical = `${SITE_URL}${path}`;
    const image = `${SITE_URL}/opengraph-image`;
    const absoluteTitle = title.trim().endsWith(`| ${SITE_NAME}`) ? title.trim() : `${title} | ${SITE_NAME}`;
    return {
        title: { absolute: absoluteTitle },
        description: clip(description, 160),
        alternates: { canonical, types: { "application/rss+xml": `${SITE_URL}/feed.xml` } },
        robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } },
        openGraph: { title, description: clip(description, 200), url: canonical, siteName: SITE_NAME, locale: "en_IN", type: article ? "article" : "website", images: [{ url: image, width: 1200, height: 630, alt: "Akash Talks — IEM and UEM admission guides" }], ...(article ? { publishedTime: `${article.published}T00:00:00+05:30`, modifiedTime: `${article.updated}T00:00:00+05:30`, authors: [article.author] } : {}) },
        twitter: { card: "summary_large_image", title, description: clip(description, 160), images: [image] },
    };
}

export function articleSchema(item: Article) {
    const url = `${SITE_URL}${item.path}`;
    const languages = item.sections.some(({ heading, paragraphs }) =>
        /\p{Script=Bengali}/u.test(heading) || paragraphs.some((text) => /\p{Script=Bengali}/u.test(text))
    ) ? ["en-IN", "bn-IN"] : "en-IN";
    const isIemGuide = /^\/(iem|uem)(\/|$)/.test(item.path) || /\b(iem|uem|iemjee|iemcet)\b/i.test(item.title);
    return {
        "@context": "https://schema.org",
        "@graph": [
            { "@type": item.path.startsWith("/blog/") ? "BlogPosting" : "Article", "@id": `${url}#article`, headline: item.title, description: item.description, url, mainEntityOfPage: { "@id": `${url}#webpage` }, inLanguage: languages, datePublished: `${item.published}T00:00:00+05:30`, dateModified: `${item.updated}T00:00:00+05:30`, author: { "@type": "Organization", name: item.author, url: `${SITE_URL}/editorial-policy` }, publisher: { "@type": "Organization", "@id": `${SITE_URL}/#organization`, name: SITE_NAME, url: SITE_URL, logo: { "@type": "ImageObject", url: `${SITE_URL}/logo.png` } }, image: `${SITE_URL}/opengraph-image`, articleSection: item.category, citation: item.sources.map((key) => sourceFor(key).url), ...(isIemGuide ? { about: [{ "@type": "Thing", name: "IEM and UEM admissions" }] } : {}) },
            { "@type": "WebPage", "@id": `${url}#webpage`, name: item.title, url, description: item.description, isPartOf: { "@id": `${SITE_URL}/#website` }, lastReviewed: item.updated },
            { "@type": "BreadcrumbList", itemListElement: articleBreadcrumbTrail(item).map((crumb, index) => ({ "@type": "ListItem", position: index + 1, name: crumb.label, ...(crumb.href ? { item: `${SITE_URL}${crumb.href}` } : {}) })) },
        ],
    };
}

export function collectionSchema(path: string, title: string, items: Article[]) {
    return { "@context": "https://schema.org", "@type": path === "/blog" ? "Blog" : "CollectionPage", name: title, url: `${SITE_URL}${path}`, mainEntity: { "@type": "ItemList", numberOfItems: items.length, itemListElement: items.map((item, i) => ({ "@type": "ListItem", position: i + 1, name: item.title, url: `${SITE_URL}${item.path}` })) } };
}
