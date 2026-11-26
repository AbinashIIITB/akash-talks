import {
    IEM_BTECH,
    IEM_CAMPUSES,
    IEM_CAMPUS_SATELLITES,
    IEM_CENTERS,
    IEM_COMPARES,
    IEM_EXAM_PATHS,
    IEM_FEEDERS,
    IEM_INTENTS,
    IEM_OTHER_COURSES,
    IEM_RANK_BANDS,
    IEM_RANK_BRANCHES,
    iemCatalogPaths,
} from "./iem-catalog";

export type IemBlock = { heading: string; paragraphs: string[]; bullets?: string[] };

export type IemPage = {
    path: string;
    title: string;
    description: string;
    h1: string;
    index: boolean;
    pageType: string;
    campusSlug?: string;
    campusName?: string;
    courseLabel?: string;
    placeName?: string;
    exam?: string;
    geoRegion: string;
    geoPlacename: string;
    breadcrumbs: { name: string; href?: string }[];
    blocks: IemBlock[];
    faqs: { question: string; answer: string }[];
    related: { name: string; href: string }[];
};

const CAMPUS = {
    "salt-lake": {
        name: "IEM Salt Lake",
        short: "Salt Lake",
        place: "Sector V, Salt Lake, Kolkata",
        region: "IN-WB",
        address: "Gurukul, Y-12, Block EP, Sector V, Salt Lake Electronics Complex, Kolkata 700091",
        about: "IEM Salt Lake is the MAKAUT-affiliated campus in Sector V. Gurukul, Ashram, and Management House are buildings of this campus, not separate colleges.",
    },
    "new-town": {
        name: "IEM New Town",
        short: "New Town",
        place: "Action Area III, New Town, Kolkata",
        region: "IN-WB",
        address: "University Area, Plot No. III-B/5, New Town, Action Area III, Kolkata 700160",
        about: "IEM New Town is the school of engineering under UEM Kolkata. The official exam notice treats it as its own campus.",
    },
    jaipur: {
        name: "IEM Jaipur",
        short: "Jaipur",
        place: "Sikar Road, Jaipur",
        region: "IN-RJ",
        address: "Gurukul, Sikar Road, near Udaipuria Mod, Jaipur, Rajasthan 303807",
        about: "IEM Jaipur is the school of engineering under UEM Jaipur. Rajasthan students also ask about REAP. The 2027 quota split is confirmed at counselling, not guessed here.",
    },
} as const;

type CampusSlug = keyof typeof CAMPUS;

const BRANCH_LABEL: Record<(typeof IEM_BTECH)[number], string> = {
    cse: "Computer Science and Engineering",
    "cse-aiml": "CSE (Artificial Intelligence and Machine Learning)",
    "cse-ai": "CSE (Artificial Intelligence)",
    "cse-data-science": "CSE (Data Science)",
    "cse-ai-ds": "CSE (Artificial Intelligence and Data Science)",
    "cse-iot": "CSE (Internet of Things)",
    "cse-iot-cyber-blockchain": "CSE (IoT and Cyber Security including Blockchain)",
    "cse-cyber-security": "CSE (Cyber Security)",
    "cse-sas": "CSE (SAS)",
    it: "Information Technology",
    ece: "Electronics and Communication Engineering",
    ee: "Electrical Engineering",
    eee: "Electronics and Electrical Engineering",
    mechanical: "Mechanical Engineering",
    civil: "Civil Engineering",
    biotechnology: "Biotechnology",
};

const COURSE_LABEL: Record<(typeof IEM_OTHER_COURSES)[number], string> = {
    bba: "BBA",
    bca: "BCA",
    "bba-llb": "BBA LLB",
    bhm: "BHM",
    bpt: "BPT",
    mca: "MCA",
    mba: "MBA",
    mtech: "M.Tech",
};

const FEE_BY_COURSE: Record<string, string> = {
    bba: "The same table lists BBA and BCA at Rs 4,90,000 and describes them as 4-year courses. Confirm the 2027 invoice before you pay.",
    bca: "The same table lists BBA and BCA at Rs 4,90,000 and describes them as 4-year courses. Confirm the 2027 invoice before you pay.",
    "bba-llb": "The admissions table lists BBA LLB at Rs 5,10,000 for the 5-year programme. Confirm the 2027 invoice before you pay.",
    bhm: "The admissions table lists BHM at Rs 4,10,000. Confirm the 2027 invoice before you pay.",
    bpt: "BPT is on the IEMCET course list. A 2027 BPT fee was not on the admissions table checked for this page.",
    mca: "The admissions table lists MCA at Rs 3,00,000 over four semesters. Confirm the 2027 invoice before you pay.",
    mba: "The admissions table lists MBA at Rs 7,00,000 and names CAT or MAT. Confirm the 2027 invoice before you pay.",
    mtech: "The admissions table lists M.Tech at Rs 3,02,000. Confirm the 2027 invoice before you pay.",
};

function btechFeeCopy(slug: CampusSlug): string {
    if (slug === "salt-lake") {
        return "As checked on 26 November 2026, IEM's admissions page displays Rs 9,45,000 across eight semesters for its listed B.Tech rows. The fee rows do not specify a 2027 batch or Salt Lake campus. Confirm the applicable branch, campus, full charges and refund terms in a current written offer. Hostel and mess are additional where applicable.";
    }
    if (slug === "new-town") {
        return "UEM Kolkata labels its published B.Tech schedule for the 2026 admission batch and lists Rs 9,45,000 across eight semesters for the shown branches. UEM says semester 2-8 fees exclude books, uniform, medical test and semester examination fees. This is not a confirmed 2027 quote; request a current written schedule for the branch and campus. Hostel and mess are additional where applicable.";
    }
    return "The sources reviewed here do not establish a 2027 B.Tech fee for UEM Jaipur. Do not transfer the Salt Lake or UEM Kolkata fee references to Jaipur; confirm the current schedule, additional charges and refund terms with UEM Jaipur in writing.";
}

function btechFeeDescription(slug: CampusSlug): string {
    if (slug === "salt-lake") return "IEM displays Rs 9.45 lakh across eight semesters, but its fee rows do not specify a 2027 batch or Salt Lake campus. Check charges and the written offer.";
    if (slug === "new-town") return "UEM Kolkata's official B.Tech fee table is labelled for the 2026 batch. Check its listed exclusions and request the 2027 schedule in writing.";
    return "Check UEM Jaipur's current B.Tech fee schedule and written offer; Kolkata and Salt Lake fee references do not establish Jaipur's 2027 total.";
}

const LAST_CYCLE =
    "IEM has not published the 2027 exam calendar on the notice we checked. The live notice is still the 2026 cycle: any date from 8 December 2025 to 30 May 2026, online slots 12:00–14:00 and 14:30–16:30, and one offline sitting on 3 April 2026 from 11:00 to 14:00.";

const EXAM_SPLIT =
    "IEMJEE is the B.Tech and B.Tech lateral exam for IEM Salt Lake, IEM New Town, and IEM Jaipur. IEMCET is the exam for BBA, BCA, BHM, BBA LLB, BPT, M.Tech, MBA at UEM Jaipur, and MCA. The notice says the exam is valid for both IEM and UEM campuses.";

const campusSet = new Set<string>(IEM_CAMPUSES.map((campus) => campus.slug));
const branchSet = new Set<string>(IEM_BTECH);
const rankBranchSet = new Set<string>(IEM_RANK_BRANCHES);
const courseSet = new Set<string>(IEM_OTHER_COURSES);
const satelliteSet = new Set<string>(IEM_CAMPUS_SATELLITES);
const intentSet = new Set<string>(IEM_INTENTS);
const bandSet = new Set<string>(IEM_RANK_BANDS);
const examPathSet = new Set<string>(IEM_EXAM_PATHS);
const compareSet = new Set<string>(IEM_COMPARES);

const centerBySlug = new Map<string, (typeof IEM_CENTERS)[number]>(
    IEM_CENTERS.map((center) => [center.slug, center])
);
const feederBySlug = new Map<string, (typeof IEM_FEEDERS)[number]>(
    IEM_FEEDERS.map((feeder) => [feeder.slug, feeder])
);

function campusOf(slug: string) {
    return campusSet.has(slug) ? CAMPUS[slug as CampusSlug] : undefined;
}

function crumbs(tail: { name: string; href?: string }[]): IemPage["breadcrumbs"] {
    return [{ name: "Home", href: "/" }, { name: "IEM 2027", href: "/iem" }, ...tail];
}

function page(partial: Omit<IemPage, "geoRegion" | "geoPlacename"> & { geoRegion?: string; geoPlacename?: string }): IemPage {
    return {
        ...partial,
        geoRegion: partial.geoRegion || "IN-WB",
        geoPlacename: partial.geoPlacename || "Kolkata",
    };
}

function hub(): IemPage {
    return page({
        path: "/iem",
        title: "IEM Admission 2027: Salt Lake, New Town, Jaipur",
        description: "IEM 2027 counselling for Salt Lake, New Town, and Jaipur. IEMJEE for B.Tech. IEMCET for BBA, BCA, law, hotel, and postgraduate courses.",
        h1: "IEM admission 2027",
        index: true,
        pageType: "hub",
        exam: "IEMJEE",
        breadcrumbs: crumbs([]).slice(0, 2).map((item, index) => (index === 1 ? { name: item.name } : item)),
        blocks: [
            {
                heading: "Three campuses",
                paragraphs: [
                    "Akash Talks counsels for three IEM teaching campuses. Salt Lake’s Gurukul, Ashram, and Management House are buildings of one campus. Bankura and the other towns on the exam list are centers, not colleges.",
                ],
                bullets: IEM_CAMPUSES.map((campus) => `${CAMPUS[campus.slug].name}: ${CAMPUS[campus.slug].address}`),
            },
            {
                heading: "Which exam",
                paragraphs: [EXAM_SPLIT, LAST_CYCLE],
            },
            {
                heading: "What this section does not invent",
                paragraphs: [
                    "Branch-wise 2027 closing ranks are not published here. The city and rank URLs stay out of the search index until a seat matrix or a closing rank is in hand. The IEM admissions table currently displays Rs 9,45,000 for its listed B.Tech rows but does not specify a 2027 batch or campus; that figure is not a confirmed 2027 fee.",
                ],
            },
        ],
        faqs: [
            {
                question: "Which IEM exam is for B.Tech?",
                answer: "IEMJEE. It covers B.Tech and B.Tech lateral at Salt Lake, New Town, and Jaipur.",
            },
            {
                question: "Which exam is for BBA, BCA, or MCA?",
                answer: "IEMCET. The notice also lists BHM, BBA LLB, BPT, M.Tech, and MBA at UEM Jaipur.",
            },
        ],
        related: [
            { name: "IEM Salt Lake", href: "/iem/salt-lake" },
            { name: "IEM New Town", href: "/uem/kolkata" },
            { name: "IEM Jaipur", href: "/iem/jaipur" },
            { name: "IEMJEE 2027", href: "/iem/exams/iemjee-2027" },
            { name: "IEMCET 2027", href: "/iem/exams/iemcet-2027" },
            { name: "Exam centers", href: "/iem/exams/iemjee-2027/centers" },
        ],
    });
}

function campusHub(slug: CampusSlug): IemPage {
    const campus = CAMPUS[slug];
    return page({
        path: `/iem/${slug}`,
        title: `${campus.name} Admission 2027: Fees and Exam Route`,
        description: `${campus.name}, ${campus.place}. IEMJEE for B.Tech and IEMCET for other courses. Check published fee references and confirm the 2027 schedule in writing.`,
        h1: `${campus.name} admission 2027`,
        index: true,
        pageType: "campus",
        campusSlug: slug,
        campusName: campus.name,
        geoRegion: campus.region,
        geoPlacename: campus.place,
        breadcrumbs: crumbs([{ name: campus.short }]),
        blocks: [
            { heading: "Campus", paragraphs: [campus.about, campus.address] },
            { heading: "Exam route", paragraphs: [EXAM_SPLIT] },
            { heading: "Published fee reference", paragraphs: [btechFeeCopy(slug), "Hostel and placement figures are published on this site for Salt Lake only."] },
        ],
        faqs: [
            {
                question: `Is ${campus.name} the same as UEM?`,
                answer: slug === "salt-lake"
                    ? "Salt Lake is the MAKAUT-affiliated IEM campus. New Town sits under UEM Kolkata and Jaipur sits under UEM Jaipur."
                    : campus.about,
            },
        ],
        related: [
            { name: "Fees", href: `/iem/${slug}/fees` },
            { name: "Admission steps", href: `/iem/${slug}/admission-2027` },
            { name: "IEMJEE 2027", href: "/iem/exams/iemjee-2027" },
            { name: "IEMCET 2027", href: "/iem/exams/iemcet-2027" },
            ...IEM_BTECH.map((branch) => ({ name: BRANCH_LABEL[branch], href: `/iem/${slug}/btech/${branch}` })),
            ...IEM_OTHER_COURSES.map((course) => ({ name: COURSE_LABEL[course], href: `/iem/${slug}/course/${course}` })),
        ],
    });
}

function satellite(slug: CampusSlug, kind: string): IemPage | null {
    const campus = CAMPUS[slug];
    const common = {
        campusSlug: slug,
        campusName: campus.name,
        geoRegion: campus.region,
        geoPlacename: campus.place,
        breadcrumbs: crumbs([
            { name: campus.short, href: `/iem/${slug}` },
            { name: kind === "admission-2027" ? "Admission" : kind[0].toUpperCase() + kind.slice(1) },
        ]),
    };

    if (kind === "fees") {
        return page({
            ...common,
            path: `/iem/${slug}/fees`,
            title: `${campus.name} B.Tech Fees: Published Schedule and 2027 Checks`,
            description: btechFeeDescription(slug),
            h1: `${campus.name} fees`,
            index: true,
            pageType: "fees",
            blocks: [
                { heading: "B.Tech fee reference", paragraphs: [btechFeeCopy(slug), "Other programmes are priced separately; use the programme- and campus-specific official schedule."] },
                { heading: "Other programmes", paragraphs: [FEE_BY_COURSE.bba, FEE_BY_COURSE["bba-llb"], FEE_BY_COURSE.bhm, FEE_BY_COURSE.mca, FEE_BY_COURSE.mba, FEE_BY_COURSE.mtech, FEE_BY_COURSE.bpt] },
            ],
            faqs: [{ question: `What B.Tech fee is published for ${campus.name}?`, answer: btechFeeCopy(slug) }],
            related: [{ name: campus.name, href: `/iem/${slug}` }, { name: "Admission", href: `/iem/${slug}/admission-2027` }],
        });
    }

    if (kind === "admission-2027") {
        return page({
            ...common,
            path: `/iem/${slug}/admission-2027`,
            title: `${campus.name} Admission 2027: IEMJEE, IEMCET, WBJEE`,
            description: `How ${campus.name} admission works for the 2027 batch. IEMJEE for B.Tech, IEMCET for other courses, WBJEE still matters for MAKAUT seats.`,
            h1: `${campus.name} admission 2027`,
            index: true,
            pageType: "admission",
            blocks: [
                { heading: "Route", paragraphs: [EXAM_SPLIT, slug === "jaipur" ? "Jaipur students should also ask whether the 2027 Rajasthan quota is filled through REAP." : "Salt Lake MAKAUT seats can still move through WBJEEB counselling. Keep the WBJEE rank handy."] },
                { heading: "Steps", paragraphs: ["Sit the matching exam, or keep your WBJEE or JEE Main rank if you are in state counselling. Then send the rank, the campus, and the branch on this form. Do not pay a booking amount until the 2027 seat and fee are on a written notice."] },
            ],
            faqs: [{ question: "Can I apply before the 2027 dates are out?", answer: "Yes. The counsellor can register interest now. The exam date itself waits for the IEM 2027 notice." }],
            related: [{ name: "IEMJEE", href: "/iem/exams/iemjee-2027" }, { name: "Fees", href: `/iem/${slug}/fees` }],
        });
    }

    if (kind === "placements") {
        const saltLake = slug === "salt-lake";
        return page({
            ...common,
            path: `/iem/${slug}/placements`,
            title: `${campus.name} Placements`,
            description: saltLake
                ? "Salt Lake placement figures already published on the IEM college page. They are not a 2027 offer."
                : `${campus.name} placement numbers for 2027 are not published on this site.`,
            h1: `${campus.name} placements`,
            index: saltLake,
            pageType: "placements",
            blocks: [
                {
                    heading: "What is published",
                    paragraphs: [
                        saltLake
                            ? "The Salt Lake college page on Akash Talks lists a highest package of Rs 32 LPA, an average of Rs 6.5 LPA, a median of Rs 5.2 LPA, and a placement rate above 95%. Those figures are already on that page. They are not a 2027 promise."
                            : `A placement table for ${campus.name} is not on this site. The Salt Lake figures are not copied across.`,
                    ],
                },
            ],
            faqs: [],
            related: [{ name: campus.name, href: `/iem/${slug}` }],
        });
    }

    if (kind === "hostel") {
        const saltLake = slug === "salt-lake";
        return page({
            ...common,
            path: `/iem/${slug}/hostel`,
            title: `${campus.name} Hostel`,
            description: saltLake
                ? "Salt Lake hostel figures already published on the IEM college page. Confirm the 2027 hostel invoice."
                : `${campus.name} hostel fees for 2027 are not published on this site.`,
            h1: `${campus.name} hostel`,
            index: saltLake,
            pageType: "hostel",
            blocks: [
                {
                    heading: "Hostel",
                    paragraphs: [
                        saltLake
                            ? "The Salt Lake college page lists hostel at about Rs 70,000 to Rs 90,000 a year and mess at about Rs 48,000 to Rs 55,000, with separate hostels for boys and girls. Confirm the 2027 invoice."
                            : `A hostel fee for ${campus.name} is not published here.`,
                    ],
                },
            ],
            faqs: [],
            related: [{ name: "Fees", href: `/iem/${slug}/fees` }],
        });
    }

    return null;
}

function branchPage(slug: CampusSlug, branch: string): IemPage {
    const campus = CAMPUS[slug];
    const label = BRANCH_LABEL[branch as (typeof IEM_BTECH)[number]];
    const historical = slug === "salt-lake" && branch === "cse"
        ? " The Salt Lake college page lists a WBJEE CSE range of rank 3287 to 6398. It has no counselling year or category, so it is not the 2027 cutoff."
        : "";
    return page({
        path: `/iem/${slug}/btech/${branch}`,
        title: `${label} at ${campus.name}: Admission 2027`,
        description: `${label} at ${campus.name} for the 2027 batch. IEMJEE is the B.Tech exam. Confirm this campus has the seat before you pay.`,
        h1: `${label} at ${campus.name}`,
        index: true,
        pageType: "btech",
        campusSlug: slug,
        campusName: campus.name,
        courseLabel: label,
        exam: "IEMJEE",
        geoRegion: campus.region,
        geoPlacename: campus.place,
        breadcrumbs: crumbs([
            { name: campus.short, href: `/iem/${slug}` },
            { name: label },
        ]),
        blocks: [
            {
                heading: "2027 seat",
                paragraphs: [
                    `${label} is on the IEM-UEM B.Tech programme list, and IEMJEE is the B.Tech exam for Salt Lake, New Town, and Jaipur. The 2027 seat matrix that assigns this branch to ${campus.name} was not on that notice. Confirm the intake before you block a seat.${historical}`,
                    btechFeeCopy(slug),
                ],
            },
        ],
        faqs: [
            {
                question: `Which exam is for ${label}?`,
                answer: "IEMJEE for the group B.Tech seats. WBJEE or JEE Main can still matter if the seat is filled through WBJEEB counselling.",
            },
        ],
        related: [
            { name: "Fees", href: `/iem/${slug}/fees` },
            { name: "IEMJEE 2027", href: "/iem/exams/iemjee-2027" },
            { name: campus.name, href: `/iem/${slug}` },
        ],
    });
}

function otherCoursePage(slug: CampusSlug, course: string): IemPage {
    const campus = CAMPUS[slug];
    const label = COURSE_LABEL[course as (typeof IEM_OTHER_COURSES)[number]];
    return page({
        path: `/iem/${slug}/course/${course}`,
        title: `${label} at ${campus.name}: Admission 2027`,
        description: `${label} at ${campus.name} for 2027. IEMCET is the exam named for this course. Confirm the campus intake before you pay.`,
        h1: `${label} at ${campus.name}`,
        index: true,
        pageType: "course",
        campusSlug: slug,
        campusName: campus.name,
        courseLabel: label,
        exam: course === "mba" ? "CAT/MAT or IEMCET" : "IEMCET",
        geoRegion: campus.region,
        geoPlacename: campus.place,
        breadcrumbs: crumbs([
            { name: campus.short, href: `/iem/${slug}` },
            { name: label },
        ]),
        blocks: [
            {
                heading: "Exam and fee",
                paragraphs: [
                    `${label} is counselled through IEMCET on the official notice, except MBA, which the admissions table also ties to CAT or MAT. Confirm that ${campus.name} is taking ${label} in 2027.`,
                    FEE_BY_COURSE[course] || FEE_BY_COURSE.bpt,
                ],
            },
        ],
        faqs: [],
        related: [
            { name: "IEMCET 2027", href: "/iem/exams/iemcet-2027" },
            { name: campus.name, href: `/iem/${slug}` },
        ],
    });
}

function rankPage(slug: CampusSlug, branch: string, band: string): IemPage {
    const campus = CAMPUS[slug];
    const label = BRANCH_LABEL[branch as (typeof IEM_BTECH)[number]];
    const bandCopy: Record<string, string> = {
        safe: "You believe the rank is comfortably inside the branch.",
        borderline: "You believe the rank is near the previous closing range.",
        stretch: "You want this branch and will also keep a backup branch.",
        unlikely: "The rank is probably outside this branch and you need a backup campus or branch.",
    };
    return page({
        path: `/iem/${slug}/btech/${branch}/rank/${band}`,
        title: `${campus.short} ${label} rank check: ${band}`,
        description: `Send a ${band} rank for ${label} at ${campus.name}. A 2027 closing rank is not published on this page.`,
        h1: `${label} rank check at ${campus.name}`,
        index: true,
        pageType: `rank-${band}`,
        campusSlug: slug,
        campusName: campus.name,
        courseLabel: label,
        exam: "IEMJEE",
        geoRegion: campus.region,
        geoPlacename: campus.place,
        breadcrumbs: crumbs([
            { name: campus.short, href: `/iem/${slug}` },
            { name: label, href: `/iem/${slug}/btech/${branch}` },
            { name: band },
        ]),
        blocks: [
            {
                heading: "No 2027 closing rank on this page",
                paragraphs: [
                    bandCopy[band] || bandCopy.borderline,
                    slug === "salt-lake" && branch === "cse"
                        ? "The only CSE range stored on the Salt Lake college page is WBJEE rank 3287 to 6398, with no year and no category. It is not used as a 2027 prediction."
                        : `There is no published closing rank for ${label} at ${campus.name} on this site.`,
                    "Leave your exam, rank, and phone number. The counsellor checks the live matrix and tells you whether this band still makes sense.",
                ],
            },
        ],
        faqs: [],
        related: [{ name: label, href: `/iem/${slug}/btech/${branch}` }],
    });
}

function examSections(path: string): { title: string; h1: string; description: string; blocks: IemBlock[] } {
    const iemjee = path.includes("/iemjee-2027");
    const examName = iemjee ? "IEMJEE 2027" : "IEMCET 2027";
    const tail = path.split("/").pop() || "";
    const specific: Record<string, IemBlock> = {
        dates: { heading: "Dates", paragraphs: [LAST_CYCLE, "When IEM replaces that notice, this page will carry the 2027 window. Until then, do not plan travel from a guessed date."] },
        eligibility: { heading: "Eligibility", paragraphs: [iemjee ? "B.Tech applicants need class 12 with physics, chemistry, and mathematics. Lateral entry follows the JELET pattern named on the exam notice. Branch-wise board percentages on the admissions table differ, and they are not marked 2027." : "IEMCET covers the non-B.Tech list: BBA, BCA, BHM, BBA LLB, BPT, M.Tech, MBA at UEM Jaipur, and MCA. The admissions table adds board percentages that are not marked 2027."] },
        syllabus: { heading: "Syllabus", paragraphs: [iemjee ? "The notice says the B.Tech paper follows the JEE Main pattern: 90 questions from physics, chemistry, and mathematics. Lateral entry follows the WB JELET pattern." : "BCA and BBA preparation named on the notice is general knowledge, aptitude, and spoken English. M.Tech points at GATE samples, MCA at WB JECA samples, and MBA at CAT samples."] },
        pattern: { heading: "Pattern", paragraphs: ["The exam runs online and offline. Online is a 2-hour computer-based test. Offline is 3 hours. The notice says negative marking applies and that you can pick the date and slot. It does not publish the negative-mark fraction."] },
        "admit-card": { heading: "Admit card", paragraphs: ["The notice says the hall ticket can be downloaded immediately after the application is submitted, from the download button on the exam site."] },
        result: { heading: "Result", paragraphs: ["A 2027 result date is not on the notice. The counsellor reads the result from the official portal once IEM declares it."] },
        counselling: { heading: "Counselling", paragraphs: [EXAM_SPLIT, "Bring the score, the campus, and the course to this form. Seat confirmation still depends on the 2027 matrix and the fee notice."] },
        apply: { heading: "How to apply", paragraphs: ["Apply on the official IEM exam portal. The 2026 notice said there is no IEMJEE exam fee. Do not pay an exam fee to a third party. Akash Talks helps you choose the campus and course after you have a score or a WBJEE rank."] },
        lateral: { heading: "Lateral entry", paragraphs: ["IEMJEE lateral entry is for B.Tech lateral seats. The notice says the syllabus and mode match WB JELET."] },
        "sample-paper": { heading: "Sample paper", paragraphs: ["The notice tells B.Tech students to prepare from JEE Main sample papers. This site does not republish official IEM question papers."] },
        "negative-marking": { heading: "Negative marking", paragraphs: ["The notice says negative marking applies. It does not print the marks deducted per wrong answer, so this page does not guess a fraction."] },
        centers: {
            heading: "Official centers",
            paragraphs: ["These are the offline centers named on the IEMJEE notice. They are exam venues. Only Salt Lake, New Town, and Jaipur are teaching campuses."],
            bullets: IEM_CENTERS.map((center) => `${center.name}: ${center.venue}`),
        },
        wbjee: { heading: "WBJEE route", paragraphs: ["WBJEEB counselling can still allot MAKAUT seats, including at IEM Salt Lake. IEM’s own notice also uses IEMJEE for B.Tech at all three campuses. Keep both routes in view until the 2027 brochure says otherwise."] },
        "jee-main": { heading: "JEE Main route", paragraphs: ["JEE Main is the score WBJEEB uses for a portion of participating-institute seats. This page does not state a 2027 seat percentage. Bring the percentile and the counsellor will check that year’s matrix."] },
        reap: { heading: "REAP route", paragraphs: ["REAP is the Rajasthan counselling students use for Jaipur colleges. IEM Jaipur’s own B.Tech exam on the group notice is IEMJEE. The 2027 split between REAP and IEMJEE is confirmed at counselling."] },
        "direct-counselling": { heading: "Campus counselling", paragraphs: ["After central rounds, institutes counsel leftover seats on their own notice. This page does not promise a management-quota seat or a separate fee. If a round is open, the counsellor checks the written notice with you."] },
        "lateral-entry": { heading: "Lateral entry", paragraphs: ["Lateral B.Tech seats use the IEMJEE lateral paper, which the notice aligns with WB JELET."] },
    };

    const block = specific[tail] || {
        heading: examName,
        paragraphs: [EXAM_SPLIT, LAST_CYCLE],
    };
    const root = tail === "iemjee-2027" || tail === "iemcet-2027";
    return {
        title: root ? `${examName}: Dates, Eligibility and Counselling` : `${examName}: ${block.heading}`,
        h1: root ? examName : `${examName} ${block.heading.toLowerCase()}`,
        description: root
            ? `${examName} for IEM Salt Lake, New Town, and Jaipur. ${iemjee ? "B.Tech and lateral entry." : "BBA, BCA, law, hotel, and postgraduate courses."} 2027 dates publish when IEM releases them.`
            : `${examName} ${block.heading.toLowerCase()} for the 2027 batch. Facts are from the current IEM exam notice.`,
        blocks: root ? [block, { heading: "2027 batch", paragraphs: [LAST_CYCLE] }] : [block],
    };
}

function examOrRoute(parts: string[]): IemPage | null {
    const path = `/iem/${parts.join("/")}`;
    if (!examPathSet.has(path)) return null;
    const body = examSections(path);
    const iemjee = path.includes("iemjee") || path.includes("jee-main") || path.includes("wbjee") || path.includes("lateral");
    return page({
        path,
        title: body.title,
        description: body.description,
        h1: body.h1,
        index: true,
        pageType: parts[0] === "routes" ? "route" : "exam",
        exam: iemjee ? "IEMJEE" : "IEMCET",
        breadcrumbs: crumbs([{ name: body.h1 }]),
        blocks: body.blocks,
        faqs: [
            {
                question: "Where is the official form?",
                answer: "On the IEM exam portal linked from exam.iem.edu.in. Akash Talks does not collect the exam fee.",
            },
        ],
        related: [
            { name: "IEMJEE 2027", href: "/iem/exams/iemjee-2027" },
            { name: "IEMCET 2027", href: "/iem/exams/iemcet-2027" },
            { name: "Centers", href: "/iem/exams/iemjee-2027/centers" },
            { name: "IEM Salt Lake", href: "/iem/salt-lake" },
        ],
    });
}

function comparePage(parts: string[]): IemPage | null {
    const pair = parts[1];
    if (parts.length !== 2 || !compareSet.has(pair)) return null;
    const copy: Record<string, { h1: string; paragraphs: string[] }> = {
        "salt-lake-vs-new-town": {
            h1: "IEM Salt Lake vs IEM New Town",
            paragraphs: [
                `${CAMPUS["salt-lake"].about} Address: ${CAMPUS["salt-lake"].address}`,
                `${CAMPUS["new-town"].about} Address: ${CAMPUS["new-town"].address}`,
                "Both use IEMJEE for B.Tech. The 2027 branch list can differ. Compare them only after the seat matrix names the branch at each campus.",
            ],
        },
        "salt-lake-vs-jaipur": {
            h1: "IEM Salt Lake vs IEM Jaipur",
            paragraphs: [
                `${CAMPUS["salt-lake"].address} is in Kolkata and sits on the MAKAUT and WBJEEB side.`,
                `${CAMPUS.jaipur.address} is in Rajasthan. Ask about REAP as well as IEMJEE.`,
                "Do not copy Salt Lake placement or hostel figures onto Jaipur.",
            ],
        },
        "new-town-vs-jaipur": {
            h1: "IEM New Town vs IEM Jaipur",
            paragraphs: [
                `New Town: ${CAMPUS["new-town"].address}`,
                `Jaipur: ${CAMPUS.jaipur.address}`,
                "Same group exam, different state counselling. New Town students watch WBJEEB. Jaipur students watch REAP.",
            ],
        },
        "iemjee-vs-iemcet": {
            h1: "IEMJEE vs IEMCET",
            paragraphs: [EXAM_SPLIT],
        },
        "iemjee-vs-wbjee": {
            h1: "IEMJEE vs WBJEE",
            paragraphs: [
                "WBJEE is the West Bengal state exam used by WBJEEB counselling. IEMJEE is the group exam for B.Tech at Salt Lake, New Town, and Jaipur.",
                "A student can need one of them, or both, depending on whether the seat is a counselling seat or a group seat. The 2027 brochure decides that. This page does not collapse the two routes.",
            ],
        },
    };
    const body = copy[pair];
    return page({
        path: `/iem/compare/${pair}`,
        title: `${body.h1} for the 2027 batch`,
        description: `${body.h1}. Use it to pick a campus or an exam, then send the branch on the form.`,
        h1: body.h1,
        index: true,
        pageType: "compare",
        breadcrumbs: crumbs([{ name: body.h1 }]),
        blocks: [{ heading: "Difference", paragraphs: body.paragraphs }],
        faqs: [],
        related: [
            { name: "Salt Lake", href: "/iem/salt-lake" },
            { name: "New Town", href: "/uem/kolkata" },
            { name: "Jaipur", href: "/iem/jaipur" },
        ],
    });
}

function centerPage(parts: string[]): IemPage | null {
    if (parts.length !== 2) return null;
    const center = centerBySlug.get(parts[1]);
    if (!center) return null;
    const kolkata = ["kolkata-salt-lake", "kolkata-new-town"].includes(center.slug);
    const jaipur = center.slug === "jaipur";
    return page({
        path: `/iem/centers/${center.slug}`,
        title: `IEMJEE center in ${center.name}: 2027 batch`,
        description: `IEMJEE offline center for ${center.name}: ${center.venue}. Teaching campuses are Salt Lake, New Town, and Jaipur.`,
        h1: `IEMJEE center in ${center.name}`,
        index: true,
        pageType: "center",
        placeName: center.name,
        exam: "IEMJEE",
        geoPlacename: center.name,
        geoRegion: jaipur ? "IN-RJ" : "IN",
        breadcrumbs: crumbs([
            { name: "Centers", href: "/iem/exams/iemjee-2027/centers" },
            { name: center.name },
        ]),
        blocks: [
            {
                heading: "Venue on the official notice",
                paragraphs: [
                    `${center.venue}.`,
                    kolkata
                        ? "This venue is also a Kolkata teaching campus."
                        : jaipur
                          ? "This venue is the Jaipur teaching campus."
                          : `${center.name} is an exam center. It is not an IEM college. Students here usually counsel for Salt Lake or New Town, and Jaipur if they want the Rajasthan campus.`,
                    LAST_CYCLE,
                ],
            },
        ],
        faqs: [
            {
                question: `Is there an IEM college in ${center.name}?`,
                answer: kolkata || jaipur
                    ? "Yes. This city has a teaching campus. The other towns on the center list do not."
                    : `No. ${center.name} is an exam venue. The colleges are in Salt Lake, New Town, and Jaipur.`,
            },
        ],
        related: [
            { name: "All centers", href: "/iem/exams/iemjee-2027/centers" },
            { name: "Salt Lake", href: "/iem/salt-lake" },
            { name: "New Town", href: "/uem/kolkata" },
            { name: "Jaipur campus", href: "/iem/jaipur" },
        ],
    });
}

function fromPage(parts: string[]): IemPage | null {
    if (parts.length !== 6 || parts[3] !== "btech") return null;
    const placeSlug = parts[1];
    const campus = campusOf(parts[2]);
    const branch = parts[4];
    const intent = parts[5];
    if (!campus || !branchSet.has(branch) || !intentSet.has(intent)) return null;
    const center = centerBySlug.get(placeSlug);
    const feeder = feederBySlug.get(placeSlug);
    if (!center && !feeder) return null;
    const placeName = center?.name || feeder?.name || placeSlug;
    const nearest = center || centerBySlug.get(feeder?.nearestCenter || "");
    const label = BRANCH_LABEL[branch as (typeof IEM_BTECH)[number]];
    const intentCopy: Record<string, string> = {
        admission: `For ${label} at ${campus.name}, the B.Tech exam is IEMJEE. WBJEE or JEE Main can still matter for a counselling seat. Send the city and the rank from this page.`,
        cutoff: `A 2027 closing rank for ${label} at ${campus.name} is not published here. Send the rank you have and the counsellor checks it against the live matrix.`,
        fees: btechFeeCopy(parts[2] as CampusSlug),
        counselling: `Counselling from ${placeName} is a phone or WhatsApp callback. The form already stores ${placeName}, ${campus.name}, and ${label}.`,
    };
    return page({
        path: `/iem/from/${placeSlug}/${parts[2]}/btech/${branch}/${intent}`,
        title: `${label} at ${campus.short} from ${placeName}`,
        description: `${placeName} to ${campus.name} for ${label}. The page names the official IEM center. The 2027 cutoff is not invented.`,
        h1: `${label} from ${placeName}`,
        index: true,
        pageType: `from-${intent}`,
        campusSlug: parts[2],
        campusName: campus.name,
        courseLabel: label,
        placeName,
        exam: "IEMJEE",
        geoRegion: campus.region,
        geoPlacename: placeName,
        breadcrumbs: crumbs([
            { name: campus.short, href: `/iem/${parts[2]}` },
            { name: `${placeName}` },
        ]),
        blocks: [
            {
                heading: "Center",
                paragraphs: [
                    center
                        ? `${placeName} has an official IEMJEE center: ${center.venue}.`
                        : `${placeName} is not on the official center list. The nearest listed center is ${nearest?.name}: ${nearest?.venue}.`,
                    intentCopy[intent],
                ],
            },
        ],
        faqs: [],
        related: [
            nearest ? { name: `${nearest.name} center`, href: `/iem/centers/${nearest.slug}` } : { name: "Centers", href: "/iem/exams/iemjee-2027/centers" },
            { name: campus.name, href: `/iem/${parts[2]}` },
        ],
    });
}

export function resolveIemPage(slug: string[] | undefined): IemPage | null {
    const parts = slug ?? [];
    if (parts.some((part) => !/^[a-z0-9-]+$/.test(part))) return parts.length === 0 ? hub() : null;
    if (parts.length === 0) return hub();
    if (parts[0] === "exams" || parts[0] === "routes") return examOrRoute(parts);
    if (parts[0] === "compare") return comparePage(parts);
    if (parts[0] === "centers") return centerPage(parts);
    if (parts[0] === "from") return fromPage(parts);

    const campus = campusOf(parts[0]);
    if (!campus) return null;
    const slugKey = parts[0] as CampusSlug;
    if (parts.length === 1) return campusHub(slugKey);
    if (parts.length === 2 && satelliteSet.has(parts[1])) return satellite(slugKey, parts[1]);
    if (parts.length === 3 && parts[1] === "btech" && branchSet.has(parts[2])) return branchPage(slugKey, parts[2]);
    if (parts.length === 3 && parts[1] === "course" && courseSet.has(parts[2])) return otherCoursePage(slugKey, parts[2]);
    if (parts.length === 5 && parts[1] === "btech" && rankBranchSet.has(parts[2]) && parts[3] === "rank" && bandSet.has(parts[4])) {
        return rankPage(slugKey, parts[2], parts[4]);
    }
    return null;
}

export function iemIndexablePaths(): string[] {
    return iemCatalogPaths().filter((path) => {
        const slug = path === "/iem" ? [] : path.slice("/iem/".length).split("/");
        return resolveIemPage(slug)?.index === true;
    });
}

export function iemLeadLabel(item: IemPage): string {
    return ["IEM 2027", item.campusName, item.courseLabel, item.placeName, item.pageType]
        .filter(Boolean)
        .join(" | ");
}
