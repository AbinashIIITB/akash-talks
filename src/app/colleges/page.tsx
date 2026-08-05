import { Metadata } from "next";

export const metadata: Metadata = {
    title: "Top Engineering Colleges for B.Tech Admission 2026",
    description: "Explore 28+ top engineering colleges across West Bengal, Karnataka, Maharashtra, Tamil Nadu, Uttarakhand & Odisha. Get fees, placements, cutoffs, and direct admission guidance through Akash Talks.",
    keywords: [
        "top engineering colleges India",
        "B.Tech colleges 2026",
        "best private engineering colleges",
        "engineering college admission",
        "WBJEE colleges",
        "COMEDK colleges",
        "MHT-CET colleges",
        "West Bengal engineering colleges",
        "Karnataka engineering colleges",
        "Kolkata colleges",
        "Bangalore colleges",
        "Pune colleges",
    ],
    openGraph: {
        title: "Top Engineering Colleges for B.Tech Admission 2026",
        description: "Explore 28+ top engineering colleges with fees, placements, and direct admission guidance.",
        url: "https://www.akashtalks.in/colleges",
        siteName: "Akash Talks",
        locale: "en_IN",
        type: "website",
    },
    twitter: {
        card: "summary_large_image",
        title: "Top Engineering Colleges for B.Tech Admission 2026",
        description: "Explore 28+ top engineering colleges with fees, placements, and direct admission guidance.",
    },
    alternates: {
        canonical: "https://www.akashtalks.in/colleges",
    },
};

import { Suspense } from "react";
import CollegesPageClient from "./CollegesPageClient";
import CollegesPageSkeleton from "@/components/colleges/CollegesPageSkeleton";
import { getColleges } from "@/lib/queries/colleges";
import { getMedicalColleges } from "@/lib/queries/medicalColleges";

export default async function CollegesPage() {
    const [engineeringColleges, medicalColleges] = await Promise.all([
        getColleges(),
        getMedicalColleges(),
    ]);

    return (
        <Suspense fallback={<CollegesPageSkeleton />}>
            <CollegesPageClient
                initialColleges={engineeringColleges}
                initialMedicalColleges={medicalColleges}
            />
        </Suspense>
    );
}
