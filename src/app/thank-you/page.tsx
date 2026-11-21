import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, Phone, MessageCircle, Clock, MapPin, ArrowRight, ShieldCheck, Calculator, GraduationCap, Home, BookOpen } from "lucide-react";
import { companyInfo } from "@/lib/data";
import { CmsIcon } from "@/components/cms/CmsIcon";
import { getContents } from "@/lib/cms/content";
import { followCompanyPhone } from "@/lib/cms/site-helpers";
import { overlaySeo, seoOverrides } from "@/content/cms/p2a-helpers";
import { THANK_YOU_SEO } from "@/content/cms/page-seo";
import type { ThankYouContent, Tone } from "@/content/cms/thank-you.defaults";
import { ThankYouTracker } from "./ThankYouTracker";

export const dynamic = 'force-dynamic';

const KNOWN = {
    "check-circle-2": CheckCircle2, phone: Phone, "message-circle": MessageCircle, clock: Clock, "map-pin": MapPin,
    "arrow-right": ArrowRight, "shield-check": ShieldCheck, calculator: Calculator, "graduation-cap": GraduationCap,
    home: Home, "book-open": BookOpen,
};

const TONE: Record<Tone, string> = {
    blue: "bg-blue-500/10 text-blue-500",
    yellow: "bg-[#f6c804]/10 text-[#f6c804]",
    emerald: "bg-emerald-500/10 text-emerald-500",
    purple: "bg-purple-500/10 text-purple-500",
};

const baseMetadata: Metadata = {
    title: THANK_YOU_SEO.title,
    description: THANK_YOU_SEO.description,
    robots: {
        index: false,
        follow: false,
    },
};

export async function generateMetadata(): Promise<Metadata> {
    const { "thank-you": doc } = await getContents(["thank-you"]);
    // The thank-you page always stays noindex/nofollow: robots from the admin SEO block is ignored.
    const { robots: _ignored, ...seo } = (doc as ThankYouContent).seo ?? {};
    void _ignored;
    return overlaySeo(baseMetadata, seoOverrides(seo, THANK_YOU_SEO));
}

export default async function ThankYouPage() {
    const docs = await getContents(["thank-you", "site"]);
    const siteCompany = (docs.site as { company?: { address?: { full?: string }; phones?: string[] } } | undefined)?.company;
    const c = followCompanyPhone(docs["thank-you"] as ThankYouContent, siteCompany?.phones?.[0]);
    const addressFull = siteCompany?.address?.full ?? companyInfo.address.full;
    const { hero, next, visit, timing, resources, back } = c;
    return (
        <div className="min-h-screen bg-background pt-24 pb-16 px-4 sm:px-6 lg:px-8">
            <ThankYouTracker pageTitle={c.tracking.pageTitle} />
            <div className="max-w-4xl mx-auto space-y-12">
                {/* Hero Confirmation Card */}
                <div className="relative overflow-hidden rounded-3xl border border-border bg-card p-8 md:p-12 text-center shadow-xl">
                    <div className="absolute -top-24 -right-24 h-48 w-48 rounded-full bg-[#f6c804]/10 blur-3xl pointer-events-none" />
                    <div className="absolute -bottom-24 -left-24 h-48 w-48 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />

                    <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-500 mb-6 ring-8 ring-emerald-500/10 animate-in zoom-in-50 duration-500">
                        <CmsIcon name={hero.icon} known={KNOWN} className="h-10 w-10" />
                    </div>

                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 mb-4">
                        <CmsIcon name={hero.badgeIcon} known={KNOWN} className="h-3.5 w-3.5" /> {hero.badge}
                    </span>

                    <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-foreground mb-4">
                        {hero.title}
                    </h1>

                    <p className="max-w-2xl mx-auto text-muted-foreground text-base md:text-lg leading-relaxed">
                        {hero.bodyBefore}<strong className="text-foreground">{hero.bodyBold}</strong>{hero.bodyAfter}
                    </p>

                    {/* Immediate Contact Options */}
                    <div className="mt-8 pt-8 border-t border-border/60 flex flex-col sm:flex-row items-center justify-center gap-4">
                        <a
                            href={hero.callHref}
                            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#f6c804] text-black font-bold text-sm hover:bg-[#e5b703] transition-all shadow-md hover:shadow-lg"
                        >
                            <CmsIcon name={hero.callIcon} known={KNOWN} className="h-4 w-4" /> {hero.callLabel}
                        </a>
                        <a
                            href={hero.whatsappHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-emerald-600 text-white font-bold text-sm hover:bg-emerald-500 transition-all shadow-md hover:shadow-lg"
                        >
                            <CmsIcon name={hero.whatsappIcon} known={KNOWN} className="h-4 w-4" /> {hero.whatsappLabel}
                        </a>
                    </div>
                </div>

                {/* What Happens Next Section */}
                <div className="rounded-3xl border border-border bg-card/60 p-8 md:p-10">
                    <h2 className="text-xl md:text-2xl font-bold mb-2 flex items-center gap-2">
                        <CmsIcon name={next.icon} known={KNOWN} className="h-6 w-6 text-[#f6c804]" /> {next.title}
                    </h2>
                    <p className="text-sm text-muted-foreground mb-8">
                        {next.intro}
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {next.steps.map((step, i) => (
                            <div key={i} className="p-6 rounded-2xl bg-background border border-border/70 space-y-3 relative">
                                <div className={`h-8 w-8 rounded-full ${step.accent === "emerald" ? "bg-emerald-500/20 text-emerald-500" : "bg-[#f6c804]/20 text-[#f6c804]"} font-bold text-sm flex items-center justify-center`}>
                                    {i + 1}
                                </div>
                                <h3 className="font-semibold text-base text-foreground">{step.title}</h3>
                                <p className="text-xs text-muted-foreground leading-relaxed">
                                    {step.description}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Office & Timing Details */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="p-6 rounded-2xl border border-border bg-card space-y-3">
                        <div className="flex items-center gap-2 text-foreground font-semibold">
                            <CmsIcon name={visit.icon} known={KNOWN} className="h-5 w-5 text-[#f6c804]" /> {visit.title}
                        </div>
                        <p className="text-xs text-muted-foreground leading-relaxed">
                            {visit.useCompanyAddress || !visit.address ? addressFull : visit.address}
                        </p>
                        <p className="text-xs text-muted-foreground">
                            {visit.note}
                        </p>
                    </div>

                    <div className="p-6 rounded-2xl border border-border bg-card space-y-3">
                        <div className="flex items-center gap-2 text-foreground font-semibold">
                            <CmsIcon name={timing.icon} known={KNOWN} className="h-5 w-5 text-[#f6c804]" /> {timing.title}
                        </div>
                        <p className="text-xs text-muted-foreground leading-relaxed">
                            {timing.linePrefix}<strong>{timing.lineBold}</strong>
                        </p>
                        <p className="text-xs text-muted-foreground">
                            {timing.note}
                        </p>
                    </div>
                </div>

                {/* Helpful Resources While Waiting */}
                <div className="space-y-4">
                    <h2 className="text-xl font-bold">{resources.title}</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        {resources.items.map((item, i) => (
                            <Link
                                key={i}
                                href={item.href}
                                className="block p-5 rounded-2xl border border-border bg-card hover:border-[#f6c804] hover:shadow-md transition-all group"
                            >
                                <div className={`h-9 w-9 rounded-xl ${TONE[item.tone] ?? TONE.yellow} flex items-center justify-center mb-3`}>
                                    <CmsIcon name={item.icon} known={KNOWN} className="h-5 w-5" />
                                </div>
                                <h3 className="font-semibold text-sm group-hover:text-[#f6c804] transition-colors mb-1">
                                    {item.title}
                                </h3>
                                <p className="text-xs text-muted-foreground line-clamp-2">
                                    {item.description}
                                </p>
                                <span className="text-xs text-[#f6c804] font-medium mt-3 inline-flex items-center gap-1">
                                    {item.cta} <CmsIcon name={resources.ctaIcon} known={KNOWN} className="h-3 w-3" />
                                </span>
                            </Link>
                        ))}
                    </div>
                </div>

                {/* Back to Home Button */}
                <div className="text-center pt-4">
                    <Link
                        href={back.href}
                        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors font-medium"
                    >
                        <CmsIcon name={back.icon} known={KNOWN} className="h-4 w-4" /> {back.label}
                    </Link>
                </div>
            </div>
        </div>
    );
}
