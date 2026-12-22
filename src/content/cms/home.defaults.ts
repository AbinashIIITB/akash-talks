import type { SeoFields } from '@/lib/cms/types';

export interface HomeContent {
  hero: {
    image: string; imageAlt: string;
    titleLine1: string; titleHighlight1: string; titleLine2: string; brandName: string;
    description: string;
    primaryCtaLabel: string; primaryCtaHref: string; primaryCtaIcon: string;
    secondaryCtaLabel: string; secondaryCtaIcon: string;
    showContactLinks: boolean;
    pills: { icon: string; label: string }[];
    scrollLabel: string;
  };
  features: {
    enabled: boolean; title: string; highlight: string; subtitle: string;
    items: { icon: string; title: string; description: string }[];
  };
  featured: {
    enabled: boolean; title: string; highlight: string; subtitle: string; count: number;
    viewAllLabel: string; viewAllHref: string; ratingPrefix: string;
  };
  testimonials: {
    enabled: boolean; badge: string; title: string; highlight: string; subtitle: string; stars: number;
  };
  states: { enabled: boolean; title: string; highlight: string; subtitle: string };
  cta: {
    enabled: boolean; title: string; highlight: string; description: string;
    primaryLabel: string; whatsappLabel: string; whatsappHref: string; showPhones: boolean;
  };
  scrollTopLabel: string;
  research: {
    enabled: boolean; title: string; deck: string; navLabel: string;
    links: { label: string; href: string }[];
  };
  seo: SeoFields;
}

export const homeDefaults: HomeContent = {
  hero: {
    image: '/college.webp',
    imageAlt: 'College campus building',
    titleLine1: 'IEM Kolkata',
    titleHighlight1: 'Admission 2027',
    titleLine2: 'IEMJEE Guide',
    brandName: 'Akash Talks',
    description: 'Akash Talks provides independent guidance on IEM Kolkata B.Tech admissions and IEMJEE 2027. Compare IEM Salt Lake, UEM Kolkata New Town, eligibility and published fees before applying.',
    primaryCtaLabel: 'Explore IEM Admissions',
    primaryCtaHref: '/iem',
    primaryCtaIcon: 'arrow-right',
    secondaryCtaLabel: 'Ask About IEM B.Tech',
    secondaryCtaIcon: 'phone',
    showContactLinks: true,
    pills: [
      { icon: 'shield', label: 'Independent guidance' },
      { icon: 'award', label: 'Official-source checks' },
      { icon: 'map-pin', label: 'West Bengal focus' },
    ],
    scrollLabel: 'Scroll down',
  },
  features: {
    enabled: true,
    title: 'IEM admission',
    highlight: 'research',
    subtitle: 'Use current official sources to check the route, campus, eligibility and fees.',
    items: [
      { icon: '', title: 'IEMJEE 2027', description: 'Review the B.Tech route and compare the published exam dates with IEM’s official notice.' },
      { icon: '', title: 'Salt Lake and New Town', description: 'Keep IEM Salt Lake and UEM Kolkata New Town distinct; confirm the campus and degree on any written offer.' },
      { icon: '', title: 'Fees and eligibility', description: 'Compare the published schedule with branch requirements, additional charges and a current written fee letter.' },
    ],
  },
  featured: {
    enabled: true,
    title: 'IEM Salt Lake',
    highlight: 'Kolkata',
    subtitle: 'Open the IEM B.Tech profile, then review the linked campus, exam and fee guides.',
    count: 1,
    viewAllLabel: 'Explore IEM admission guides',
    viewAllHref: '/iem',
    ratingPrefix: '⭐',
  },
  testimonials: {
    enabled: true,
    badge: 'Verified Student Feedback',
    title: 'Stories of',
    highlight: 'Success',
    subtitle: "Don't just take our word for it. Hear from the students we've guided to their dream colleges.",
    stars: 5,
  },
  states: {
    enabled: false,
    title: 'States We',
    highlight: 'Cover',
    subtitle: 'Direct B.Tech admissions available in top colleges across these states.',
  },
  cta: {
    enabled: true,
    title: 'Questions about IEM',
    highlight: 'B.Tech?',
    description: 'Prepare campus, branch, eligibility and fee questions. Official application and admission decisions belong to IEM/UEM.',
    primaryLabel: 'Ask About IEM B.Tech',
    whatsappLabel: 'WhatsApp Us',
    whatsappHref: 'https://wa.me/919874878782',
    showPhones: true,
  },
  scrollTopLabel: 'Scroll to top',
  research: {
    enabled: true,
    title: 'Research IEM and UEM with official sources',
    deck: 'Understand campuses, fees, course choices and entrance examinations before choosing an offer.',
    navLabel: 'IEM and UEM resources',
    links: [
      { label: 'IEM admission guide', href: '/iem' },
      { label: 'UEM campuses', href: '/uem' },
      { label: 'IEMJEE', href: '/iem/exams/iemjee' },
      { label: 'IEMCET', href: '/iem/exams/iemcet' },
      { label: 'All guides', href: '/guides' },
      { label: 'Admission blog', href: '/blog' },
      { label: 'Budget planner', href: '/tools/admission-budget' },
    ],
  },
  seo: {},
};
