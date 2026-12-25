import { Target, Award, Heart, CheckCircle, Building2, GraduationCap, Briefcase } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { CursorTrackingCTA } from "@/components/ui/CursorTrackingCTA";
import { CmsIcon } from "@/components/cms/CmsIcon";
import { companyInfo } from "@/lib/data";
import { sitePageByPath, sitePageMetadata } from "@/lib/seo";
import { getContents } from "@/lib/cms/content";
import { overlaySeo } from "@/content/cms/p2a-helpers";
import type { AboutContent } from "@/content/cms/about.defaults";

export const dynamic = 'force-static';
export const revalidate = 3600;

const KNOWN = { "building-2": Building2, "graduation-cap": GraduationCap, target: Target, briefcase: Briefcase, heart: Heart, award: Award, "check-circle": CheckCircle };

export async function generateMetadata(): Promise<Metadata> {
    const { about } = await getContents(["about"]);
    return overlaySeo(sitePageMetadata(sitePageByPath("/about")), (about as AboutContent).seo);
}

export default async function AboutPage() {
    const docs = await getContents(["about", "site"]);
    const c = docs.about as AboutContent;
    const siteCompany = (docs.site as { company?: { states?: string[] } } | undefined)?.company;
    const states = siteCompany?.states ?? companyInfo.states;
    const { stats, mission, values, contact } = c;

    return (
        <div className="min-h-screen bg-background">
            {/* Hero Section */}
            <section className="pt-24 pb-16 px-4 bg-gradient-to-b from-primary/5 to-transparent">
                <div className="container max-w-5xl mx-auto text-center">
                    <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-6">
                        {c.hero.titlePrefix}{c.hero.titleHighlight ? <>{" "}<span className="text-[#f6c804]">{c.hero.titleHighlight}</span></> : null}
                    </h1>
                    <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
                        {c.hero.description}
                    </p>
                </div>
            </section>

            {/* Stats Section */}
            {stats.enabled && (
            <section className="py-12 px-4">
                <div className="container max-w-5xl mx-auto">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                        {stats.items.map((stat) => (
                            <div key={stat.label} className="text-center p-6 bg-card rounded-xl border shadow-sm">
                                <CmsIcon name={stat.icon} known={KNOWN} className="h-8 w-8 text-[#f6c804] mx-auto mb-3" />
                                <div className="text-3xl md:text-4xl font-bold text-foreground">{stat.number}</div>
                                <div className="text-sm text-muted-foreground mt-1">{stat.label}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>
            )}

            {/* Mission Section */}
            <section className="py-16 px-4 bg-secondary/30">
                <div className="container max-w-5xl mx-auto">
                    <div className="grid md:grid-cols-2 gap-12 items-center">
                        <div>
                            <h2 className="text-3xl font-bold mb-6">{mission.title}</h2>
                            <p className="text-muted-foreground leading-relaxed mb-4">
                                {mission.intro}
                            </p>
                            <ul className="space-y-3">
                                {mission.services.map((service, index) => (
                                    <li key={index} className="flex items-start gap-3">
                                        <CmsIcon name={mission.bulletIcon} known={KNOWN} className="h-5 w-5 text-[#f6c804] mt-0.5 flex-shrink-0" />
                                        <span className="text-muted-foreground">{service}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                        <div className="bg-card rounded-xl p-8 border shadow-md">
                            <h3 className="text-xl font-bold mb-4">{mission.statesTitle}</h3>
                            <div className="flex flex-wrap gap-2">
                                {states.map((state) => (
                                    <span key={state} className="px-4 py-2 bg-[#f6c804]/10 text-[#f6c804] rounded-full text-sm font-medium">
                                        {state}
                                    </span>
                                ))}
                            </div>
                            <div className="mt-6 pt-6 border-t">
                                <p className="text-sm text-muted-foreground">
                                    {mission.basedPrefix}<strong>{mission.basedBold}</strong>{mission.basedSuffix}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Values Section */}
            <section className="py-16 px-4">
                <div className="container max-w-5xl mx-auto">
                    <div className="text-center mb-12">
                        <h2 className="text-3xl font-bold mb-4">{values.title}</h2>
                        <p className="text-muted-foreground max-w-2xl mx-auto">
                            {values.subtitle}
                        </p>
                    </div>
                    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {values.items.map((value) => (
                            <div key={value.title} className="p-6 bg-card rounded-xl border shadow-sm hover:shadow-md transition-shadow">
                                <CmsIcon name={value.icon} known={KNOWN} className="h-10 w-10 text-[#f6c804] mb-4" />
                                <h3 className="text-lg font-bold mb-2">{value.title}</h3>
                                <p className="text-sm text-muted-foreground">{value.description}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Contact Us Section */}
            {contact.enabled && (
            <section className="py-16 px-4 bg-secondary/30">
                <div className="container max-w-5xl mx-auto text-center">
                    <h2 className="text-3xl font-bold mb-4">{contact.title}</h2>
                    <p className="text-muted-foreground max-w-2xl mx-auto mb-8">
                        {contact.description}
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <Link href={contact.contactHref}>
                            <Button className="bg-[#f6c804] hover:bg-[#e5b703] text-black font-bold px-8 py-3 rounded-full">
                                {contact.contactLabel}
                            </Button>
                        </Link>
                        <Link href={contact.whatsappHref} target="_blank">
                            <Button variant="outline" className="border-[#25D366] text-[#25D366] hover:bg-[#25D366]/10 px-8 py-3 rounded-full">
                                {contact.whatsappLabel}
                            </Button>
                        </Link>
                    </div>
                </div>
            </section>
            )}

            {/* CTA Section - Cursor Tracking Interactive */}
            {c.showCtaBanner && <CursorTrackingCTA content={c.ctaBanner} />}
        </div>
    );
}
