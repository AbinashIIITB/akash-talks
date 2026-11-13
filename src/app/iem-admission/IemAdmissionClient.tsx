"use client";

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
    Phone, Mail, User, Building2, GraduationCap, MapPin,
    ShieldCheck, CheckCircle2, AlertCircle, Loader2, ArrowRight,
    Star, Award, Sparkles, MessageCircle, Clock, ChevronDown,
    Calculator, HelpCircle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { companyInfo } from '@/lib/data';
import { trackConversion } from '@/lib/gtag';
import { getStoredUtm } from '@/lib/utm';
import { validateIndianMobile } from '@/lib/validation';

const CAMPUSES = [
    { id: 'iem-salt-lake', name: 'IEM Salt Lake, Kolkata (Autonomous - MAKAUT)' },
    { id: 'uem-new-town', name: 'IEM New Town / UEM Kolkata (Action Area III)' },
    { id: 'iem-jaipur', name: 'IEM Jaipur / UEM Jaipur (Rajasthan Campus)' },
];

const COURSES = [
    'B.Tech - Computer Science & Engineering (CSE)',
    'B.Tech - CSE (AI & Machine Learning)',
    'B.Tech - CSE (Data Science)',
    'B.Tech - CSE (IoT, Cyber Security & Blockchain)',
    'B.Tech - Information Technology (IT)',
    'B.Tech - Electronics & Communication (ECE)',
    'B.Tech - Electrical Engineering (EE)',
    'B.Tech - Mechanical Engineering (ME)',
    'BCA (Bachelor of Computer Applications)',
    'BBA (Bachelor of Business Administration)',
    'MCA (Master of Computer Applications)',
    'MBA (Master of Business Administration)',
    'M.Tech (Engineering Post-Graduation)',
];

const ENTRANCE_STATUS = [
    'Appearing for WBJEE 2027',
    'Appearing for JEE Main 2027',
    'Appearing for IEMJEE 2027',
    'Class 12th Board (Looking for Direct Seat)',
    'Lateral Entry (Diploma / B.Sc Completed)',
];

const FAQS = [
    {
        q: "Can I get direct admission in IEM Kolkata without WBJEE?",
        a: "Yes. Under West Bengal Higher Education and MAKAUT guidelines, a designated percentage of seats (typically 10%–15%) is reserved under the institutional management quota. Eligible candidates with at least 60% aggregate in Class 12 PCM can be counselled directly for admission before or after centralized rounds."
    },
    {
        q: "What is the official 4-year B.Tech fee at IEM Salt Lake?",
        a: "The total 4-year tuition fee for B.Tech is ₹10,05,000 (Ten Lakh Five Thousand Rupees). The first semester fee is ₹1,40,000 at the time of admission confirmation, followed by ₹1,15,000 per semester for semesters 2 through 8. Living expenses (hostel & mess) are billed separately."
    },
    {
        q: "Is donation or extra capitation fee required for IEM admission?",
        a: "No. Transparent institutional admissions follow the college's approved fee table. Never pay unreceipted cash or donations to unauthorized agents. All legitimate payments are made strictly via Demand Draft or online bank transfer directly to the official Institute of Engineering & Management account."
    },
    {
        q: "What is the difference between IEM Salt Lake and UEM Kolkata?",
        a: "IEM Salt Lake is an autonomous institute affiliated with MAKAUT located in Sector V, Kolkata. UEM Kolkata is an independent state private university located in New Town Action Area III. While managed by the same education group, their syllabi, examinations, degree-awarding bodies, and fees are distinct."
    },
    {
        q: "How does Akash Talks assist in IEM admission?",
        a: "Akash Talks provides 1-on-1 personalized counselling from our physical office in Sector V, Salt Lake. We review your board marks and entrance rank, match your profile with branch closing cutoffs, facilitate official campus reporting, and ensure transparent seat allocation with zero middlemen fees."
    }
];

export function IemAdmissionClient() {
    const [formData, setFormData] = useState({
        fullName: '',
        phone: '',
        email: '',
        selectedCampus: CAMPUSES[0].name,
        selectedCourse: COURSES[0],
        entranceStatus: ENTRANCE_STATUS[0],
        city: '',
    });

    const [phoneError, setPhoneError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState('');
    const [openFaq, setOpenFaq] = useState<number | null>(0);

    const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = e.target.value;
        setFormData(prev => ({ ...prev, phone: val }));

        // Clear error if empty, or validate on change if user entered 10 digits
        const rawDigits = val.replace(/\D/g, '');
        if (rawDigits.length >= 10) {
            const check = validateIndianMobile(val);
            if (!check.isValid) {
                setPhoneError(check.error || 'Invalid Indian mobile number');
            } else {
                setPhoneError('');
            }
        } else if (phoneError) {
            setPhoneError('');
        }
    };

    const handlePhoneBlur = () => {
        if (!formData.phone.trim()) {
            setPhoneError('Phone number is required');
            return;
        }
        const check = validateIndianMobile(formData.phone);
        if (!check.isValid) {
            setPhoneError(check.error || 'Please enter a valid 10-digit Indian mobile number');
        } else {
            setPhoneError('');
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitError('');

        // Strict Phone Validation before sending
        const phoneCheck = validateIndianMobile(formData.phone);
        if (!phoneCheck.isValid) {
            setPhoneError(phoneCheck.error || 'Please enter a valid 10-digit Indian mobile number');
            return;
        }

        setIsSubmitting(true);

        try {
            const nameParts = formData.fullName.trim().split(' ');
            const firstName = nameParts[0] || '';
            const lastName = nameParts.slice(1).join(' ') || '';
            const utm = getStoredUtm();

            const message = [
                `Campus: ${formData.selectedCampus}`,
                `Course/Branch: ${formData.selectedCourse}`,
                `Status/Exam: ${formData.entranceStatus}`,
                formData.city ? `City: ${formData.city}` : '',
                `Lead Source: Dedicated IEM Admission Ad Page`,
            ].filter(Boolean).join('\n');

            const payload = {
                firstName,
                lastName,
                phone: phoneCheck.cleanPhone || formData.phone,
                email: formData.email,
                message,
                leadType: 'IEM Ad Landing Page',
                interestedCollege: formData.selectedCampus,
                ...(utm.utm_campaign ? { campaign: utm.utm_campaign } : {}),
                ...(utm.utm_source ? { source: utm.utm_source } : {}),
                ...(utm.gclid ? { gclid: utm.gclid } : {}),
                ...(utm.landing_page ? { landingPage: utm.landing_page } : {}),
            };

            const response = await fetch('/api/contact', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || 'Failed to submit enquiry. Please try again.');
            }

            // Track Google Ads Conversion & GA4 event
            trackConversion({
                leadType: 'IEM Admission Ad',
                college: formData.selectedCampus,
                email: formData.email,
                phone: phoneCheck.cleanPhone || formData.phone,
                campaign: utm.utm_campaign,
            });

            // Redirect user to the dedicated Thank You page
            window.location.href = '/thank-you';

        } catch (err) {
            setSubmitError(err instanceof Error ? err.message : 'An error occurred. Please try again or call us directly.');
            setIsSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-background">
            {/* Top Announcement Bar */}
            <div className="bg-[#020617] border-b border-zinc-800 text-zinc-300 py-2.5 px-4 text-xs sm:text-sm">
                <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-center sm:text-left">
                        <span className="inline-flex h-2 w-2 rounded-full bg-[#f6c804] animate-pulse" />
                        <span className="font-medium text-white">Admissions Open for 2027 Session:</span>
                        <span>IEM Salt Lake, New Town & Jaipur Campuses</span>
                    </div>
                    <div className="flex items-center gap-4 text-xs font-semibold">
                        <a href="tel:+919874878782" className="text-[#f6c804] hover:underline flex items-center gap-1">
                            <Phone className="h-3.5 w-3.5" /> +91 98748 78782
                        </a>
                        <span className="text-zinc-600">|</span>
                        <span className="text-emerald-400">⚡ 15-Min Callback Guaranteed</span>
                    </div>
                </div>
            </div>

            {/* Hero & Lead Form Grid */}
            <section className="relative overflow-hidden pt-8 pb-16 lg:py-16 px-4 sm:px-6 lg:px-8 border-b border-border bg-gradient-to-b from-card/80 to-background">
                <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">

                    {/* Left Column: Value Proposition & Proof */}
                    <div className="lg:col-span-7 space-y-6">
                        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#f6c804]/10 border border-[#f6c804]/30 text-[#f6c804] text-xs font-bold tracking-wide uppercase">
                            <Sparkles className="h-3.5 w-3.5" /> Direct Admission & Counselling Support
                        </div>

                        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-foreground tracking-tight leading-tight">
                            IEM Kolkata Admission 2027: <br className="hidden sm:inline" />
                            <span className="text-[#f6c804]">B.Tech, Management Quota</span> & Cutoff Guidance
                        </h1>

                        <p className="text-muted-foreground text-base sm:text-lg leading-relaxed">
                            Looking to secure a B.Tech CSE, IT, or core engineering seat at the Institute of Engineering & Management (Salt Lake)? Akash Talks provides 100% transparent, verified counselling for institutional preference & management quota seats with zero hidden donations.
                        </p>

                        {/* Trust Highlights Grid */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                            <div className="p-3.5 rounded-2xl bg-card border border-border space-y-1 shadow-sm">
                                <span className="text-xl font-bold text-foreground block">1989</span>
                                <span className="text-xs text-muted-foreground leading-tight block">Oldest Private Engg College in WB</span>
                            </div>
                            <div className="p-3.5 rounded-2xl bg-card border border-border space-y-1 shadow-sm">
                                <span className="text-xl font-bold text-[#f6c804] block">₹32 LPA</span>
                                <span className="text-xs text-muted-foreground leading-tight block">Highest Placement Package</span>
                            </div>
                            <div className="p-3.5 rounded-2xl bg-card border border-border space-y-1 shadow-sm">
                                <span className="text-xl font-bold text-emerald-500 block">₹10.05 L</span>
                                <span className="text-xs text-muted-foreground leading-tight block">Complete 4-Yr B.Tech Fee</span>
                            </div>
                            <div className="p-3.5 rounded-2xl bg-card border border-border space-y-1 shadow-sm">
                                <span className="text-xl font-bold text-foreground block">MAKAUT</span>
                                <span className="text-xs text-muted-foreground leading-tight block">Autonomous Affiliation</span>
                            </div>
                        </div>

                        {/* Why Apply Through Akash Talks */}
                        <div className="rounded-2xl border border-border/80 bg-card/60 p-5 space-y-3">
                            <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
                                <ShieldCheck className="h-4 w-4 text-emerald-500" />
                                Why Thousands of Parents Trust Akash Talks:
                            </h3>
                            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-muted-foreground">
                                <li className="flex items-center gap-2">
                                    <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                                    <span>Physical office in Sector V (Aurora Waterfront)</span>
                                </li>
                                <li className="flex items-center gap-2">
                                    <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                                    <span>Direct institutional payments (No cash/donations)</span>
                                </li>
                                <li className="flex items-center gap-2">
                                    <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                                    <span>Official provisional allotment on college letterhead</span>
                                </li>
                                <li className="flex items-center gap-2">
                                    <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                                    <span>Branch cutoff analysis for WBJEE / JEE / IEMJEE</span>
                                </li>
                            </ul>
                        </div>

                        {/* Direct Call / WhatsApp Quick Actions */}
                        <div className="pt-2 flex flex-wrap items-center gap-4">
                            <a
                                href="tel:+919874878782"
                                className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-foreground text-background text-xs sm:text-sm font-bold hover:bg-foreground/90 transition-all shadow-md"
                            >
                                <Phone className="h-4 w-4 text-[#f6c804]" /> Call Counsellor: +91 98748 78782
                            </a>
                            <a
                                href="https://wa.me/919874878782?text=Hi%20Akash%20Talks%20Team%2C%20I%20want%20information%20regarding%20IEM%20Kolkata%20Direct%20Admission%202027."
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-emerald-600 text-white text-xs sm:text-sm font-bold hover:bg-emerald-500 transition-all shadow-md"
                            >
                                <MessageCircle className="h-4 w-4" /> WhatsApp Chat
                            </a>
                        </div>
                    </div>

                    {/* Right Column: High-Converting Lead Form */}
                    <div className="lg:col-span-5">
                        <div className="relative rounded-3xl border-2 border-[#f6c804]/40 bg-[#0f172a] text-white p-6 sm:p-8 shadow-2xl">
                            <div className="absolute -top-3.5 right-6 bg-[#f6c804] text-black text-xs font-black px-3.5 py-1 rounded-full uppercase tracking-wider shadow">
                                Free Consultation
                            </div>

                            <div className="mb-5 space-y-1">
                                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                                    <GraduationCap className="h-5 w-5 text-[#f6c804]" /> Apply for IEM 2027 Counselling
                                </h2>
                                <p className="text-xs text-zinc-400">
                                    Fill in your details below. Our senior counsellor will call you within 15 minutes.
                                </p>
                            </div>

                            <form data-form="iem_admission_lead" onSubmit={handleSubmit} className="space-y-3.5">
                                {/* Full Name */}
                                <div className="space-y-1">
                                    <label className="text-xs font-semibold text-zinc-300 flex items-center gap-1.5">
                                        <User className="h-3.5 w-3.5 text-[#f6c804]" /> Full Name *
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        placeholder="Student's Full Name"
                                        value={formData.fullName}
                                        onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                                        className="w-full h-11 px-3.5 rounded-xl bg-zinc-900 border border-zinc-700 text-white text-sm placeholder:text-zinc-500 focus:border-[#f6c804] focus:ring-1 focus:ring-[#f6c804] outline-none transition-all"
                                    />
                                </div>

                                {/* Phone with Indian Validation */}
                                <div className="space-y-1">
                                    <label className="text-xs font-semibold text-zinc-300 flex items-center justify-between">
                                        <span className="flex items-center gap-1.5">
                                            <Phone className="h-3.5 w-3.5 text-[#f6c804]" /> Mobile Number (Indian) *
                                        </span>
                                        <span className="text-[11px] text-zinc-400">+91 (10 Digits)</span>
                                    </label>
                                    <div className="relative">
                                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-zinc-400 select-none">
                                            +91
                                        </span>
                                        <input
                                            type="tel"
                                            required
                                            maxLength={14}
                                            placeholder="98748 78782"
                                            value={formData.phone}
                                            onChange={handlePhoneChange}
                                            onBlur={handlePhoneBlur}
                                            className={`w-full h-11 pl-12 pr-3.5 rounded-xl bg-zinc-900 border text-white text-sm placeholder:text-zinc-500 focus:ring-1 outline-none transition-all ${phoneError
                                                ? 'border-red-500 focus:border-red-500 focus:ring-red-500'
                                                : 'border-zinc-700 focus:border-[#f6c804] focus:ring-[#f6c804]'
                                                }`}
                                        />
                                    </div>
                                    {phoneError && (
                                        <p className="text-[11px] text-red-400 font-medium flex items-center gap-1 pt-0.5">
                                            <AlertCircle className="h-3 w-3 shrink-0" /> {phoneError}
                                        </p>
                                    )}
                                </div>

                                {/* Email Address */}
                                <div className="space-y-1">
                                    <label className="text-xs font-semibold text-zinc-300 flex items-center gap-1.5">
                                        <Mail className="h-3.5 w-3.5 text-[#f6c804]" /> Email Address *
                                    </label>
                                    <input
                                        type="email"
                                        required
                                        placeholder="student@example.com"
                                        value={formData.email}
                                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                        className="w-full h-11 px-3.5 rounded-xl bg-zinc-900 border border-zinc-700 text-white text-sm placeholder:text-zinc-500 focus:border-[#f6c804] focus:ring-1 focus:ring-[#f6c804] outline-none transition-all"
                                    />
                                </div>

                                {/* Preferred Campus */}
                                <div className="space-y-1">
                                    <label className="text-xs font-semibold text-zinc-300 flex items-center gap-1.5">
                                        <Building2 className="h-3.5 w-3.5 text-[#f6c804]" /> Preferred Campus *
                                    </label>
                                    <div className="relative">
                                        <select
                                            value={formData.selectedCampus}
                                            onChange={(e) => setFormData({ ...formData, selectedCampus: e.target.value })}
                                            className="w-full h-11 px-3.5 pr-8 rounded-xl bg-zinc-900 border border-zinc-700 text-white text-xs sm:text-sm focus:border-[#f6c804] focus:ring-1 focus:ring-[#f6c804] outline-none transition-all appearance-none cursor-pointer"
                                        >
                                            {CAMPUSES.map((c) => (
                                                <option key={c.id} value={c.name} className="bg-zinc-900 text-white">
                                                    {c.name}
                                                </option>
                                            ))}
                                        </select>
                                        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400 pointer-events-none" />
                                    </div>
                                </div>

                                {/* Interested Course / Branch */}
                                <div className="space-y-1">
                                    <label className="text-xs font-semibold text-zinc-300 flex items-center gap-1.5">
                                        <GraduationCap className="h-3.5 w-3.5 text-[#f6c804]" /> Interested Branch / Course *
                                    </label>
                                    <div className="relative">
                                        <select
                                            value={formData.selectedCourse}
                                            onChange={(e) => setFormData({ ...formData, selectedCourse: e.target.value })}
                                            className="w-full h-11 px-3.5 pr-8 rounded-xl bg-zinc-900 border border-zinc-700 text-white text-xs sm:text-sm focus:border-[#f6c804] focus:ring-1 focus:ring-[#f6c804] outline-none transition-all appearance-none cursor-pointer"
                                        >
                                            {COURSES.map((course) => (
                                                <option key={course} value={course} className="bg-zinc-900 text-white">
                                                    {course}
                                                </option>
                                            ))}
                                        </select>
                                        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400 pointer-events-none" />
                                    </div>
                                </div>

                                {/* Entrance Exam / Academic Status & City in 2 Columns */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div className="space-y-1">
                                        <label className="text-xs font-semibold text-zinc-300">Entrance / Status</label>
                                        <div className="relative">
                                            <select
                                                value={formData.entranceStatus}
                                                onChange={(e) => setFormData({ ...formData, entranceStatus: e.target.value })}
                                                className="w-full h-11 px-3 pr-7 rounded-xl bg-zinc-900 border border-zinc-700 text-white text-xs focus:border-[#f6c804] focus:ring-1 focus:ring-[#f6c804] outline-none transition-all appearance-none cursor-pointer"
                                            >
                                                {ENTRANCE_STATUS.map((s) => (
                                                    <option key={s} value={s} className="bg-zinc-900 text-white">
                                                        {s}
                                                    </option>
                                                ))}
                                            </select>
                                            <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-400 pointer-events-none" />
                                        </div>
                                    </div>

                                    <div className="space-y-1">
                                        <label className="text-xs font-semibold text-zinc-300 flex items-center gap-1">
                                            <MapPin className="h-3 w-3 text-[#f6c804]" /> Current City
                                        </label>
                                        <input
                                            type="text"
                                            placeholder="e.g. Kolkata / Patna"
                                            value={formData.city}
                                            onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                                            className="w-full h-11 px-3 rounded-xl bg-zinc-900 border border-zinc-700 text-white text-xs placeholder:text-zinc-500 focus:border-[#f6c804] focus:ring-1 focus:ring-[#f6c804] outline-none transition-all"
                                        />
                                    </div>
                                </div>

                                {submitError && (
                                    <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-start gap-2">
                                        <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                                        <span>{submitError}</span>
                                    </div>
                                )}

                                {/* Submit Button */}
                                <Button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="w-full h-12 rounded-xl bg-[#f6c804] hover:bg-[#e5b703] text-black font-extrabold text-sm sm:text-base tracking-wide shadow-lg hover:shadow-xl transition-all mt-2 cursor-pointer"
                                >
                                    {isSubmitting ? (
                                        <span className="flex items-center gap-2">
                                            <Loader2 className="h-5 w-5 animate-spin" /> Verifying & Registering...
                                        </span>
                                    ) : (
                                        <span className="flex items-center justify-center gap-2">
                                            Get Free Admission Guidance <ArrowRight className="h-4 w-4" />
                                        </span>
                                    )}
                                </Button>

                                <p className="text-[11px] text-zinc-500 text-center pt-1">
                                    🔒 100% Confidential. No Spam. Immediate Callback from Senior Counsellor.
                                </p>
                            </form>
                        </div>
                    </div>
                </div>
            </section>

            {/* Complete Fee Structure Section */}
            <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8">
                <div className="text-center max-w-3xl mx-auto space-y-2">
                    <span className="text-xs font-bold text-[#f6c804] uppercase tracking-wider">
                        Transparent & Verified Information
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-foreground">
                        IEM Salt Lake B.Tech Fee Structure (4-Year Complete Breakdown)
                    </h2>
                    <p className="text-sm text-muted-foreground">
                        Official tuition fees as published on institutional notices. No unverified surcharge or capitation fee is applicable.
                    </p>
                </div>

                <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-sm">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-muted text-foreground text-xs uppercase font-bold tracking-wider border-b border-border">
                            <tr>
                                <th scope="col" className="p-4 sm:px-6">Course / Expense Component</th>
                                <th scope="col" className="p-4 sm:px-6">Payment Frequency</th>
                                <th scope="col" className="p-4 sm:px-6">Official Amount</th>
                                <th scope="col" className="p-4 sm:px-6">Remarks / Terms</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border text-muted-foreground text-xs sm:text-sm">
                            <tr className="hover:bg-muted/40 transition-colors">
                                <td className="p-4 sm:px-6 font-semibold text-foreground">Semester 1 Tuition Fee</td>
                                <td className="p-4 sm:px-6">One-time at admission</td>
                                <td className="p-4 sm:px-6 font-bold text-foreground">₹1,40,000</td>
                                <td className="p-4 sm:px-6">Payable upon provisional seat confirmation</td>
                            </tr>
                            <tr className="hover:bg-muted/40 transition-colors">
                                <td className="p-4 sm:px-6 font-semibold text-foreground">Semesters 2 to 8 Tuition</td>
                                <td className="p-4 sm:px-6">Per Semester (7 Terms)</td>
                                <td className="p-4 sm:px-6 font-bold text-foreground">₹1,15,000 / term</td>
                                <td className="p-4 sm:px-6">Payable at the beginning of each semester</td>
                            </tr>
                            <tr className="bg-[#f6c804]/5 font-bold text-foreground">
                                <td className="p-4 sm:px-6">Total 4-Year B.Tech Tuition</td>
                                <td className="p-4 sm:px-6">Full 4-Year Program</td>
                                <td className="p-4 sm:px-6 text-[#f6c804] text-base">₹10,05,000</td>
                                <td className="p-4 sm:px-6">Combined academic tuition for 8 semesters</td>
                            </tr>
                            <tr className="hover:bg-muted/40 transition-colors">
                                <td className="p-4 sm:px-6 font-semibold text-foreground">Hostel Accommodation Fee</td>
                                <td className="p-4 sm:px-6">Per Year (Optional)</td>
                                <td className="p-4 sm:px-6">₹70,000 – ₹90,000</td>
                                <td className="p-4 sm:px-6">Separate boys & girls hostels with Wi-Fi & security</td>
                            </tr>
                            <tr className="hover:bg-muted/40 transition-colors">
                                <td className="p-4 sm:px-6 font-semibold text-foreground">Mess & Fooding Charges</td>
                                <td className="p-4 sm:px-6">Per Year (Optional)</td>
                                <td className="p-4 sm:px-6">₹48,000 – ₹55,000</td>
                                <td className="p-4 sm:px-6">Includes breakfast, lunch, evening snacks & dinner</td>
                            </tr>
                            <tr className="hover:bg-muted/40 transition-colors">
                                <td className="p-4 sm:px-6 font-semibold text-foreground">Caution Deposit (Refundable)</td>
                                <td className="p-4 sm:px-6">One-time</td>
                                <td className="p-4 sm:px-6">₹20,000</td>
                                <td className="p-4 sm:px-6">Refunded at course completion after clearance</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </section>

            {/* Admission Routes Comparison */}
            <section className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8 bg-muted/20 border-y border-border">
                <div className="text-center max-w-3xl mx-auto space-y-2">
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-foreground">
                        Compare Admission Routes at IEM Kolkata
                    </h2>
                    <p className="text-sm text-muted-foreground">
                        Understand which application pathway matches your marks, rank, and preferred branch.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Route 1: WBJEE */}
                    <div className="p-6 rounded-2xl border border-border bg-card space-y-4">
                        <div className="inline-flex px-3 py-1 rounded-full text-xs font-bold bg-blue-500/10 text-blue-500">
                            Route 1: State e-Counselling
                        </div>
                        <h3 className="text-lg font-bold text-foreground">WBJEE Centralized Quota</h3>
                        <p className="text-xs text-muted-foreground leading-relaxed">
                            Approximately 80%–85% of total B.Tech seats are allotted through WBJEE General Merit Rank (GMR).
                        </p>
                        <ul className="space-y-2 text-xs text-muted-foreground pt-2">
                            <li className="flex items-start gap-2">
                                <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                                <span>CSE Cutoff: Rank 1,800 – 4,800</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                                <span>Eligibility: 45% in 10+2 PCM</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                                <span>TFW (Tuition Fee Waiver) applicable</span>
                            </li>
                        </ul>
                    </div>

                    {/* Route 2: IEMJEE */}
                    <div className="p-6 rounded-2xl border border-border bg-card space-y-4">
                        <div className="inline-flex px-3 py-1 rounded-full text-xs font-bold bg-[#f6c804]/10 text-[#f6c804]">
                            Route 2: Institutional Entrance
                        </div>
                        <h3 className="text-lg font-bold text-foreground">IEMJEE Group Exam</h3>
                        <p className="text-xs text-muted-foreground leading-relaxed">
                            Free computer-based online / offline exam conducted by IEM Group across 24 regional centers.
                        </p>
                        <ul className="space-y-2 text-xs text-muted-foreground pt-2">
                            <li className="flex items-start gap-2">
                                <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                                <span>No exam or application fee</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                                <span>Valid for Salt Lake, New Town & Jaipur</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                                <span>Multi-phase online slots available</span>
                            </li>
                        </ul>
                    </div>

                    {/* Route 3: Direct Management Quota */}
                    <div className="p-6 rounded-2xl border-2 border-[#f6c804] bg-card space-y-4 shadow-md relative">
                        <div className="inline-flex px-3 py-1 rounded-full text-xs font-bold bg-[#f6c804] text-black">
                            Route 3: Recommended for Confirmed Seats
                        </div>
                        <h3 className="text-lg font-bold text-foreground">Direct Management Quota</h3>
                        <p className="text-xs text-muted-foreground leading-relaxed">
                            Institutional quota seats allocated based on 10+2 PCM merit (60%+) and entrance examination scores.
                        </p>
                        <ul className="space-y-2 text-xs text-muted-foreground pt-2">
                            <li className="flex items-start gap-2">
                                <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                                <span>Guaranteed branch reservation early</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                                <span>Standard ₹10.05 L course fee (No donation)</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                                <span>1-on-1 Sector V in-person counselling</span>
                            </li>
                        </ul>
                    </div>
                </div>
            </section>

            {/* Step by Step Verification Procedure */}
            <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-10">
                <div className="text-center max-w-3xl mx-auto space-y-2">
                    <span className="text-xs font-bold text-[#f6c804] uppercase tracking-wider">
                        Transparent Step-by-Step
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-foreground">
                        How Direct Admission Works at Akash Talks
                    </h2>
                    <p className="text-sm text-muted-foreground">
                        We safeguard students and parents by following strict legal and institutional protocols.
                    </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    <div className="p-6 rounded-2xl border border-border bg-card space-y-3 relative">
                        <div className="h-10 w-10 rounded-xl bg-[#f6c804]/20 text-[#f6c804] font-black text-base flex items-center justify-center">
                            01
                        </div>
                        <h3 className="font-bold text-base text-foreground">Profile Screening</h3>
                        <p className="text-xs text-muted-foreground leading-relaxed">
                            Submit your 10th and 12th marksheet along with entrance rank. We verify eligibility for your target branch.
                        </p>
                    </div>

                    <div className="p-6 rounded-2xl border border-border bg-card space-y-3 relative">
                        <div className="h-10 w-10 rounded-xl bg-[#f6c804]/20 text-[#f6c804] font-black text-base flex items-center justify-center">
                            02
                        </div>
                        <h3 className="font-bold text-base text-foreground">Campus Counselling</h3>
                        <p className="text-xs text-muted-foreground leading-relaxed">
                            Visit our Sector V counselling office or join via phone to review seat availability, branch curriculum, and fee schedules.
                        </p>
                    </div>

                    <div className="p-6 rounded-2xl border border-border bg-card space-y-3 relative">
                        <div className="h-10 w-10 rounded-xl bg-[#f6c804]/20 text-[#f6c804] font-black text-base flex items-center justify-center">
                            03
                        </div>
                        <h3 className="font-bold text-base text-foreground">Provisional Allotment</h3>
                        <p className="text-xs text-muted-foreground leading-relaxed">
                            Receive a written provisional seat allotment letter on official letterhead stating student name, course, batch, and fee.
                        </p>
                    </div>

                    <div className="p-6 rounded-2xl border border-border bg-card space-y-3 relative">
                        <div className="h-10 w-10 rounded-xl bg-emerald-500/20 text-emerald-500 font-black text-base flex items-center justify-center">
                            04
                        </div>
                        <h3 className="font-bold text-base text-foreground">Official Bank Remittance</h3>
                        <p className="text-xs text-muted-foreground leading-relaxed">
                            Tuition fees are remitted directly to the college account via Demand Draft / RTGS. Retain counter-signed receipts.
                        </p>
                    </div>
                </div>
            </section>

            {/* Anti-Scam Precautions */}
            <section className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
                <div className="rounded-3xl border border-amber-500/30 bg-amber-500/5 p-6 sm:p-10 space-y-4">
                    <div className="flex items-center gap-2 text-amber-500 font-bold text-base sm:text-lg">
                        <AlertCircle className="h-6 w-6" /> Crucial Warning for Engineering Aspirants & Parents
                    </div>
                    <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                        Every admission season, unauthorized agents mislead students by guaranteeing seats for cash or promising non-existent campuses. Keep these facts in mind:
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 text-xs text-muted-foreground">
                        <div className="p-4 rounded-xl bg-background/80 border border-border space-y-1">
                            <span className="font-bold text-foreground block">❌ Never Pay Cash Donations</span>
                            <span>IEM does not accept cash donations. All genuine fees must be paid to the official institution bank account with a receipt.</span>
                        </div>
                        <div className="p-4 rounded-xl bg-background/80 border border-border space-y-1">
                            <span className="font-bold text-foreground block">❌ Never Surrender Original Docs</span>
                            <span>Original marksheets are inspected during reporting and returned. Never hand over original documents to an agent.</span>
                        </div>
                        <div className="p-4 rounded-xl bg-background/80 border border-border space-y-1">
                            <span className="font-bold text-foreground block">❌ Verify Real Teaching Campuses</span>
                            <span>IEM teaching campuses are in Salt Lake (Sector V), New Town, and Jaipur. Cities like Bankura or Siliguri are only exam venues.</span>
                        </div>
                    </div>
                </div>
            </section>

            {/* Interactive FAQs Accordion */}
            <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto space-y-8">
                <div className="text-center space-y-2">
                    <span className="text-xs font-bold text-[#f6c804] uppercase tracking-wider">
                        Got Questions?
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-foreground">
                        Frequently Asked Questions on IEM Admission
                    </h2>
                </div>

                <div className="space-y-3">
                    {FAQS.map((faq, idx) => (
                        <div
                            key={idx}
                            className="rounded-2xl border border-border bg-card overflow-hidden transition-colors"
                        >
                            <button
                                type="button"
                                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                                className="w-full p-5 text-left flex items-center justify-between gap-4 font-semibold text-sm sm:text-base text-foreground"
                            >
                                <span>{faq.q}</span>
                                <ChevronDown className={`h-5 w-5 text-muted-foreground shrink-0 transition-transform ${openFaq === idx ? 'rotate-180 text-[#f6c804]' : ''}`} />
                            </button>
                            {openFaq === idx && (
                                <div className="px-5 pb-5 text-xs sm:text-sm text-muted-foreground leading-relaxed border-t border-border/50 pt-3">
                                    {faq.a}
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </section>

            {/* Mobile Fixed CTA Bar */}
            <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#020617]/95 backdrop-blur-md border-t border-zinc-800 p-3 flex items-center gap-3">
                <a
                    href="tel:+919874878782"
                    className="flex-1 py-3 rounded-xl bg-foreground text-background font-bold text-xs flex items-center justify-center gap-1.5 shadow"
                >
                    <Phone className="h-3.5 w-3.5 text-[#f6c804]" /> Call Now
                </a>
                <a
                    href="https://wa.me/919874878782?text=Hi%20Akash%20Talks%20Team%2C%20I%20want%20IEM%20Kolkata%20Direct%20Admission%20details."
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 py-3 rounded-xl bg-emerald-600 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow"
                >
                    <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
                </a>
            </div>
        </div>
    );
}

