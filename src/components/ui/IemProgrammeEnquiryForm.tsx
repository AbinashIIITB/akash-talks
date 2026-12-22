"use client";

import { useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { trackConversion } from "@/lib/gtag";
import { getStoredUtm } from "@/lib/utm";
import { validateIndianMobile } from "@/lib/validation";



const copy = {
    en: {
        heading: (programme: string) => `Request IEM ${programme} counselling`,
        name: "Your name",
        phone: "Indian mobile number",
        privacy: "By submitting, you ask Akash Talks to contact you about this enquiry.",
        policy: "Privacy policy",
        submit: "Request counselling",
        sending: "Sending…",
        success: (programme: string) => `We received your enquiry. Akash Talks will contact you about IEM ${programme}.`,
        missingName: "Enter your name.",
        invalid: "Enter a valid Indian mobile number.",
        failed: "We could not save your enquiry. Please try again.",
    },
    bn: {
        heading: (programme: string) => `IEM ${programme} নিয়ে পরামর্শ চান?`,
        name: "আপনার নাম",
        phone: "ভারতীয় মোবাইল নম্বর",
        privacy: "ফর্মটি পাঠালে এই প্রশ্ন নিয়ে যোগাযোগ করার জন্য আপনি Akash Talks-কে অনুরোধ করছেন।",
        policy: "গোপনীয়তা নীতি",
        submit: "পরামর্শের অনুরোধ পাঠান",
        sending: "পাঠানো হচ্ছে…",
        success: (programme: string) => `আপনার অনুরোধ পেয়েছি। IEM-এ ${programme} ভর্তি নিয়ে Akash Talks আপনার সঙ্গে যোগাযোগ করবে।`,
        missingName: "আপনার নাম লিখুন।",
        invalid: "সঠিক ভারতীয় মোবাইল নম্বর লিখুন।",
        failed: "আপনার অনুরোধ জমা হয়নি। আবার চেষ্টা করুন।",
    },
};

type EnquiryProps = {
    language: keyof typeof copy;
    programme: string;
    exam?: string;
    guidePath?: string;
    heading?: string;
};

export function IemProgrammeEnquiryForm({ language, programme, exam, guidePath, heading }: EnquiryProps) {
    const college = exam || "IEM Kolkata";
    const labels = copy[language];
    const leadType = exam ? "Exam Counselling" : `${programme} Counselling`;
    const submissionLocked = useRef(false);
    const [submitting, setSubmitting] = useState(false);
    const [success, setSuccess] = useState(false);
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

        submissionLocked.current = true;
        setSubmitting(true);
        let leadId: string;
        try {
            const response = await fetch("/api/contact", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    firstName: name,
                    phone: phone.cleanPhone,
                    leadType,
                    guidePath,
                    message: exam ? `Interested in ${exam} counselling` : undefined,
                    interestedCollege: college,
                    sourcePage: window.location.pathname,
                    utm: getStoredUtm(),
                }),
            });
            const receipt = await response.json();
            if (!response.ok || typeof receipt?.leadId !== "string") throw new Error("Missing accepted lead receipt");
            leadId = receipt.leadId;
            setSuccess(true);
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
        <section data-enquiry-card id="enquiry" aria-labelledby="iem-enquiry-title" className="programme-enquiry scroll-mt-24 space-y-3 rounded-2xl border border-slate-200 bg-white p-4 text-slate-950 shadow-sm sm:p-5">
            <h2 id="iem-enquiry-title" className="text-xl font-semibold">{heading ?? labels.heading(programme)}</h2>
            {success ? <p role="status">{exam ? `Akash Talks received your enquiry about ${exam}.` : labels.success(programme)}</p> : (
                <form data-form="iem_programme_enquiry" onSubmit={submit} className="space-y-3">
                    <label className="block space-y-1">
                        <span>{labels.name}</span>
                        <Input className="h-11 border-slate-300 bg-white text-base text-slate-950" name="name" autoComplete="name" maxLength={100} required />
                    </label>
                    <label className="block space-y-1">
                        <span>{labels.phone}</span>
                        <Input className="h-11 border-slate-300 bg-white text-base text-slate-950" name="phone" type="tel" autoComplete="tel" inputMode="tel" maxLength={20} required />
                    </label>
                    {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
                    <Button type="submit" disabled={submitting} className="h-11 w-full bg-[#f6c804] font-semibold text-black hover:bg-[#e5b703]">
                        {submitting ? labels.sending : labels.submit}
                    </Button>
                    <p className="text-xs leading-5 text-slate-600">
                        {labels.privacy} <a href="/privacy-policy" className="underline">{labels.policy}</a>
                    </p>
                </form>
            )}
        </section>
    );
}
