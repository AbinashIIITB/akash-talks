// Pure data + types (no server imports) so the client GuideDirectory can use them.
import type { SeoFields } from '@/lib/cms/types';

export interface GuideDirectoryLabels {
  searchLabel: string;
  searchPlaceholder: string;
  searchIcon: string;
  topicLabel: string;
  allTopics: string;
  /** {count} = number of matches */
  matchingText: string;
  truncatedText: string;
  /** {start} {end} {total} */
  showingText: string;
  emptyTitle: string;
  emptyText: string;
  clearLabel: string;
  cardIcon: string;
}

export interface GuidesIndexContent extends GuideDirectoryLabels {
  title: string;
  /** {page} = page number */
  pagedTitle: string;
  deck: string;
  shortcutsLabel: string;
  shortcuts: { label: string; href: string }[];
  pagesNavLabel: string;
  prevLabel: string;
  nextLabel: string;
  /** {page} = page number */
  pageLabel: string;
  bottomNote: string;
  /** {page} = page number; " | Akash Talks" is appended to the title */
  pagedSeoTitle: string;
  pagedSeoDescription: string;
  notFoundTitle: string;
  seo: SeoFields;
}

export const guideDirectoryLabelDefaults: GuideDirectoryLabels = {
  searchLabel: 'Search the full library',
  searchPlaceholder: 'Try fees, IEMJEE, CSE or hostel',
  searchIcon: 'search',
  topicLabel: 'Browse a topic',
  allTopics: 'All topics',
  matchingText: '{count} matching guides',
  truncatedText: '; first 100 shown. Narrow the search for more specific results.',
  showingText: 'Showing {start}–{end} of {total} guides',
  emptyTitle: 'No matching guides',
  emptyText: 'Try a broader term or choose another topic.',
  clearLabel: 'Clear search',
  cardIcon: 'arrow-up-right',
};

export const guidesIndexDefaults: GuidesIndexContent = {
  ...guideDirectoryLabelDefaults,
  title: 'IEM & UEM admission and entrance exam guides',
  pagedTitle: 'IEM & UEM guide library — page {page}',
  deck: 'Compare campuses, courses and fees, and prepare for IEMJEE and IEMCET with independent guides.',
  shortcutsLabel: 'Popular guides',
  shortcuts: [
    { label: 'IEM Kolkata', href: '/iem' },
    { label: 'UEM campuses', href: '/uem' },
    { label: 'IEMJEE', href: '/iem/exams/iemjee' },
    { label: 'IEMCET', href: '/iem/exams/iemcet' },
    { label: 'Budget planner', href: '/tools/admission-budget' },
  ],
  pagesNavLabel: 'Guide library pages',
  prevLabel: 'Previous page',
  nextLabel: 'Next page',
  pageLabel: 'Page {page}',
  bottomNote: 'Independent guidance, original learning material and clearly scoped primary references. [Read our editorial policy.](/editorial-policy)',
  seo: {},
  pagedSeoTitle: 'IEM and UEM guide library — page {page}',
  pagedSeoDescription: 'Explore page {page} of the IEM/UEM admission and preparation library, with original lessons, course decisions and scoped official references.',
  notFoundTitle: 'Library page not found',
};
