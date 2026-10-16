/**
 * IEM 2027 URL catalog.
 * Paths are the plan of record. They are not added to the sitemap until
 * IEM_ROUTES_LIVE is true and each route returns a real page.
 * Fees, cutoffs, and 2027 exam dates are not stored here.
 */

export const IEM_ROUTES_LIVE = false;

export const IEM_CAMPUSES = [
    { slug: "salt-lake", name: "IEM Salt Lake" },
    { slug: "new-town", name: "IEM New Town" },
    { slug: "jaipur", name: "IEM Jaipur" },
] as const;

export const IEM_BTECH = [
    "cse",
    "cse-aiml",
    "cse-ai",
    "cse-data-science",
    "cse-ai-ds",
    "cse-iot",
    "cse-iot-cyber-blockchain",
    "cse-cyber-security",
    "cse-sas",
    "it",
    "ece",
    "ee",
    "eee",
    "mechanical",
    "civil",
    "biotechnology",
] as const;

/** Rank-band URLs only for branches students actually compare. */
export const IEM_RANK_BRANCHES = [
    "cse",
    "cse-aiml",
    "cse-ai",
    "cse-data-science",
    "cse-ai-ds",
    "cse-iot",
    "cse-cyber-security",
    "it",
    "ece",
    "ee",
    "mechanical",
    "civil",
] as const;

export const IEM_RANK_BANDS = ["safe", "borderline", "stretch", "unlikely"] as const;

export const IEM_OTHER_COURSES = [
    "bba",
    "bca",
    "bba-llb",
    "bhm",
    "bpt",
    "mca",
    "mba",
    "mtech",
] as const;

export const IEM_INTENTS = ["admission", "cutoff", "fees", "counselling"] as const;

export const IEM_CAMPUS_SATELLITES = ["fees", "admission-2027", "placements", "hostel"] as const;

/** Official IEMJEE 2026 offline centers. Bankura and the rest are centers, not campuses. */
export const IEM_CENTERS = [
    { slug: "kolkata-salt-lake", name: "Kolkata Salt Lake", venue: "Gurukul, Ashram, and Management House, Sector V" },
    { slug: "kolkata-new-town", name: "Kolkata New Town", venue: "IEM New Town, Action Area III" },
    { slug: "bankura", name: "Bankura", venue: "West Point School of Education, Kenduadihi" },
    { slug: "suri", name: "Suri", venue: "Suri Shree Shree Ramkrishna Vidyapith" },
    { slug: "chandannagar", name: "Chandannagar", venue: "Sri Aurobindo Vidyamandir" },
    { slug: "tarakeswar", name: "Tarakeswar", venue: "Tarakeswar High School" },
    { slug: "howrah", name: "Howrah", venue: "Ichapur Girls' High School, Santragachi" },
    { slug: "purulia", name: "Purulia", venue: "Purulia Municipal Managed High School" },
    { slug: "malda", name: "Malda", venue: "Ramkrishna Mission Vivekananda Vidyamandir" },
    { slug: "berhampore", name: "Berhampore", venue: "Krishnath College School" },
    { slug: "durgapur", name: "Durgapur", venue: "Nirjhar Day Boarding Secondary School" },
    { slug: "bardhaman", name: "Bardhaman", venue: "Burdwan Town School" },
    { slug: "midnapore", name: "Midnapore", venue: "Midnapore Collegiate School" },
    { slug: "kharagpur", name: "Kharagpur", venue: "Nimpura Arya Vidyapith" },
    { slug: "haldia", name: "Haldia", venue: "Lakshya High School, Mahishadal" },
    { slug: "siliguri", name: "Siliguri", venue: "Siliguri Girls High School" },
    { slug: "ranchi", name: "Ranchi", venue: "Firayalal Public School" },
    { slug: "jamshedpur", name: "Jamshedpur", venue: "Shivam Academy, Sakchi" },
    { slug: "bokaro", name: "Bokaro", venue: "Bokaro Public School" },
    { slug: "dhanbad", name: "Dhanbad", venue: "Sri Sri Suryadeo Singh Smriti Gurukulam, Saraidhela" },
    { slug: "patna", name: "Patna", venue: "Patna Doon Public School, Bailey Road" },
    { slug: "guwahati", name: "Guwahati", venue: "Skillfinity, Chandmari" },
    { slug: "jaipur", name: "Jaipur", venue: "IEM Jaipur, Sikar Road" },
    { slug: "agartala", name: "Agartala", venue: "Sri Sri Divine Service, Jogendranagar" },
] as const;

/** Towns with no official center. nearestCenter is the center a page must name. */
export const IEM_FEEDERS = [
    { slug: "cooch-behar", name: "Cooch Behar", nearestCenter: "siliguri" },
    { slug: "alipurduar", name: "Alipurduar", nearestCenter: "siliguri" },
    { slug: "jalpaiguri", name: "Jalpaiguri", nearestCenter: "siliguri" },
    { slug: "kalimpong", name: "Kalimpong", nearestCenter: "siliguri" },
    { slug: "raiganj", name: "Raiganj", nearestCenter: "malda" },
    { slug: "balurghat", name: "Balurghat", nearestCenter: "malda" },
    { slug: "krishnanagar", name: "Krishnanagar", nearestCenter: "kolkata-salt-lake" },
    { slug: "barasat", name: "Barasat", nearestCenter: "kolkata-salt-lake" },
    { slug: "baruipur", name: "Baruipur", nearestCenter: "kolkata-new-town" },
    { slug: "jhargram", name: "Jhargram", nearestCenter: "kharagpur" },
    { slug: "asansol", name: "Asansol", nearestCenter: "durgapur" },
    { slug: "gaya", name: "Gaya", nearestCenter: "patna" },
    { slug: "muzaffarpur", name: "Muzaffarpur", nearestCenter: "patna" },
    { slug: "bhagalpur", name: "Bhagalpur", nearestCenter: "patna" },
    { slug: "purnia", name: "Purnia", nearestCenter: "malda" },
    { slug: "hazaribag", name: "Hazaribag", nearestCenter: "ranchi" },
    { slug: "deoghar", name: "Deoghar", nearestCenter: "dhanbad" },
    { slug: "dumka", name: "Dumka", nearestCenter: "dhanbad" },
    { slug: "bhubaneswar", name: "Bhubaneswar", nearestCenter: "kharagpur" },
    { slug: "cuttack", name: "Cuttack", nearestCenter: "kharagpur" },
    { slug: "balasore", name: "Balasore", nearestCenter: "kharagpur" },
    { slug: "rourkela", name: "Rourkela", nearestCenter: "jamshedpur" },
    { slug: "silchar", name: "Silchar", nearestCenter: "guwahati" },
    { slug: "shillong", name: "Shillong", nearestCenter: "guwahati" },
    { slug: "sikar", name: "Sikar", nearestCenter: "jaipur" },
    { slug: "ajmer", name: "Ajmer", nearestCenter: "jaipur" },
    { slug: "kota", name: "Kota", nearestCenter: "jaipur" },
] as const;

export const IEM_EXAM_PATHS = [
    "/iem/exams/iemjee-2027",
    "/iem/exams/iemjee-2027/dates",
    "/iem/exams/iemjee-2027/eligibility",
    "/iem/exams/iemjee-2027/syllabus",
    "/iem/exams/iemjee-2027/pattern",
    "/iem/exams/iemjee-2027/admit-card",
    "/iem/exams/iemjee-2027/result",
    "/iem/exams/iemjee-2027/counselling",
    "/iem/exams/iemjee-2027/apply",
    "/iem/exams/iemjee-2027/lateral",
    "/iem/exams/iemjee-2027/sample-paper",
    "/iem/exams/iemjee-2027/negative-marking",
    "/iem/exams/iemjee-2027/centers",
    "/iem/exams/iemcet-2027",
    "/iem/exams/iemcet-2027/dates",
    "/iem/exams/iemcet-2027/eligibility",
    "/iem/exams/iemcet-2027/syllabus",
    "/iem/exams/iemcet-2027/pattern",
    "/iem/exams/iemcet-2027/admit-card",
    "/iem/exams/iemcet-2027/result",
    "/iem/exams/iemcet-2027/counselling",
    "/iem/exams/iemcet-2027/apply",
    "/iem/routes/wbjee",
    "/iem/routes/jee-main",
    "/iem/routes/reap",
    "/iem/routes/direct-counselling",
    "/iem/routes/lateral-entry",
] as const;

export const IEM_COMPARES = [
    "salt-lake-vs-new-town",
    "salt-lake-vs-jaipur",
    "new-town-vs-jaipur",
    "iemjee-vs-iemcet",
    "iemjee-vs-wbjee",
] as const;

export const IEM_CATALOG_TARGET = 10080;
export const IEM_SITEMAP_CHUNK = 2500;

const PLACES = [
    ...IEM_CENTERS.map((center) => center.slug),
    ...IEM_FEEDERS.map((feeder) => feeder.slug),
];

export function iemCatalogPaths(): string[] {
    const paths: string[] = ["/iem"];

    for (const campus of IEM_CAMPUSES) {
        paths.push(`/iem/${campus.slug}`);
        for (const satellite of IEM_CAMPUS_SATELLITES) {
            paths.push(`/iem/${campus.slug}/${satellite}`);
        }
        for (const branch of IEM_BTECH) {
            paths.push(`/iem/${campus.slug}/btech/${branch}`);
        }
        for (const course of IEM_OTHER_COURSES) {
            paths.push(`/iem/${campus.slug}/course/${course}`);
        }
        for (const branch of IEM_RANK_BRANCHES) {
            for (const band of IEM_RANK_BANDS) {
                paths.push(`/iem/${campus.slug}/btech/${branch}/rank/${band}`);
            }
        }
    }

    paths.push(...IEM_EXAM_PATHS);
    for (const pair of IEM_COMPARES) paths.push(`/iem/compare/${pair}`);
    for (const center of IEM_CENTERS) paths.push(`/iem/centers/${center.slug}`);

    for (const place of PLACES) {
        for (const campus of IEM_CAMPUSES) {
            for (const branch of IEM_BTECH) {
                for (const intent of IEM_INTENTS) {
                    paths.push(`/iem/from/${place}/${campus.slug}/btech/${branch}/${intent}`);
                }
            }
        }
    }

    return paths;
}

export function assertIemCatalog(): number {
    const paths = iemCatalogPaths();
    const unique = new Set(paths);
    if (unique.size !== paths.length) {
        throw new Error(`IEM catalog has duplicate paths (${paths.length - unique.size})`);
    }
    if (paths.length !== IEM_CATALOG_TARGET) {
        throw new Error(`IEM catalog is ${paths.length}, expected ${IEM_CATALOG_TARGET}`);
    }
    const centerSlugs = new Set<string>(IEM_CENTERS.map((center) => center.slug));
    for (const feeder of IEM_FEEDERS) {
        if (!centerSlugs.has(feeder.nearestCenter)) {
            throw new Error(`Feeder ${feeder.slug} points at an unknown center`);
        }
        if (centerSlugs.has(feeder.slug)) {
            throw new Error(`Feeder ${feeder.slug} collides with a center slug`);
        }
    }
    return paths.length;
}

export function iemSitemapChunks(): string[][] {
    if (!IEM_ROUTES_LIVE) return [];
    const paths = iemCatalogPaths();
    const chunks: string[][] = [];
    for (let index = 0; index < paths.length; index += IEM_SITEMAP_CHUNK) {
        chunks.push(paths.slice(index, index + IEM_SITEMAP_CHUNK));
    }
    return chunks;
}
