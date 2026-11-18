"use client";

import { useState, useEffect } from "react";
import { LayoutContainer } from "@/components/layout/LayoutContainer";
import { FloatingMobileTOC } from "@/components/ui/ScrollSpyTOC";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Calendar, CheckCircle2, FileText, ChevronRight, HelpCircle, BookOpen, AlertCircle, ExternalLink, Info, GraduationCap, Users } from "lucide-react";
import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import type { ExamRecord } from "@/lib/cms/record-shapes";
import { fill } from "@/lib/cms/record-labels";
import { CmsIcon } from "@/components/cms/CmsIcon";
import { definition as examPageDefinition, type ExamPageContent } from "@/content/cms/exam-page";
import { ExamCounsellingDialog } from "@/components/ui/ExamCounsellingDialog";

interface ExamDetailContentProps {
    exam: ExamRecord;
    /** Template texts and icons (content doc "exam-page"); defaults to today's wording. */
    labels?: ExamPageContent;
}

// Statically imported icons render with zero flicker; any other lucide name chosen in the admin loads lazily.
const ICONS: Record<string, LucideIcon> = {
    "info": Info, "book-open": BookOpen, "calendar": Calendar, "file-text": FileText, "circle-check-big": CheckCircle2,
    "graduation-cap": GraduationCap, "circle-alert": AlertCircle, "users": Users, "circle-help": HelpCircle,
};

export default function ExamDetailContent({ exam, labels = examPageDefinition.defaults }: ExamDetailContentProps) {
    const L = labels;
    const headingIcon = (name: string | undefined, fallback: LucideIcon) => (
        <CmsIcon name={name} known={ICONS} fallback={fallback} className="h-6 w-6 text-[#f6c804]" />
    );
    const [activeSection, setActiveSection] = useState("introduction");
    const [isCounsellingDialogOpen, setIsCounsellingDialogOpen] = useState(false);

    const sections = [
        { id: "introduction", label: L.tocIntroduction, icon: Info, iconName: L.iIntroduction },
        { id: "overview", label: L.tocOverview, icon: BookOpen, iconName: L.iOverview },
        { id: "dates", label: L.tocDates, icon: Calendar, iconName: L.iDates },
        { id: "process", label: L.tocProcess, icon: FileText, iconName: L.iProcess },
        { id: "documents", label: L.tocDocuments, icon: FileText, iconName: L.iDocuments },
        { id: "eligibility", label: L.tocEligibility, icon: CheckCircle2, iconName: L.iEligibility },
        { id: "about", label: L.tocAbout, icon: GraduationCap, iconName: L.iAbout },
        { id: "pattern", label: L.tocPattern, icon: AlertCircle, iconName: L.iPattern },
        { id: "counselling", label: L.tocCounselling, icon: Users, iconName: L.iCounselling },
        { id: "faqs", label: L.tocFaqs, icon: HelpCircle, iconName: L.iFaqs },
    ];

    // iconName-based sections for FloatingMobileTOC component
    const mobileSections = [
        { id: "introduction", label: L.tocIntroduction, iconName: "BookOpen" },
        { id: "overview", label: L.tocOverview, iconName: "BookOpen" },
        { id: "dates", label: L.tocDates, iconName: "Calendar" },
        { id: "process", label: L.tocProcess, iconName: "ClipboardList" },
        { id: "documents", label: L.tocDocuments, iconName: "ClipboardList" },
        { id: "eligibility", label: L.tocEligibility, iconName: "Award" },
        { id: "about", label: L.tocAbout, iconName: "BookOpen" },
        { id: "pattern", label: L.tocPattern, iconName: "TrendingUp" },
        { id: "counselling", label: L.tocCounselling, iconName: "Users" },
        { id: "faqs", label: L.tocFaqs, iconName: "HelpCircle" },
    ];

    // Intersection Observer for scroll-based active section detection
    useEffect(() => {
        const observers: IntersectionObserver[] = [];

        const observerCallback = (entries: IntersectionObserverEntry[]) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    setActiveSection(entry.target.id);
                }
            });
        };

        const observerOptions = {
            root: null,
            rootMargin: "-20% 0px -60% 0px",
            threshold: 0
        };

        sections.forEach(({ id }) => {
            const element = document.getElementById(id);
            if (element) {
                const observer = new IntersectionObserver(observerCallback, observerOptions);
                observer.observe(element);
                observers.push(observer);
            }
        });

        return () => {
            observers.forEach((observer) => observer.disconnect());
        };
    }, []);

    const scrollToSection = (id: string) => {
        const element = document.getElementById(id);
        if (element) {
            element.scrollIntoView({ behavior: "smooth", block: "start" });
        }
    };

    return (
        <div className="min-h-screen bg-background pt-24 pb-12">
            <div className="container mx-auto px-4 md:px-6 lg:px-8 xl:px-12">
                <div className="grid gap-8 lg:grid-cols-12 w-full">

                    {/* Sidebar / Table of Contents - Hidden on mobile, sticky on desktop */}
                    <div className="lg:col-span-3 hidden lg:block">
                        <div className="sticky top-24 space-y-4">
                            <div className="p-4 rounded-xl bg-card border shadow-sm">
                                <h3 className="font-bold text-lg mb-4 px-2">{L.tocTitle}</h3>
                                <nav className="flex flex-col space-y-1 relative">
                                    {sections.map((section) => {
                                        const isActive = activeSection === section.id;
                                        return (
                                            <button
                                                key={section.id}
                                                onClick={() => scrollToSection(section.id)}
                                                className="relative flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all z-10"
                                            >
                                                {isActive && (
                                                    <motion.span
                                                        layoutId="activeExamTOC"
                                                        className="absolute inset-0 bg-[#f6c804]/10 rounded-lg border border-[#f6c804]/30"
                                                        transition={{ type: "spring", stiffness: 380, damping: 30 }}
                                                    />
                                                )}
                                                <CmsIcon name={section.iconName} known={ICONS} fallback={section.icon} className={`h-4 w-4 relative z-10 transition-colors ${isActive ? "text-[#f6c804]" : "text-muted-foreground"}`} />
                                                <span className={`relative z-10 transition-colors ${isActive ? "text-[#f6c804]" : "text-muted-foreground hover:text-foreground"}`}>
                                                    {section.label}
                                                </span>
                                            </button>
                                        );
                                    })}
                                </nav>
                            </div>

                            {/* Quick Apply Card in Sidebar */}
                            <Card className="bg-gradient-to-br from-[#f6c804]/20 to-transparent border-[#f6c804]/50">
                                <CardContent className="p-4 space-y-3">
                                    <h4 className="font-bold">{L.applyTitle}</h4>
                                    <p className="text-xs text-muted-foreground">{L.applyText}</p>
                                    <a href={exam.applicationLink} target="_blank" rel="noopener noreferrer">
                                        <Button className="w-full bg-[#f6c804] text-black hover:bg-[#e5b703] font-bold">{L.applyButton}</Button>
                                    </a>
                                </CardContent>
                            </Card>
                        </div>
                    </div>

                    {/* Mobile Table of Contents - Floating button with drawer */}
                    <FloatingMobileTOC sections={mobileSections} className="lg:hidden" labels={{ title: L.tocQuickNav, hint: L.tocQuickNavHint, close: L.tocClose }} />

                    {/* Main Content */}
                    <div className="lg:col-span-9 space-y-10 min-w-0">

                        {/* Header Section */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-card border rounded-3xl p-6 md:p-8 shadow-sm"
                        >
                            <div className="flex flex-col md:flex-row items-start gap-6">
                                <div className="h-24 w-24 bg-white rounded-2xl p-2 border shadow-sm flex-shrink-0 flex items-center justify-center">
                                    <img src={exam.logoUrl} alt={exam.logoAlt || exam.name} className="w-full h-full object-contain" />
                                </div>
                                <div className="flex-1 space-y-3">
                                    <div>
                                        <Badge className="bg-[#f6c804] text-black hover:bg-[#e5b703] mb-2">{L.badge}</Badge>
                                        <h1 className="text-3xl md:text-4xl font-bold tracking-tight">{exam.name}</h1>
                                    </div>
                                    <p className="text-lg text-muted-foreground font-medium break-words">{exam.fullName}</p>
                                    <p className="text-sm text-foreground/80 leading-relaxed break-words">{exam.description}</p>

                                    <div className="flex flex-wrap gap-3 pt-2">
                                        <a href={exam.applicationLink} target="_blank" rel="noopener noreferrer">
                                            <Button className="rounded-full bg-black text-white hover:bg-black/80">
                                                {`${L.officialWebsite} `}<ExternalLink className="ml-2 h-4 w-4" />
                                            </Button>
                                        </a>
                                        <Button
                                            variant="outline"
                                            className="rounded-full"
                                            onClick={() => setIsCounsellingDialogOpen(true)}
                                        >
                                            {L.talkToCounselor}
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        </motion.div>

                        {/* Content Sections */}
                        <div className="space-y-10">

                            {/* Introduction */}
                            <section id="introduction" className="scroll-mt-28 space-y-4">
                                <h2 className="text-2xl font-bold flex items-center gap-2">
                                    {headingIcon(L.iIntroduction, Info)}{` ${L.hIntroduction}`}
                                </h2>
                                <div className="bg-gradient-to-br from-[#f6c804]/5 to-transparent border border-[#f6c804]/20 rounded-2xl p-6 text-foreground leading-relaxed break-words overflow-hidden">
                                    {exam.introduction}
                                </div>
                            </section>

                            {/* Overview */}
                            <section id="overview" className="scroll-mt-28 space-y-4">
                                <h2 className="text-2xl font-bold flex items-center gap-2">
                                    {headingIcon(L.iOverview, BookOpen)}{` ${L.hOverview}`}
                                </h2>
                                <div className="bg-card border rounded-2xl p-6 text-muted-foreground leading-relaxed break-words overflow-hidden">
                                    {exam.overview}
                                </div>
                            </section>

                            {/* Important Dates */}
                            <section id="dates" className="scroll-mt-28 space-y-4">
                                <h2 className="text-2xl font-bold flex items-center gap-2">
                                    {headingIcon(L.iDates, Calendar)}{` ${L.hDates}`}
                                </h2>
                                <div className="grid gap-4 md:grid-cols-2">
                                    {exam.importantDates.map((item, idx) => (
                                        <div key={idx} className="bg-card border rounded-xl p-4 flex items-center gap-4 hover:border-[#f6c804]/50 transition-colors">
                                            <div className="bg-[#f6c804]/10 p-3 rounded-lg text-[#f6c804] font-bold text-center min-w-[60px]">
                                                {item.date.split(" ")[0].substring(0, 3)}
                                            </div>
                                            <div>
                                                <h4 className="font-semibold text-foreground">{item.event}</h4>
                                                <p className="text-sm text-muted-foreground">{item.date}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </section>

                            {/* Application Process */}
                            <section id="process" className="scroll-mt-28 space-y-4">
                                <h2 className="text-2xl font-bold flex items-center gap-2">
                                    {headingIcon(L.iProcess, FileText)}{` ${L.hProcess}`}
                                </h2>
                                <div className="bg-card border rounded-2xl p-6 relative overflow-hidden">
                                    <div className="space-y-6 relative z-10">
                                        {exam.applicationProcess.map((step, idx) => (
                                            <div key={idx} className="flex gap-4">
                                                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-[#f6c804] text-black font-bold flex items-center justify-center">
                                                    {idx + 1}
                                                </div>
                                                <div>
                                                    <h4 className="font-semibold text-lg">{step.step}</h4>
                                                    <p className="text-muted-foreground">{step.description}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                    {/* Decorative line */}
                                    <div className="absolute left-9 top-8 bottom-8 w-px bg-[#f6c804]/20 -z-0" />
                                </div>
                            </section>

                            {/* Documents Required */}
                            <section id="documents" className="scroll-mt-28 space-y-4">
                                <h2 className="text-2xl font-bold flex items-center gap-2">
                                    {headingIcon(L.iDocuments, FileText)}{` ${L.hDocuments}`}
                                </h2>
                                <div className="bg-card border rounded-2xl p-6">
                                    <ul className="grid md:grid-cols-2 gap-3">
                                        {exam.documents.map((doc, idx) => (
                                            <li key={idx} className="flex items-start gap-3 text-muted-foreground">
                                                <CheckCircle2 className="h-5 w-5 text-[#f6c804] flex-shrink-0 mt-0.5" />
                                                <span>{doc}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </section>

                            {/* Eligibility */}
                            <section id="eligibility" className="scroll-mt-28 space-y-4">
                                <h2 className="text-2xl font-bold flex items-center gap-2">
                                    {headingIcon(L.iEligibility, CheckCircle2)}{` ${L.hEligibility}`}
                                </h2>
                                <div className="bg-card border rounded-2xl p-6">
                                    <ul className="space-y-3">
                                        {exam.eligibility.map((item, idx) => (
                                            <li key={idx} className="flex items-start gap-3 text-muted-foreground">
                                                <ChevronRight className="h-5 w-5 text-[#f6c804] flex-shrink-0 mt-0.5" />
                                                <span>{item}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </section>

                            {/* About Exam */}
                            <section id="about" className="scroll-mt-28 space-y-4">
                                <h2 className="text-2xl font-bold flex items-center gap-2">
                                    {headingIcon(L.iAbout, GraduationCap)}{` ${fill(L.hAbout, { name: exam.name })}`}
                                </h2>
                                <div className="bg-gradient-to-br from-[#f6c804]/5 to-transparent border border-[#f6c804]/20 rounded-2xl p-6">
                                    <p className="text-foreground leading-relaxed break-words">{exam.aboutExam}</p>
                                </div>
                            </section>

                            {/* Exam Pattern */}
                            <section id="pattern" className="scroll-mt-28 space-y-4">
                                <h2 className="text-2xl font-bold flex items-center gap-2">
                                    {headingIcon(L.iPattern, AlertCircle)}{` ${L.hPattern}`}
                                </h2>
                                <div className="bg-card border rounded-2xl p-6">
                                    <div className="grid md:grid-cols-4 gap-6 mb-8">
                                        <div className="text-center p-4 bg-background rounded-xl border border-border">
                                            <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">{L.lblMode}</p>
                                            <p className="font-bold">{exam.examPattern.mode}</p>
                                        </div>
                                        <div className="text-center p-4 bg-background rounded-xl border border-border">
                                            <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">{L.lblDuration}</p>
                                            <p className="font-bold">{exam.examPattern.duration}</p>
                                        </div>
                                        <div className="text-center p-4 bg-background rounded-xl border border-border">
                                            <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">{L.lblMarks}</p>
                                            <p className="font-bold">{exam.examPattern.totalMarks}</p>
                                        </div>
                                        <div className="text-center p-4 bg-background rounded-xl border border-border">
                                            <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">{L.lblScheme}</p>
                                            <p className="font-bold text-sm">{exam.examPattern.markingScheme}</p>
                                        </div>
                                    </div>

                                    <h4 className="font-semibold mb-3">{L.subjectsHeading}</h4>
                                    <div className="flex flex-wrap gap-2">
                                        {exam.examPattern.subjects.map((sub, idx) => (
                                            <Badge key={idx} variant="secondary" className="px-3 py-1 text-base font-normal whitespace-normal h-auto text-center">
                                                {sub}
                                            </Badge>
                                        ))}
                                    </div>
                                </div>
                            </section>

                            {/* Counselling */}
                            <section id="counselling" className="scroll-mt-28 space-y-4">
                                <h2 className="text-2xl font-bold flex items-center gap-2">
                                    {headingIcon(L.iCounselling, Users)}{` ${L.hCounselling}`}
                                </h2>
                                <div className="bg-card border rounded-2xl p-6">
                                    <p className="text-muted-foreground leading-relaxed">{exam.counselling}</p>
                                    <div className="mt-6 pt-6 border-t">
                                        <p className="text-sm text-muted-foreground mb-3">{L.counsellingPrompt}</p>
                                        <Button
                                            className="bg-[#f6c804] text-black hover:bg-[#e5b703]"
                                            onClick={() => setIsCounsellingDialogOpen(true)}
                                        >
                                            {L.counsellingButton}
                                        </Button>
                                    </div>
                                </div>
                            </section>

                            {/* FAQs */}
                            <section id="faqs" className="scroll-mt-28 space-y-4">
                                <h2 className="text-2xl font-bold flex items-center gap-2">
                                    {headingIcon(L.iFaqs, HelpCircle)}{` ${L.hFaqs}`}
                                </h2>
                                <div className="grid gap-4">
                                    {exam.faqs.map((faq, idx) => (
                                        <div key={idx} className="bg-card border rounded-xl p-5">
                                            <h4 className="font-bold text-lg mb-2 flex gap-3">
                                                <span className="text-[#f6c804]">{L.faqMarker}</span> {faq.question}
                                            </h4>
                                            <p className="text-muted-foreground pl-7 leading-relaxed">
                                                {faq.answer}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            </section>

                        </div>
                    </div>
                </div>
            </div>
            {/* Exam Counselling Dialog */}
            <ExamCounsellingDialog
                isOpen={isCounsellingDialogOpen}
                onClose={() => setIsCounsellingDialogOpen(false)}
                examName={exam.name}
                examFullName={exam.fullName}
            />
        </div>
    );
}
