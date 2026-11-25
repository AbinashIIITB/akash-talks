import type { SeoFields } from '@/lib/cms/types';

export type StatTone = 'foreground' | 'yellow' | 'emerald';

export interface AdmissionsContent {
  topBar: { boldText: string; text: string; phoneLabel: string; phoneHref: string; callbackText: string };
  hero: {
    badgeIcon: string; badge: string;
    titleLine1: string; titleHighlight: string; titleRest: string; description: string;
    stats: { value: string; label: string; tone: StatTone }[];
    trustIcon: string; trustTitle: string; trustItemIcon: string; trustItems: string[];
    callLabel: string; callHref: string; whatsappLabel: string; whatsappHref: string;
  };
  form: {
    ribbon: string; titleIcon: string; title: string; note: string;
    fullNameLabel: string; fullNamePlaceholder: string;
    phoneLabel: string; phoneHint: string; phonePrefix: string; phonePlaceholder: string;
    emailLabel: string; emailPlaceholder: string;
    campusLabel: string; courseLabel: string; statusLabel: string; cityLabel: string; cityPlaceholder: string;
    submitLabel: string; submittingLabel: string; privacyNote: string;
    phoneRequired: string; phoneInvalidLive: string; phoneInvalid: string; submitFailed: string; submitError: string;
    campuses: { id: string; name: string }[];
    courses: string[];
    statuses: string[];
  };
  fees: {
    eyebrow: string; title: string; subtitle: string; headers: string[];
    rows: { component: string; frequency: string; amount: string; remarks: string; emphasis: boolean; boldAmount: boolean }[];
  };
  routes: {
    title: string; subtitle: string; bulletIcon: string;
    items: { badge: string; badgeTone: 'blue' | 'yellow'; featured: boolean; title: string; description: string; points: string[] }[];
  };
  steps: {
    eyebrow: string; title: string; subtitle: string;
    items: { title: string; description: string; accent: 'yellow' | 'emerald' }[];
  };
  faq: { eyebrow: string; title: string; items: { q: string; a: string }[] };
  mobileBar: { callLabel: string; callHref: string; whatsappLabel: string; whatsappHref: string };
  seo: SeoFields;
}

export const admissionsDefaults: AdmissionsContent = {
  topBar: {
    boldText: 'IEM Kolkata B.Tech Admission 2027:',
    text: 'IEMJEE, eligibility, campus and fee guidance',
    phoneLabel: '+91 98748 78782',
    phoneHref: 'tel:+919874878782',
    callbackText: 'Speak with an admissions counsellor',
  },
  hero: {
    badgeIcon: 'sparkles',
    badge: 'Independent B.Tech counselling guidance',
    titleLine1: 'IEM Kolkata B.Tech Admission 2027:',
    titleHighlight: 'IEMJEE, eligibility',
    titleRest: '& fee guidance',
    description: 'Explore the Institute of Engineering & Management (IEM), Kolkata B.Tech admission process. Akash Talks helps West Bengal students and families understand published eligibility, IEMJEE and other official admission information. Confirm current seats, criteria and fees directly with IEM before making a decision.',
    stats: [
      { value: 'IEMJEE 2027', label: 'Check the official schedule and instructions', tone: 'foreground' },
      { value: '8 semesters', label: 'Published B.Tech tuition schedule', tone: 'yellow' },
      { value: '₹9.45 lakh', label: 'Tuition total from published semester fees', tone: 'emerald' },
      { value: 'Kolkata', label: 'IEM Salt Lake campus', tone: 'foreground' },
    ],
    trustIcon: 'shield-check',
    trustTitle: 'Plan your next steps with clear information:',
    trustItemIcon: 'check-circle-2',
    trustItems: [
      'Review official IEMJEE and admission notices',
      'Check the eligibility criteria for your chosen branch',
      'Compare the published tuition schedule and campus details',
      'Confirm admission, seat and payment terms directly with IEM',
    ],
    callLabel: 'Call Counsellor: +91 98748 78782',
    callHref: 'tel:+919874878782',
    whatsappLabel: 'WhatsApp Chat',
    whatsappHref: 'https://wa.me/919874878782?text=Hi%20Akash%20Talks%2C%20I%20want%20independent%20guidance%20about%20IEM%20Kolkata%20B.Tech%20admission%202027.',
  },
  form: {
    ribbon: 'Enquiry',
    titleIcon: 'graduation-cap',
    title: 'Request IEM B.Tech Guidance',
    note: 'Share your details and preferred branch. The Akash Talks team will follow up about your enquiry.',
    fullNameLabel: 'Full Name *', fullNamePlaceholder: "Student's Full Name",
    phoneLabel: 'Mobile Number (Indian) *', phoneHint: '+91 (10 Digits)', phonePrefix: '+91', phonePlaceholder: '98748 78782',
    emailLabel: 'Email Address *', emailPlaceholder: 'student@example.com',
    campusLabel: 'IEM Campus *', courseLabel: 'Interested B.Tech Branch *',
    statusLabel: 'Student Status', cityLabel: 'District / City', cityPlaceholder: 'e.g. Kolkata / Howrah',
    submitLabel: 'Request B.Tech Guidance',
    submittingLabel: 'Submitting enquiry...',
    privacyNote: 'Your details are used to respond to this enquiry.',
    phoneRequired: 'Phone number is required',
    phoneInvalidLive: 'Invalid Indian mobile number',
    phoneInvalid: 'Please enter a valid 10-digit Indian mobile number',
    submitFailed: 'Failed to submit enquiry. Please try again.',
    submitError: 'An error occurred. Please try again or call us directly.',
    campuses: [
      { id: 'iem-salt-lake', name: 'IEM Salt Lake, Kolkata' },
    ],
    courses: [
      'B.Tech - Computer Science & Engineering (CSE)',
      'B.Tech - CSE (Artificial Intelligence & Machine Learning)',
      'B.Tech - CSE (Data Science)',
      'B.Tech - CSE (Internet of Things / Cyber Security)',
      'B.Tech - Information Technology (IT)',
      'B.Tech - Electronics & Communication Engineering (ECE)',
      'B.Tech - Electrical Engineering (EE)',
      'B.Tech - Mechanical Engineering (ME)',
      'B.Tech - Other branch / not sure yet',
    ],
    statuses: [
      'Class 12 student - 2027',
      'Class 12 student - another year',
      'Dropper / entrance exam retaker',
      'Completed Class 12',
      'Parent / guardian enquiry',
    ],
  },
  fees: {
    eyebrow: 'Published Information — Confirm Current Terms with IEM',
    title: 'IEM Salt Lake B.Tech Published Tuition Schedule',
    subtitle: 'The official IEM admissions page lists ₹1,40,000 for semester 1 and ₹1,15,000 for each of semesters 2–8. That adds up to ₹9,45,000 in tuition. Check the latest notice for other charges and your admission year.',
    headers: ['Fee component', 'Frequency', 'Published amount', 'Notes'],
    rows: [
      { component: 'Semester 1 tuition', frequency: 'Once', amount: '₹1,40,000', remarks: 'Confirm the current admission notice and payment instructions with IEM.', emphasis: false, boldAmount: true },
      { component: 'Semesters 2–8 tuition', frequency: 'Each semester (7 semesters)', amount: '₹1,15,000 / semester', remarks: 'Amounts shown on the IEM admissions page.', emphasis: false, boldAmount: true },
      { component: 'Total tuition from listed semester amounts', frequency: '8 semesters', amount: '₹9,45,000', remarks: 'Calculated from the published semester amounts; confirm applicable year and terms with IEM.', emphasis: true, boldAmount: true },
      { component: 'Other charges and accommodation', frequency: 'Varies', amount: 'Check with IEM', remarks: 'Ask IEM for a written, current breakdown of any applicable charges and accommodation costs.', emphasis: false, boldAmount: false },
    ],
  },
  routes: {
    title: 'Understand IEM Kolkata B.Tech Admission Routes',
    subtitle: 'Admission criteria and availability can vary by year, branch and route. Use current official notices and confirm your case with IEM.',
    bulletIcon: 'check-circle-2',
    items: [
      {
        badge: 'Official notices', badgeTone: 'blue', featured: false,
        title: 'IEMJEE and application information',
        description: 'Check IEM’s current IEMJEE notice and admissions portal for dates, eligibility, application steps and instructions.',
        points: ['Use the current year’s official schedule', 'Check branch-specific eligibility', 'Keep application and exam records'],
      },
      {
        badge: 'Entrance examinations', badgeTone: 'yellow', featured: false,
        title: 'Review the routes named by IEM',
        description: 'IEM’s official notices describe the admission process and accepted examination routes. Requirements can change, so verify them for your year and programme.',
        points: ['Check the latest IEM admission notice', 'Confirm eligibility for your chosen branch', 'Ask IEM about counselling and seat availability'],
      },
      {
        badge: 'Independent guidance', badgeTone: 'yellow', featured: true,
        title: 'Get help understanding your options',
        description: 'Akash Talks can help you review public information and prepare questions. Admission decisions and seat allotments are made by the institution.',
        points: ['No guaranteed seat or admission claim', 'Verify all fees and payment instructions with IEM', 'Make decisions using written official information'],
      },
    ],
  },
  steps: {
    eyebrow: 'A practical checklist',
    title: 'How to Prepare for IEM B.Tech Admission',
    subtitle: 'Use official information for final decisions. Counselling can help you understand and organize your next steps.',
    items: [
      { title: 'Check current eligibility', description: 'Read IEM’s current admission notice and verify the criteria for your year and preferred branch.', accent: 'yellow' },
      { title: 'Review your options', description: 'Collect your Class 10 and 12 details and entrance exam information so you can ask focused questions.', accent: 'yellow' },
      { title: 'Confirm details with IEM', description: 'Ask the institute to confirm current seat availability, admission steps, fee amounts and deadlines in writing.', accent: 'yellow' },
      { title: 'Keep payment records', description: 'Follow payment instructions issued directly by IEM and retain official receipts for any payment.', accent: 'emerald' },
    ],
  },
  faq: {
    eyebrow: 'Common questions',
    title: 'IEM Kolkata B.Tech Admission FAQs',
    items: [
      { q: 'How do I check IEM Kolkata B.Tech admission requirements for 2027?', a: 'Check IEM’s current admissions page, IEMJEE notice and exam portal. Requirements, dates and available branches may change; confirm your eligibility and application steps with IEM.' },
      { q: 'What is the published IEM Salt Lake B.Tech tuition total?', a: 'The IEM admissions page lists ₹1,40,000 for semester 1 and ₹1,15,000 for each of semesters 2–8. These amounts total ₹9,45,000 in tuition. Ask IEM for the current written fee schedule and any other applicable charges.' },
      { q: 'Can Akash Talks guarantee an IEM seat or direct admission?', a: 'No. Akash Talks provides independent counselling guidance and cannot guarantee admission, a seat, a branch or a particular route. IEM determines eligibility and makes admission decisions. Confirm any offer directly with the institute.' },
      { q: 'Is IEM Salt Lake the same campus as UEM Kolkata New Town?', a: 'No. IEM Salt Lake and UEM Kolkata in New Town are different institutions/campuses. This page covers IEM Salt Lake B.Tech guidance; verify the institution, campus and degree details in the relevant official notice.' },
      { q: 'Who should I contact to confirm an IEM admission offer or payment?', a: 'Contact IEM using the contact details on its official website. Verify any offer, deadline, fee and bank details directly with the institute before paying.' },
    ],
  },
  mobileBar: {
    callLabel: 'Call Now',
    callHref: 'tel:+919874878782',
    whatsappLabel: 'WhatsApp',
    whatsappHref: 'https://wa.me/919874878782?text=Hi%20Akash%20Talks%2C%20I%20want%20guidance%20about%20IEM%20Kolkata%20B.Tech%20admission.',
  },
  seo: {},
};
