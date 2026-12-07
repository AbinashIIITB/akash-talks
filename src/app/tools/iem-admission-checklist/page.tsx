import Link from "next/link";
import { contentMetadata } from "@/lib/content";

export const metadata = contentMetadata(
    "/tools/iem-admission-checklist",
    "IEM B.Tech Admission Checklist for 2027 | Akash Talks",
    "Check your IEMJEE application, campus, branch, written fees and refund terms before accepting an IEM B.Tech offer.",
);

const checks = [
    "Confirm that your entrance route and Class 12 subjects meet the official requirements for your chosen branch.",
    "Check your application status in the official IEMJEE portal and save the application reference.",
    "Confirm the teaching campus, branch and intake named on your written offer.",
    "Get the semester fee schedule and check how the seat booking payment is credited.",
    "Check cancellation deadlines and refund terms in writing before paying.",
    "Verify the institution’s payment instructions through its official admissions office.",
];

export default function Page() {
    return (
        <div className="reading-surface">
            <div className="reading-shell">
                <header className="reading-hero">
                    <h1>IEM B.Tech admission checklist</h1>
                    <p className="reading-deck">For Class 12 students and droppers applying for the 2027 intake.</p>
                </header>
                <article className="reading-article space-y-5">
                    <fieldset className="space-y-3">
                        <legend className="mb-3 text-lg font-semibold">Before accepting an offer</legend>
                        {checks.map((check) => (
                            <label key={check} className="flex items-start gap-3 rounded-lg border p-3">
                                <input type="checkbox" className="mt-1" />
                                <span>{check}</span>
                            </label>
                        ))}
                    </fieldset>
                    <p>Check current requirements with the <a href="https://exam.iem.edu.in/">official IEMJEE portal</a> and the <a href="https://iem.edu.in/admissions/">IEM admissions office</a>.</p>
                    <p><Link href="/tools/admission-budget">Estimate your B.Tech costs</Link> or <Link href="/contact?guide=%2Fiem#enquiry">request independent IEM counselling</Link>.</p>
                </article>
            </div>
        </div>
    );
}
