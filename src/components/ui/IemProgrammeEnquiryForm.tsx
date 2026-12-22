"use client";

import { useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { ArrowRight, CheckCircle2, ChevronDown, GraduationCap, LockKeyhole, Phone, UserRound } from "lucide-react";
import { enquiryCourses, validateEnquiryCourse } from "@/lib/enquiry-courses";
import { trackConversion } from "@/lib/gtag";
import { getStoredUtm } from "@/lib/utm";
import { validateIndianMobile } from "@/lib/validation";

const copy = {
    en: {
        heading: (programme: string) => `Request IEM ${programme} counselling`,
        name: "Your name",
        phone: "Mobile number",
        course: "Course",
        choose: "Select a course",
        nameHint: "Enter your full name",
        phoneHint: "10-digit number",
        privacy: "I agree to be contacted by Akash Talks about my enquiry.",
        policy: "Privacy policy",
        submit: "Request counselling",
        sending: "Sending…",
        success: (programme: string) => `We received your ${programme} enquiry. Akash Talks will contact you soon.`,
        missingName: "Enter your name.",
        invalid: "Enter a valid 10-digit mobile number.",
        failed: "We could not save your enquiry. Please try again.",
    },
    bn: {
        heading: (programme: string) => `IEM ${programme} নিয়ে পরামর্শ চান?`,
        name: "আপনার নাম",
        phone: "মোবাইল নম্বর",
        course: "কোর্স",
        choose: "কোর্স বেছে নিন",
        nameHint: "পুরো নাম লিখুন",
        phoneHint: "১০ সংখ্যার নম্বর",
        privacy: "ফর্মটি পাঠালে এই প্রশ্ন নিয়ে যোগাযোগ করার জন্য আপনি Akash Talks-কে অনুরোধ করছেন।",
        policy: "গোপনীয়তা নীতি",
        submit: "পরামর্শের অনুরোধ পাঠান",
        sending: "পাঠানো হচ্ছে…",
        success: (programme: string) => `আপনার অনুরোধ পেয়েছি। ${programme} ভর্তি নিয়ে Akash Talks আপনার সঙ্গে যোগাযোগ করবে।`,
        missingName: "আপনার নাম লিখুন।",
        invalid: "সঠিক ১০ সংখ্যার মোবাইল নম্বর লিখুন।",
        failed: "আপনার অনুরোধ জমা হয়নি। আবার চেষ্টা করুন।",
    },
};

type EnquiryProps = {
    language: keyof typeof copy;
    programme: string;
    exam?: string;
    guidePath?: string;
    heading?: string;
    popup?: boolean;
    interestedCollege?: string;
};

export function IemProgrammeEnquiryForm({ language, programme, exam, guidePath, heading, popup, interestedCollege }: EnquiryProps) {
    const college = exam || interestedCollege || (popup ? undefined : "IEM Kolkata");
    const titleId = popup ? "counselling-popup-title" : "iem-enquiry-title";
    const labels = copy[language];

    const submissionLocked = useRef(false);
    const [submitting, setSubmitting] = useState(false);
    const [submittedCourse, setSubmittedCourse] = useState("");
    const [error, setError] = useState("");

    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (submissionLocked.current) return;
        setError("");

        const formData = new FormData(event.currentTarget);
        const name = String(formData.get("name") ?? "").trim();
        if (!name) {
            setError(labels.missingName);
            return;
        }
        const digits = String(formData.get("phone") ?? "")
            .replace(/[০-৯]/g, digit => String(digit.charCodeAt(0) - 0x09e6));
        const phone = validateIndianMobile(digits);
        if (!phone.isValid) {
            setError(labels.invalid);
            return;
        }

        const course = validateEnquiryCourse(formData.get("course"));
        if (!course) {
            setError(labels.choose);
            return;
        }
        const leadType = exam ? "Exam Counselling" : `${course} Counselling`;
        submissionLocked.current = true;
        setSubmitting(true);
        let leadId: string;
        try {
            const response = await fetch("/api/contact", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    formType: "iem_programme_enquiry",
                    course,
                    exam,
                    firstName: name,
                    phone: phone.cleanPhone,
                    leadType,
                    guidePath,
                    interestedCollege: college,
                    sourcePage: window.location.pathname,
                    utm: getStoredUtm(),
                }),
            });
            const receipt = await response.json();
            if (!response.ok || typeof receipt?.leadId !== "string") throw new Error("Missing accepted lead receipt");
            leadId = receipt.leadId;
            setSubmittedCourse(course);
        } catch {
            submissionLocked.current = false;
            setError(labels.failed);
            return;
        } finally {
            setSubmitting(false);
        }

        void trackConversion({ leadId, leadType, guidePath, ...(exam ? { exam } : { college }) });
    }

    return (
        <section data-enquiry-card id={popup ? undefined : "enquiry"} lang={language} aria-labelledby={titleId} className="programme-enquiry scroll-mt-24">
            <h2 id={titleId} className="flex items-center gap-3 text-xl font-bold leading-tight tracking-tight">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#fbd137] text-slate-950">
                    <GraduationCap size={24} aria-hidden="true" />
                </span>
                {heading ?? labels.heading(programme)}
            </h2>
            {submittedCourse ? (
                <p role="status" className="mt-4 flex items-start gap-2">
                    <CheckCircle2 className="shrink-0 text-emerald-400" aria-hidden="true" />
                    {exam ? `Akash Talks received your enquiry about ${exam}.` : labels.success(submittedCourse)}
                </p>
            ) : (
                <form data-form="iem_programme_enquiry" onSubmit={submit} className="mt-3 grid gap-2.5 sm:mt-4 sm:gap-3">
                    <label>
                        {labels.name}
                        <span className="enquiry-field">
                            <UserRound aria-hidden="true" />
                            <input name="name" autoComplete="name" placeholder={labels.nameHint} maxLength={100} required />
                        </span>
                    </label>
                    <label>
                        {labels.phone}
                        <span className="enquiry-field">
                            <Phone aria-hidden="true" />
                            <input name="phone" type="tel" autoComplete="tel" inputMode="tel" placeholder={labels.phoneHint} maxLength={20} required />
                        </span>
                    </label>
                    <label>
                        {labels.course}
                        <span className="enquiry-field">
                            <GraduationCap aria-hidden="true" />
                            <select name="course" defaultValue="" required>
                                <option value="" disabled>{labels.choose}</option>
                                {enquiryCourses.map(course => (
                                    <option key={course} value={course}>
                                        {language === "bn" && course === "Others" ? "অন্যান্য" : language === "bn" && course === "Medical" ? "মেডিকেল" : course}
                                    </option>
                                ))}
                            </select>
                            <ChevronDown aria-hidden="true" className="right-3" />
                        </span>
                    </label>
                    {error && <p role="alert" className="text-sm text-rose-200">{error}</p>}
                    <Button type="submit" disabled={submitting} className="h-11 sm:mt-1 sm:h-12 w-full rounded-xl bg-[#fbd137] text-base font-bold text-slate-950 hover:bg-[#ffe071]">
                        {submitting ? labels.sending : labels.submit}
                        {!submitting && <ArrowRight aria-hidden="true" />}
                    </Button>
                    <p className="flex items-start gap-2 text-xs leading-[1.45] text-slate-300">
                        <LockKeyhole className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
                        <span>{labels.privacy} <a href="/privacy-policy" className="underline underline-offset-2">{labels.policy}</a></span>
                    </p>
                </form>
            )}
        </section>
    );
}
