import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export const iemAdmissionGroups = [
    {
        title: "Courses and eligibility",
        links: [
            { href: "/iem/salt-lake", label: "B.Tech admission and branches" },
            { href: "/guides/mba-iem-uem", label: "MBA admission 2027–29" },
            { href: "/guides/bba-iem-uem", label: "BBA admission" },
            { href: "/guides/bca-iem-uem", label: "BCA admission" },
            { href: "/guides/mca-iem-uem", label: "MCA admission" },
        ],
    },
    {
        title: "Entrance exams and application",
        links: [
            { href: "/iem/exams/iemjee", label: "IEMJEE 2027 complete guide" },
            { href: "/guides/iem-exam-dates", label: "IEMJEE exam dates" },
            { href: "/guides/iem-exam-apply", label: "IEMJEE registration and application" },
            { href: "/guides/iem-exam-counselling", label: "B.Tech admission routes and counselling" },
            { href: "/iem/exams/iemcet", label: "IEMCET entrance exam" },
        ],
    },
    {
        title: "Fees, campuses and placements",
        links: [
            { href: "/iem/salt-lake/fees", label: "B.Tech fees for four years" },
            { href: "/guides/mba-fees-cashflow-iem-uem", label: "MBA fees and budget" },
            { href: "/iem/compare/salt-lake-vs-new-town", label: "Salt Lake vs New Town" },
            { href: "/iem/salt-lake/placements", label: "IEM placement data" },
            { href: "/iem/affiliation", label: "IEM recognition and affiliation" },
        ],
    },
] as const;

export function IemAdmissionTopics() {
    return (
        <nav aria-labelledby="iem-admission-topics" className="mb-10 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-6">
            <h2 id="iem-admission-topics" className="mb-4 text-xl font-bold text-slate-950">IEM Kolkata admission guides by topic</h2>
            <div className="grid gap-5 md:grid-cols-3">
                {iemAdmissionGroups.map((group) => (
                    <div key={group.title}>
                        <h3 className="mb-2 text-sm font-bold text-slate-700">{group.title}</h3>
                        <ul className="space-y-1">
                            {group.links.map(({ href, label }) => (
                                <li key={href}>
                                    <Link href={href} className="flex items-center justify-between gap-2 py-1.5 text-sm font-medium text-adm-royal hover:underline">
                                        {label}<ArrowUpRight size={14} className="shrink-0" aria-hidden="true" />
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                ))}
            </div>
        </nav>
    );
}
