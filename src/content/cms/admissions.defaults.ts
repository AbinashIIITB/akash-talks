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
    boldText: 'Admissions Open for 2027 Session:',
    text: 'IEM Salt Lake, New Town & Jaipur Campuses',
    phoneLabel: '+91 98748 78782',
    phoneHref: 'tel:+919874878782',
    callbackText: '⚡ 15-Min Callback Guaranteed',
  },
  hero: {
    badgeIcon: 'sparkles',
    badge: 'Direct Admission & Counselling Support',
    titleLine1: 'IEM Kolkata Admission 2027:',
    titleHighlight: 'B.Tech, Management Quota',
    titleRest: '& Cutoff Guidance',
    description: 'Looking to secure a B.Tech CSE, IT, or core engineering seat at the Institute of Engineering & Management (Salt Lake)? Akash Talks provides 100% transparent, verified counselling for institutional preference & management quota seats with zero hidden donations.',
    stats: [
      { value: '1989', label: 'Oldest Private Engg College in WB', tone: 'foreground' },
      { value: '₹32 LPA', label: 'Highest Placement Package', tone: 'yellow' },
      { value: '₹10.05 L', label: 'Complete 4-Yr B.Tech Fee', tone: 'emerald' },
      { value: 'MAKAUT', label: 'Autonomous Affiliation', tone: 'foreground' },
    ],
    trustIcon: 'shield-check',
    trustTitle: 'Why Thousands of Parents Trust Akash Talks:',
    trustItemIcon: 'check-circle-2',
    trustItems: [
      'Physical office in Sector V (Aurora Waterfront)',
      'Direct institutional payments (No cash/donations)',
      'Official provisional allotment on college letterhead',
      'Branch cutoff analysis for WBJEE / JEE / IEMJEE',
    ],
    callLabel: 'Call Counsellor: +91 98748 78782',
    callHref: 'tel:+919874878782',
    whatsappLabel: 'WhatsApp Chat',
    whatsappHref: 'https://wa.me/919874878782?text=Hi%20Akash%20Talks%20Team%2C%20I%20want%20information%20regarding%20IEM%20Kolkata%20Direct%20Admission%202027.',
  },
  form: {
    ribbon: 'Free Consultation',
    titleIcon: 'graduation-cap',
    title: 'Apply for IEM 2027 Counselling',
    note: 'Fill in your details below. Our senior counsellor will call you within 15 minutes.',
    fullNameLabel: 'Full Name *', fullNamePlaceholder: "Student's Full Name",
    phoneLabel: 'Mobile Number (Indian) *', phoneHint: '+91 (10 Digits)', phonePrefix: '+91', phonePlaceholder: '98748 78782',
    emailLabel: 'Email Address *', emailPlaceholder: 'student@example.com',
    campusLabel: 'Preferred Campus *', courseLabel: 'Interested Branch / Course *',
    statusLabel: 'Entrance / Status', cityLabel: 'Current City', cityPlaceholder: 'e.g. Kolkata / Patna',
    submitLabel: 'Get Free Admission Guidance',
    submittingLabel: 'Verifying & Registering...',
    privacyNote: '🔒 100% Confidential. No Spam. Immediate Callback from Senior Counsellor.',
    phoneRequired: 'Phone number is required',
    phoneInvalidLive: 'Invalid Indian mobile number',
    phoneInvalid: 'Please enter a valid 10-digit Indian mobile number',
    submitFailed: 'Failed to submit enquiry. Please try again.',
    submitError: 'An error occurred. Please try again or call us directly.',
    campuses: [
      { id: 'iem-salt-lake', name: 'IEM Salt Lake, Kolkata (Autonomous - MAKAUT)' },
      { id: 'uem-new-town', name: 'IEM New Town / UEM Kolkata (Action Area III)' },
      { id: 'iem-jaipur', name: 'IEM Jaipur / UEM Jaipur (Rajasthan Campus)' },
    ],
    courses: [
      'B.Tech - Computer Science & Engineering (CSE)',
      'B.Tech - CSE (AI & Machine Learning)',
      'B.Tech - CSE (Data Science)',
      'B.Tech - CSE (IoT, Cyber Security & Blockchain)',
      'B.Tech - Information Technology (IT)',
      'B.Tech - Electronics & Communication (ECE)',
      'B.Tech - Electrical Engineering (EE)',
      'B.Tech - Mechanical Engineering (ME)',
      'BCA (Bachelor of Computer Applications)',
      'BBA (Bachelor of Business Administration)',
      'MCA (Master of Computer Applications)',
      'MBA (Master of Business Administration)',
      'M.Tech (Engineering Post-Graduation)',
    ],
    statuses: [
      'Appearing for WBJEE 2027',
      'Appearing for JEE Main 2027',
      'Appearing for IEMJEE 2027',
      'Class 12th Board (Looking for Direct Seat)',
      'Lateral Entry (Diploma / B.Sc Completed)',
    ],
  },
  fees: {
    eyebrow: 'Transparent & Verified Information',
    title: 'IEM Salt Lake B.Tech Fee Structure (4-Year Complete Breakdown)',
    subtitle: 'Official tuition fees as published on institutional notices. No unverified surcharge or capitation fee is applicable.',
    headers: ['Course / Expense Component', 'Payment Frequency', 'Official Amount', 'Remarks / Terms'],
    rows: [
      { component: 'Semester 1 Tuition Fee', frequency: 'One-time at admission', amount: '₹1,40,000', remarks: 'Payable upon provisional seat confirmation', emphasis: false, boldAmount: true },
      { component: 'Semesters 2 to 8 Tuition', frequency: 'Per Semester (7 Terms)', amount: '₹1,15,000 / term', remarks: 'Payable at the beginning of each semester', emphasis: false, boldAmount: true },
      { component: 'Total 4-Year B.Tech Tuition', frequency: 'Full 4-Year Program', amount: '₹10,05,000', remarks: 'Combined academic tuition for 8 semesters', emphasis: true, boldAmount: false },
      { component: 'Hostel Accommodation Fee', frequency: 'Per Year (Optional)', amount: '₹70,000 – ₹90,000', remarks: 'Separate boys & girls hostels with Wi-Fi & security', emphasis: false, boldAmount: false },
      { component: 'Mess & Fooding Charges', frequency: 'Per Year (Optional)', amount: '₹48,000 – ₹55,000', remarks: 'Includes breakfast, lunch, evening snacks & dinner', emphasis: false, boldAmount: false },
      { component: 'Caution Deposit (Refundable)', frequency: 'One-time', amount: '₹20,000', remarks: 'Refunded at course completion after clearance', emphasis: false, boldAmount: false },
    ],
  },
  routes: {
    title: 'Compare Admission Routes at IEM Kolkata',
    subtitle: 'Understand which application pathway matches your marks, rank, and preferred branch.',
    bulletIcon: 'check-circle-2',
    items: [
      {
        badge: 'Route 1: State e-Counselling', badgeTone: 'blue', featured: false,
        title: 'WBJEE Centralized Quota',
        description: 'Approximately 80%–85% of total B.Tech seats are allotted through WBJEE General Merit Rank (GMR).',
        points: ['CSE Cutoff: Rank 1,800 – 4,800', 'Eligibility: 45% in 10+2 PCM', 'TFW (Tuition Fee Waiver) applicable'],
      },
      {
        badge: 'Route 2: Institutional Entrance', badgeTone: 'yellow', featured: false,
        title: 'IEMJEE Group Exam',
        description: 'Free computer-based online / offline exam conducted by IEM Group across 24 regional centers.',
        points: ['No exam or application fee', 'Valid for Salt Lake, New Town & Jaipur', 'Multi-phase online slots available'],
      },
      {
        badge: 'Route 3: Recommended for Confirmed Seats', badgeTone: 'yellow', featured: true,
        title: 'Direct Management Quota',
        description: 'Institutional quota seats allocated based on 10+2 PCM merit (60%+) and entrance examination scores.',
        points: ['Guaranteed branch reservation early', 'Standard ₹10.05 L course fee (No donation)', '1-on-1 Sector V in-person counselling'],
      },
    ],
  },
  steps: {
    eyebrow: 'Transparent Step-by-Step',
    title: 'How Direct Admission Works at Akash Talks',
    subtitle: 'We safeguard students and parents by following strict legal and institutional protocols.',
    items: [
      { title: 'Profile Screening', description: 'Submit your 10th and 12th marksheet along with entrance rank. We verify eligibility for your target branch.', accent: 'yellow' },
      { title: 'Campus Counselling', description: 'Visit our Sector V counselling office or join via phone to review seat availability, branch curriculum, and fee schedules.', accent: 'yellow' },
      { title: 'Provisional Allotment', description: 'Receive a written provisional seat allotment letter on official letterhead stating student name, course, batch, and fee.', accent: 'yellow' },
      { title: 'Official Bank Remittance', description: 'Tuition fees are remitted directly to the college account via Demand Draft / RTGS. Retain counter-signed receipts.', accent: 'emerald' },
    ],
  },
  faq: {
    eyebrow: 'Got Questions?',
    title: 'Frequently Asked Questions on IEM Admission',
    items: [
      { q: 'Can I get direct admission in IEM Kolkata without WBJEE?', a: 'Yes. Under West Bengal Higher Education and MAKAUT guidelines, a designated percentage of seats (typically 10%–15%) is reserved under the institutional management quota. Eligible candidates with at least 60% aggregate in Class 12 PCM can be counselled directly for admission before or after centralized rounds.' },
      { q: 'What is the official 4-year B.Tech fee at IEM Salt Lake?', a: 'The total 4-year tuition fee for B.Tech is ₹10,05,000 (Ten Lakh Five Thousand Rupees). The first semester fee is ₹1,40,000 at the time of admission confirmation, followed by ₹1,15,000 per semester for semesters 2 through 8. Living expenses (hostel & mess) are billed separately.' },
      { q: 'Is donation or extra capitation fee required for IEM admission?', a: "No. Transparent institutional admissions follow the college's approved fee table. Never pay unreceipted cash or donations to unauthorized agents. All legitimate payments are made strictly via Demand Draft or online bank transfer directly to the official Institute of Engineering & Management account." },
      { q: 'What is the difference between IEM Salt Lake and UEM Kolkata?', a: 'IEM Salt Lake is an autonomous institute affiliated with MAKAUT located in Sector V, Kolkata. UEM Kolkata is an independent state private university located in New Town Action Area III. While managed by the same education group, their syllabi, examinations, degree-awarding bodies, and fees are distinct.' },
      { q: 'How does Akash Talks assist in IEM admission?', a: 'Akash Talks provides 1-on-1 personalized counselling from our physical office in Sector V, Salt Lake. We review your board marks and entrance rank, match your profile with branch closing cutoffs, facilitate official campus reporting, and ensure transparent seat allocation with zero middlemen fees.' },
    ],
  },
  mobileBar: {
    callLabel: 'Call Now',
    callHref: 'tel:+919874878782',
    whatsappLabel: 'WhatsApp',
    whatsappHref: 'https://wa.me/919874878782?text=Hi%20Akash%20Talks%20Team%2C%20I%20want%20IEM%20Kolkata%20Direct%20Admission%20details.',
  },
  seo: {},
};
