import { Metadata } from "next";
import { getExams } from "@/lib/queries/exams";
import ExamsPageClient from "./ExamsPageClient";

export const metadata: Metadata = {
    title: "Engineering Entrance Exams 2026 - WBJEE, BITSAT, COMEDK, MHT-CET",
    description: "Complete guide to engineering entrance exams 2026. Get exam dates, eligibility, application process, syllabus, and counselling details for WBJEE, BITSAT, COMEDK, MHT-CET, and more.",
    keywords: [
        "engineering entrance exams 2026",
        "WBJEE 2026",
        "BITSAT 2026",
        "COMEDK 2026",
        "MHT-CET 2026",
        "JEE Main 2026",
        "entrance exam dates",
        "B.Tech entrance exam",
        "engineering admission exam",
        "exam eligibility",
        "exam application",
    ],
    openGraph: {
        title: "Engineering Entrance Exams 2026 - Complete Guide",
        description: "Get exam dates, eligibility, and application details for WBJEE, BITSAT, COMEDK, and more.",
        url: "https://www.akashtalks.in/exams",
        siteName: "Akash Talks",
        locale: "en_IN",
        type: "website",
    },
    twitter: {
        card: "summary_large_image",
        title: "Engineering Entrance Exams 2026 - Complete Guide",
        description: "Get exam dates, eligibility, and application details for WBJEE, BITSAT, COMEDK, and more.",
    },
    alternates: {
        canonical: "https://www.akashtalks.in/exams",
    },
};

export default async function ExamsPage() {
    const exams = await getExams();
    return <ExamsPageClient initialExams={exams} />;
}
