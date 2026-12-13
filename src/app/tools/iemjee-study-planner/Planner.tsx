"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { BookOpen, CalendarDays, Printer } from "lucide-react";

const subjects = ["Physics", "Chemistry", "Mathematics"] as const;
type Subject = (typeof subjects)[number];

function makeWeek(week: number, weeks: number, hours: number, weak: Subject) {
    const review = week === weeks ? "mixed revision and a timed practice set" : "a short mixed-topic review";
    const other = subjects.filter((subject) => subject !== weak);
    const emphasis = week % 2 === 0 ? other[0] : other[1];
    const focus = week <= Math.ceil(weeks * 0.6) ? "learn and practise core concepts" : "solve mixed questions and revisit errors";
    const weakHours = Math.max(1, Math.round(hours * 0.4));
    const otherHours = Math.max(1, Math.floor((hours - weakHours) / 2));
    const split = [
        { subject: weak, time: weakHours },
        { subject: emphasis, time: otherHours },
        { subject: subjects.find((subject) => subject !== weak && subject !== emphasis)!, time: Math.max(1, hours - weakHours - otherHours) },
    ];
    return { week, review, focus, split };
}

export default function Page() {
    const [hoursInput, setHoursInput] = useState("12");
    const [weeksInput, setWeeksInput] = useState("8");
    const [weak, setWeak] = useState<Subject>("Mathematics");
    const hours = Math.min(42, Math.max(3, Number(hoursInput) || 3));
    const weeks = Math.min(24, Math.max(1, Number(weeksInput) || 1));
    const plan = useMemo(() => Array.from({ length: weeks }, (_, index) => makeWeek(index + 1, weeks, hours, weak)), [hours, weeks, weak]);

    return (
        <main className="reading-surface">
            <div className="reading-shell">
                <header className="reading-hero">
                    <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Free preparation tool</p>
                    <h1>IEMJEE weekly study planner</h1>
                    <p className="reading-deck">Turn the time you have into a steady routine across Physics, Chemistry and Mathematics. Adjust it as school, classes and practice tests change.</p>
                </header>

                <section className="reading-article space-y-6" aria-labelledby="settings-title">
                    <div className="rounded-2xl border bg-card p-5 md:p-7">
                        <h2 id="settings-title" className="text-xl font-bold">Build your plan</h2>
                        <p className="mt-1 text-sm text-muted-foreground">Use focused study time you can keep up each week. The plan includes one lighter day for rest or catch-up.</p>
                        <div className="mt-5 grid gap-5 md:grid-cols-3">
                            <label className="space-y-2 text-sm font-medium">Study hours per week
                                <input type="number" min={3} max={42} value={hoursInput} onChange={(event) => setHoursInput(event.target.value)} onBlur={() => setHoursInput(String(hours))} className="w-full rounded-lg border bg-background px-3 py-2.5 text-base" />
                                <span className="block text-xs font-normal text-muted-foreground">About {Math.max(1, Math.round(hours / 6))} hours on each of six study days</span>
                            </label>
                            <label className="space-y-2 text-sm font-medium">Weeks until your target date
                                <input type="number" min={1} max={24} value={weeksInput} onChange={(event) => setWeeksInput(event.target.value)} onBlur={() => setWeeksInput(String(weeks))} className="w-full rounded-lg border bg-background px-3 py-2.5 text-base" />
                                <span className="block text-xs font-normal text-muted-foreground">The final week prioritises review and timed practice.</span>
                            </label>
                            <label className="space-y-2 text-sm font-medium">Subject to strengthen
                                <select value={weak} onChange={(event) => setWeak(event.target.value as Subject)} className="w-full rounded-lg border bg-background px-3 py-2.5 text-base">
                                    {subjects.map((subject) => <option key={subject}>{subject}</option>)}
                                </select>
                                <span className="block text-xs font-normal text-muted-foreground">You can change this as your confidence improves.</span>
                            </label>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-end justify-between gap-3">
                        <div>
                            <h2 className="text-2xl font-bold">Your {weeks}-week outline</h2>
                            <p className="mt-1 text-muted-foreground">{hours * weeks} planned study hours · {hours} hours per week · six study days</p>
                        </div>
                        <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-semibold hover:bg-muted print:hidden"><Printer className="h-4 w-4" /> Print plan</button>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                        {plan.map(({ week, review, focus, split }) => (
                            <article key={week} className="rounded-2xl border bg-card p-5">
                                <div className="flex items-center gap-3">
                                    <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#f6c804]/20"><CalendarDays className="h-5 w-5" /></span>
                                    <div><p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Week {week}</p><h3 className="font-bold">{week === weeks ? "Consolidate and check progress" : `Focus: ${focus}`}</h3></div>
                                </div>
                                <ul className="mt-4 space-y-2 text-sm">
                                    {split.map(({ subject, time }) => <li key={subject} className="flex justify-between gap-4 border-b pb-2"><span>{subject}: {subject === weak ? "priority practice" : "concepts and questions"}</span><strong>{time}h</strong></li>)}
                                </ul>
                                <p className="mt-3 flex items-start gap-2 text-sm text-muted-foreground"><BookOpen className="mt-0.5 h-4 w-4 shrink-0" /> Keep an error log; finish the week with {review}. Use the lighter day to rest or catch up.</p>
                            </article>
                        ))}
                    </div>

                    <aside className="rounded-xl border border-[#f6c804]/50 bg-[#f6c804]/10 p-4 text-sm">
                        <h2 className="font-bold">Make it work for you</h2>
                        <p className="mt-1">Split each subject block into focused sessions with short breaks. Use your current school syllabus and trusted materials to choose topics; this planner does not assume an official IEMJEE syllabus, question count or exam date. If you miss a session, move it to your lighter day instead of doubling the next day.</p>
                        <p className="mt-3"><Link className="font-semibold underline underline-offset-4" href="/iem/exams/iemjee">Read the IEMJEE guide</Link> for application information and links to official sources. <Link className="ml-2 font-semibold underline underline-offset-4" href="/tools/iem-course-fit">Explore IEM course fit and compare branches</Link> before shortlisting a programme.</p>
                    </aside>
                </section>
            </div>
        </main>
    );
}
