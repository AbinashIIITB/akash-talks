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
    imageAlt: 'College Campus',
    titleLine1: 'Unlock Your',
    titleHighlight1: 'Future',
    titleLine2: 'with',
    brandName: '',
    description: 'Get admission in top colleges of West Bengal, Maharashtra, Karnataka, Tamil Nadu, Uttar Pradesh, Uttarakhand & Odisha',
    primaryCtaLabel: 'Explore Colleges',
    primaryCtaHref: '/colleges',
    primaryCtaIcon: 'arrow-right',
    secondaryCtaLabel: 'Book Free Consultation',
    secondaryCtaIcon: 'phone',
    showContactLinks: true,
    pills: [
      { icon: 'shield', label: 'Trusted' },
      { icon: 'award', label: '10+ Years' },
      { icon: 'map-pin', label: 'Nationwide' },
    ],
    scrollLabel: 'Scroll down',
  },
  features: {
    enabled: true,
    title: 'Why Choose',
    highlight: 'Us?',
    subtitle: 'We bridge the gap between students and their dream institutions.',
    items: [
      { icon: '', title: 'Top Colleges', description: 'Access curated lists of the best institutions across Engineering, Management, and Medical streams.' },
      { icon: '', title: 'Expert Guidance', description: 'Get personalized counseling from industry experts to make informed career decisions.' },
      { icon: '', title: 'Student Community', description: 'Join thousands of students who have successfully navigated their admission journey with us.' },
    ],
  },
  featured: {
    enabled: true,
    title: 'Featured',
    highlight: 'Institutions',
    subtitle: 'Explore some of the top-ranked colleges partnering with us across India.',
    count: 6,
    viewAllLabel: 'View All 95+ Colleges',
    viewAllHref: '/colleges',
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
    enabled: true,
    title: 'States We',
    highlight: 'Cover',
    subtitle: 'Direct B.Tech admissions available in top colleges across these states.',
  },
  cta: {
    enabled: true,
    title: 'Ready to Start Your',
    highlight: 'Journey?',
    description: 'Get in touch with our expert counselors for personalized guidance on B.Tech admissions across top colleges in India.',
    primaryLabel: 'Book Free Consultation',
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
