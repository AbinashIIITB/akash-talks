import type { SeoFields } from '@/lib/cms/types';

export interface AboutContent {
  hero: { titlePrefix: string; titleHighlight: string; description: string };
  stats: { enabled: boolean; items: { number: string; label: string; icon: string }[] };
  mission: {
    title: string; intro: string; bulletIcon: string; services: string[];
    statesTitle: string; basedPrefix: string; basedBold: string; basedSuffix: string;
  };
  values: { title: string; subtitle: string; items: { icon: string; title: string; description: string }[] };
  contact: {
    enabled: boolean; title: string; description: string;
    contactLabel: string; contactHref: string; whatsappLabel: string; whatsappHref: string;
  };
  showCtaBanner: boolean;
  ctaBanner: CtaBannerContent;
  seo: SeoFields;
}

export interface CtaBannerContent {
  titlePrefix: string; titleHighlight: string; description: string;
  primaryLabel: string; secondaryLabel: string; secondaryHref: string;
}

export const ctaBannerDefaults: CtaBannerContent = {
  titlePrefix: 'Ready to Start Your',
  titleHighlight: 'Journey?',
  description: 'Get personalized guidance from our expert counselors and take the first step towards your dream college.',
  primaryLabel: 'Book Free Consultation',
  secondaryLabel: 'Explore Colleges',
  secondaryHref: '/colleges',
};

export const aboutDefaults: AboutContent = {
  hero: {
    titlePrefix: 'About',
    titleHighlight: 'Akash Talks',
    description: "Akash Talks provides independent college admission counselling from Sector V, Salt Lake, Kolkata. We help students and parents compare courses, understand entrance exams and check application requirements. IEM and UEM make their own admission decisions and issue their own offers.",
  },
  stats: {
    enabled: true,
    items: [
      { number: '28+', label: 'Partner Colleges', icon: 'building-2' },
      { number: '5000+', label: 'Students Placed', icon: 'graduation-cap' },
      { number: '6+', label: 'States Covered', icon: 'target' },
      { number: '10+', label: 'Years Experience', icon: 'briefcase' },
    ],
  },
  mission: {
    title: 'Our Mission',
    intro: 'At Akash Talks, we believe every student deserves access to quality education. Our mission is to bridge the gap between aspiring students and their dream colleges by providing:',
    bulletIcon: 'check-circle',
    services: [
      'Personalized college recommendations based on your scores and preferences',
      'Application and documentation support',
      'Scholarship and fee financing guidance',
      'Direct admission assistance in partner colleges',
      'Exam preparation tips and resources',
      'Post-admission support and orientation',
    ],
    statesTitle: 'States We Cover',
    basedPrefix: 'Based in ',
    basedBold: 'Kolkata, West Bengal',
    basedSuffix: ', we have helped students from across India get admissions in premier institutions.',
  },
  values: {
    title: 'Our Values',
    subtitle: 'The principles that guide us in helping students achieve their educational goals.',
    items: [
      { icon: 'heart', title: 'Student-First Approach', description: 'We prioritize your career goals and work tirelessly to match you with the perfect college and course.' },
      { icon: 'target', title: 'Transparency', description: 'No hidden fees, no false promises. We provide honest guidance based on your profile and preferences.' },
      { icon: 'award', title: 'Excellence', description: 'We partner only with reputed institutions that offer quality education and strong placement records.' },
      { icon: 'check-circle', title: 'End-to-End Support', description: 'From college selection to admission confirmation, we guide you through every step of the journey.' },
    ],
  },
  contact: {
    enabled: true,
    title: 'Get in Touch',
    description: 'Have questions about admissions? Our expert counselors are here to help you make the right choice.',
    contactLabel: 'Contact Us',
    contactHref: '/contact',
    whatsappLabel: 'WhatsApp Us',
    whatsappHref: 'https://wa.me/919874878782',
  },
  showCtaBanner: true,
  ctaBanner: ctaBannerDefaults,
  seo: {},
};
