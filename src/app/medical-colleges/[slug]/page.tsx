import { notFound } from "next/navigation";
import { jsonLdText } from "@/lib/content";

import type { LucideIcon } from "lucide-react";
import { entityMetadata, medicalSeo } from "@/lib/seo";
import { getContent } from "@/lib/cms/content";
import { CmsIcon } from "@/components/cms/CmsIcon";
import { JsonLd } from "@/lib/cms/seo";
import { overlaySeo } from "@/lib/cms/record-seo";
import { fill } from "@/lib/cms/record-labels";
import { getRecordIds } from "@/lib/cms/records";
import { loadMedicalCollege, loadRelatedMedicalColleges } from "@/lib/cms/record-server";
import type { MedicalCollegePageContent } from "@/content/cms/medical-college-page";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CollegeEnquiryForm } from "@/components/ui/CollegeEnquiryForm";
import { ScrollSpyTOC, FloatingMobileTOC } from "@/components/ui/ScrollSpyTOC";
import {
    MapPin, Star, Building2, CheckCircle2, Briefcase,
    Calendar, Users, DollarSign, BookOpen, Award,
    TrendingUp, Scale, ClipboardList, HelpCircle, Lightbulb,
    Stethoscope, Bed, GraduationCap, Wallet, CreditCard, MessageCircle, Globe
} from "lucide-react";

interface PageProps {
    params: Promise<{
        slug: string;
    }>;
}

export async function generateMetadata({ params }: PageProps) {
    const resolvedParams = await params;
    const college = await loadMedicalCollege(resolvedParams.slug);

    if (!college) {
        const L = await getContent<MedicalCollegePageContent>("medical-college-page");
        return { title: L.notFoundTitle };
    }

    return overlaySeo(entityMetadata(medicalSeo(college)), college.seo);
}

// Records added in the admin render on demand; slugs that exist nowhere (or are hidden) still return 404.
export const dynamic = 'force-dynamic';
export const dynamicParams = true;

export async function generateStaticParams() {
    return (await getRecordIds("medical-colleges")).map((slug) => ({ slug }));
}

const DEFAULT_HERO_IMAGE = "https://images.unsplash.com/photo-1631217868264-e5b90bb7e133?q=80&w=1920&auto=format&fit=crop";

// Statically imported icons render with zero flicker; any other lucide name chosen in the admin loads lazily.
const ICONS: Record<string, LucideIcon> = {
    "building-2": Building2, "trending-up": TrendingUp, "dollar-sign": DollarSign, "bed": Bed, "wallet": Wallet,
    "credit-card": CreditCard, "book-open": BookOpen, "stethoscope": Stethoscope, "graduation-cap": GraduationCap,
    "clipboard-list": ClipboardList, "users": Users, "award": Award, "scale": Scale, "circle-help": HelpCircle,
};
const headingIcon = (name: string | undefined, fallback: LucideIcon) => (
    <CmsIcon name={name} known={ICONS} fallback={fallback} className="h-6 w-6 text-[#f6c804]" />
);

export default async function MedicalCollegeDetailPage({ params }: PageProps) {
    const resolvedParams = await params;
    const college = await loadMedicalCollege(resolvedParams.slug);

    if (!college) {
        notFound();
    }

    const [L, relatedColleges] = await Promise.all([
        getContent<MedicalCollegePageContent>("medical-college-page"),
        loadRelatedMedicalColleges(college.state, college.slug),
    ]);
    const shortName = college.name.split('(')[0].trim();
    const heroIsDefault = L.heroImage === DEFAULT_HERO_IMAGE;

    // Build TOC sections
    const allSections = [
        { id: "about", label: L.tocAbout, iconName: "Building2", available: !!college.about },
        { id: "neet-cutoffs", label: L.tocNeet, iconName: "TrendingUp", available: college.neetCutoffs?.length > 0 },
        { id: "mq-fees", label: L.tocMq, iconName: "DollarSign", available: !!college.mqFees },
        { id: "hostel-fees", label: L.tocHostel, iconName: "Bed", available: college.hostelFees?.length > 0 },
        { id: "misc-fees", label: L.tocMisc, iconName: "Wallet", available: college.miscFees?.length > 0 },
        { id: "security-deposit", label: L.tocSecurity, iconName: "CreditCard", available: !!college.securityDeposit },
        { id: "courses-seats", label: L.tocSeats, iconName: "BookOpen", available: college.coursesSeats?.length > 0 },
        { id: "hospital", label: L.tocHospital, iconName: "Stethoscope", available: !!college.hospital },
        { id: "internship", label: L.tocInternship, iconName: "GraduationCap", available: !!college.internship },
        { id: "admission", label: L.tocAdmission, iconName: "ClipboardList", available: college.admissionProcess?.length > 0 },
        { id: "faculty", label: L.tocFaculty, iconName: "Users", available: college.facultyDepartments?.length > 0 },
        { id: "scholarships", label: L.tocScholarships, iconName: "Award", available: college.scholarships && college.scholarships.length > 0 },
        { id: "compare", label: L.tocCompare, iconName: "Scale", available: college.compare && college.compare.length > 0 },
        { id: "faqs", label: L.tocFaqs, iconName: "HelpCircle", available: college.faqs?.length > 0 },
        { id: "why-akash-talks", label: L.tocAkashTalks, iconName: "Lightbulb", available: college.whyChooseAkashTalks?.length > 0 },
    ];

    const sections = allSections.filter(s => s.available).map(({ available, ...rest }) => rest);

    return (
        <div className="min-h-screen bg-background pb-20">
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: jsonLdText(medicalSeo(college).jsonLd) }}
            />
            <JsonLd seo={college.seo} />
            {/* Hero Section - Premium Medical Theme Design */}
            <div className="relative h-[400px] w-full bg-slate-800 overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-teal-900/80 via-slate-900/70 to-slate-900/90 z-10" />
                <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent z-20" />

                {/* Background Image - Generic Medical Theme */}
                <div className="absolute inset-0">
                    <div
                        className={`w-full h-full ${heroIsDefault ? "bg-[url('https://images.unsplash.com/photo-1631217868264-e5b90bb7e133?q=80&w=1920&auto=format&fit=crop')]" : ""} bg-cover bg-center opacity-40`}
                        style={heroIsDefault ? undefined : { backgroundImage: `url('${L.heroImage}')` }}
                    />
                </div>

                <div className="relative z-30 container h-full flex flex-col justify-end pb-12 px-4 md:px-8">
                    <div className="max-w-4xl space-y-4">
                        {/* College Name */}
                        <h1 className="text-3xl md:text-5xl lg:text-6xl font-bold text-white tracking-tight drop-shadow-lg">
                            {college.name}
                        </h1>

                        {/* Badges */}
                        <div className="flex flex-wrap gap-2">
                            <Badge className="bg-[#f6c804] text-black hover:bg-[#e5b703] border-none text-xs md:text-sm px-2 md:px-3 py-1 font-semibold">
                                {fill(L.typeBadge, { type: college.type })}
                            </Badge>
                            {college.courses.map((course, i) => (
                                <Badge key={i} variant="outline" className="text-white border-white/40 backdrop-blur-sm text-xs md:text-sm">
                                    {course}
                                </Badge>
                            ))}
                        </div>

                        {/* Info Row */}
                        <div className="flex flex-wrap items-center text-gray-200 gap-3 md:gap-6 text-sm md:text-lg">
                            <span className="flex items-center gap-1.5 md:gap-2">
                                <MapPin className="h-4 w-4 md:h-5 md:w-5 text-[#f6c804]" /> {college.location}
                            </span>
                            <span className="flex items-center gap-1.5 md:gap-2 text-emerald-400">
                                <CheckCircle2 className="h-4 w-4 md:h-5 md:w-5 text-emerald-400" /> NMC Recognised / Verified Profile
                            </span>
                            <span className="hidden md:flex items-center gap-2">
                                <Globe className="h-5 w-5 text-green-400" />{` ${fill(L.establishedText, { established: college.established })}`}
                            </span>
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
                {/* Mobile TOC - Floating button with drawer */}
                <FloatingMobileTOC sections={sections} className="lg:hidden" labels={{ title: L.tocQuickNav, hint: L.tocQuickNavHint, close: L.tocClose }} />

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    {/* Sidebar TOC (Desktop) */}
                    <div className="hidden lg:block lg:col-span-3">
                        <div className="sticky top-24">
                            <ScrollSpyTOC sections={sections} labels={{ title: L.tocTitle }} />
                        </div>
                    </div>

                    {/* Main Content */}
                    <div className="lg:col-span-6 space-y-10">
                        {/* About */}
                        {college.about && (
                            <>
                                <section id="about" className="scroll-mt-24 space-y-4">
                                    <h2 className="text-3xl font-bold flex items-center gap-2">
                                        {headingIcon(L.iAbout, Building2)}{` ${L.hAbout}`}
                                    </h2>
                                    <div className="text-lg text-muted-foreground leading-relaxed whitespace-pre-line">
                                        {college.about}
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
                                </section>
                                <div className="h-px w-full bg-border" />
                            </>
                        )}

                        {/* NEET Cutoffs */}
                        {college.neetCutoffs?.length > 0 && (
                            <>
                                <section id="neet-cutoffs" className="scroll-mt-24 space-y-6">
                                    <h2 className="text-3xl font-bold flex items-center gap-2">
                                        {headingIcon(L.iNeet, TrendingUp)}{` ${L.hNeet}`}
                                    </h2>
                                    <div className="border rounded-xl overflow-hidden">
                                        <div className="overflow-x-auto">
                                            <table className="w-full text-sm">
                                                <thead className="bg-muted/50">
                                                    <tr>
                                                        <th className="text-left p-4 font-semibold">{L.thYear}</th>
                                                        <th className="text-left p-4 font-semibold">{L.thStateQuota}</th>
                                                        <th className="text-left p-4 font-semibold">{L.thAiq}</th>
                                                        <th className="text-left p-4 font-semibold">{L.thManagementQuota}</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y">
                                                    {college.neetCutoffs.map((cutoff, i) => (
                                                        <tr key={i} className="hover:bg-muted/30 transition-colors">
                                                            <td className="p-4 font-bold text-[#f6c804]">{cutoff.year}</td>
                                                            <td className="p-4">{cutoff.stateQuota ? fill(L.cutoffCell, { rank: cutoff.stateQuota.rank, score: cutoff.stateQuota.score }) : L.emptyCell}</td>
                                                            <td className="p-4">{cutoff.aiq ? fill(L.cutoffCell, { rank: cutoff.aiq.rank, score: cutoff.aiq.score }) : L.emptyCell}</td>
                                                            <td className="p-4">{cutoff.managementQuota ? fill(L.cutoffCell, { rank: cutoff.managementQuota.rank, score: cutoff.managementQuota.score }) : L.emptyCell}</td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                </section>
                                <div className="h-px w-full bg-border" />
                            </>
                        )}

                        {/* MQ Fees */}
                        {college.mqFees && (
                            <>
                                <section id="mq-fees" className="scroll-mt-24 space-y-6">
                                    <h2 className="text-3xl font-bold flex items-center gap-2">
                                        {headingIcon(L.iMq, DollarSign)}{` ${L.hMq}`}
                                    </h2>
                                    <div className="border rounded-xl p-6 bg-card">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                                            <div className="bg-[#f6c804]/10 rounded-xl p-5 border border-[#f6c804]/20">
                                                <p className="text-sm text-muted-foreground mb-1">{L.lblTotalFee}</p>
                                                <p className="text-3xl font-bold text-[#f6c804]">{college.mqFees.total}</p>
                                            </div>
                                            {college.mqFees.perSemester && (
                                                <div className="bg-green-500/10 rounded-xl p-5 border border-green-500/20">
                                                    <p className="text-sm text-muted-foreground mb-1">{L.lblPerSemester}</p>
                                                    <p className="text-3xl font-bold text-green-500">{college.mqFees.perSemester}</p>
                                                </div>
                                            )}
                                        </div>
                                        {college.mqFees.admissionFee && (
                                            <p className="text-sm"><strong>{L.lblAdmissionFee}</strong> {college.mqFees.admissionFee}</p>
                                        )}
                                        {college.mqFees.breakdown && (
                                            <p className="text-sm text-muted-foreground mt-2"><strong>{L.lblBreakdown}</strong> {college.mqFees.breakdown}</p>
                                        )}
                                    </div>
                                </section>
                                <div className="h-px w-full bg-border" />
                            </>
                        )}

                        {/* Hostel Fees */}
                        {college.hostelFees?.length > 0 && (
                            <>
                                <section id="hostel-fees" className="scroll-mt-24 space-y-6">
                                    <h2 className="text-3xl font-bold flex items-center gap-2">
                                        {headingIcon(L.iHostel, Bed)}{` ${L.hHostel}`}
                                    </h2>
                                    <div className="border rounded-xl overflow-hidden">
                                        <table className="w-full text-sm">
                                            <thead className="bg-muted/50">
                                                <tr>
                                                    <th className="text-left p-4 font-semibold">{L.thRoomType}</th>
                                                    <th className="text-left p-4 font-semibold">{L.thAnnual}</th>
                                                    <th className="text-left p-4 font-semibold">{L.thDeposit}</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y">
                                                {college.hostelFees.map((hostel, i) => (
                                                    <tr key={i} className="hover:bg-muted/30 transition-colors">
                                                        <td className="p-4">{hostel.roomType}</td>
                                                        <td className="p-4 font-bold text-foreground">{hostel.annual}</td>
                                                        <td className="p-4">{hostel.deposit || L.emptyCell}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </section>
                                <div className="h-px w-full bg-border" />
                            </>
                        )}

                        {/* Misc Fees */}
                        {college.miscFees?.length > 0 && (
                            <>
                                <section id="misc-fees" className="scroll-mt-24 space-y-6">
                                    <h2 className="text-3xl font-bold flex items-center gap-2">
                                        {headingIcon(L.iMisc, Wallet)}{` ${L.hMisc}`}
                                    </h2>
                                    <div className="border rounded-xl overflow-hidden">
                                        <div className="divide-y">
                                            {college.miscFees.map((fee, i) => (
                                                <div key={i} className="flex justify-between p-4 hover:bg-muted/30 transition-colors">
                                                    <span className="text-muted-foreground">{fee.label}</span>
                                                    <span className="font-medium">{fee.value}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </section>
                                <div className="h-px w-full bg-border" />
                            </>
                        )}

                        {/* Security Deposit */}
                        {college.securityDeposit && (
                            <>
                                <section id="security-deposit" className="scroll-mt-24 space-y-6">
                                    <h2 className="text-3xl font-bold flex items-center gap-2">
                                        {headingIcon(L.iSecurity, CreditCard)}{` ${L.hSecurity}`}
                                    </h2>
                                    <div className="bg-[#f6c804]/5 rounded-xl border-2 border-[#f6c804]/30 p-6">
                                        <p className="text-2xl font-bold text-[#f6c804]">{college.securityDeposit}</p>
                                        <p className="text-sm text-muted-foreground mt-2">{L.securityNote}</p>
                                    </div>
                                </section>
                                <div className="h-px w-full bg-border" />
                            </>
                        )}

                        {/* Courses & Seats */}
                        {college.coursesSeats?.length > 0 && (
                            <>
                                <section id="courses-seats" className="scroll-mt-24 space-y-6">
                                    <h2 className="text-3xl font-bold flex items-center gap-2">
                                        {headingIcon(L.iSeats, BookOpen)}{` ${L.hSeats}`}
                                    </h2>
                                    <div className="border rounded-xl overflow-hidden">
                                        <table className="w-full text-sm">
                                            <thead className="bg-muted/50">
                                                <tr>
                                                    <th className="text-left p-4 font-semibold">{L.thCourse}</th>
                                                    <th className="text-left p-4 font-semibold">{L.thTotalSeats}</th>
                                                    <th className="text-left p-4 font-semibold">{L.thStateQuota}</th>
                                                    <th className="text-left p-4 font-semibold">{L.thMqSeats}</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y">
                                                {college.coursesSeats.map((course, i) => (
                                                    <tr key={i} className="hover:bg-muted/30 transition-colors">
                                                        <td className="p-4 font-bold">{course.course}</td>
                                                        <td className="p-4 text-[#f6c804] font-semibold">{course.totalSeats}</td>
                                                        <td className="p-4">{course.stateQuota || L.emptyCell}</td>
                                                        <td className="p-4">{course.managementQuota || L.emptyCell}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </section>
                                <div className="h-px w-full bg-border" />
                            </>
                        )}

                        {/* Hospital Info */}
                        {college.hospital && (
                            <>
                                <section id="hospital" className="scroll-mt-24 space-y-6">
                                    <h2 className="text-3xl font-bold flex items-center gap-2">
                                        {headingIcon(L.iHospital, Stethoscope)}{` ${L.hHospital}`}
                                    </h2>
                                    <div className="border rounded-xl p-6 bg-card">
                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                            <div className="text-center p-4 bg-muted/30 rounded-lg">
                                                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">{L.lblHospitalName}</p>
                                                <p className="font-bold text-lg">{college.hospital.name}</p>
                                            </div>
                                            <div className="text-center p-4 bg-[#f6c804]/10 rounded-lg">
                                                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">{L.lblBeds}</p>
                                                <p className="font-bold text-2xl text-[#f6c804]">{college.hospital.beds}+</p>
                                            </div>
                                            {college.hospital.patientLoad && (
                                                <div className="text-center p-4 bg-green-500/10 rounded-lg">
                                                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">{L.lblPatientLoad}</p>
                                                    <p className="font-bold text-lg text-green-600">{college.hospital.patientLoad}</p>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </section>
                                <div className="h-px w-full bg-border" />
                            </>
                        )}

                        {/* Internship */}
                        {college.internship && (
                            <>
                                <section id="internship" className="scroll-mt-24 space-y-6">
                                    <h2 className="text-3xl font-bold flex items-center gap-2">
                                        {headingIcon(L.iInternship, GraduationCap)}{` ${L.hInternship}`}
                                    </h2>
                                    <div className="border rounded-xl p-6 bg-card">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <div className="p-5 bg-muted/30 rounded-xl">
                                                <p className="text-sm text-muted-foreground mb-1">{L.lblDuration}</p>
                                                <p className="text-xl font-bold">{college.internship.duration}</p>
                                            </div>
                                            <div className="p-5 bg-green-500/10 rounded-xl border border-green-500/20">
                                                <p className="text-sm text-muted-foreground mb-1">{L.lblStipend}</p>
                                                <p className="text-xl font-bold text-green-500">{college.internship.stipend}</p>
                                            </div>
                                        </div>
                                    </div>
                                </section>
                                <div className="h-px w-full bg-border" />
                            </>
                        )}

                        {/* Admission Process */}
                        {college.admissionProcess?.length > 0 && (
                            <>
                                <section id="admission" className="scroll-mt-24 space-y-6">
                                    <h2 className="text-3xl font-bold flex items-center gap-2">
                                        {headingIcon(L.iAdmission, ClipboardList)}{` ${L.hAdmission}`}
                                    </h2>
                                    <div className="space-y-4">
                                        {college.admissionProcess.map((step, i) => (
                                            <div key={i} className="flex gap-4">
                                                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-[#f6c804] text-black font-bold flex items-center justify-center text-sm">
                                                    {i + 1}
                                                </div>
                                                <div className="flex-1 pt-1 text-muted-foreground">{step}</div>
                                            </div>
                                        ))}
                                    </div>
                                </section>
                                <div className="h-px w-full bg-border" />
                            </>
                        )}

                        {/* Faculty & Departments */}
                        {college.facultyDepartments?.length > 0 && (
                            <>
                                <section id="faculty" className="scroll-mt-24 space-y-6">
                                    <h2 className="text-3xl font-bold flex items-center gap-2">
                                        {headingIcon(L.iFaculty, Users)}{` ${L.hFaculty}`}
                                    </h2>
                                    <div className="flex flex-wrap gap-2">
                                        {college.facultyDepartments.map((dept, i) => (
                                            <Badge key={i} variant="secondary" className="py-2 px-4 text-sm">
                                                {dept}
                                            </Badge>
                                        ))}
                                    </div>
                                </section>
                                <div className="h-px w-full bg-border" />
                            </>
                        )}

                        {/* Scholarships */}
                        {college.scholarships && college.scholarships.length > 0 && (
                            <>
                                <section id="scholarships" className="scroll-mt-24 space-y-6">
                                    <h2 className="text-3xl font-bold flex items-center gap-2">
                                        {headingIcon(L.iScholarships, Award)}{` ${L.hScholarships}`}
                                    </h2>
                                    <div className="space-y-4">
                                        {college.scholarships.map((scholarship, i) => (
                                            <div key={i} className="border rounded-xl overflow-hidden">
                                                <div className="bg-muted/50 px-4 py-3 border-b">
                                                    <h3 className="font-bold">{scholarship.title}</h3>
                                                </div>
                                                <div className="divide-y">
                                                    {scholarship.items.map((item, j) => (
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

                        {/* Compare */}
                        {college.compare && college.compare.length > 0 && (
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
                                                    <th className="px-4 py-3 text-left text-sm font-semibold text-muted-foreground">{L.thCompetitor}</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y">
                                                {college.compare.map((row, i) => (
                                                    <tr key={i} className="hover:bg-muted/30 transition-colors">
                                                        <td className="px-4 py-3 text-sm font-medium">{row.parameter}</td>
                                                        <td className="px-4 py-3 text-sm text-[#f6c804] font-medium">{row.thisCollege}</td>
                                                        <td className="px-4 py-3 text-sm text-muted-foreground">{row.competitor1}</td>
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
                        {college.faqs?.length > 0 && (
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

                        {/* Why Akash Talks */}
                        {college.whyChooseAkashTalks?.length > 0 && (
                            <section id="why-akash-talks" className="scroll-mt-24 space-y-6">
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
                        )}
                    </div>

                    {/* Right Sidebar: Enquiry Form */}
                    <div className="lg:col-span-3">
                        <div className="sticky top-24 space-y-6">
                            <div className="border border-[#f6c804]/20 rounded-2xl p-6 bg-card shadow-lg relative overflow-hidden">
                                <div className="absolute top-0 left-0 w-full h-1 bg-[#f6c804]" />
                                <h3 className="text-xl font-bold mb-2">{L.enquiryTitle}</h3>
                                <p className="text-sm text-muted-foreground mb-6">{fill(L.enquiryText, { name: college.name })}</p>

                                <CollegeEnquiryForm collegeName={college.name} />

                                <p className="text-xs text-center text-muted-foreground mt-4">
                                    {L.enquiryNote}
                                </p>
                            </div>

                            <a
                                href={L.whatsappUrl}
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

            {relatedColleges.length > 0 && (
                <div className="w-full px-4 md:px-8 py-12">
                    <h2 className="text-2xl font-bold mb-6">{fill(L.relatedTitle, { state: college.state })}</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        {relatedColleges.map((related) => (
                            <a
                                key={related.slug}
                                href={`/medical-colleges/${related.slug}`}
                                className="block p-4 border rounded-xl bg-card hover:border-[#f6c804]/50 hover:shadow-md transition-all"
                            >
                                <h3 className="font-semibold text-sm mb-1 line-clamp-2">{related.name}</h3>
                                <p className="text-xs text-muted-foreground">{related.location}</p>
                                <p className="text-xs text-[#f6c804] mt-2">{L.viewDetails}</p>
                            </a>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
