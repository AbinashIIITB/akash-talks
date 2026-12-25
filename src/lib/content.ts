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

export function articleDisplayTitle(path: string, title: string): string {
    if (path === "/iem" && legacyIemHubTitles.has(title.trim().replace(/\s*\|\s*Akash Talks\s*$/i, "").toLowerCase())) return "IEM Kolkata Admission 2027: Courses, Eligibility & Fees";
    if (path === "/iem/exams/iemjee") return "IEMJEE 2027: Exam Date, Registration & B.Tech Eligibility";
    return title.trim().replace(/\s*\|\s*Akash Talks\s*$/i, "");
}

const legacyIemHubTitles = new Set([
    "IEM Kolkata Admission 2027: IEMJEE, Fees & Eligibility",
    "IEM Kolkata B.Tech Admission 2027: IEMJEE, Fees & Eligibility",
    "IEM Kolkata B.Tech Admission 2027: IEMJEE & Fees",
].map((title) => title.toLowerCase()));
const legacyIemHubHeadings = [
    "IEM Kolkata, Salt Lake and New Town",
    "Which entrance exam should I take?",
    "Class 12 and gap year eligibility",
    "What does IEM Kolkata publish for fees?",
    "Counselling for West Bengal applicants",
    "বাংলায় IEM ভর্তি",
];

export function articleForDisplay<T extends Article>(item: T): T {
    const title = articleDisplayTitle(item.path, item.title);
    if (item.path === "/guides/iemjee-2027-form-complete-application-guide-and-exam-process") {
        // Preserve CMS edits. Replace only the superseded schedule in the December form walkthrough.
        const correct = (text: string) => text
            .replace("3 April 2027 from 11 am to 2 pm", "3 April 2027 from noon to 2 pm")
            .replace("the published online date range is internally inconsistent", "the online window runs from 8 December 2026 to 30 May 2027")
            .replace("Because of these variations, applicants must not rely on unverified online application or examination deadlines found on third-party websites.", "Check the booking portal separately for the application deadline.");
        return { ...item, title, summary: correct(item.summary),
            sections: item.sections.map(section => ({ ...section, paragraphs: section.paragraphs.map(correct) })),
            faqs: item.faqs.map(faq => ({ ...faq, answer: correct(faq.answer) })),
        };
    }
    if (item.path !== "/iem") return { ...item, title };
    const isKnownLegacyHub = legacyIemHubTitles.has(item.title.trim().replace(/\s*\|\s*Akash Talks\s*$/i, "").toLowerCase())
        && item.sections.length === legacyIemHubHeadings.length
        && item.sections.every((section, index) => section.heading === legacyIemHubHeadings[index]);
    const isReviewedCourseHub = item.title === "IEM Kolkata Admission 2027: Courses, Eligibility & Fees | Akash Talks"
        && item.sections[0]?.heading === "IEM Kolkata admission by course"
        && item.sections.length === legacyIemHubHeadings.length + 1
        && item.sections.slice(1).every((section, index) => section.heading === legacyIemHubHeadings[index]);
    if (!isKnownLegacyHub && !isReviewedCourseHub) return { ...item, title };
    return {
        ...item,
        title,
        description: "Explore IEM admission 2027 in Kolkata. Compare B.Tech, BBA, BCA and MBA eligibility, entrance exams, fees and campuses at Salt Lake and New Town.",
        summary: "Planning for IEM admission 2027? Compare courses at Salt Lake and New Town, then check eligibility, entrance exams and fees for your chosen programme.",
        sources: [...new Set([...item.sources, "iem-courses", "iem-mba-2027"])],
        faqs: [
            { question: "Which entrance exam is required for IEM Kolkata admission?", answer: "IEM lists IEMJEE for B.Tech and IEMCET for specified non-B.Tech programmes. Check the current instructions for your selected programme, including the separate IEM Kolkata MBA application." },
            { question: "How do I apply for IEM Kolkata MBA admission?", answer: "IEM publishes a programme-specific MBA application for the 2027–29 intake. Check that page for accepted entrance scores, eligibility and the official application process." },
            ...item.faqs.filter((faq) => !/what is the iemjee 2027 exam date/i.test(faq.question)),
        ],
        sections: [
            ...(isReviewedCourseHub ? [item.sections[0]] : []),
            {
                heading: "IEM Kolkata, Salt Lake and New Town",
                paragraphs: ["The official portal lists IEM Salt Lake in Sector V and uses IEM New Town for its Action Area III programme listing. The New Town address is labelled UEM Building. Confirm the teaching campus and institution awarding the degree on your written admission offer."],
            },
            {
                heading: "Courses and entrance exams",
                paragraphs: ["IEM's group exam portal lists IEMJEE for B.Tech and B.Tech lateral entry, and IEMCET for specified non-B.Tech courses. IEM Kolkata also publishes a programme-specific MBA application for its 2027–29 intake. Check each programme's current application route and accepted entrance scores before applying."],
            },
            {
                heading: "Eligibility and admission process",
                paragraphs: ["Requirements vary by programme and branch. IEM's official course listings show different Class 10 and Class 12 eligibility criteria by branch. Candidates for postgraduate programmes should check the required degree, qualifying marks and any accepted exam scores. Confirm eligibility directly with IEM for your chosen course."],
            },
            {
                heading: "Fees and financing",
                paragraphs: ["The IEM admissions table shows ₹9.66 lakh in semester fees for its listed B.Tech rows (₹1.61 lakh for semester 1 plus ₹1.15 lakh for each of semesters 2–8). For MBA, BBA, BCA and other programmes, obtain the fee schedule for your specific intake and campus. Confirm booking payments, extra charges, hostel costs and refund terms in writing."],
            },
            {
                heading: "Counselling for West Bengal applicants",
                paragraphs: ["Akash Talks helps families compare official admission requirements and prepare questions in English or Bengali. Use the official institutional portal for applications and written admission terms for your course."],
            },
            {
                heading: "বাংলায় IEM ভর্তি",
                paragraphs: ["কলকাতায় IEM-এ ২০২৭ সালে B.Tech, BBA, BCA বা MBA-তে ভর্তির আগে নিজের কোর্সের প্রবেশিকা পরীক্ষা, যোগ্যতা, ক্যাম্পাস ও সম্পূর্ণ ফি যাচাই করুন। B.Tech-এর জন্য IEMJEE-এর নিয়ম এবং MBA-এর জন্য আলাদা অফিসিয়াল আবেদনের তথ্য দেখুন। Akash Talks একটি স্বাধীন ভর্তি নির্দেশিকা।"],
            },
        ],
    };
}

export function articleBreadcrumbTrail(item: Pick<Article, "path" | "title" | "category">) {
    const isIem = item.path === "/iem" || item.path.startsWith("/iem/") || (
        item.path.startsWith("/guides/") && /\biem(?:jee|cet)?\b/i.test(`${item.path} ${item.title}`)
    );
    const isUem = item.path === "/uem" || item.path.startsWith("/uem/");
    const section = isIem
        ? { path: "/iem", label: "IEM Kolkata admission" }
        : isUem
          ? { path: "/uem", label: "UEM admission guides" }
          : item.category === "Blog"
            ? { path: "/blog", label: "Blog" }
            : { path: "/guides", label: "Guides" };
    const breadcrumbs: { label: string; href?: string }[] = [{ label: "Home", href: "/" }];
    if (item.path !== section.path) breadcrumbs.push({ label: section.label, href: section.path });
    if (item.path.startsWith("/iem/exams/iemjee/") || /^\/guides\/(iemjee-|iem-exam-)/.test(item.path)) {
        breadcrumbs.push({ label: "IEMJEE 2027", href: "/iem/exams/iemjee" });
    }
    if (item.path.startsWith("/iem/exams/iemcet/") || item.path.startsWith("/guides/iemcet-")) {
        breadcrumbs.push({ label: "IEMCET", href: "/iem/exams/iemcet" });
    }
    breadcrumbs.push({ label: articleDisplayTitle(item.path, item.title) });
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
    title = articleDisplayTitle(path, title);
    const absoluteTitle = `${title} | ${SITE_NAME}`;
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
    item = { ...item, title: articleDisplayTitle(item.path, item.title) };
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
