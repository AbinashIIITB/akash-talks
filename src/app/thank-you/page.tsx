import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, Phone, MessageCircle, Clock, MapPin, ArrowRight, ShieldCheck, Calculator, GraduationCap, Home, BookOpen } from "lucide-react";
import { companyInfo } from "@/lib/data";
import { ThankYouTracker } from "./ThankYouTracker";

export const metadata: Metadata = {
    title: "Thank You | Enquiry Received | Akash Talks",
    description: "Thank you for contacting Akash Talks. Our senior admission counsellor will review your profile and reach out to you shortly.",
    robots: {
        index: false,
        follow: false,
    },
};

export default function ThankYouPage() {
    return (
        <div className="min-h-screen bg-background pt-24 pb-16 px-4 sm:px-6 lg:px-8">
            <ThankYouTracker />
            <div className="max-w-4xl mx-auto space-y-12">
                {/* Hero Confirmation Card */}
                <div className="relative overflow-hidden rounded-3xl border border-border bg-card p-8 md:p-12 text-center shadow-xl">
                    <div className="absolute -top-24 -right-24 h-48 w-48 rounded-full bg-[#f6c804]/10 blur-3xl pointer-events-none" />
                    <div className="absolute -bottom-24 -left-24 h-48 w-48 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />

                    <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-500 mb-6 ring-8 ring-emerald-500/10 animate-in zoom-in-50 duration-500">
                        <CheckCircle2 className="h-10 w-10" />
                    </div>

                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 mb-4">
                        <ShieldCheck className="h-3.5 w-3.5" /> Enquiry Successfully Received
                    </span>

                    <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-foreground mb-4">
                        Thank You! Your Details Are Safe With Us.
                    </h1>

                    <p className="max-w-2xl mx-auto text-muted-foreground text-base md:text-lg leading-relaxed">
                        We have successfully registered your enquiry. Our senior admission counsellor will review your academic background, exam rank, and branch preferences and connect with you within <strong className="text-foreground">15–30 minutes</strong> during working hours.
                    </p>

                    {/* Immediate Contact Options */}
                    <div className="mt-8 pt-8 border-t border-border/60 flex flex-col sm:flex-row items-center justify-center gap-4">
                        <a
                            href="tel:+919874878782"
                            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#f6c804] text-black font-bold text-sm hover:bg-[#e5b703] transition-all shadow-md hover:shadow-lg"
                        >
                            <Phone className="h-4 w-4" /> Call Counsellor Now: +91 98748 78782
                        </a>
                        <a
                            href="https://wa.me/919874878782?text=Hi%20Akash%20Talks%20Team%2C%20I%20just%20submitted%20an%20admission%20enquiry%20on%20your%20website%20and%20would%20like%20immediate%20counselling%20guidance."
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-emerald-600 text-white font-bold text-sm hover:bg-emerald-500 transition-all shadow-md hover:shadow-lg"
                        >
                            <MessageCircle className="h-4 w-4" /> Chat on WhatsApp
                        </a>
                    </div>
                </div>

                {/* What Happens Next Section */}
                <div className="rounded-3xl border border-border bg-card/60 p-8 md:p-10">
                    <h2 className="text-xl md:text-2xl font-bold mb-2 flex items-center gap-2">
                        <Clock className="h-6 w-6 text-[#f6c804]" /> What Happens Next?
                    </h2>
                    <p className="text-sm text-muted-foreground mb-8">
                        Here is our transparent 3-step advisory process to help you make an informed college decision:
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="p-6 rounded-2xl bg-background border border-border/70 space-y-3 relative">
                            <div className="h-8 w-8 rounded-full bg-[#f6c804]/20 text-[#f6c804] font-bold text-sm flex items-center justify-center">
                                1
                            </div>
                            <h3 className="font-semibold text-base text-foreground">Profile & Cutoff Assessment</h3>
                            <p className="text-xs text-muted-foreground leading-relaxed">
                                Our counsellors check your 10+2 PCM marks and entrance rank (WBJEE, JEE Main, IEMJEE, BITSAT) against verified closing ranks.
                            </p>
                        </div>

                        <div className="p-6 rounded-2xl bg-background border border-border/70 space-y-3 relative">
                            <div className="h-8 w-8 rounded-full bg-[#f6c804]/20 text-[#f6c804] font-bold text-sm flex items-center justify-center">
                                2
                            </div>
                            <h3 className="font-semibold text-base text-foreground">1-on-1 Personalized Call</h3>
                            <p className="text-xs text-muted-foreground leading-relaxed">
                                We discuss your preferred colleges, engineering branches (CSE, IT, ECE), budget, and management quota vs centralised options.
                            </p>
                        </div>

                        <div className="p-6 rounded-2xl bg-background border border-border/70 space-y-3 relative">
                            <div className="h-8 w-8 rounded-full bg-emerald-500/20 text-emerald-500 font-bold text-sm flex items-center justify-center">
                                3
                            </div>
                            <h3 className="font-semibold text-base text-foreground">Verified Seat Allocation</h3>
                            <p className="text-xs text-muted-foreground leading-relaxed">
                                We guide you step-by-step through official document screening, written provisional allotment letters, and transparent fee payments.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Office & Timing Details */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="p-6 rounded-2xl border border-border bg-card space-y-3">
                        <div className="flex items-center gap-2 text-foreground font-semibold">
                            <MapPin className="h-5 w-5 text-[#f6c804]" /> In-Person Office Visit
                        </div>
                        <p className="text-xs text-muted-foreground leading-relaxed">
                            {companyInfo.address.full}
                        </p>
                        <p className="text-xs text-muted-foreground">
                            Near Sector V Metro Station, Salt Lake, Kolkata
                        </p>
                    </div>

                    <div className="p-6 rounded-2xl border border-border bg-card space-y-3">
                        <div className="flex items-center gap-2 text-foreground font-semibold">
                            <Clock className="h-5 w-5 text-[#f6c804]" /> Counselling Timings
                        </div>
                        <p className="text-xs text-muted-foreground leading-relaxed">
                            Monday to Saturday: <strong>10:00 AM – 6:00 PM</strong>
                        </p>
                        <p className="text-xs text-muted-foreground">
                            Enquiries submitted after hours will be prioritized first thing the next morning.
                        </p>
                    </div>
                </div>

                {/* Helpful Resources While Waiting */}
                <div className="space-y-4">
                    <h2 className="text-xl font-bold">Helpful Resources to Explore Right Now</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        <Link
                            href="/tools/admission-budget"
                            className="block p-5 rounded-2xl border border-border bg-card hover:border-[#f6c804] hover:shadow-md transition-all group"
                        >
                            <div className="h-9 w-9 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center mb-3">
                                <Calculator className="h-5 w-5" />
                            </div>
                            <h3 className="font-semibold text-sm group-hover:text-[#f6c804] transition-colors mb-1">
                                Admission Budget Planner
                            </h3>
                            <p className="text-xs text-muted-foreground line-clamp-2">
                                Calculate 4-year tuition, hostel, and living expenses before paying.
                            </p>
                            <span className="text-xs text-[#f6c804] font-medium mt-3 inline-flex items-center gap-1">
                                Open Tool <ArrowRight className="h-3 w-3" />
                            </span>
                        </Link>

                        <Link
                            href="/guides/direct-admission"
                            className="block p-5 rounded-2xl border border-border bg-card hover:border-[#f6c804] hover:shadow-md transition-all group"
                        >
                            <div className="h-9 w-9 rounded-xl bg-[#f6c804]/10 text-[#f6c804] flex items-center justify-center mb-3">
                                <BookOpen className="h-5 w-5" />
                            </div>
                            <h3 className="font-semibold text-sm group-hover:text-[#f6c804] transition-colors mb-1">
                                IEM Direct Admission Guide
                            </h3>
                            <p className="text-xs text-muted-foreground line-clamp-2">
                                Real 4-year fees (₹10,05,000), eligibility criteria, and anti-fraud precautions.
                            </p>
                            <span className="text-xs text-[#f6c804] font-medium mt-3 inline-flex items-center gap-1">
                                Read Guide <ArrowRight className="h-3 w-3" />
                            </span>
                        </Link>

                        <Link
                            href="/exams/wbjee-2027"
                            className="block p-5 rounded-2xl border border-border bg-card hover:border-[#f6c804] hover:shadow-md transition-all group"
                        >
                            <div className="h-9 w-9 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center mb-3">
                                <GraduationCap className="h-5 w-5" />
                            </div>
                            <h3 className="font-semibold text-sm group-hover:text-[#f6c804] transition-colors mb-1">
                                WBJEE 2027 Exam Guide
                            </h3>
                            <p className="text-xs text-muted-foreground line-clamp-2">
                                Expected registration dates, exam shifts, OMR marking scheme, and cutoffs.
                            </p>
                            <span className="text-xs text-[#f6c804] font-medium mt-3 inline-flex items-center gap-1">
                                View Dates <ArrowRight className="h-3 w-3" />
                            </span>
                        </Link>

                        <Link
                            href="/colleges"
                            className="block p-5 rounded-2xl border border-border bg-card hover:border-[#f6c804] hover:shadow-md transition-all group"
                        >
                            <div className="h-9 w-9 rounded-xl bg-purple-500/10 text-purple-500 flex items-center justify-center mb-3">
                                <Home className="h-5 w-5" />
                            </div>
                            <h3 className="font-semibold text-sm group-hover:text-[#f6c804] transition-colors mb-1">
                                Top Colleges Directory
                            </h3>
                            <p className="text-xs text-muted-foreground line-clamp-2">
                                Compare partner engineering and MBBS colleges across West Bengal & India.
                            </p>
                            <span className="text-xs text-[#f6c804] font-medium mt-3 inline-flex items-center gap-1">
                                Browse Colleges <ArrowRight className="h-3 w-3" />
                            </span>
                        </Link>
                    </div>
                </div>

                {/* Back to Home Button */}
                <div className="text-center pt-4">
                    <Link
                        href="/"
                        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors font-medium"
                    >
                        <Home className="h-4 w-4" /> Return to Homepage
                    </Link>
                </div>
            </div>
        </div>
    );
}

