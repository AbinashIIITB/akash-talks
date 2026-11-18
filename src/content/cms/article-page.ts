import type { ContentDefinition } from '@/lib/cms/types';
import { labelDefaults, labelFields, type LabelRow } from '@/lib/cms/record-labels';

// Texts shared by every article, guide and blog page (/iem, /uem, /guides/<slug>, /blog/<slug>).
// Placeholders: {minutes} reading time, {heading} section heading, {hub} hub name (hubIem / hubUem).
const ROWS: readonly LabelRow[] = [
  ['breadcrumbHome', 'Breadcrumb: home', 'Home'],
  ['breadcrumbBlog', 'Breadcrumb: blog posts', 'Blog'],
  ['breadcrumbGuides', 'Breadcrumb: guides', 'Guides'],
  ['breadcrumbAria', 'Breadcrumb accessible name', 'Breadcrumb'],
  ['reviewedPrefix', 'Byline: reviewed prefix', 'Reviewed'],
  ['reviewedDate', 'Byline: reviewed date text', '26 October 2026'],
  ['monthNames', 'Month names for article dates (comma-separated, January to December)', 'January, February, March, April, May, June, July, August, September, October, November, December'],
  ['readTime', 'Byline: reading time ({minutes})', '{minutes} min read'],
  ['hubImage', 'Hub hero image (/iem and /uem)', '/images/colleges/iem-salt-lake.webp', 'image'],
  ['hubImageAlt', 'Hub hero image alt text', 'IEM Salt Lake campus; one of the campuses covered in these guides'],
  ['tocTitle', 'Contents title', 'On this page'],
  ['tocSources', 'Contents: sources link', 'Official sources'],
  ['budgetLink', 'Budget planner link text', 'Plan your total budget'],
  ['budgetLinkHref', 'Budget planner link', '/tools/admission-budget', 'url'],
  ['disclosure', 'Disclosure text', 'Independent Akash Talks guidance. Official application, admission and fee decisions belong to the institution.'],
  ['disclosureLink', 'Disclosure link text', 'How we verify information'],
  ['disclosureLinkHref', 'Disclosure link', '/editorial-policy', 'url'],
  ['tableCaption', 'Table caption ({heading})', '{heading} — source scope stated above'],
  ['hubTopics', 'Hub topics heading ({hub})', 'Explore {hub} by topic'],
  ['hubIem', '{hub} name on the /iem page', 'IEM'],
  ['hubUem', '{hub} name on the /uem page', 'UEM'],
  ['sourcesHeading', 'Sources heading', 'Official sources and verification'],
  ['sourcesIntro', 'Sources intro', 'Sources checked on 26 October 2026. A source’s date, programme and campus limit which claims it supports. Official pages may change after review.'],
  ['discrepancy', 'Discrepancy text', 'Found a discrepancy?'],
  ['discrepancyLink', 'Discrepancy link text', 'Send the page and the official notice for correction.'],
  ['discrepancyLinkHref', 'Discrepancy link', '/contact', 'url'],
  ['faqHeading', 'FAQ heading', 'Questions and answers'],
  ['nextHeading', 'Shortlist block heading', 'Build your admission shortlist'],
  ['nextText', 'Shortlist block text', 'Bring your course, marks, entrance score and budget to an independent counselling conversation.'],
  ['nextButton', 'Counselling button', 'Request counselling'],
  ['portalLink', 'Official portal link text', 'Open official exam portal'],
  ['portalLinkHref', 'Official portal link', 'https://exam.iem.edu.in/', 'url'],
  ['relatedHeading', 'Related reading heading', 'Continue your research'],
  ['relatedAria', 'Related reading accessible name', 'Related reading'],
];

export type ArticlePageContent = Record<string, string>;

export const definition: ContentDefinition<ArticlePageContent> = {
  key: 'article-page',
  title: 'Article / guide template',
  group: 'Templates',
  previewPath: '/guides/direct-admission',
  sections: [
    {
      id: 'labels',
      title: 'Texts shared by every article',
      description:
        'Leave "Reviewed date text" as is to keep the same date on every page, or clear it to show each article\'s own updated date. Article titles, body, sources and FAQs are edited under Articles.',
      fields: labelFields(ROWS),
    },
  ],
  defaults: labelDefaults<ArticlePageContent>(ROWS),
};
