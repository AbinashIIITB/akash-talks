import type { Metadata } from "next";
import type { College, Exam, MedicalCollege } from "@/lib/data";

export const SITE_URL = "https://www.akashtalks.in";
export const SITE_NAME = "Akash Talks";
export const DEFAULT_OG_IMAGE = `${SITE_URL}/college.webp`;
export const SEO_UPDATED = "2026-10-12";

const REGION_CODE: Record<string, string> = {
    "West Bengal": "IN-WB",
    Karnataka: "IN-KA",
    Maharashtra: "IN-MH",
    "Tamil Nadu": "IN-TN",
    Uttarakhand: "IN-UT",
    Odisha: "IN-OD",
    "Uttar Pradesh": "IN-UP",
};

const ROBOTS_LABEL =
    "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1";

const robots: Metadata["robots"] = {
    index: true,
    follow: true,
    googleBot: {
        index: true,
        follow: true,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
    },
};

export type EntitySeo = {
    group: "Engineering college" | "Medical college" | "Exam";
    name: string;
    state: string;
    url: string;
    title: string;
    description: string;
    keywords: string[];
    canonical: string;
    robots: string;
    hreflang: string;
    geoRegion: string;
    geoPlacename: string;
    ogTitle: string;
    ogDescription: string;
    ogImage: string;
    ogType: "website" | "article";
    ogLocale: string;
    twitterCard: string;
    h1: string;
    breadcrumb: string;
    schema: string;
    lead: string;
    jsonLd: Record<string, unknown>;
};

export type SitePageSeo = {
    name: string;
    path: string;
    title: string;
    description: string;
    keywords: string[];
    canonical: string;
    robots: string;
    hreflang: string;
    geoRegion: string;
    geoPlacename: string;
    ogTitle: string;
    ogDescription: string;
    ogImage: string;
    ogType: "website";
    ogLocale: string;
    twitterCard: string;
    h1: string;
    schema: string;
};

export function clip(text: string, max = 155): string {
    const clean = text.replace(/\s+/g, " ").trim();
    if (clean.length <= max) return clean;
    const cut = clean.slice(0, max);
    const lastSentence = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("! "), cut.lastIndexOf("? "));
    if (lastSentence >= 90) {
        return cut.slice(0, lastSentence + 1).trim();
    }
    const lastSpace = cut.lastIndexOf(" ");
    const base = (lastSpace > 80 ? cut.slice(0, lastSpace) : cut).replace(/[,;:\s.]+$/, "");
    return `${base}.`;
}

export function absoluteUrl(path?: string): string {
    if (!path) return DEFAULT_OG_IMAGE;
    if (path.startsWith("http://") || path.startsWith("https://")) return path;
    return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

function uniq(items: string[]): string[] {
    const seen = new Set<string>();
    const cleaned: string[] = [];
    for (const item of items) {
        const clean = item.replace(/\s+/g, " ").trim();
        if (!clean) continue;
        const key = clean.toLowerCase();
        if (seen.has(key)) continue;
        seen.add(key);
        cleaned.push(clean);
    }
    return cleaned.filter((item) => {
        const key = item.toLowerCase();
        if (key.length >= 18) return true;
        return !cleaned.some((other) => other.toLowerCase() !== key && other.toLowerCase().includes(key));
    });
}

function place(location: string, state: string): string {
    if (!location) return state;
    if (location.toLowerCase().includes(state.toLowerCase())) return location;
    return `${location}, ${state}`;
}

function region(state: string): string {
    return REGION_CODE[state] || "IN";
}

function publisher() {
    return {
        "@type": "EducationalOrganization",
        name: SITE_NAME,
        url: SITE_URL,
    };
}

function breadcrumbNode(url: string, items: { name: string; item: string }[]) {
    return {
        "@type": "BreadcrumbList",
        "@id": `${url}#breadcrumb`,
        itemListElement: items.map((entry, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: entry.name,
            item: entry.item,
        })),
    };
}

function courseList(url: string, collegeName: string, courses: string[]) {
    return {
        "@type": "ItemList",
        "@id": `${url}#courses`,
        name: `Courses at ${collegeName}`,
        numberOfItems: courses.length,
        itemListElement: courses.map((course, index) => ({
            "@type": "ListItem",
            position: index + 1,
            item: {
                "@type": "Course",
                name: course,
                provider: { "@id": `${url}#college` },
            },
        })),
    };
}

function faqNode(url: string, faqs: { question: string; answer: string }[]) {
    return {
        "@type": "FAQPage",
        "@id": `${url}#faq`,
        mainEntity: faqs.map((faq) => ({
            "@type": "Question",
            name: faq.question,
            acceptedAnswer: {
                "@type": "Answer",
                text: faq.answer,
            },
        })),
    };
}

function webPageNode(args: {
    url: string;
    title: string;
    description: string;
    aboutId: string;
    image: string;
    speakable: string[];
}) {
    return {
        "@type": "WebPage",
        "@id": `${args.url}#webpage`,
        url: args.url,
        name: args.title,
        description: args.description,
        inLanguage: "en-IN",
        isPartOf: { "@type": "WebSite", name: SITE_NAME, url: SITE_URL },
        about: { "@id": args.aboutId },
        primaryImageOfPage: args.image,
        publisher: publisher(),
        breadcrumb: { "@id": `${args.url}#breadcrumb` },
        speakable: {
            "@type": "SpeakableSpecification",
            cssSelector: args.speakable,
        },
    };
}

function collegeLead(name: string): string {
    return `Enquiry form on this page. The lead is stored with interestedCollege set to "${name}".`;
}

function examLead(name: string): string {
    return `Counselor form on this page is for ${name}.`;
}

function collegeSchemaSummary(parts: string[]): string {
    return parts.filter(Boolean).join("; ");
}

export function engineeringSeo(college: College): EntitySeo {
    const url = `${SITE_URL}/colleges/${college.slug}`;
    const where = place(college.location, college.state);
    const courses = (college.coursesDetails?.map((course) => course.name) || college.courses).slice(0, 8);
    const courseLabel = college.courses.slice(0, 3).join(", ");
    const isIemSaltLake = college.slug === "institute-of-engineering-management-kolkata";
    const title = isIemSaltLake ? "IEM Kolkata Salt Lake B.Tech Admission 2027: IEMJEE, Fees & Placements" : `${college.name} Admission 2027: Fees, Cutoff & Placements`;
    const description = isIemSaltLake
        ? "Compare IEM Salt Lake B.Tech admission routes, branch eligibility, listed CSE fees and cohort placement data. Find official IEMJEE 2027 registration."
        : clip(`${college.name}, ${where}. Fees ${college.fees}. Courses: ${courseLabel}. Direct admission counseling by Akash Talks.`);
    const keywords = uniq([
        college.name,
        `${college.name} admission`,
        `${college.name} fees`,
        `${college.name} cutoff`,
        `${college.name} placements`,
        `direct admission ${college.location}`,
        `B.Tech colleges in ${college.state}`,
        college.state,
        college.location,
        ...courses.slice(0, 3).map((course) => `${course} admission ${college.state}`),
    ]).slice(0, 12);
    const image = absoluteUrl(college.imageUrl);
    const faqs = college.faqs || [];
    // No AggregateRating: these ratings were not collected from reviewers on this site, and Google treats
    // review markup that isn't first-party and genuine as spam (manual-action risk).
    const rating: undefined = undefined;

    const collegeNode: Record<string, unknown> = {
        "@type": "CollegeOrUniversity",
        "@id": `${url}#college`,
        name: college.name,
        description: clip(college.about || college.description || description, 320),
        url,
        image,
        address: {
            "@type": "PostalAddress",
            ...(college.contact?.address ? { streetAddress: college.contact.address } : {}),
            addressLocality: college.location,
            addressRegion: college.state,
            addressCountry: "IN",
        },
        ...(rating ? { aggregateRating: rating } : {}),
        ...(college.established && /^\d{4}$/.test(college.established) ? { foundingDate: college.established } : {}),
        ...(college.contact?.website ? { sameAs: [college.contact.website] } : {}),
    };

    const graph = [
        collegeNode,
        webPageNode({
            url,
            title,
            description,
            aboutId: `${url}#college`,
            image,
            speakable: ["h1", "#about"],
        }),
        breadcrumbNode(url, [
            { name: "Home", item: SITE_URL },
            { name: "Colleges", item: `${SITE_URL}/colleges` },
            { name: college.name, item: url },
        ]),
        courseList(url, college.name, courses),
        ...(faqs.length ? [faqNode(url, faqs)] : []),
    ];

    const placement = college.placements?.stats?.[0];
    return {
        group: "Engineering college",
        name: college.name,
        state: college.state,
        url,
        title,
        description,
        keywords,
        canonical: url,
        robots: ROBOTS_LABEL,
        hreflang: "en-IN",
        geoRegion: region(college.state),
        geoPlacename: college.location,
        ogTitle: title,
        ogDescription: description,
        ogImage: image,
        ogType: "website",
        ogLocale: "en_IN",
        twitterCard: "summary_large_image",
        h1: college.name,
        breadcrumb: `Home > Colleges > ${college.name}`,
        schema: collegeSchemaSummary([
            "CollegeOrUniversity",
            "WebPage with Speakable on h1 and #about",
            "BreadcrumbList",
            `ItemList of ${courses.length} Course nodes`,
            faqs.length ? `FAQPage (${faqs.length} questions)` : "",
            rating ? `AggregateRating ${college.rating} from ${college.reviews} reviews` : "",
            placement ? `${placement.label}: ${placement.value}` : "",
        ]),
        lead: collegeLead(college.name),
        jsonLd: { "@context": "https://schema.org", "@graph": graph },
    };
}

export function medicalSeo(college: MedicalCollege): EntitySeo {
    const url = `${SITE_URL}/medical-colleges/${college.slug}`;
    const where = place(college.location, college.state);
    const courses = college.courses.slice(0, 8);
    const title = `${college.name} MBBS Admission 2027: Fees & NEET Cutoff`;
    const description = clip(
        `${college.name}, ${where}. MBBS management quota fee ${college.mqFees.total}. NEET cutoff and seat guidance from Akash Talks.`
    );
    const keywords = uniq([
        college.name,
        `${college.name} MBBS admission`,
        `${college.name} NEET cutoff`,
        `${college.name} fees`,
        `MBBS management quota ${college.state}`,
        `NEET counseling ${college.state}`,
        `medical colleges in ${college.state}`,
        college.location,
        college.state,
        "MBBS admission 2027",
    ]).slice(0, 12);
    const image = absoluteUrl(college.imageUrl);
    const faqs = college.faqs || [];
    // No AggregateRating: these ratings were not collected from reviewers on this site, and Google treats
    // review markup that isn't first-party and genuine as spam (manual-action risk).
    const rating: undefined = undefined;

    const collegeNode: Record<string, unknown> = {
        "@type": "CollegeOrUniversity",
        "@id": `${url}#college`,
        name: college.name,
        description: clip(college.about || college.description || description, 320),
        url,
        image,
        address: {
            "@type": "PostalAddress",
            addressLocality: college.location,
            addressRegion: college.state,
            addressCountry: "IN",
        },
        ...(rating ? { aggregateRating: rating } : {}),
        ...(college.established && /^\d{4}$/.test(college.established) ? { foundingDate: college.established } : {}),
        knowsAbout: ["MBBS", "NEET"],
    };

    const graph = [
        collegeNode,
        webPageNode({
            url,
            title,
            description,
            aboutId: `${url}#college`,
            image,
            speakable: ["h1", "#about"],
        }),
        breadcrumbNode(url, [
            { name: "Home", item: SITE_URL },
            { name: "Colleges", item: `${SITE_URL}/colleges` },
            { name: college.name, item: url },
        ]),
        courseList(url, college.name, courses),
        ...(faqs.length ? [faqNode(url, faqs)] : []),
    ];

    return {
        group: "Medical college",
        name: college.name,
        state: college.state,
        url,
        title,
        description,
        keywords,
        canonical: url,
        robots: ROBOTS_LABEL,
        hreflang: "en-IN",
        geoRegion: region(college.state),
        geoPlacename: college.location,
        ogTitle: title,
        ogDescription: description,
        ogImage: image,
        ogType: "website",
        ogLocale: "en_IN",
        twitterCard: "summary_large_image",
        h1: college.name,
        breadcrumb: `Home > Colleges > ${college.name}`,
        schema: collegeSchemaSummary([
            "CollegeOrUniversity (knowsAbout MBBS, NEET)",
            "WebPage with Speakable on h1 and #about",
            "BreadcrumbList",
            `ItemList of ${courses.length} Course nodes`,
            faqs.length ? `FAQPage (${faqs.length} questions)` : "",
            rating ? `AggregateRating ${college.rating} from ${college.reviews} reviews` : "",
            `Management quota fee ${college.mqFees.total}`,
        ]),
        lead: collegeLead(college.name),
        jsonLd: { "@context": "https://schema.org", "@graph": graph },
    };
}

export function examSeo(exam: Exam): EntitySeo {
    const url = `${SITE_URL}/exams/${exam.slug}`;
    const title = `${exam.name} Exam Date, Registration Schedule & Pattern | Akash Talks`;
    const description = clip(
        `${exam.fullName} (${exam.name}) complete guide: expected exam date, registration schedule, eligibility criteria, paper pattern, and admission counselling by Akash Talks.`
    );
    const keywords = uniq([
        exam.name,
        exam.fullName,
        `${exam.name} exam date`,
        `${exam.name} registration date`,
        `${exam.name} application form`,
        `${exam.name} eligibility`,
        `${exam.name} pattern`,
        `${exam.name} counselling`,
        `${exam.name} syllabus`,
        "engineering entrance exam 2027",
        "B.Tech admission exam 2027",
    ]).slice(0, 12);
    const faqs = exam.faqs || [];
    const steps = exam.applicationProcess || [];
    const graph: Record<string, unknown>[] = [
        {
            "@type": "Article",
            "@id": `${url}#article`,
            headline: title,
            description,
            about: exam.fullName,
            inLanguage: "en-IN",
            dateModified: SEO_UPDATED,
            mainEntityOfPage: url,
            image: DEFAULT_OG_IMAGE,
            author: publisher(),
            publisher: {
                ...publisher(),
                logo: {
                    "@type": "ImageObject",
                    url: `${SITE_URL}/logo.png`,
                },
            },
        },
        webPageNode({
            url,
            title,
            description,
            aboutId: `${url}#article`,
            image: DEFAULT_OG_IMAGE,
            speakable: ["h1", "#introduction"],
        }),
        breadcrumbNode(url, [
            { name: "Home", item: SITE_URL },
            { name: "Exams", item: `${SITE_URL}/exams` },
            { name: exam.name, item: url },
        ]),
    ];
    if (steps.length) {
        graph.push({
            "@type": "HowTo",
            "@id": `${url}#howto`,
            name: `How to apply for ${exam.name}`,
            step: steps.map((step, index) => ({
                "@type": "HowToStep",
                position: index + 1,
                name: step.step,
                text: step.description,
            })),
        });
    }
    if (faqs.length) graph.push(faqNode(url, faqs));

    return {
        group: "Exam",
        name: exam.name,
        state: "India",
        url,
        title,
        description,
        keywords,
        canonical: url,
        robots: ROBOTS_LABEL,
        hreflang: "en-IN",
        geoRegion: "IN",
        geoPlacename: "India",
        ogTitle: title,
        ogDescription: description,
        ogImage: DEFAULT_OG_IMAGE,
        ogType: "article",
        ogLocale: "en_IN",
        twitterCard: "summary_large_image",
        h1: exam.name,
        breadcrumb: `Home > Exams > ${exam.name}`,
        schema: collegeSchemaSummary([
            "Article",
            "WebPage with Speakable on h1 and #introduction",
            "BreadcrumbList",
            steps.length ? `HowTo (${steps.length} application steps)` : "",
            faqs.length ? `FAQPage (${faqs.length} questions)` : "",
        ]),
        lead: examLead(exam.name),
        jsonLd: { "@context": "https://schema.org", "@graph": graph },
    };
}

export function entityMetadata(seo: EntitySeo): Metadata {
    return {
        title: { absolute: seo.title },
        description: seo.description,
        keywords: seo.keywords,
        robots,
        authors: [{ name: SITE_NAME }],
        openGraph: {
            title: seo.ogTitle,
            description: seo.ogDescription,
            url: seo.url,
            siteName: SITE_NAME,
            locale: seo.ogLocale,
            type: seo.ogType,
            images: [{ url: seo.ogImage, width: 1200, height: 630, alt: seo.name }],
        },
        twitter: {
            card: "summary_large_image",
            title: seo.ogTitle,
            description: seo.ogDescription,
            images: [seo.ogImage],
        },
        alternates: {
            canonical: seo.canonical,
            languages: { "en-IN": seo.canonical },
        },
        other: {
            "geo.region": seo.geoRegion,
            "geo.placename": seo.geoPlacename,
            "geo.country": "IN",
        },
        category: "Education",
    };
}

function sitePage(
    page: Omit<SitePageSeo, "robots" | "hreflang" | "ogLocale" | "twitterCard" | "ogType" | "geoRegion" | "geoPlacename" | "ogImage" | "ogTitle" | "ogDescription"> & {
        geoRegion?: string;
        geoPlacename?: string;
        ogImage?: string;
        ogTitle?: string;
        ogDescription?: string;
    }
): SitePageSeo {
    return {
        ...page,
        robots: ROBOTS_LABEL,
        hreflang: "en-IN",
        ogLocale: "en_IN",
        twitterCard: "summary_large_image",
        ogType: "website",
        geoRegion: page.geoRegion || "IN-WB",
        geoPlacename: page.geoPlacename || "Kolkata",
        ogImage: page.ogImage || DEFAULT_OG_IMAGE,
        ogTitle: page.ogTitle || page.title,
        ogDescription: page.ogDescription || page.description,
    };
}

export const sitePages: SitePageSeo[] = [
    sitePage({
        name: "Home",
        path: "/",
        title: "Direct B.Tech & MBBS Admission 2027 | Akash Talks",
        description: clip(
            "Direct B.Tech and MBBS admission counseling for West Bengal, Karnataka, Maharashtra, Tamil Nadu, Uttarakhand, Odisha, and Uttar Pradesh. Fees, cutoffs, and a free counselor callback."
        ),
        keywords: [
            "direct B.Tech admission",
            "MBBS admission guidance",
            "college admission consultant Kolkata",
            "management quota admission 2027",
            "WBJEE counseling",
            "NEET counseling",
            "engineering colleges in Kolkata",
        ],
        canonical: SITE_URL,
        h1: "Unlock Your Future",
        schema: "Organization + EducationalOrganization and WebSite with SearchAction, emitted on every page from the root layout. Office geo is Kolkata (Aurora Waterfront).",
    }),
    sitePage({
        name: "Engineering and medical college directory",
        path: "/colleges",
        title: "Engineering & Medical Colleges for Admission 2027 | Akash Talks",
        description: clip(
            "Browse partner engineering and MBBS colleges across West Bengal, Karnataka, Maharashtra, Tamil Nadu, Uttarakhand, Odisha, and Uttar Pradesh. Compare fees, cutoffs, and ask for counseling."
        ),
        keywords: [
            "engineering colleges India 2027",
            "MBBS colleges Uttar Pradesh",
            "West Bengal engineering colleges",
            "Karnataka engineering colleges",
            "WBJEE colleges",
            "NEET colleges",
            "direct admission colleges",
        ],
        canonical: `${SITE_URL}/colleges`,
        h1: "Top Colleges",
        schema: "CollectionPage plus an ItemList of every engineering and medical college URL.",
    }),
    sitePage({
        name: "Exam guides",
        path: "/exams",
        title: "WBJEE, BITSAT, SRMJEEE & IEM Entrance 2027 | Akash Talks",
        description: clip(
            "Dates, eligibility, pattern, and counselling for WBJEE, BITSAT, SRMJEEE, IEM CET, and IEMJEE. Use the guide, then book admission counseling."
        ),
        keywords: [
            "WBJEE 2027",
            "BITSAT 2027",
            "SRMJEEE 2027",
            "IEM CET 2027",
            "IEMJEE 2027",
            "engineering entrance exams 2027",
        ],
        canonical: `${SITE_URL}/exams`,
        h1: "Entrance Exams 2027",
        schema: "CollectionPage plus an ItemList of every exam guide URL.",
    }),
    sitePage({
        name: "About",
        path: "/about",
        title: "About Akash Talks | College Admission Counseling",
        description: clip(
            "Akash Talks is a Kolkata admission consultancy for B.Tech, MBA, and MBBS seats across partner colleges in India. Counseling office in Sector V, Salt Lake."
        ),
        keywords: [
            "about Akash Talks",
            "college admission counseling Kolkata",
            "education consultant Salt Lake",
        ],
        canonical: `${SITE_URL}/about`,
        h1: "About Akash Talks",
        schema: "Inherits the sitewide Organization and WebSite graph. No separate page schema.",
    }),
    sitePage({
        name: "Contact",
        path: "/contact",
        title: "Contact Akash Talks | Independent Counselling in Kolkata",
        description: clip(
            "Contact Akash Talks in Sector V, Salt Lake, Kolkata for independent B.Tech and MBBS admission counselling. Phone +91 98748 78782."
        ),
        keywords: [
            "Akash Talks contact",
            "admission consultant Kolkata phone",
            "Sector V education consultant",
        ],
        canonical: `${SITE_URL}/contact`,
        h1: "Contact Akash Talks",
        schema: "Inherits the sitewide Organization graph, including PostalAddress and GeoCoordinates for the Kolkata office.",
    }),
    sitePage({
        name: "Privacy policy",
        path: "/privacy-policy",
        title: "Privacy Policy | Akash Talks",
        description: "How Akash Talks collects, uses, and stores enquiry details from admission counseling forms.",
        keywords: ["Akash Talks privacy policy"],
        canonical: `${SITE_URL}/privacy-policy`,
        h1: "Privacy Policy",
        schema: "Canonical only. Trust page, not a ranking page.",
    }),
    sitePage({
        name: "Terms",
        path: "/terms",
        title: "Terms and Conditions | Akash Talks",
        description: "Terms for using Akash Talks admission counseling pages and enquiry forms.",
        keywords: ["Akash Talks terms"],
        canonical: `${SITE_URL}/terms`,
        h1: "Terms & Conditions",
        schema: "Canonical only. Trust page, not a ranking page.",
    }),
];

export function sitePageByPath(path: string): SitePageSeo {
    const page = sitePages.find((item) => item.path === path);
    if (!page) {
        throw new Error(`Missing site page SEO for ${path}`);
    }
    return page;
}

export function sitePageMetadata(page: SitePageSeo): Metadata {
    return {
        title: { absolute: page.title },
        description: page.description,
        keywords: page.keywords,
        robots,
        openGraph: {
            title: page.ogTitle || page.title,
            description: page.ogDescription || page.description,
            url: page.canonical,
            siteName: SITE_NAME,
            locale: page.ogLocale,
            type: page.ogType,
            images: [{ url: page.ogImage, width: 1200, height: 630, alt: page.name }],
        },
        twitter: {
            card: "summary_large_image",
            title: page.title,
            description: page.description,
            images: [page.ogImage],
        },
        alternates: {
            canonical: page.canonical,
            languages: { "en-IN": page.canonical },
        },
        other: {
            "geo.region": page.geoRegion,
            "geo.placename": page.geoPlacename,
            "geo.country": "IN",
        },
    };
}

export function directoryJsonLd(items: { name: string; url: string }[]): Record<string, unknown> {
    return {
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        name: "Colleges for direct admission",
        url: `${SITE_URL}/colleges`,
        isPartOf: { "@type": "WebSite", name: SITE_NAME, url: SITE_URL },
        mainEntity: {
            "@type": "ItemList",
            numberOfItems: items.length,
            itemListElement: items.map((item, index) => ({
                "@type": "ListItem",
                position: index + 1,
                name: item.name,
                url: item.url,
            })),
        },
    };
}

export function examDirectoryJsonLd(items: { name: string; url: string }[]): Record<string, unknown> {
    return {
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        name: "Engineering entrance exam guides",
        url: `${SITE_URL}/exams`,
        isPartOf: { "@type": "WebSite", name: SITE_NAME, url: SITE_URL },
        mainEntity: {
            "@type": "ItemList",
            numberOfItems: items.length,
            itemListElement: items.map((item, index) => ({
                "@type": "ListItem",
                position: index + 1,
                name: item.name,
                url: item.url,
            })),
        },
    };
}

export function rootOrganizationJsonLd() {
    return {
        "@context": "https://schema.org",
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: SITE_NAME,
        url: SITE_URL,
        logo: `${SITE_URL}/logo.png`,
        description:
            "Independent college admission information and counselling. Akash Talks is not an official IEM or UEM examination authority.",
        address: {
            "@type": "PostalAddress",
            streetAddress: "GN-34/1, Aurora Water Front, Unit 21, 11th Floor, Sector V",
            addressLocality: "Kolkata",
            addressRegion: "West Bengal",
            postalCode: "700091",
            addressCountry: "IN",
        },
        geo: {
            "@type": "GeoCoordinates",
            latitude: 22.5700581,
            longitude: 88.4289259,
        },
        telephone: ["+91 98748 78782", "+91 78150 52090"],
        email: "akashtalks.in@gmail.com",
        contactPoint: [
            {
                "@type": "ContactPoint",
                telephone: "+91-98748-78782",
                contactType: "customer service",
                areaServed: "IN",
                availableLanguage: ["English", "Hindi", "Bengali"],
            },
            {
                "@type": "ContactPoint",
                telephone: "+91-78150-52090",
                contactType: "sales",
                areaServed: "IN",
                availableLanguage: ["English", "Hindi", "Bengali"],
            },
        ],
        areaServed: ["West Bengal", "Karnataka", "Maharashtra", "Tamil Nadu", "Uttarakhand", "Odisha", "Uttar Pradesh"],
        sameAs: ["https://www.youtube.com/@akash_talks"],
    };
}

export function rootWebsiteJsonLd() {
    return {
        "@context": "https://schema.org",
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        name: SITE_NAME,
        url: SITE_URL,
        inLanguage: "en-IN",

    };
}
