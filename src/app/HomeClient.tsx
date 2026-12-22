"use client"

import Link from "next/link";
import Image from "next/image";
import React, { useState, useEffect, lazy, Suspense } from "react";
import { LazyMotion, domAnimation, m } from "framer-motion";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { MagneticWrapper } from "@/components/ui/magnetic-wrapper";
import { LayoutContainer } from "@/components/layout/LayoutContainer";
import { ArrowRight, Building2, GraduationCap, Users, Phone, ChevronDown, Shield, Award, MapPin, Mail } from "lucide-react";
import { colleges as bundledColleges, companyInfo, type College } from "@/lib/data";
import { useCounsellingDialog } from "@/components/providers/CounsellingDialogProvider";
import { YouTubeVideo } from "@/lib/youtube";
import { CmsIcon } from "@/components/cms/CmsIcon";
import { homeDefaults, type HomeContent } from "@/content/cms/home.defaults";
import { testimonialsDefaults, type TestimonialItem } from "@/content/cms/testimonials";
import { YouTubeSectionSkeleton } from "@/components/home/YouTubeSectionSkeleton";
import { useSiteContent } from "@/components/cms/SiteContentProvider";

const YouTubeSection = lazy(() => import("@/components/home/YouTubeSection").then(mod => ({ default: mod.YouTubeSection })));

// Animation variants
const fadeInUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 }
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.2
    }
  }
};

const TopCollegesIcon = () => (
  <div className="w-24 h-24 mb-6 animate-float flex items-center justify-center">
    <svg width="96" height="96" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" className="w-24 h-24">
      <defs>
        <linearGradient id="goldGradient1" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style={{ stopColor: '#f6c804', stopOpacity: 1 }} />
          <stop offset="100%" style={{ stopColor: '#ff9900', stopOpacity: 1 }} />
        </linearGradient>
      </defs>
      <rect x="20" y="50" width="15" height="30" fill="url(#goldGradient1)" rx="2" className="transition-all duration-500 group-hover:translate-y-[-10px] group-hover:h-[40px]" />
      <rect x="42.5" y="30" width="15" height="50" fill="url(#goldGradient1)" rx="2" className="transition-all duration-500 group-hover:translate-y-[-20px] group-hover:h-[70px]" />
      <rect x="65" y="60" width="15" height="20" fill="url(#goldGradient1)" rx="2" className="transition-all duration-500 group-hover:translate-y-[-5px] group-hover:h-[25px]" />
      <path d="M50 10L53 18H62L55 23L58 31L50 26L42 31L45 23L38 18H47L50 10Z" fill="#f6c804" className="origin-[50px_20px] transition-transform duration-700 group-hover:rotate-[360deg]" />
    </svg>
  </div>
);

const ExpertGuidanceIcon = () => (
  <div className="w-24 h-24 mb-6 animate-float-delayed flex items-center justify-center">
    <svg width="96" height="96" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" className="w-24 h-24">
      <defs>
        <linearGradient id="goldGradient2" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style={{ stopColor: '#f6c804', stopOpacity: 1 }} />
          <stop offset="100%" style={{ stopColor: '#ff9900', stopOpacity: 1 }} />
        </linearGradient>
      </defs>
      <circle cx="50" cy="50" r="40" stroke="url(#goldGradient2)" strokeWidth="4" fill="none" strokeDasharray="10 5" className="origin-[50px_50px] transition-transform duration-[2000ms] group-hover:rotate-[180deg]" />
      <path d="M50 20 L55 50 L50 80 L45 50 Z" fill="url(#goldGradient2)" className="origin-[50px_50px] transition-transform duration-700 group-hover:rotate-[45deg]" />
      <circle cx="50" cy="50" r="5" fill="#f6c804" />
    </svg>
  </div>
);

const StudentCommunityIcon = () => (
  <div className="w-24 h-24 mb-6 animate-float-delayed-2 flex items-center justify-center">
    <svg width="96" height="96" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" className="w-24 h-24">
      <defs>
        <linearGradient id="goldGradient3" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style={{ stopColor: '#f6c804', stopOpacity: 1 }} />
          <stop offset="100%" style={{ stopColor: '#ff9900', stopOpacity: 1 }} />
        </linearGradient>
      </defs>
      <circle cx="35" cy="45" r="12" fill="url(#goldGradient3)" opacity="0.8" className="transition-transform duration-500 group-hover:scale-110 origin-[35px_45px]" />
      <circle cx="65" cy="45" r="12" fill="url(#goldGradient3)" opacity="0.8" className="transition-transform duration-500 group-hover:scale-110 origin-[65px_45px]" />
      <circle cx="50" cy="70" r="15" fill="url(#goldGradient3)" className="transition-transform duration-500 group-hover:scale-110 origin-[50px_70px]" />
      <path d="M35 45 Q50 45 65 45" stroke="#f6c804" strokeWidth="2" fill="none" strokeDasharray="4 4" />
      <path d="M35 45 Q42.5 57.5 50 70" stroke="#f6c804" strokeWidth="2" fill="none" strokeDasharray="4 4" />
      <path d="M65 45 Q57.5 57.5 50 70" stroke="#f6c804" strokeWidth="2" fill="none" strokeDasharray="4 4" />
    </svg>
  </div>
);

const KNOWN_ICONS = { 'arrow-right': ArrowRight, phone: Phone, shield: Shield, award: Award, 'map-pin': MapPin, mail: Mail, 'chevron-down': ChevronDown, 'building-2': Building2, 'graduation-cap': GraduationCap, users: Users };
const FEATURE_ART = [TopCollegesIcon, ExpertGuidanceIcon, StudentCommunityIcon];

/** "Heading" + optional highlighted word (rendered like the original `Heading <span>Word</span>`). */
function Hl({ title, hl, className = "gradient-text-yellow" }: { title: string; hl?: string; className?: string }) {
  return (
    <>
      {title}
      {hl ? <>{title ? " " : null}<span className={className}>{hl}</span></> : null}
    </>
  );
}

interface HomeClientProps {
  recentVideos: YouTubeVideo[];
  popularVideos: YouTubeVideo[];
  content?: HomeContent;
  testimonials?: TestimonialItem[];
  colleges?: College[];
  company?: { name: string; phones: string[]; email: string; states: string[] };
}

export default function HomeClient({ recentVideos, popularVideos, content = homeDefaults, testimonials = testimonialsDefaults.items, company = companyInfo, colleges = bundledColleges }: HomeClientProps) {
  const c = content;
  const featuredColleges = colleges.slice(0, c.featured.count);
  const [imageLoaded, setImageLoaded] = useState(false);
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const { openDialog } = useCounsellingDialog();
  const { site } = useSiteContent();

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <LazyMotion features={domAnimation}>
      <div className="flex flex-col min-h-screen overflow-x-hidden">
        {/* Hero Section - Full Viewport Height with Background Image */}
        <section className="relative w-full min-h-[85vh] md:h-screen flex items-center justify-center overflow-hidden bg-background">
          {/* Side Margin Overlays - blend with navbar */}
          <div className="absolute inset-y-0 left-0 w-[5%] bg-background z-20" />
          <div className="absolute inset-y-0 right-0 w-[5%] bg-background z-20" />

          {/* Background Image Container - centered with margins */}
          <div className="absolute inset-y-0 left-[5%] right-[5%] z-0 rounded-[2rem] overflow-hidden">
            <Image
              src={c.hero.image}
              alt={c.hero.imageAlt}
              fill
              sizes="90vw"
              className={`object-cover transition-all duration-1000 ease-out md:object-center object-[center_30%] ${imageLoaded ? 'blur-0 scale-100' : 'blur-xl scale-105 brightness-50'}`}
              priority
              onLoad={() => setImageLoaded(true)}
            />
            {/* Base Dark Overlay */}
            <div className="absolute inset-0 bg-black/40" />

            {/* Static Gradient Overlay - Subtle Pulse */}
            <div
              className="absolute inset-0 bg-gradient-to-tr from-black/80 via-black/20 to-black/80 opacity-80 animate-pulse-slow"
            />
          </div>

          {/* Main Content Container - Floating Rounded Card */}
          <m.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="relative z-10 w-[90%] max-w-7xl mx-auto text-white"
          >
            <div className="relative bg-transparent rounded-[2.5rem] shadow-2xl overflow-hidden">
              {/* Inner Content */}
              <div className="relative z-10 px-5 md:px-12 lg:px-16 py-6 md:py-12">

                {/* Hero Content */}
                <m.div
                  variants={staggerContainer}
                  initial="hidden"
                  animate="visible"
                  className="text-center space-y-4 md:space-y-6 py-6 md:py-12"
                >
                  {/* Headline */}
                  <m.h1
                    variants={fadeInUp}
                    className="text-4xl font-bold tracking-tight sm:text-4xl md:text-5xl lg:text-7xl"
                  >
                    {c.hero.titleLine1}{" "}
                    <span className="gradient-text-yellow">{c.hero.titleHighlight1}</span>
                    <br />
                    {c.hero.titleLine2}
                  </m.h1>

                  <p className="text-white/90 font-semibold">{c.hero.brandName || company.name}</p>

                  {/* Specific Description Text */}
                  <m.p
                    variants={fadeInUp}
                    className="text-white/80 text-base md:text-xl max-w-3xl mx-auto pt-3 md:pt-4"
                  >
                    {c.hero.description}
                  </m.p>

                  {/* Buttons */}
                  <m.div
                    variants={fadeInUp}
                    className="flex flex-col sm:flex-row gap-4 md:gap-4 justify-center pt-4 md:pt-4 items-center"
                  >
                    <Link href={c.hero.primaryCtaHref} className="inline-flex items-center justify-center h-14 md:h-14 px-10 md:px-10 text-lg md:text-lg font-semibold bg-[#f6c804] hover:bg-[#e5b703] text-black rounded-full hover:scale-105 hover:shadow-[0_0_30px_rgba(246,200,4,0.5)] transition-all duration-300">
                      {c.hero.primaryCtaLabel} <CmsIcon name={c.hero.primaryCtaIcon} known={KNOWN_ICONS} className="ml-2 h-4 w-4 md:h-5 md:w-5" />
                    </Link>

                    <MagneticWrapper strength={0.4} range={150}>
                      <Button
                        onClick={() => openDialog()}
                        variant="outline"
                        size="lg"
                        className="h-14 md:h-14 px-10 md:px-10 text-lg md:text-lg rounded-full bg-secondary/50 backdrop-blur-sm border-white/40 dark:border-white hover:bg-white/10 hover:scale-105 hover:shadow-lg transition-all duration-300 text-white"
                      >
                        <CmsIcon name={c.hero.secondaryCtaIcon} known={KNOWN_ICONS} className="mr-2 h-5 w-5" />
                        {c.hero.secondaryCtaLabel}
                      </Button>
                    </MagneticWrapper>
                  </m.div>

                  {/* Phone Numbers */}
                  {c.hero.showContactLinks && (
                  <m.div
                    variants={fadeInUp}
                    className="flex flex-wrap justify-center gap-5 md:gap-6 text-sm md:text-sm text-muted-foreground mt-4"
                  >
                    {company.phones.map((phone) => (
                      <a key={phone} href={`tel:${phone.replace(/\s/g, '')}`} className="flex items-center gap-2 hover:text-[#f6c804] transition-colors">
                        <Phone className="h-4 w-4" /> {phone}
                      </a>
                    ))}
                    <a href={`mailto:${company.email}`} className="flex items-center gap-2 hover:text-[#f6c804] transition-colors">
                      <Mail className="h-4 w-4" /> {company.email}
                    </a>
                  </m.div>
                  )}
                </m.div>

                {/* Floating Trust Pills - Inside Container Bottom */}
                <m.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.8, duration: 0.6 }}
                  className="flex flex-wrap justify-center gap-3 md:gap-4 pb-4 md:pb-4 mt-4 md:mt-0"
                >
                  {c.hero.pills.map((pill, index) => (
                    <div key={index} className={`${["animate-float", "animate-float-delayed", "animate-float-delayed-2"][index % 3]} flex items-center gap-2 md:gap-2 bg-secondary/50 backdrop-blur-sm border border-border/50 dark:border-white rounded-full px-5 md:px-5 py-2.5 md:py-2.5 text-sm md:text-sm font-medium`}>
                      <CmsIcon name={pill.icon} known={KNOWN_ICONS} className="h-4 w-4 md:h-4 md:w-4 text-[#f6c804]" /> {pill.label}
                    </div>
                  ))}
                </m.div>
              </div>
            </div>
          </m.div>

          {/* Scroll Down Arrow - Outside Container */}
          <m.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, y: [0, 10, 0] }}
            transition={{
              opacity: { delay: 1.2, duration: 0.5 },
              y: { duration: 2, repeat: Infinity, ease: "easeInOut" }
            }}
            onClick={() => scrollToSection('features-section')}
            className="hidden md:block absolute bottom-8 left-1/2 -translate-x-1/2 z-20 p-3 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 text-white hover:bg-white/20 transition-all duration-300 cursor-pointer"
            aria-label={c.hero.scrollLabel}
          >
            <ChevronDown className="h-6 w-6" />
          </m.button>
        </section>

        {/* Stats Section - REMOVED */}

        {/* Features Section */}
        {c.features.enabled && (
        <section id="features-section" className="w-full py-12 md:py-20 relative overflow-hidden">
          {/* Decorative background glow */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-[#f6c804]/5 rounded-full blur-[120px] pointer-events-none -z-10" />
          
          <LayoutContainer>
            <m.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-100px" }}
              variants={staggerContainer}
              className="text-center space-y-4 mb-10"
            >
              <m.h2 variants={fadeInUp} className="text-3xl md:text-4xl lg:text-5xl font-bold">
                <Hl title={c.features.title} hl={c.features.highlight} />
              </m.h2>
              <m.p variants={fadeInUp} className="text-muted-foreground text-lg max-w-2xl mx-auto">
                {c.features.subtitle}
              </m.p>
              <m.div variants={fadeInUp} className="h-1.5 w-24 bg-[#f6c804] mx-auto mt-6 rounded-full" />
            </m.div>

            <m.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-100px" }}
              variants={staggerContainer}
              className="grid gap-8 md:grid-cols-3"
            >
              {c.features.items.map((feature, index) => (
                <m.div
                  key={index}
                  variants={fadeInUp}
                  className="relative group overflow-hidden rounded-3xl border border-border/50 bg-card/25 p-8 backdrop-blur-md transition-all duration-500 hover:-translate-y-4 hover:shadow-2xl hover:shadow-[#f6c804]/5 hover:border-[#f6c804]/30 flex flex-col items-center text-center"
                >
                  {/* Decorative background glow for card hover */}
                  <div className="absolute -inset-px bg-gradient-to-br from-[#f6c804]/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-3xl -z-10" />
                  
                  {feature.icon ? (
                    <div className="w-24 h-24 mb-6 flex items-center justify-center">
                      <CmsIcon name={feature.icon} known={KNOWN_ICONS} className="w-16 h-16 text-[#f6c804]" />
                    </div>
                  ) : (() => { const Art = FEATURE_ART[index % FEATURE_ART.length]; return <Art />; })()}
                  
                  <h3 className="text-2xl font-bold mb-4 tracking-tight group-hover:text-[#f6c804] transition-colors duration-300">{feature.title}</h3>
                  <p className="text-muted-foreground leading-relaxed text-base">{feature.description}</p>
                </m.div>
              ))}
            </m.div>
          </LayoutContainer>
        </section>
        )}

        {/* Featured Colleges */}
        {c.featured.enabled && (
        <section id="colleges-section" className="w-full py-12 md:py-20 bg-card/20">
          <LayoutContainer>
            <m.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-100px" }}
              variants={staggerContainer}
              className="text-center space-y-4 mb-10"
            >
              <m.h2 variants={fadeInUp} className="text-3xl md:text-4xl lg:text-5xl font-bold">
                <Hl title={c.featured.title} hl={c.featured.highlight} />
              </m.h2>
              <m.p variants={fadeInUp} className="text-muted-foreground text-lg max-w-2xl mx-auto">
                {c.featured.subtitle}
              </m.p>
              <m.div variants={fadeInUp} className="h-1.5 w-24 bg-[#f6c804] mx-auto mt-6 rounded-full" />
            </m.div>

            <m.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-100px" }}
              variants={staggerContainer}
              className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
            >
              {featuredColleges.map((college, index) => (
                <m.div key={college.id} variants={fadeInUp} className="h-full">
                  <Link href={`/colleges/${college.slug}`} className="block h-full">
                    <div className="group relative overflow-hidden rounded-3xl border border-border/50 bg-card/50 p-3 transition-all duration-300 hover:border-[#f6c804]/50 hover:shadow-lg hover:scale-[1.02] flex flex-col h-full">
                      <div className="aspect-video w-full overflow-hidden rounded-2xl bg-muted relative shrink-0">
                        {college.imageUrl ? (
                          <Image
                            src={college.imageUrl}
                            alt={college.name}
                            fill
                            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                            quality={75}
                            className="object-cover transition-transform duration-500 group-hover:scale-110"
                          />
                        ) : (
                          <div className="absolute inset-0 flex items-center justify-center text-muted-foreground bg-gradient-to-br from-secondary to-secondary/50">
                            <Building2 className="h-12 w-12 opacity-50" />
                          </div>
                        )}
                        {/* Overlay gradient on hover */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                      </div>
                      <div className="p-4 flex-1 flex flex-col justify-between">
                        <div>
                          <h3 className="font-semibold text-lg group-hover:text-[#f6c804] transition-colors">{college.name}</h3>
                          <p className="text-sm text-muted-foreground">{college.location}</p>
                          <div className="mt-3 flex flex-wrap gap-2">
                            {college.tags.slice(0, 2).map((tag) => (
                              <span key={tag} className="px-3 py-1 bg-[#f6c804]/10 text-[#946f00] dark:text-[#f6c804] rounded-full text-xs font-medium">
                                {tag}
                              </span>
                            ))}
                          </div>
                        </div>
                        <div className="mt-4 pt-4 border-t border-border/20 flex items-center justify-between">
                          <span className="text-sm font-medium">{college.fees}</span>
                          <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">College guide</span>
                        </div>
                      </div>
                    </div>
                  </Link>
                </m.div>
              ))}
            </m.div>

            <m.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.4 }}
              className="mt-8 flex justify-center"
            >
              <Link href={c.featured.viewAllHref} className="inline-flex items-center justify-center rounded-full px-8 hover:scale-105 transition-all duration-300 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-11 text-base">
                {c.featured.viewAllLabel}
              </Link>
            </m.div>
          </LayoutContainer>
        </section>
        )}

        {/* Testimonials Section - Verified Students Feedback */}
        {c.testimonials.enabled && (
        <section id="testimonials-section" className="w-full py-12 md:py-20 overflow-hidden bg-muted/30">
          <LayoutContainer>
            <m.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-100px" }}
              variants={staggerContainer}
              className="text-center space-y-4 mb-10"
            >
              <m.div variants={fadeInUp} className="flex justify-center">
                <div className="inline-flex items-center gap-2.5 px-5 py-2 rounded-full border border-[#f6c804]/30 bg-[#f6c804]/5 backdrop-blur-md shadow-lg shadow-[#f6c804]/5 relative overflow-hidden group">
                  <div className="relative w-5 h-5 shrink-0 flex items-center justify-center">
                    {/* Animated Golden Seal SVG */}
                    <svg className="w-full h-full" fill="none" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      {/* Pulsing outer ring */}
                      <circle className="animate-pulse-ring" cx="12" cy="12" opacity="0.4" r="9" stroke="#f6c804" strokeWidth="1"></circle>
                      {/* Main seal circle */}
                      <circle cx="12" cy="12" fill="#f6c804" fillOpacity="0.15" r="10" stroke="#f6c804" strokeWidth="1.5"></circle>
                      {/* Animated Checkmark */}
                      <path className="animate-draw-check" d="M7 12L10 15L17 8" stroke="#f6c804" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5"></path>
                      {/* Sparkles */}
                      <circle className="animate-sparkle" cx="19" cy="5" fill="#f6c804" r="1.2" style={{ animationDelay: "0.2s" }}></circle>
                      <circle className="animate-sparkle" cx="4" cy="18" fill="#f6c804" r="0.9" style={{ animationDelay: "1.1s" }}></circle>
                      <circle className="animate-sparkle" cx="20" cy="19" fill="#f6c804" r="0.9" style={{ animationDelay: "0.7s" }}></circle>
                    </svg>
                  </div>
                  <span className="font-headline font-bold text-xs uppercase tracking-[0.15em] text-[#f6c804] whitespace-nowrap">
                    {c.testimonials.badge}
                  </span>
                </div>
              </m.div>
              <m.h2 variants={fadeInUp} className="text-3xl md:text-4xl lg:text-5xl font-bold">
                <Hl title={c.testimonials.title} hl={c.testimonials.highlight} />
              </m.h2>
              <m.p variants={fadeInUp} className="text-muted-foreground text-lg max-w-2xl mx-auto">
                {c.testimonials.subtitle}
              </m.p>
              <m.div variants={fadeInUp} className="h-1.5 w-24 bg-[#f6c804] mx-auto mt-6 rounded-full" />
            </m.div>

            {/* Marquee Animation Container */}
            <div className="relative w-full overflow-hidden mask-linear-fade">
              <div className="flex gap-6 animate-scroll hover:[animation-play-state:paused] w-max">
                {[...testimonials, ...testimonials].map((testimonial, index) => (
                  <div
                    key={`${testimonial.id}-${index}`}
                    className="w-[350px] md:w-[400px] flex-shrink-0 p-6 rounded-3xl border border-border/50 bg-card shadow-sm hover:shadow-xl hover:border-[#f6c804]/30 hover:scale-[1.02] transition-all duration-300"
                  >
                    <div className="flex items-center gap-4 mb-4">
                      <div className="relative h-12 w-12 rounded-full overflow-hidden border-2 border-[#f6c804]/20">
                        <Image
                          src={testimonial.avatarUrl}
                          alt={testimonial.avatarAlt || testimonial.name}
                          width={48}
                          height={48}
                          className="h-full w-full object-cover"
                          loading="lazy"
                        />
                      </div>
                      <div>
                        <p className="font-bold text-lg leading-none">{testimonial.name}</p>
                        <p className="text-sm text-muted-foreground">{testimonial.role}</p>
                      </div>
                    </div>
                    <p className="text-muted-foreground italic">&quot;{testimonial.message}&quot;</p>
                    <div className="mt-4 flex text-[#f6c804]">
                      {Array.from({ length: Math.max(0, Math.floor(c.testimonials.stars)) }, (_, k) => k + 1).map((star) => (
                        <span key={star}>★</span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </LayoutContainer>
        </section>
        )}

        {/* States Section */}
        {c.states.enabled && (
        <section id="states-section" className="w-full py-12 md:py-20 bg-card/20">
          <LayoutContainer>
            <m.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-100px" }}
              variants={staggerContainer}
              className="text-center space-y-4 mb-10"
            >
              <m.h2 variants={fadeInUp} className="text-3xl md:text-4xl lg:text-5xl font-bold">
                <Hl title={c.states.title} hl={c.states.highlight} />
              </m.h2>
              <m.p variants={fadeInUp} className="text-muted-foreground text-lg max-w-2xl mx-auto">
                {c.states.subtitle}
              </m.p>
              <m.div variants={fadeInUp} className="h-1.5 w-24 bg-[#f6c804] mx-auto mt-6 rounded-full" />
            </m.div>

            <m.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={staggerContainer}
              className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-[repeat(7,minmax(0,1fr))]"
            >
              {company.states.map((state) => (
                <m.div
                  key={state}
                  variants={fadeInUp}
                >
                  <Link href={`/colleges?type=All&state=${encodeURIComponent(state)}`} className="block h-full">
                    <div className="h-full p-4 border border-border/50 rounded-2xl bg-card/30 text-center hover:border-[#f6c804]/50 hover:bg-card/50 hover:scale-105 transition-all duration-300 flex items-center justify-center">
                      <h3 className="font-semibold">{state}</h3>
                    </div>
                  </Link>
                </m.div>
              ))}
            </m.div>
          </LayoutContainer>
        </section>
        )}

        {/* YouTube Section */}
        <Suspense fallback={<YouTubeSectionSkeleton ariaLabel={site.youtube.loadingAria} />}>
          <YouTubeSection recentVideos={recentVideos} popularVideos={popularVideos} />
        </Suspense>

        {/* CTA Section - Hero Style with Cursor Tracking */}
        {c.cta.enabled && (
        <section
          id="cta-section"
          className="relative w-full min-h-[60vh] flex items-center justify-center overflow-hidden"
          onMouseMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            e.currentTarget.style.setProperty('--mouse-x', `${x}px`);
            e.currentTarget.style.setProperty('--mouse-y', `${y}px`);
          }}
        >
          {/* Side Margin Overlays */}
          <div className="absolute inset-y-0 left-0 w-[5%] bg-background z-20" />
          <div className="absolute inset-y-0 right-0 w-[5%] bg-background z-20" />

          {/* Background Container */}
          <div className="absolute inset-y-0 left-[5%] right-[5%] z-0 rounded-[2rem] overflow-hidden">
            {/* Gradient Background */}
            <div className="absolute inset-0 bg-gradient-to-br from-[#0f172a] via-[#1e293b] to-[#0f172a]" />

            {/* Animated Grid Pattern */}
            <div
              className="absolute inset-0 opacity-10"
              style={{
                backgroundImage: `linear-gradient(rgba(246, 200, 4, 0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(246, 200, 4, 0.3) 1px, transparent 1px)`,
                backgroundSize: '50px 50px'
              }}
            />

            {/* Cursor Tracking Glow */}
            <div
              className="absolute w-[500px] h-[500px] rounded-full pointer-events-none transition-opacity duration-300"
              style={{
                background: 'radial-gradient(circle, rgba(246, 200, 4, 0.15) 0%, transparent 70%)',
                left: 'var(--mouse-x, 50%)',
                top: 'var(--mouse-y, 50%)',
                transform: 'translate(-50%, -50%)'
              }}
            />

            {/* Static Glowing Orbs */}
            <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-[#f6c804]/10 rounded-full blur-[100px] animate-pulse" />
            <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[#f6c804]/5 rounded-full blur-[120px] animate-pulse" style={{ animationDelay: '1s' }} />
          </div>

          {/* Content */}
          <m.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="relative z-10 w-[90%] max-w-4xl mx-auto text-white"
          >
            <div className="text-center space-y-6 py-10 md:py-12 px-4 md:px-0">
              <m.h2
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2 }}
                className="text-2xl sm:text-3xl md:text-5xl lg:text-6xl font-bold leading-tight"
              >
                <Hl title={c.cta.title} hl={c.cta.highlight} />
              </m.h2>

              <m.p
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.3 }}
                className="max-w-2xl mx-auto text-white/70 text-base md:text-xl px-2"
              >
                {c.cta.description}
              </m.p>

              <m.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.4 }}
                className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-6"
              >
                <Button
                  onClick={() => openDialog()}
                  size="lg"
                  className="group h-14 px-10 text-lg font-semibold bg-[#f6c804] text-black hover:bg-[#e5b703] rounded-full transition-all duration-300 shadow-lg shadow-[#f6c804]/25 hover:shadow-[#f6c804]/40 hover:scale-105"
                >
                  <Phone className="mr-2 h-5 w-5 group-hover:animate-pulse" />
                  {c.cta.primaryLabel}
                </Button>
                <a href={c.cta.whatsappHref} target="_blank" rel="noopener noreferrer" className="group inline-flex items-center justify-center h-14 px-8 text-lg font-semibold rounded-full border border-green-500/50 bg-green-500/10 text-green-500 hover:bg-green-500/20 hover:border-green-500 transition-all duration-300">
                  <svg viewBox="0 0 24 24" className="mr-2 h-5 w-5 fill-current group-hover:scale-110 transition-transform" aria-hidden="true">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                  </svg>
                  {c.cta.whatsappLabel}
                </a>
              </m.div>

              {c.cta.showPhones && (
              <m.div
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.5 }}
                className="flex flex-wrap justify-center gap-6 pt-8 text-sm text-white/50"
              >
                {company.phones.map((phone) => (
                  <a key={phone} href={`tel:${phone.replace(/\s/g, '')}`} className="flex items-center gap-2 hover:text-[#f6c804] transition-colors duration-300">
                    <Phone className="h-4 w-4" /> {phone}
                  </a>
                ))}
              </m.div>
              )}
            </div>
          </m.div>
        </section>
        )}

        {/* Scroll to Top Button */}
        <div className="w-full py-6 flex justify-center bg-background">
          <m.button
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1, y: [0, -10, 0] }}
            whileHover={{
              scale: 1.1,
              y: -15,   // Move slightly higher on hover
              backgroundColor: "#f6c804",
              color: "#000000",
              borderColor: "#f6c804",
              boxShadow: "0px 10px 20px rgba(246, 200, 4, 0.3)"
            }}
            whileTap={{ scale: 0.9 }}
            viewport={{ once: true }}
            transition={{
              opacity: { duration: 0.5 },
              y: { duration: 2, repeat: Infinity, ease: "easeInOut" }, // Keep the bounce
              default: { duration: 0.2 } // Fast transition for hover properties
            }}
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="p-3 rounded-full backdrop-blur-sm transition-all duration-300 shadow-lg border"
            style={{
              backgroundColor: mounted && resolvedTheme === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(255, 255, 255, 0.8)',
              borderColor: mounted && resolvedTheme === 'dark' ? 'rgba(255, 255, 255, 0.2)' : '#e2e8f0',
              color: mounted && resolvedTheme === 'dark' ? '#ffffff' : '#0f172b'
            }}
            aria-label={c.scrollTopLabel}
          >
            <ArrowRight className="h-6 w-6 rotate-[-90deg]" />
          </m.button>
        </div>
      </div>
    </LazyMotion>
  );
}
