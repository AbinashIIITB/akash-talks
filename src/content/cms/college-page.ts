import type { ContentDefinition } from '@/lib/cms/types';
import { labelDefaults, labelFields, type LabelRow } from '@/lib/cms/record-labels';

// Texts and icons that are the same on every engineering college page (/colleges/<slug>).
// Placeholders: {name} college name, {firstName} first word of the name, {shortName} name before "(", {state} state.
export const COLLEGE_PAGE_HERO: readonly LabelRow[] = [
  ['heroImage', 'Hero background image', 'https://images.unsplash.com/photo-1581094794329-c8112a89af12?q=80&w=1920&auto=format&fit=crop', 'image'],
  ['establishedPrefix', 'Established prefix', 'Est.'],
  ['breadcrumbHome', 'Breadcrumb: home', 'Home'],
  ['breadcrumbParent', 'Breadcrumb: parent', 'Colleges'],
  ['breadcrumbAria', 'Breadcrumb accessible name', 'Breadcrumb'],
  ['notFoundTitle', 'Browser-tab title when the college does not exist', 'College Not Found'],
  ['notFoundDescription', 'Meta description when the college does not exist', 'The requested college page could not be found.'],
];

export const COLLEGE_PAGE_TOC: readonly LabelRow[] = [
  ['tocTitle', 'Desktop contents title', 'Table of Contents'],
  ['tocJump', 'Mobile strip title', 'Jump to Section'],
  ['tocQuickNav', 'Mobile drawer title', 'Quick Navigation'],
  ['tocQuickNavHint', 'Mobile drawer hint', 'Tap to jump to section'],
  ['tocClose', 'Mobile drawer close hint', 'Tap outside to close'],
  ['tocGallery', 'Contents: gallery', 'Gallery'],
  ['tocAbout', 'Contents: about', 'About'],
  ['tocCutoffs', 'Contents: cutoffs', 'Cutoffs'],
  ['tocCourses', 'Contents: courses', 'Courses'],
  ['tocFees', 'Contents: fees', 'Fees'],
  ['tocPlacements', 'Contents: placements', 'Placements'],
  ['tocAdmission', 'Contents: how to apply', 'How to Apply'],
  ['tocKeyDates', 'Contents: key dates', 'Key Dates'],
  ['tocWhyChoose', 'Contents: why choose', 'Why Choose Us'],
  ['tocScholarships', 'Contents: scholarships', 'Scholarships'],
  ['tocAlumni', 'Contents: alumni', 'Alumni'],
  ['tocCompare', 'Contents: compare', 'Compare'],
  ['tocFaqs', 'Contents: FAQs', 'FAQs'],
  ['tocAkashTalks', 'Contents: why Akash Talks', 'Why Akash Talks'],
];

export const COLLEGE_PAGE_HEADINGS: readonly LabelRow[] = [
  ['hGallery', 'Gallery heading', 'Campus Gallery'],
  ['iGallery', 'Gallery icon', 'images', 'icon'],
  ['galleryPrev', 'Gallery: previous button (accessible name)', 'Previous image'],
  ['galleryNext', 'Gallery: next button (accessible name)', 'Next image'],
  ['galleryFullscreen', 'Gallery: fullscreen button (accessible name)', 'View fullscreen'],
  ['galleryClose', 'Gallery: close button (accessible name)', 'Close fullscreen'],
  ['galleryGoTo', 'Gallery: dot button ({n} = image number)', 'Go to image {n}'],
  ['hAbout', 'About heading', 'About'],
  ['iAbout', 'About icon', 'building-2', 'icon'],
  ['noDescription', 'Text when a college has no description', 'No description available.'],
  ['hInfrastructure', 'Infrastructure heading', 'Infrastructure & Facilities'],
  ['hCutoffs', 'Cutoffs heading', 'Cutoffs'],
  ['iCutoffs', 'Cutoffs icon', 'trending-up', 'icon'],
  ['hCourses', 'Courses heading', 'Courses Offered'],
  ['iCourses', 'Courses icon', 'book-open', 'icon'],
  ['courseFallbackMeta', 'Course card line (when no detailed courses)', '4 Years • Full Time'],
  ['hFees', 'Fees heading', 'Fee Structure'],
  ['iFees', 'Fees icon', 'dollar-sign', 'icon'],
  ['feeFallbackNote', 'Fees note (when no fee tables)', '*Fees are approximate and subject to change. Valid for 2027-28 session.'],
  ['hPlacements', 'Placements heading', 'Jobs & Placements'],
  ['iPlacements', 'Placements icon', 'briefcase', 'icon'],
  ['hRecruiters', 'Top recruiters heading', 'Top Recruiters'],
  ['hApply', 'How to apply heading', 'How to Apply'],
  ['iApply', 'How to apply icon', 'clipboard-list', 'icon'],
  ['hProcess', 'Application process heading', 'Application Process'],
  ['hEligibility', 'Eligibility heading', 'Eligibility Criteria'],
  ['hDocuments', 'Documents heading', 'Documents Required'],
  ['hKeyDates', 'Key dates heading', 'Key Dates'],
  ['iKeyDates', 'Key dates icon', 'calendar', 'icon'],
  ['hWhyChoose', 'Why choose heading ({firstName})', 'Why Choose {firstName}?'],
  ['iWhyChoose', 'Why choose icon', 'lightbulb', 'icon'],
  ['hScholarships', 'Scholarships heading', 'Scholarships'],
  ['iScholarships', 'Scholarships icon', 'award', 'icon'],
  ['hAlumni', 'Alumni heading', 'Alumni Network'],
  ['iAlumni', 'Alumni icon', 'users', 'icon'],
  ['hAlumniWorking', 'Alumni companies heading', 'Alumni Working At'],
  ['hAchievements', 'Alumni achievements heading', 'Notable Achievements'],
  ['hCompare', 'Compare heading', 'Compare'],
  ['iCompare', 'Compare icon', 'scale', 'icon'],
  ['thParameter', 'Compare column: parameter', 'Parameter'],
  ['thCompetitor1', 'Compare column: competitor 1', 'Competitor 1'],
  ['thCompetitor2', 'Compare column: competitor 2', 'Competitor 2'],
  ['hFaqs', 'FAQs heading', 'FAQs'],
  ['iFaqs', 'FAQs icon', 'circle-help', 'icon'],
  ['hAkashTalks', 'Why Akash Talks heading ({shortName})', 'Why Choose {shortName} Through Akash Talks?'],
  ['iAkashTalks', 'Why Akash Talks icon', 'award', 'icon'],
  ['akashTalksIntro', 'Why Akash Talks intro', "Akash Talks is your trusted partner for hassle-free admissions. Here's why:"],
  ['bookCounseling', 'Book counselling button', 'Book Free Counseling'],
  ['bookCounselingHref', 'Book counselling link', '/contact', 'url'],
  ['whatsappUs', 'WhatsApp button (inside Why Akash Talks)', 'WhatsApp Us'],
  ['whatsappUsHref', 'WhatsApp button link', 'https://wa.me/919874878782', 'url'],
];

export const COLLEGE_PAGE_SIDEBAR: readonly LabelRow[] = [
  ['enquiryTitle', 'Enquiry card title', 'Secure Your Admission Now'],
  ['enquiryText', 'Enquiry card text ({name})', 'Get detailed counseling and fee breakdown for {name}.'],
  ['enquiryNote', 'Enquiry card note', '800+ students applied last week'],
  ['whatsappButton', 'WhatsApp chat button', 'Chat on WhatsApp'],
  ['whatsappFallbackUrl', 'WhatsApp link when the college has no number', 'https://wa.me/919874878782', 'url'],
  ['relatedTitle', 'Related colleges heading ({state})', 'Related Colleges in {state}'],
  ['viewDetails', 'Related college card link text', 'View Details →'],
];

const ALL = [...COLLEGE_PAGE_HERO, ...COLLEGE_PAGE_TOC, ...COLLEGE_PAGE_HEADINGS, ...COLLEGE_PAGE_SIDEBAR];

export type CollegePageContent = Record<string, string>;

export const definition: ContentDefinition<CollegePageContent> = {
  key: 'college-page',
  title: 'College page template',
  group: 'Templates',
  previewPath: '/colleges/institute-of-engineering-management-kolkata',
  sections: [
    { id: 'hero', title: 'Hero & breadcrumb', description: 'Shared by every engineering college page. College-specific text is edited under Colleges.', fields: labelFields(COLLEGE_PAGE_HERO) },
    { id: 'toc', title: 'Table of contents', fields: labelFields(COLLEGE_PAGE_TOC) },
    { id: 'headings', title: 'Section headings, icons & labels', fields: labelFields(COLLEGE_PAGE_HEADINGS) },
    { id: 'sidebar', title: 'Enquiry card & related colleges', fields: labelFields(COLLEGE_PAGE_SIDEBAR) },
  ],
  defaults: labelDefaults<CollegePageContent>(ALL),
};
