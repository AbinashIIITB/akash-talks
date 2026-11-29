import type { SeoFields } from '@/lib/cms/types';

export type Accent = 'yellow' | 'emerald';
export type Tone = 'blue' | 'yellow' | 'emerald' | 'purple';

export interface ThankYouContent {
  hero: {
    icon: string; badgeIcon: string; badge: string; title: string;
    bodyBefore: string; bodyBold: string; bodyAfter: string;
    callIcon: string; callLabel: string; callHref: string;
    whatsappIcon: string; whatsappLabel: string; whatsappHref: string;
  };
  next: { icon: string; title: string; intro: string; steps: { title: string; description: string; accent: Accent }[] };
  visit: { icon: string; title: string; note: string; useCompanyAddress: boolean; address: string };
  timing: { icon: string; title: string; linePrefix: string; lineBold: string; note: string };
  resources: {
    title: string; ctaIcon: string;
    items: { icon: string; tone: Tone; title: string; description: string; href: string; cta: string }[];
  };
  back: { icon: string; label: string; href: string };
  tracking: { pageTitle: string };
  seo: SeoFields;
}

export const thankYouDefaults: ThankYouContent = {
  hero: {
    icon: 'check-circle-2',
    badgeIcon: 'shield-check',
    badge: 'Enquiry Successfully Received',
    title: 'Thank You! Your Details Are Safe With Us.',
    bodyBefore: 'We have successfully registered your enquiry. Our senior admission counsellor will review your academic background, exam rank, and branch preferences and connect with you within ',
    bodyBold: '15–30 minutes',
    bodyAfter: ' during working hours.',
    callIcon: 'phone',
    callLabel: 'Call Counsellor Now: +91 98748 78782',
    callHref: 'tel:+919874878782',
    whatsappIcon: 'message-circle',
    whatsappLabel: 'Chat on WhatsApp',
    whatsappHref: 'https://wa.me/919874878782?text=Hi%20Akash%20Talks%20Team%2C%20I%20just%20submitted%20an%20admission%20enquiry%20on%20your%20website%20and%20would%20like%20immediate%20counselling%20guidance.',
  },
  next: {
    icon: 'clock',
    title: 'What Happens Next?',
    intro: 'Here is our transparent 3-step advisory process to help you make an informed college decision:',
    steps: [
      { title: 'Profile & Cutoff Assessment', description: 'Our counsellors check your 10+2 PCM marks and entrance rank (WBJEE, JEE Main, IEMJEE, BITSAT) against verified closing ranks.', accent: 'yellow' },
      { title: '1-on-1 Personalized Call', description: 'We discuss your preferred colleges, engineering branches (CSE, IT, ECE), budget, and management quota vs centralised options.', accent: 'yellow' },
      { title: 'Verified Seat Allocation', description: 'We guide you step-by-step through official document screening, written provisional allotment letters, and transparent fee payments.', accent: 'emerald' },
    ],
  },
  visit: {
    icon: 'map-pin',
    title: 'In-Person Office Visit',
    note: 'Near Sector V Metro Station, Salt Lake, Kolkata',
    useCompanyAddress: true,
    address: '',
  },
  timing: {
    icon: 'clock',
    title: 'Counselling Timings',
    linePrefix: 'Monday to Saturday: ',
    lineBold: '10:00 AM – 6:00 PM',
    note: 'Enquiries submitted after hours will be prioritized first thing the next morning.',
  },
  resources: {
    title: 'Helpful Resources to Explore Right Now',
    ctaIcon: 'arrow-right',
    items: [
      { icon: 'calculator', tone: 'blue', title: 'Admission Budget Planner', description: 'Calculate 4-year tuition, hostel, and living expenses before paying.', href: '/tools/admission-budget', cta: 'Open Tool' },
      { icon: 'book-open', tone: 'yellow', title: 'IEM B.Tech Counselling Guide', description: 'Check the published admissions route and what to verify on a written offer.', href: '/guides/iem-exam-counselling', cta: 'Read Guide' },
      { icon: 'graduation-cap', tone: 'emerald', title: 'WBJEE 2027 Exam Guide', description: 'Expected registration dates, exam shifts, OMR marking scheme, and cutoffs.', href: '/exams/wbjee-2027', cta: 'View Dates' },
      { icon: 'home', tone: 'purple', title: 'Top Colleges Directory', description: 'Compare partner engineering and MBBS colleges across West Bengal & India.', href: '/colleges', cta: 'Browse Colleges' },
    ],
  },
  back: { icon: 'home', label: 'Return to Homepage', href: '/' },
  tracking: { pageTitle: 'Thank You | Akash Talks' },
  seo: {},
};
