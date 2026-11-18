import type { Field, SchemaSection, SeoFields } from '@/lib/cms/types';

export interface LegalSection {
  heading: string;
  intro?: string;
  bullets?: string[];
  /** Bullets get top spacing instead of the intro getting bottom spacing (terms "Services"). */
  tightIntro?: boolean;
  outro?: string;
  /** Contact card lines (first line is bold). */
  contactLines?: string[];
}
export interface LegalContent {
  title: string;
  lastUpdated: string;
  sections: LegalSection[];
  seo: SeoFields;
}

export const legalSections: SchemaSection[] = [
  {
    id: 'page',
    title: 'Page heading',
    fields: [
      { key: 'title', label: 'Page title (H1)', type: 'text' },
      { key: 'lastUpdated', label: 'Last-updated line', type: 'text' },
    ],
  },
  {
    id: 'sections',
    title: 'Sections',
    description: 'Add, remove and reorder sections. Put the number in the heading ("1. Introduction").',
    fields: [
      {
        key: 'sections',
        label: 'Sections',
        type: 'list',
        itemLabel: 'section',
        titleKey: 'heading',
        fields: [
          { key: 'heading', label: 'Heading', type: 'text' },
          { key: 'intro', label: 'Paragraph', type: 'textarea' },
          { key: 'bullets', label: 'Bullet list', type: 'stringList' },
          { key: 'tightIntro', label: 'Use top spacing on the bullet list (instead of bottom spacing on the paragraph)', type: 'boolean' },
          { key: 'outro', label: 'Closing paragraph (after the bullets)', type: 'textarea' },
          { key: 'contactLines', label: 'Contact card lines (first line bold)', type: 'stringList' },
        ] as Field[],
      },
    ],
  },
  { id: 'seo', title: 'SEO', fields: [{ key: 'seo', label: 'SEO', type: 'seo' }] },
];

const contact = [
  'Akash Talks',
  'GN-34/1, Aurora Water Front, Unit 21, 11th Floor',
  'Sector V, Salt Lake, Kolkata - 700091',
  'Email: akashtalks.in@gmail.com',
  'Phone: +91 98748 78782',
];
export { contact as legalContact };
