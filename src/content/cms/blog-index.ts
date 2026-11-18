import type { ContentDefinition, SeoFields } from '@/lib/cms/types';
import { LISTING_META, listingSeo } from './page-seo';

export interface BlogIndexContent {
  title: string;
  deck: string;
  featureImage: string;
  featureImageAlt: string;
  readButton: string;
  reviewedLabel: string;
  bottomNote: string;
  schemaName: string;
  feedTitle: string;
  feedDescription: string;
  seo: SeoFields;
}

const defaults: BlogIndexContent = {
  title: 'Better questions.\nBetter college decisions.',
  deck: 'Notes on the choices behind an admission: the course, the cost and the life you are signing up for.',
  featureImage: '/images/colleges/iem-salt-lake.webp',
  featureImageAlt: 'IEM Salt Lake campus',
  readButton: 'Read the article',
  reviewedLabel: 'Reviewed 26 October 2026',
  bottomNote: '[Subscribe with RSS](/feed.xml) · [Browse all admission guides](/guides) · [Our editorial policy](/editorial-policy)',
  schemaName: 'Akash Talks blog',
  feedTitle: 'Akash Talks Blog',
  feedDescription: 'Independent IEM and UEM admissions, course and college decision guides.',
  seo: listingSeo(LISTING_META.blog),
};

export const definition: ContentDefinition<BlogIndexContent> = {
  key: 'blog-index',
  title: 'Blog listing',
  group: 'Pages',
  previewPath: '/blog',
  sections: [
    { id: 'hero', title: 'Heading', description: 'The posts themselves are managed under Articles (records).', fields: [
      { key: 'title', label: 'Page title (H1; Enter = line break)', type: 'textarea' },
      { key: 'deck', label: 'Intro line', type: 'textarea' },
    ] },
    { id: 'feature', title: 'Featured post card', fields: [
      { key: 'featureImage', label: 'Featured image', type: 'image' },
      { key: 'featureImageAlt', label: 'Featured image alt text', type: 'text' },
      { key: 'readButton', label: 'Button label', type: 'text' },
    ] },
    { id: 'labels', title: 'List labels', fields: [
      { key: 'reviewedLabel', label: 'Label on each post card', type: 'text' },
      { key: 'bottomNote', label: 'Bottom links ([label](/path) links)', type: 'textarea' },
    ] },
    { id: 'feed', title: 'RSS feed & structured data', fields: [
      { key: 'feedTitle', label: 'RSS feed title (/feed.xml)', type: 'text' },
      { key: 'feedDescription', label: 'RSS feed description', type: 'textarea' },
      { key: 'schemaName', label: 'Collection name in structured data (JSON-LD)', type: 'text' },
    ] },
    { id: 'seo', title: 'SEO', fields: [{ key: 'seo', label: 'SEO', type: 'seo' }] },
  ],
  defaults,
};
