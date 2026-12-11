"use client";

import { useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { trackConversion } from "@/lib/gtag";
import { getStoredUtm } from "@/lib/utm";
import { validateIndianMobile } from "@/lib/validation";

const college = "IEM Kolkata";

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

export function IemProgrammeEnquiryForm({ language, programme }: { language: keyof typeof copy; programme: string }) {
    const labels = copy[language];
    const leadType = `${programme} Counselling`;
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

        void trackConversion({ leadId, leadType, college });
    }

    return (
        <section id="enquiry" aria-labelledby="iem-enquiry-title" className="scroll-mt-24 space-y-4 rounded-xl border bg-card p-4 sm:p-6">
            <h2 id="iem-enquiry-title" className="text-xl font-semibold">{labels.heading(programme)}</h2>
            {success ? <p role="status">{labels.success(programme)}</p> : (
                <form data-form="iem_programme_enquiry" onSubmit={submit} className="space-y-3">
                    <label className="block space-y-1">
                        <span>{labels.name}</span>
                        <Input name="name" autoComplete="name" maxLength={100} required />
                    </label>
                    <label className="block space-y-1">
                        <span>{labels.phone}</span>
                        <Input name="phone" type="tel" autoComplete="tel" inputMode="tel" maxLength={20} required />
                    </label>
                    {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
                    <Button type="submit" disabled={submitting} className="w-full">
                        {submitting ? labels.sending : labels.submit}
                    </Button>
                    <p className="text-sm text-muted-foreground">
                        {labels.privacy} <a href="/privacy-policy" className="underline">{labels.policy}</a>
                    </p>
                </form>
            )}
        </section>
    );
}
