import Link from "next/link";
import { jsonLdText } from "@/lib/content";
import { notFound } from "next/navigation";

import type { LucideIcon } from "lucide-react";
import { entityMetadata, engineeringSeo } from "@/lib/seo";
import { getContent } from "@/lib/cms/content";
import { CmsIcon } from "@/components/cms/CmsIcon";
import { JsonLd } from "@/lib/cms/seo";
import { overlaySeo } from "@/lib/cms/record-seo";
import { fill } from "@/lib/cms/record-labels";
import { getRecordIds } from "@/lib/cms/records";
import { loadCollege, loadRelatedColleges } from "@/lib/cms/record-server";
import type { CollegeRecord } from "@/lib/cms/record-shapes";
import type { CollegePageContent } from "@/content/cms/college-page";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ImageGallery } from "@/components/ui/image-gallery";
import { CollegeEnquiryForm } from "@/components/ui/CollegeEnquiryForm";
import { ScrollSpyTOC, FloatingMobileTOC } from "@/components/ui/ScrollSpyTOC";
import {
    MapPin, Star, Building2,
    CheckCircle2, Globe, Briefcase,
    Calendar, Users, DollarSign, BookOpen, Award,
    TrendingUp, Scale,
    ClipboardList, HelpCircle, Lightbulb, MessageCircle, Images
} from "lucide-react";

// Records added in the admin render on demand; slugs that exist nowhere (or are hidden) still return 404.
export const dynamic = 'force-dynamic';
export const dynamicParams = true;

const DEFAULT_HERO_IMAGE = "https://images.unsplash.com/photo-1581094794329-c8112a89af12?q=80&w=1920&auto=format&fit=crop";

// Statically imported icons render with zero flicker; any other lucide name chosen in the admin loads lazily.
const ICONS: Record<string, LucideIcon> = {
    "images": Images, "building-2": Building2, "trending-up": TrendingUp, "book-open": BookOpen, "dollar-sign": DollarSign,
    "briefcase": Briefcase, "clipboard-list": ClipboardList, "calendar": Calendar, "lightbulb": Lightbulb, "award": Award,
    "users": Users, "scale": Scale, "circle-help": HelpCircle,
};
const headingIcon = (name: string | undefined, fallback: LucideIcon) => (
    <CmsIcon name={name} known={ICONS} fallback={fallback} className="h-6 w-6 text-[#f6c804]" />
);

// In Next.js 15, params is a Promise
interface PageProps {
    params: Promise<{
        slug: string;
    }>;
}

export async function generateMetadata({ params }: PageProps) {
    const resolvedParams = await params;
    const college = await loadCollege(resolvedParams.slug);

    if (!college) {
        const L = await getContent<CollegePageContent>("college-page");
        return {
            title: L.notFoundTitle,
            description: L.notFoundDescription,
        };
    }

    return overlaySeo(entityMetadata(engineeringSeo(college)), college.seo);
}

function CollegeJsonLd({ college }: { college: CollegeRecord }) {
    return (
        <>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: jsonLdText(engineeringSeo(college).jsonLd) }}
            />
            <JsonLd seo={college.seo} />
        </>
    );
}

export default async function CollegeDetailPage(props: PageProps) {
    const params = await props.params;
    const college = await loadCollege(params.slug);

    if (!college) {
        notFound();
    }

    const [L, relatedColleges] = await Promise.all([
        getContent<CollegePageContent>("college-page"),
        loadRelatedColleges(college.state, college.slug),
    ]);
    const firstName = college.name.split(' ')[0];
    const shortName = college.name.split('(')[0].trim();
    const heroIsDefault = L.heroImage === DEFAULT_HERO_IMAGE;
    const isIemSaltLake = college.slug === "institute-of-engineering-management-kolkata";
    const enquiryText = isIemSaltLake
        ? "Ask Akash Talks about IEM B.Tech eligibility, campuses or fees. Apply through IEM’s official portal."
        : fill(L.enquiryText, { name: college.name });

    // Build dynamic sections based on available data - using iconName strings for Client Component
    const allSections = [
        { id: "gallery", label: L.tocGallery, iconName: "Images", available: !!college.galleryImages && college.galleryImages.length > 0 },
        { id: "about", label: L.tocAbout, iconName: "Building2", available: true },
        { id: "cutoffs", label: L.tocCutoffs, iconName: "TrendingUp", available: !!college.cutoffs },
        { id: "courses", label: L.tocCourses, iconName: "BookOpen", available: true },
        { id: "fees", label: L.tocFees, iconName: "DollarSign", available: true },
        { id: "placements", label: L.tocPlacements, iconName: "Briefcase", available: !!college.placements },
        { id: "admission", label: L.tocAdmission, iconName: "ClipboardList", available: !!college.admissions },
        { id: "keyDates", label: L.tocKeyDates, iconName: "Calendar", available: !!college.keyDates },
        { id: "whyChoose", label: L.tocWhyChoose, iconName: "Lightbulb", available: !!college.whyChoose },
        { id: "scholarships", label: L.tocScholarships, iconName: "Award", available: !!college.scholarships },
        { id: "alumni", label: L.tocAlumni, iconName: "Users", available: !!college.alumni },
        { id: "compare", label: L.tocCompare, iconName: "Scale", available: !!college.compare },
        { id: "faqs", label: L.tocFaqs, iconName: "HelpCircle", available: !!college.faqs },
        { id: "akashTalks", label: L.tocAkashTalks, iconName: "Award", available: !!college.whyChooseAkashTalks },
    ];

    const sections = allSections.filter(s => s.available).map(({ available, ...rest }) => rest);

    return (
        <div className="min-h-screen bg-background pb-20">
            {/* JSON-LD Structured Data */}
            <CollegeJsonLd college={college} />

            {/* Hero Section - Premium Engineering Theme */}
            <div className="relative h-[400px] w-full bg-slate-900 overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-amber-900/70 via-slate-900/80 to-slate-900/90 z-10" />
                <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent z-20" />

                {/* Background Image - Generic Engineering Theme */}
                <div className="absolute inset-0 flex items-center justify-center">
                    <div
                        className={`w-full h-full ${heroIsDefault ? "bg-[url('https://images.unsplash.com/photo-1581094794329-c8112a89af12?q=80&w=1920&auto=format&fit=crop')]" : ""} bg-cover bg-center opacity-40`}
                        style={heroIsDefault ? undefined : { backgroundImage: `url('${L.heroImage}')` }}
                    />
                </div>

                <div className="relative z-30 container h-full flex flex-col justify-end pb-12 px-4 md:px-8">
                    <div className="flex flex-col md:flex-row md:items-end gap-4 md:gap-6 max-w-5xl">
                        {college.imageUrl && (
                            <img 
                                src={college.imageUrl} 
                                alt={college.imageAlt || college.name} 
                                className="w-20 h-20 md:w-32 md:h-32 rounded-xl object-cover border-4 border-white/10 shadow-lg bg-white shrink-0" 
                            />
                        )}
                        <div className="space-y-4">
                            {/* College Name - First for better mobile hierarchy */}
                            <h1 className="text-3xl md:text-6xl font-bold text-white tracking-tight">
                                {college.name}
                            </h1>

                            {/* Badges - Below title for mobile */}
                            <div className="flex flex-wrap gap-2">
                                <Badge className="bg-[#f6c804] text-black hover:bg-[#e5b703] border-none text-xs md:text-sm px-2 md:px-3 py-1">
                                    {college.type}
                                </Badge>
                                {college.tags.map((tag, i) => (
                                    <Badge key={i} variant="outline" className="text-white border-white/30 backdrop-blur-sm text-xs md:text-sm">
                                        {tag}
                                    </Badge>
                                ))}
                            </div>

                            <div className="flex flex-wrap items-center text-gray-300 gap-3 md:gap-6 text-sm md:text-lg">
                                <span className="flex items-center gap-1.5 md:gap-2">
                                    <MapPin className="h-4 w-4 md:h-5 md:w-5 text-[#f6c804]" /> {college.location}
                                </span>
                                <span className="flex items-center gap-1.5 md:gap-2 text-emerald-400">
                                    <CheckCircle2 className="h-4 w-4 md:h-5 md:w-5 text-emerald-400" /> {isIemSaltLake ? 'Independent admissions guide' : 'Verified Admissions Profile'}
                                </span>
                                {college.established && (
                                    <span className="hidden md:flex items-center gap-2">
                                        <Globe className="h-5 w-5 text-blue-400" />{` ${L.establishedPrefix} `}{college.established}
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="container mx-auto px-4 md:px-6 lg:px-8 xl:px-12 mt-8">
                <Breadcrumbs ariaLabel={L.breadcrumbAria} items={[
                    { name: L.breadcrumbHome, href: "/" },
                    { name: L.breadcrumbParent, href: "/colleges" },
                    { name: college.name },
                ]} />
                {isIemSaltLake && (
                    <section aria-labelledby="iem-btech-admissions" className="mb-8 rounded-2xl border bg-card p-5 md:p-6">
                        <h2 id="iem-btech-admissions" className="text-2xl font-bold">IEM Salt Lake B.Tech admission 2027</h2>
                        <p className="mt-2 text-muted-foreground">IEM lists IEMJEE counselling for B.Tech. Check your branch requirements, teaching campus and written fees before accepting a seat.</p>
                        <p lang="bn-IN" className="mt-2 text-muted-foreground">দ্বাদশ শ্রেণিতে পড়ছেন বা ড্রপার? বি.টেকের জন্য IEMJEE-এর নিয়ম, শাখার যোগ্যতা ও সল্টলেকের ফি দেখে নিন। আবেদন করুন IEM-এর অফিসিয়াল পোর্টালে।</p>
                        <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold underline underline-offset-4">
                            <li><a href="https://exam.iem.edu.in/">Official IEMJEE application</a></li>
                            <li><Link href="/iem/exams/iemjee/eligibility">Class 12 and dropper eligibility</Link></li>
                            <li><Link href="/iem/salt-lake/fees">Salt Lake fees and charges</Link></li>
                            <li><Link href="/iem/compare/salt-lake-vs-new-town">Salt Lake vs New Town</Link></li>
                            <li><a href="https://iem.edu.in/courses/">IEM course and fee table</a></li>
                            <li><a href="https://wbjeeb.nic.in/seat-matrix/">WBJEE Board seat matrix</a></li>
                            <li><a href="https://media.iem.edu.in/uploads/2026/03/NIRF2026-ENGG.pdf">IEM’s NIRF 2026 engineering submission</a></li>
                        </ul>
                    </section>
                )}
                {/* Mobile Table of Contents - Floating button with drawer */}
                <FloatingMobileTOC sections={sections} className="lg:hidden" labels={{ title: L.tocQuickNav, hint: L.tocQuickNavHint, close: L.tocClose }} />

                {/* Mobile Enquiry Form (Visible only on mobile/tablet) */}
                <div className="block lg:hidden mb-8">
                    <div className="border border-[#f6c804]/20 rounded-2xl p-6 bg-card shadow-lg relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-full h-1 bg-[#f6c804]" />
                        <h3 className="text-xl font-bold mb-2">{L.enquiryTitle}</h3>
                        <p className="text-sm text-muted-foreground mb-6">{enquiryText}</p>

                        <CollegeEnquiryForm collegeName={college.name} />

                        <p className="text-xs text-center text-muted-foreground mt-4">
                            {L.enquiryNote}
                        </p>
                    </div>

                    <a
                        href={college.contact?.whatsapp ? `https://wa.me/${college.contact.whatsapp.replace(/[^0-9]/g, '')}` : L.whatsappFallbackUrl}
                        target="_blank"
                        className="mt-4 flex items-center justify-center gap-2 w-full p-4 rounded-xl border-2 border-dashed border-green-500/20 bg-green-500/5 text-green-600 font-bold hover:bg-green-500/10 transition-colors cursor-pointer"
                    >
                        <MessageCircle className="h-5 w-5" />
                        {L.whatsappButton}
                    </a>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

                    {/* Sidebar Navigation (Desktop) - with scroll spy */}
                    <div className="hidden lg:block lg:col-span-3">
                        <div className="sticky top-24">
                            <ScrollSpyTOC sections={sections} labels={{ title: L.tocTitle }} />
                        </div>
                    </div>

                    {/* Main Content */}
                    <div className="col-span-1 lg:col-span-6 space-y-10">

                        {/* Image Gallery */}
                        {college.galleryImages && college.galleryImages.length > 0 && (
                            <section id="gallery" className="scroll-mt-24 space-y-4">
                                <h2 className="text-3xl font-bold flex items-center gap-2">
                                    {headingIcon(L.iGallery, Images)}{` ${L.hGallery}`}
                                </h2>
                                <ImageGallery
                                    images={college.galleryImages}
                                    collegeName={college.name}
                                    labels={{ previous: L.galleryPrev, next: L.galleryNext, fullscreen: L.galleryFullscreen, close: L.galleryClose, goTo: L.galleryGoTo }}
                                />
                            </section>
                        )}

                        {college.galleryImages && college.galleryImages.length > 0 && <div className="h-px w-full bg-border" />}

                        {/* About */}
                        <section id="about" className="scroll-mt-24 space-y-4">
                            <h2 className="text-3xl font-bold flex items-center gap-2">
                                {headingIcon(L.iAbout, Building2)}{` ${L.hAbout}`}
                            </h2>
                            <div className="text-lg text-muted-foreground leading-relaxed whitespace-pre-line">
                                {college.about || college.description || L.noDescription}
                            </div>
                            {college.highlights && (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                                    {college.highlights.map((h, i) => (
                                        <div key={i} className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg">
                                            <CheckCircle2 className="h-5 w-5 text-green-500 shrink-0 mt-0.5" />
                                            <span className="text-sm font-medium">{h}</span>
                                        </div>
                                    ))}
                                </div>
                            )}
                            {college.infrastructure && (
                                <div className="mt-6">
                                    <h3 className="font-semibold text-lg mb-3">{L.hInfrastructure}</h3>
                                    <div className="grid grid-cols-1 gap-2">
                                        {college.infrastructure.map((item, i) => (
                                            <div key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                                                <CheckCircle2 className="h-4 w-4 text-[#f6c804] shrink-0 mt-0.5" />
                                                {item}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </section>

                        <div className="h-px w-full bg-border" />

                        {/* Cutoffs */}
                        {college.cutoffs && (
                            <>
                                <section id="cutoffs" className="scroll-mt-24 space-y-6">
                                    <h2 className="text-3xl font-bold flex items-center gap-2">
                                        {headingIcon(L.iCutoffs, TrendingUp)}{` ${L.hCutoffs}`}
                                    </h2>
                                    <div className="space-y-6">
                                        {college.cutoffs.map((cutoff, i) => (
                                            <div key={i} className="border rounded-xl overflow-hidden">
                                                <div className="bg-muted/50 px-4 py-3 border-b">
                                                    <h3 className="font-bold">{cutoff.title}</h3>
                                                </div>
                                                <div className="divide-y">
                                                    {cutoff.table.map((row, j) => (
                                                        <div key={j} className="flex justify-between p-4 hover:bg-muted/30 transition-colors">
                                                            <span className="text-muted-foreground">{row.label}</span>
                                                            <span className="font-medium">{row.value}</span>
                                                        </div>
                                                    ))}
                                                </div>
                                                {cutoff.description && (
                                                    <div className="px-4 py-3 bg-[#f6c804]/5 border-t text-sm text-muted-foreground">
                                                        {cutoff.description}
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </section>
                                <div className="h-px w-full bg-border" />
                            </>
                        )}

                        {/* Courses */}
                        <section id="courses" className="scroll-mt-24 space-y-6">
                            <h2 className="text-3xl font-bold flex items-center gap-2">
                                {headingIcon(L.iCourses, BookOpen)}{` ${L.hCourses}`}
                            </h2>
                            {college.coursesDetails ? (
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    {college.coursesDetails.map((course, idx) => (
                                        <div key={idx} className="p-4 border rounded-xl hover:border-[#f6c804]/50 transition-colors bg-card">
                                            <h3 className="font-bold text-lg">{course.name}</h3>
                                            <p className="text-sm text-muted-foreground mt-1">{course.duration} • {course.type}</p>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    {college.courses.map((course, idx) => (
                                        <div key={idx} className="p-4 border rounded-xl hover:border-[#f6c804]/50 transition-colors bg-card">
                                            <h3 className="font-bold text-lg">{course}</h3>
                                            <p className="text-sm text-muted-foreground mt-1">{L.courseFallbackMeta}</p>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </section>

                        <div className="h-px w-full bg-border" />

                        {/* Fees */}
                        <section id="fees" className="scroll-mt-24 space-y-6">
                            <h2 className="text-3xl font-bold flex items-center gap-2">
                                {headingIcon(L.iFees, DollarSign)}{` ${L.hFees}`}
                            </h2>
                            {college.feesDetails ? (
                                <div className="space-y-6">
                                    {college.feesDetails.map((feeSection, i) => (
                                        <div key={i} className="border rounded-xl overflow-hidden">
                                            <div className="bg-muted/50 px-4 py-3 border-b">
                                                <h3 className="font-bold">{feeSection.title}</h3>
                                            </div>
                                            <div className="divide-y">
                                                {feeSection.items.map((item, j) => (
                                                    <div key={j} className="flex justify-between p-4 hover:bg-muted/30 transition-colors">
                                                        <span className="text-muted-foreground">{item.label}</span>
                                                        <span className="font-medium">{item.value}</span>
                                                    </div>
                                                ))}
                                            </div>
                                            {feeSection.note && (
                                                <div className="px-4 py-3 bg-[#f6c804]/5 border-t text-sm text-muted-foreground">
                                                    {feeSection.note}
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="p-6 bg-muted/30 border rounded-2xl">
                                    <div className="flex items-baseline gap-2">
                                        <span className="text-3xl font-bold text-primary">{college.fees}</span>
                                    </div>
                                    <p className="text-sm text-muted-foreground mt-2">
                                        {L.feeFallbackNote}
                                    </p>
                                </div>
                            )}
                        </section>

                        <div className="h-px w-full bg-border" />

                        {/* Placements */}
                        {college.placements && (
                            <>
                                <section id="placements" className="scroll-mt-24 space-y-6">
                                    <h2 className="text-3xl font-bold flex items-center gap-2">
                                        {headingIcon(L.iPlacements, Briefcase)}{` ${L.hPlacements}`}
                                    </h2>
                                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                        {college.placements.stats.map((stat, i) => (
                                            <div key={i} className="p-5 border bg-card rounded-xl text-center">
                                                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">{stat.label}</p>
                                                <p className="text-lg font-bold text-foreground">{stat.value}</p>
                                            </div>
                                        ))}
                                    </div>
                                    {college.placements.highlights && (
                                        <div className="space-y-2">
                                            {college.placements.highlights.map((h, i) => (
                                                <div key={i} className="flex items-start gap-2 text-sm">
                                                    <CheckCircle2 className="h-4 w-4 text-green-500 shrink-0 mt-0.5" />
                                                    <span>{h}</span>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                    {college.placements.topRecruiters && (
                                        <div className="space-y-4 mt-4">
                                            <h3 className="font-semibold text-lg">{L.hRecruiters}</h3>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                {college.placements.topRecruiters.map((cat, i) => (
                                                    <div key={i}>
                                                        <h4 className="text-sm font-medium text-[#f6c804] mb-2">{cat.category}</h4>
                                                        <div className="flex flex-wrap gap-2">
                                                            {cat.companies.map((co, j) => (
                                                                <span key={j} className="px-2 py-1 bg-muted rounded text-sm text-muted-foreground">{co}</span>
                                                            ))}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </section>
                                <div className="h-px w-full bg-border" />
                            </>
                        )}

                        {/* How to Apply */}
                        {college.admissions && (
                            <>
                                <section id="admission" className="scroll-mt-24 space-y-6">
                                    <h2 className="text-3xl font-bold flex items-center gap-2">
                                        {headingIcon(L.iApply, ClipboardList)}{` ${L.hApply}`}
                                    </h2>

                                    <div className="space-y-6">
                                        <div>
                                            <h3 className="font-semibold text-lg mb-3">{L.hProcess}</h3>
                                            <div className="space-y-4">
                                                {college.admissions.process.map((step, i) => (
                                                    <div key={i} className="flex gap-4">
                                                        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-[#f6c804] text-black font-bold flex items-center justify-center text-sm">
                                                            {i + 1}
                                                        </div>
                                                        <div className="flex-1 pt-1 text-muted-foreground">{step}</div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>

                                        <div className="border rounded-xl p-4">
                                            <h3 className="font-semibold text-lg mb-3">{L.hEligibility}</h3>
                                            <ul className="space-y-2">
                                                {college.admissions.eligibility.map((item, i) => (
                                                    <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                                                        <CheckCircle2 className="h-4 w-4 text-green-500 shrink-0 mt-0.5" />
                                                        {item}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>

                                        <div className="border rounded-xl p-4">
                                            <h3 className="font-semibold text-lg mb-3">{L.hDocuments}</h3>
                                            <ul className="space-y-2">
                                                {college.admissions.documents.map((doc, i) => (
                                                    <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                                                        <CheckCircle2 className="h-4 w-4 text-[#f6c804] shrink-0 mt-0.5" />
                                                        {doc}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    </div>
                                </section>
                                <div className="h-px w-full bg-border" />
                            </>
                        )}

                        {/* Key Dates */}
                        {college.keyDates && (
                            <>
                                <section id="keyDates" className="scroll-mt-24 space-y-6">
                                    <h2 className="text-3xl font-bold flex items-center gap-2">
                                        {headingIcon(L.iKeyDates, Calendar)}{` ${L.hKeyDates}`}
                                    </h2>
                                    <div className="border rounded-xl overflow-hidden">
                                        <div className="divide-y">
                                            {college.keyDates.map((item, i) => (
                                                <div key={i} className="flex justify-between p-4 hover:bg-muted/30 transition-colors">
                                                    <span className="text-muted-foreground">{item.event}</span>
                                                    <span className="font-medium text-[#f6c804]">{item.date}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </section>
                                <div className="h-px w-full bg-border" />
                            </>
                        )}

                        {/* Why Choose Us */}
                        {college.whyChoose && (
                            <>
                                <section id="whyChoose" className="scroll-mt-24 space-y-6">
                                    <h2 className="text-3xl font-bold flex items-center gap-2">
                                        {headingIcon(L.iWhyChoose, Lightbulb)}{` ${fill(L.hWhyChoose, { firstName, name: college.name })}`}
                                    </h2>
                                    <div className="grid grid-cols-1 gap-3">
                                        {college.whyChoose.map((reason, i) => (
                                            <div key={i} className="flex items-start gap-3 p-3 bg-muted/30 rounded-lg border border-muted">
                                                <CheckCircle2 className="h-5 w-5 text-green-500 shrink-0 mt-0.5" />
                                                <span className="text-sm">{reason}</span>
                                            </div>
                                        ))}
                                    </div>
                                </section>
                                <div className="h-px w-full bg-border" />
                            </>
                        )}

                        {/* Scholarships */}
                        {college.scholarships && (
                            <>
                                <section id="scholarships" className="scroll-mt-24 space-y-6">
                                    <h2 className="text-3xl font-bold flex items-center gap-2">
                                        {headingIcon(L.iScholarships, Award)}{` ${L.hScholarships}`}
                                    </h2>
                                    <div className="space-y-4">
                                        {college.scholarships.map((sch, i) => (
                                            <div key={i} className="border rounded-xl overflow-hidden">
                                                <div className="bg-muted/50 px-4 py-3 border-b">
                                                    <h3 className="font-bold">{sch.title}</h3>
                                                </div>
                                                <div className="divide-y">
                                                    {sch.items.map((item, j) => (
                                                        <div key={j} className="flex justify-between p-4 hover:bg-muted/30 transition-colors">
                                                            <span className="text-muted-foreground">{item.label}</span>
                                                            <span className="font-medium text-green-600">{item.value}</span>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </section>
                                <div className="h-px w-full bg-border" />
                            </>
                        )}

                        {/* Alumni */}
                        {college.alumni && (
                            <>
                                <section id="alumni" className="scroll-mt-24 space-y-6">
                                    <h2 className="text-3xl font-bold flex items-center gap-2">
                                        {headingIcon(L.iAlumni, Users)}{` ${L.hAlumni}`}
                                    </h2>
                                    {college.alumni.description && (
                                        <p className="text-muted-foreground leading-relaxed">{college.alumni.description}</p>
                                    )}
                                    {college.alumni.companies && (
                                        <div>
                                            <h3 className="font-semibold text-lg mb-3">{L.hAlumniWorking}</h3>
                                            <div className="flex flex-wrap gap-2">
                                                {college.alumni.companies.map((company, i) => (
                                                    <span key={i} className="px-3 py-1.5 bg-muted rounded-full text-sm">{company}</span>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                    {college.alumni.achievements && (
                                        <div>
                                            <h3 className="font-semibold text-lg mb-3">{L.hAchievements}</h3>
                                            <div className="space-y-2">
                                                {college.alumni.achievements.map((achievement, i) => (
                                                    <div key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                                                        <CheckCircle2 className="h-4 w-4 text-[#f6c804] shrink-0 mt-0.5" />
                                                        {achievement}
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </section>
                                <div className="h-px w-full bg-border" />
                            </>
                        )}

                        {/* Compare */}
                        {college.compare && (
                            <>
                                <section id="compare" className="scroll-mt-24 space-y-6">
                                    <h2 className="text-3xl font-bold flex items-center gap-2">
                                        {headingIcon(L.iCompare, Scale)}{` ${L.hCompare}`}
                                    </h2>
                                    <div className="border rounded-xl overflow-hidden overflow-x-auto">
                                        <table className="w-full">
                                            <thead className="bg-muted/50">
                                                <tr>
                                                    <th className="px-4 py-3 text-left text-sm font-semibold">{L.thParameter}</th>
                                                    <th className="px-4 py-3 text-left text-sm font-semibold text-[#f6c804]">{college.name.split(' ')[0]}</th>
                                                    {college.compare[0].competitor1 && (
                                                        <th className="px-4 py-3 text-left text-sm font-semibold text-muted-foreground">{L.thCompetitor1}</th>
                                                    )}
                                                    {college.compare[0].competitor2 && (
                                                        <th className="px-4 py-3 text-left text-sm font-semibold text-muted-foreground">{L.thCompetitor2}</th>
                                                    )}
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y">
                                                {college.compare.map((row, i) => (
                                                    <tr key={i} className="hover:bg-muted/30 transition-colors">
                                                        <td className="px-4 py-3 text-sm font-medium">{row.parameter}</td>
                                                        <td className="px-4 py-3 text-sm text-[#f6c804]">{row.thisCollege}</td>
                                                        {row.competitor1 && (
                                                            <td className="px-4 py-3 text-sm text-muted-foreground">{row.competitor1}</td>
                                                        )}
                                                        {row.competitor2 && (
                                                            <td className="px-4 py-3 text-sm text-muted-foreground">{row.competitor2}</td>
                                                        )}
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </section>
                                <div className="h-px w-full bg-border" />
                            </>
                        )}

                        {/* FAQs */}
                        {college.faqs && (
                            <>
                                <section id="faqs" className="scroll-mt-24 space-y-6">
                                    <h2 className="text-3xl font-bold flex items-center gap-2">
                                        {headingIcon(L.iFaqs, HelpCircle)}{` ${L.hFaqs}`}
                                    </h2>
                                    <div className="space-y-4">
                                        {college.faqs.map((faq, i) => (
                                            <div key={i} className="border rounded-xl p-4 bg-card">
                                                <h3 className="font-semibold text-lg mb-2">{faq.question}</h3>
                                                <p className="text-muted-foreground">{faq.answer}</p>
                                            </div>
                                        ))}
                                    </div>
                                </section>
                                <div className="h-px w-full bg-border" />
                            </>
                        )}

                        {/* Why Choose Through Akash Talks */}
                        {college.whyChooseAkashTalks && (
                            <>
                                <section id="akashTalks" className="scroll-mt-24 space-y-6">
                                    <h2 className="text-3xl font-bold flex items-center gap-2">
                                        {headingIcon(L.iAkashTalks, Award)}{` ${fill(L.hAkashTalks, { shortName, name: college.name })}`}
                                    </h2>
                                    <div className="bg-gradient-to-br from-[#f6c804]/10 to-transparent border-2 border-[#f6c804]/30 rounded-2xl p-6">
                                        <p className="text-muted-foreground mb-4">{L.akashTalksIntro}</p>
                                        <div className="grid grid-cols-1 gap-3">
                                            {college.whyChooseAkashTalks.map((reason, i) => (
                                                <div key={i} className="flex items-start gap-3 p-3 bg-background/50 rounded-lg">
                                                    <CheckCircle2 className="h-5 w-5 text-[#f6c804] shrink-0 mt-0.5" />
                                                    <span className="text-sm">{reason}</span>
                                                </div>
                                            ))}
                                        </div>
                                        <div className="mt-6 flex flex-col sm:flex-row gap-3">
                                            <a href={L.bookCounselingHref} className="flex-1">
                                                <Button className="w-full bg-[#f6c804] hover:bg-[#e5b703] text-black font-bold">
                                                    {L.bookCounseling}
                                                </Button>
                                            </a>
                                            <a href={L.whatsappUsHref} target="_blank" className="flex-1">
                                                <Button variant="outline" className="w-full border-[#f6c804] text-[#f6c804] hover:bg-[#f6c804]/10">
                                                    <MessageCircle className="h-4 w-4 mr-2" />{` ${L.whatsappUs}`}
                                                </Button>
                                            </a>
                                        </div>
                                    </div>
                                </section>
                            </>
                        )}


                    </div>

                    {/* Right Sidebar: Enquiry Form */}
                    <div className="hidden lg:block lg:col-span-3">
                        <div className="sticky top-24 space-y-6">
                            <div className="border border-[#f6c804]/20 rounded-2xl p-6 bg-card shadow-lg relative overflow-hidden">
                                <div className="absolute top-0 left-0 w-full h-1 bg-[#f6c804]" />
                                <h3 className="text-xl font-bold mb-2">{L.enquiryTitle}</h3>
                                <p className="text-sm text-muted-foreground mb-6">{enquiryText}</p>

                                <CollegeEnquiryForm collegeName={college.name} />

                                <p className="text-xs text-center text-muted-foreground mt-4">
                                    {L.enquiryNote}
                                </p>
                            </div>

                            <a
                                href={college.contact?.whatsapp ? `https://wa.me/${college.contact.whatsapp.replace(/[^0-9]/g, '')}` : L.whatsappFallbackUrl}
                                target="_blank"
                                className="flex items-center justify-center gap-2 w-full p-4 rounded-xl border-2 border-dashed border-green-500/20 bg-green-500/5 text-green-600 font-bold hover:bg-green-500/10 transition-colors cursor-pointer"
                            >
                                <MessageCircle className="h-5 w-5" />
                                {L.whatsappButton}
                            </a>
                        </div>
                    </div>

                </div>
            </div>

            {/* Related Colleges - Internal linking for SEO */}
            {(() => {
                if (relatedColleges.length === 0) return null;
                return (
                    <div className="w-full px-4 md:px-8 py-12">
                        <h2 className="text-2xl font-bold mb-6">{fill(L.relatedTitle, { state: college.state })}</h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                            {relatedColleges.map((rc) => (
                                <a
                                    key={rc.slug}
                                    href={`/colleges/${rc.slug}`}
                                    className="block p-4 border rounded-xl bg-card hover:border-[#f6c804]/50 hover:shadow-md transition-all"
                                >
                                    <h3 className="font-semibold text-sm mb-1 line-clamp-2">{rc.name}</h3>
                                    <p className="text-xs text-muted-foreground">{rc.location}</p>
                                    <p className="text-xs text-[#f6c804] mt-2">{L.viewDetails}</p>
                                </a>
                            ))}
                        </div>
                    </div>
                );
            })()}

        </div>
    );
}

export async function generateStaticParams() {
    return (await getRecordIds("colleges")).map((slug) => ({ slug }));
}
