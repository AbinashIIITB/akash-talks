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
import { CmsIcon } from '@/components/cms/CmsIcon';
import { admissionsDefaults, type AdmissionsContent } from '@/content/cms/admissions.defaults';
import { trackConversion } from '@/lib/gtag';
import { getStoredUtm } from '@/lib/utm';
import { validateIndianMobile } from '@/lib/validation';
import { useSiteContent } from '@/components/cms/SiteContentProvider';

const KNOWN = {
    sparkles: Sparkles, "shield-check": ShieldCheck, "check-circle-2": CheckCircle2, "graduation-cap": GraduationCap,
    phone: Phone, "message-circle": MessageCircle, mail: Mail, user: User, "building-2": Building2, "map-pin": MapPin,
    "arrow-right": ArrowRight, clock: Clock, star: Star, award: Award, calculator: Calculator, "help-circle": HelpCircle,
};
const STAT_TONE = { foreground: "text-foreground", yellow: "text-[#f6c804]", emerald: "text-emerald-500" } as const;

export function AdmissionsClient({ content = admissionsDefaults }: { content?: AdmissionsContent }) {
    const { topBar, hero, form, fees, routes, steps, faq, mobileBar } = content;
    const [formData, setFormData] = useState({
        fullName: '',
        phone: '',
        email: '',
        selectedCampus: form.campuses[0]?.name ?? '',
        selectedCourse: form.courses[0] ?? '',
        entranceStatus: form.statuses[0] ?? '',
        city: '',
    });

    const { forms } = useSiteContent();
    const phoneErrors = forms.phoneErrors;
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
            const check = validateIndianMobile(val, phoneErrors);
            if (!check.isValid) {
                setPhoneError(check.error || form.phoneInvalidLive);
            } else {
                setPhoneError('');
            }
        } else if (phoneError) {
            setPhoneError('');
        }
    };

    const handlePhoneBlur = () => {
        if (!formData.phone.trim()) {
            setPhoneError(form.phoneRequired);
            return;
        }
        const check = validateIndianMobile(formData.phone, phoneErrors);
        if (!check.isValid) {
            setPhoneError(check.error || form.phoneInvalid);
        } else {
            setPhoneError('');
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitError('');

        // Strict Phone Validation before sending
        const phoneCheck = validateIndianMobile(formData.phone, phoneErrors);
        if (!phoneCheck.isValid) {
            setPhoneError(phoneCheck.error || form.phoneInvalid);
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
                `Lead Source: Dedicated Admissions Ad Page`,
            ].filter(Boolean).join('\n');

            const payload = {
                firstName,
                lastName,
                phone: phoneCheck.cleanPhone || formData.phone,
                email: formData.email,
                message,
                leadType: 'Admissions Landing Page',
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
                throw new Error(result.error || form.submitFailed);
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
            setSubmitError(err instanceof Error ? err.message : form.submitError);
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
                        <span className="font-medium text-white">{topBar.boldText}</span>
                        <span>{topBar.text}</span>
                    </div>
                    <div className="flex items-center gap-4 text-xs font-semibold">
                        <a href={topBar.phoneHref} className="text-[#f6c804] hover:underline flex items-center gap-1">
                            <Phone className="h-3.5 w-3.5" /> {topBar.phoneLabel}
                        </a>
                        <span className="text-zinc-600">|</span>
                        <span className="text-emerald-400">{topBar.callbackText}</span>
                    </div>
                </div>
            </div>

            {/* Hero & Lead Form Grid */}
            <section className="relative overflow-hidden pt-8 pb-16 lg:py-16 px-4 sm:px-6 lg:px-8 border-b border-border bg-gradient-to-b from-card/80 to-background">
                <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">

                    {/* Left Column: Value Proposition & Proof */}
                    <div className="lg:col-span-7 space-y-6">
                        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#f6c804]/10 border border-[#f6c804]/30 text-[#f6c804] text-xs font-bold tracking-wide uppercase">
                            <CmsIcon name={hero.badgeIcon} known={KNOWN} className="h-3.5 w-3.5" /> {hero.badge}
                        </div>

                        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-foreground tracking-tight leading-tight">
                            {hero.titleLine1} <br className="hidden sm:inline" />
                            <span className="text-[#f6c804]">{hero.titleHighlight}</span> {hero.titleRest}
                        </h1>

                        <p className="text-muted-foreground text-base sm:text-lg leading-relaxed">
                            {hero.description}
                        </p>
                        <Link href="/iem/exams/iemjee" className="inline-flex items-center gap-2 text-sm font-semibold text-foreground underline underline-offset-4">
                            IEMJEE 2027 B.Tech admission guide <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </Link>

                        {/* Trust Highlights Grid */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                            {hero.stats.map((stat, i) => (
                                <div key={i} className="p-3.5 rounded-2xl bg-card border border-border space-y-1 shadow-sm">
                                    <span className={`text-xl font-bold ${STAT_TONE[stat.tone] ?? STAT_TONE.foreground} block`}>{stat.value}</span>
                                    <span className="text-xs text-muted-foreground leading-tight block">{stat.label}</span>
                                </div>
                            ))}
                        </div>

                        {/* Why Apply Through Akash Talks */}
                        <div className="rounded-2xl border border-border/80 bg-card/60 p-5 space-y-3">
                            <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
                                <CmsIcon name={hero.trustIcon} known={KNOWN} className="h-4 w-4 text-emerald-500" />
                                {hero.trustTitle}
                            </h3>
                            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-muted-foreground">
                                {hero.trustItems.map((item, i) => (
                                    <li key={i} className="flex items-center gap-2">
                                        <CmsIcon name={hero.trustItemIcon} known={KNOWN} className="h-4 w-4 text-emerald-500 shrink-0" />
                                        <span>{item}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        {/* Direct Call / WhatsApp Quick Actions */}
                        <div className="pt-2 flex flex-wrap items-center gap-4">
                            <a
                                href={hero.callHref}
                                className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-foreground text-background text-xs sm:text-sm font-bold hover:bg-foreground/90 transition-all shadow-md"
                            >
                                <Phone className="h-4 w-4 text-[#f6c804]" /> {hero.callLabel}
                            </a>
                            <a
                                href={hero.whatsappHref}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-emerald-600 text-white text-xs sm:text-sm font-bold hover:bg-emerald-500 transition-all shadow-md"
                            >
                                <MessageCircle className="h-4 w-4" /> {hero.whatsappLabel}
                            </a>
                        </div>
                    </div>

                    {/* Right Column: High-Converting Lead Form */}
                    <div className="lg:col-span-5">
                        <div className="relative rounded-3xl border-2 border-[#f6c804]/40 bg-[#0f172a] text-white p-6 sm:p-8 shadow-2xl">
                            <div className="absolute -top-3.5 right-6 bg-[#f6c804] text-black text-xs font-black px-3.5 py-1 rounded-full uppercase tracking-wider shadow">
                                {form.ribbon}
                            </div>

                            <div className="mb-5 space-y-1">
                                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                                    <CmsIcon name={form.titleIcon} known={KNOWN} className="h-5 w-5 text-[#f6c804]" /> {form.title}
                                </h2>
                                <p className="text-xs text-zinc-400">
                                    {form.note}
                                </p>
                            </div>

                            <form data-form="iem_admission_lead" onSubmit={handleSubmit} className="space-y-3.5">
                                {/* Full Name */}
                                <div className="space-y-1">
                                    <label className="text-xs font-semibold text-zinc-300 flex items-center gap-1.5">
                                        <User className="h-3.5 w-3.5 text-[#f6c804]" /> {form.fullNameLabel}
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        placeholder={form.fullNamePlaceholder}
                                        value={formData.fullName}
                                        onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                                        className="w-full h-11 px-3.5 rounded-xl bg-zinc-900 border border-zinc-700 text-white text-sm placeholder:text-zinc-500 focus:border-[#f6c804] focus:ring-1 focus:ring-[#f6c804] outline-none transition-all"
                                    />
                                </div>

                                {/* Phone with Indian Validation */}
                                <div className="space-y-1">
                                    <label className="text-xs font-semibold text-zinc-300 flex items-center justify-between">
                                        <span className="flex items-center gap-1.5">
                                            <Phone className="h-3.5 w-3.5 text-[#f6c804]" /> {form.phoneLabel}
                                        </span>
                                        <span className="text-[11px] text-zinc-400">{form.phoneHint}</span>
                                    </label>
                                    <div className="relative">
                                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-zinc-400 select-none">
                                            {form.phonePrefix}
                                        </span>
                                        <input
                                            type="tel"
                                            required
                                            maxLength={14}
                                            placeholder={form.phonePlaceholder}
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
                                        <Mail className="h-3.5 w-3.5 text-[#f6c804]" /> {form.emailLabel}
                                    </label>
                                    <input
                                        type="email"
                                        required
                                        placeholder={form.emailPlaceholder}
                                        value={formData.email}
                                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                        className="w-full h-11 px-3.5 rounded-xl bg-zinc-900 border border-zinc-700 text-white text-sm placeholder:text-zinc-500 focus:border-[#f6c804] focus:ring-1 focus:ring-[#f6c804] outline-none transition-all"
                                    />
                                </div>

                                {/* Preferred Campus */}
                                <div className="space-y-1">
                                    <label className="text-xs font-semibold text-zinc-300 flex items-center gap-1.5">
                                        <Building2 className="h-3.5 w-3.5 text-[#f6c804]" /> {form.campusLabel}
                                    </label>
                                    <div className="relative">
                                        <select
                                            value={formData.selectedCampus}
                                            onChange={(e) => setFormData({ ...formData, selectedCampus: e.target.value })}
                                            className="w-full h-11 px-3.5 pr-8 rounded-xl bg-zinc-900 border border-zinc-700 text-white text-xs sm:text-sm focus:border-[#f6c804] focus:ring-1 focus:ring-[#f6c804] outline-none transition-all appearance-none cursor-pointer"
                                        >
                                            {form.campuses.map((c, i) => (
                                                <option key={c.id || i} value={c.name} className="bg-zinc-900 text-white">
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
                                        <GraduationCap className="h-3.5 w-3.5 text-[#f6c804]" /> {form.courseLabel}
                                    </label>
                                    <div className="relative">
                                        <select
                                            value={formData.selectedCourse}
                                            onChange={(e) => setFormData({ ...formData, selectedCourse: e.target.value })}
                                            className="w-full h-11 px-3.5 pr-8 rounded-xl bg-zinc-900 border border-zinc-700 text-white text-xs sm:text-sm focus:border-[#f6c804] focus:ring-1 focus:ring-[#f6c804] outline-none transition-all appearance-none cursor-pointer"
                                        >
                                            {form.courses.map((course) => (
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
                                        <label className="text-xs font-semibold text-zinc-300">{form.statusLabel}</label>
                                        <div className="relative">
                                            <select
                                                value={formData.entranceStatus}
                                                onChange={(e) => setFormData({ ...formData, entranceStatus: e.target.value })}
                                                className="w-full h-11 px-3 pr-7 rounded-xl bg-zinc-900 border border-zinc-700 text-white text-xs focus:border-[#f6c804] focus:ring-1 focus:ring-[#f6c804] outline-none transition-all appearance-none cursor-pointer"
                                            >
                                                {form.statuses.map((s) => (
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
                                            <MapPin className="h-3 w-3 text-[#f6c804]" /> {form.cityLabel}
                                        </label>
                                        <input
                                            type="text"
                                            placeholder={form.cityPlaceholder}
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
                                            <Loader2 className="h-5 w-5 animate-spin" /> {form.submittingLabel}
                                        </span>
                                    ) : (
                                        <span className="flex items-center justify-center gap-2">
                                            {form.submitLabel} <ArrowRight className="h-4 w-4" />
                                        </span>
                                    )}
                                </Button>

                                <p className="text-[11px] text-zinc-500 text-center pt-1">
                                    {form.privacyNote}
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
                        {fees.eyebrow}
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-foreground">
                        {fees.title}
                    </h2>
                    <p className="text-sm text-muted-foreground">
                        {fees.subtitle}
                    </p>
                </div>

                <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-sm">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-muted text-foreground text-xs uppercase font-bold tracking-wider border-b border-border">
                            <tr>
                                <th scope="col" className="p-4 sm:px-6">{fees.headers[0]}</th>
                                <th scope="col" className="p-4 sm:px-6">{fees.headers[1]}</th>
                                <th scope="col" className="p-4 sm:px-6">{fees.headers[2]}</th>
                                <th scope="col" className="p-4 sm:px-6">{fees.headers[3]}</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border text-muted-foreground text-xs sm:text-sm">
                            {fees.rows.map((row, i) => row.emphasis ? (
                                <tr key={i} className="bg-[#f6c804]/5 font-bold text-foreground">
                                    <td className="p-4 sm:px-6">{row.component}</td>
                                    <td className="p-4 sm:px-6">{row.frequency}</td>
                                    <td className="p-4 sm:px-6 text-[#f6c804] text-base">{row.amount}</td>
                                    <td className="p-4 sm:px-6">{row.remarks}</td>
                                </tr>
                            ) : (
                                <tr key={i} className="hover:bg-muted/40 transition-colors">
                                    <td className="p-4 sm:px-6 font-semibold text-foreground">{row.component}</td>
                                    <td className="p-4 sm:px-6">{row.frequency}</td>
                                    <td className={`p-4 sm:px-6${row.boldAmount ? ' font-bold text-foreground' : ''}`}>{row.amount}</td>
                                    <td className="p-4 sm:px-6">{row.remarks}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>

            {/* Admission Routes Comparison */}
            <section className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8 bg-muted/20 border-y border-border">
                <div className="text-center max-w-3xl mx-auto space-y-2">
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-foreground">
                        {routes.title}
                    </h2>
                    <p className="text-sm text-muted-foreground">
                        {routes.subtitle}
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {routes.items.map((route, i) => (
                        <div key={i} className={route.featured ? "p-6 rounded-2xl border-2 border-[#f6c804] bg-card space-y-4 shadow-md relative" : "p-6 rounded-2xl border border-border bg-card space-y-4"}>
                            <div className={`inline-flex px-3 py-1 rounded-full text-xs font-bold ${route.featured ? "bg-[#f6c804] text-black" : route.badgeTone === "blue" ? "bg-blue-500/10 text-blue-500" : "bg-[#f6c804]/10 text-[#f6c804]"}`}>
                                {route.badge}
                            </div>
                            <h3 className="text-lg font-bold text-foreground">{route.title}</h3>
                            <p className="text-xs text-muted-foreground leading-relaxed">
                                {route.description}
                            </p>
                            <ul className="space-y-2 text-xs text-muted-foreground pt-2">
                                {route.points.map((point, k) => (
                                    <li key={k} className="flex items-start gap-2">
                                        <CmsIcon name={routes.bulletIcon} known={KNOWN} className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                                        <span>{point}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>
            </section>

            {/* Step by Step Verification Procedure */}
            <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-10">
                <div className="text-center max-w-3xl mx-auto space-y-2">
                    <span className="text-xs font-bold text-[#f6c804] uppercase tracking-wider">
                        {steps.eyebrow}
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-foreground">
                        {steps.title}
                    </h2>
                    <p className="text-sm text-muted-foreground">
                        {steps.subtitle}
                    </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {steps.items.map((step, i) => (
                        <div key={i} className="p-6 rounded-2xl border border-border bg-card space-y-3 relative">
                            <div className={`h-10 w-10 rounded-xl ${step.accent === "emerald" ? "bg-emerald-500/20 text-emerald-500" : "bg-[#f6c804]/20 text-[#f6c804]"} font-black text-base flex items-center justify-center`}>
                                {String(i + 1).padStart(2, "0")}
                            </div>
                            <h3 className="font-bold text-base text-foreground">{step.title}</h3>
                            <p className="text-xs text-muted-foreground leading-relaxed">
                                {step.description}
                            </p>
                        </div>
                    ))}
                </div>
            </section>

            {/* Interactive FAQs Accordion */}
            <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto space-y-8">
                <div className="text-center space-y-2">
                    <span className="text-xs font-bold text-[#f6c804] uppercase tracking-wider">
                        {faq.eyebrow}
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-foreground">
                        {faq.title}
                    </h2>
                </div>

                <div className="space-y-3">
                    {faq.items.map((item, idx) => (
                        <div
                            key={idx}
                            className="rounded-2xl border border-border bg-card overflow-hidden transition-colors"
                        >
                            <button
                                type="button"
                                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                                className="w-full p-5 text-left flex items-center justify-between gap-4 font-semibold text-sm sm:text-base text-foreground"
                            >
                                <span>{item.q}</span>
                                <ChevronDown className={`h-5 w-5 text-muted-foreground shrink-0 transition-transform ${openFaq === idx ? 'rotate-180 text-[#f6c804]' : ''}`} />
                            </button>
                            {openFaq === idx && (
                                <div className="px-5 pb-5 text-xs sm:text-sm text-muted-foreground leading-relaxed border-t border-border/50 pt-3">
                                    {item.a}
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </section>

            {/* Mobile Fixed CTA Bar */}
            <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#020617]/95 backdrop-blur-md border-t border-zinc-800 p-3 flex items-center gap-3">
                <a
                    href={mobileBar.callHref}
                    className="flex-1 py-3 rounded-xl bg-foreground text-background font-bold text-xs flex items-center justify-center gap-1.5 shadow"
                >
                    <Phone className="h-3.5 w-3.5 text-[#f6c804]" /> {mobileBar.callLabel}
                </a>
                <a
                    href={mobileBar.whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 py-3 rounded-xl bg-emerald-600 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow"
                >
                    <MessageCircle className="h-3.5 w-3.5" /> {mobileBar.whatsappLabel}
                </a>
            </div>
        </div>
    );
}

