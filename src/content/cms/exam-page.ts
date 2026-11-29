import type { ContentDefinition } from '@/lib/cms/types';
import { labelDefaults, labelFields, type LabelRow } from '@/lib/cms/record-labels';
import type { Field } from '@/lib/cms/types';

// Texts and icons that are the same on every exam page (/exams/<slug>). Placeholder: {name} exam short name.
const GENERAL: readonly LabelRow[] = [
  ['breadcrumbHome', 'Breadcrumb: home', 'Home'],
  ['breadcrumbParent', 'Breadcrumb: parent', 'Exams'],
  ['breadcrumbAria', 'Breadcrumb accessible name', 'Breadcrumb'],
  ['notFoundTitle', 'Browser-tab title when the exam does not exist', 'Exam Not Found'],
  ['notFoundDescription', 'Meta description when the exam does not exist', 'The requested exam page could not be found.'],
  ['badge', 'Hero badge', 'Entrance Exam'],
  ['officialWebsite', 'Official website button', 'Official Website'],
  ['talkToCounselor', 'Talk to counsellor button', 'Talk to Counselor'],
  ['tocTitle', 'Contents title', 'Table of Contents'],
  ['tocQuickNav', 'Mobile drawer title', 'Quick Navigation'],
  ['tocQuickNavHint', 'Mobile drawer hint', 'Tap to jump to section'],
  ['tocClose', 'Mobile drawer close hint', 'Tap outside to close'],
  ['applyTitle', 'Apply card title', 'Ready to Apply?'],
  ['applyText', 'Apply card text', "Don't miss the deadline. Start your application now."],
  ['applyButton', 'Apply card button', 'Apply Now'],
];

const SECTIONS: readonly LabelRow[] = [
  ['tocIntroduction', 'Contents: introduction', 'Introduction'],
  ['hIntroduction', 'Introduction heading', 'Introduction'],
  ['iIntroduction', 'Introduction icon', 'info', 'icon'],
  ['tocOverview', 'Contents: overview', 'Overview'],
  ['hOverview', 'Overview heading', 'Overview'],
  ['iOverview', 'Overview icon', 'book-open', 'icon'],
  ['tocDates', 'Contents: important dates', 'Important Dates'],
  ['hDates', 'Important dates heading', 'Important Dates'],
  ['iDates', 'Important dates icon', 'calendar', 'icon'],
  ['tocProcess', 'Contents: application process', 'Application Process'],
  ['hProcess', 'Application process heading', 'Application Process'],
  ['iProcess', 'Application process icon', 'file-text', 'icon'],
  ['tocDocuments', 'Contents: documents', 'Documents Required'],
  ['hDocuments', 'Documents heading', 'Documents Required'],
  ['iDocuments', 'Documents icon', 'file-text', 'icon'],
  ['tocEligibility', 'Contents: eligibility', 'Eligibility'],
  ['hEligibility', 'Eligibility heading', 'Eligibility Criteria'],
  ['iEligibility', 'Eligibility icon', 'circle-check-big', 'icon'],
  ['tocAbout', 'Contents: about', 'About Exam'],
  ['hAbout', 'About heading ({name})', 'About {name}'],
  ['iAbout', 'About icon', 'graduation-cap', 'icon'],
  ['tocPattern', 'Contents: exam pattern', 'Exam Pattern'],
  ['hPattern', 'Exam pattern heading', 'Exam Pattern'],
  ['iPattern', 'Exam pattern icon', 'circle-alert', 'icon'],
  ['lblMode', 'Label: mode', 'Mode'],
  ['lblDuration', 'Label: duration', 'Duration'],
  ['lblMarks', 'Label: marks', 'Marks'],
  ['lblScheme', 'Label: scheme', 'Scheme'],
  ['subjectsHeading', 'Subjects heading', 'Subjects Breakdown:'],
  ['tocCounselling', 'Contents: counselling', 'Counselling'],
  ['hCounselling', 'Counselling heading', 'Counselling Process'],
  ['iCounselling', 'Counselling icon', 'users', 'icon'],
  ['counsellingPrompt', 'Counselling prompt', 'Need help with counselling and seat allotment?'],
  ['counsellingButton', 'Counselling button', 'Get Expert Counselling Support'],
  ['tocFaqs', 'Contents: FAQs', 'FAQs'],
  ['hFaqs', 'FAQs heading', 'Frequently Asked Questions'],
  ['iFaqs', 'FAQs icon', 'circle-help', 'icon'],
  ['faqMarker', 'Question marker', 'Q.'],
];

const RELATED: readonly LabelRow[] = [
  ['guidesTitle', 'Guides block heading', 'Essential Admission & Counselling Guides'],
  ['guidesText', 'Guides block text', 'Explore cutoff analysis, direct admission procedures, and fee calculators verified by Akash Talks counsellors.'],
  ['relatedExamsTitle', 'Other exams heading', 'Other Exams You Should Know About'],
  ['viewDetails', 'Other exam card link text', 'View Details →'],
];

export const GUIDE_TONES = {
  gold: 'bg-[#f6c804]/10 text-[#f6c804]',
  emerald: 'bg-emerald-500/10 text-emerald-500',
  blue: 'bg-blue-500/10 text-blue-500',
  purple: 'bg-purple-500/10 text-purple-500',
} as const;
export type GuideTone = keyof typeof GUIDE_TONES;

export interface ExamGuideCard {
  href: string;
  badge: string;
  tone: GuideTone;
  title: string;
  text: string;
  cta: string;
}

export interface ExamPageContent {
  guideCards: ExamGuideCard[];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [label: string]: any;
}

const guideCardFields: Field[] = [
  { key: 'href', label: 'Link', type: 'url' },
  { key: 'badge', label: 'Badge text', type: 'text' },
  { key: 'tone', label: 'Badge colour', type: 'select', options: Object.keys(GUIDE_TONES).map((t) => ({ label: t, value: t })) },
  { key: 'title', label: 'Title', type: 'text' },
  { key: 'text', label: 'Description', type: 'textarea' },
  { key: 'cta', label: 'Link text', type: 'text' },
];

const guideCards: ExamGuideCard[] = [
  {
    href: '/guides/iem-exam-counselling',
    badge: 'Admissions',
    tone: 'gold',
    title: 'IEM Kolkata B.Tech Admission and Counselling',
    text: 'Check the published IEMJEE route and what to verify on a written offer.',
    cta: 'Read Guide →',
  },
  {
    href: '/guides/iem-wbjee-route',
    badge: 'WBJEE Route',
    tone: 'emerald',
    title: 'IEM Salt Lake WBJEE Cutoffs',
    text: 'Historical opening and closing rank benchmarks across CSE, IT, ECE, and core branches.',
    cta: 'View Cutoffs →',
  },
  {
    href: '/tools/admission-budget',
    badge: 'Free Tool',
    tone: 'blue',
    title: 'B.Tech Budget Planner',
    text: 'Calculate your complete 4-year tuition, hostel, and living expenses across colleges.',
    cta: 'Calculate Now →',
  },
  {
    href: '/colleges/institute-of-engineering-management-kolkata',
    badge: 'College Profile',
    tone: 'purple',
    title: 'IEM Kolkata Full Review',
    text: 'Placements, NIRF statistics, campus infrastructure at Sector V, and course list.',
    cta: 'Explore Campus →',
  },
];

export const definition: ContentDefinition<ExamPageContent> = {
  key: 'exam-page',
  title: 'Exam page template',
  group: 'Templates',
  previewPath: '/exams/wbjee-2027',
  sections: [
    { id: 'general', title: 'Hero, contents & apply card', description: 'Shared by every exam page. Exam-specific text is edited under Exams.', fields: labelFields(GENERAL) },
    { id: 'sections', title: 'Section headings, icons & labels', fields: labelFields(SECTIONS) },
    {
      id: 'related',
      title: 'Related guides & exams',
      fields: [
        ...labelFields(RELATED.slice(0, 2)),
        { key: 'guideCards', label: 'Guide cards', type: 'list', fields: guideCardFields, itemLabel: 'card', titleKey: 'title' },
        ...labelFields(RELATED.slice(2)),
      ],
    },
  ],
  defaults: { ...labelDefaults<Record<string, string>>([...GENERAL, ...SECTIONS, ...RELATED]), guideCards },
};
