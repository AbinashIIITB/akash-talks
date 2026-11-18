import type { ContentDefinition, SeoFields } from '@/lib/cms/types';
import { LISTING_META, listingSeo } from './page-seo';

export interface SitemapPageContent {
  title: string;
  deck: string;
  shortcutsLabel: string;
  shortcuts: { label: string; href: string }[];
  seo: SeoFields;
}

const defaults: SitemapPageContent = {
  title: 'Every guide, organised.',
  deck: 'A complete map of the IEM and UEM library.',
  shortcutsLabel: 'Main sections',
  shortcuts: [
    { label: 'Guides', href: '/guides' },
    { label: 'Blog', href: '/blog' },
    { label: 'Budget planner', href: '/tools/admission-budget' },
    { label: 'Sources', href: '/sources' },
    { label: 'Editorial policy', href: '/editorial-policy' },
  ],
  seo: listingSeo(LISTING_META.sitemap),
};

export const definition: ContentDefinition<SitemapPageContent> = {
  key: 'sitemap-page',
  title: 'HTML sitemap page',
  group: 'Pages',
  previewPath: '/sitemap',
  sections: [
    { id: 'hero', title: 'Heading', fields: [
      { key: 'title', label: 'Page title (H1)', type: 'text' },
      { key: 'deck', label: 'Intro line', type: 'textarea' },
    ] },
    { id: 'shortcuts', title: 'Shortcut links', description: 'The category lists below the shortcuts are generated from the articles.', fields: [
      { key: 'shortcutsLabel', label: 'Accessible label (aria-label)', type: 'text' },
      { key: 'shortcuts', label: 'Links', type: 'list', itemLabel: 'link', titleKey: 'label', fields: [
        { key: 'label', label: 'Label', type: 'text' },
        { key: 'href', label: 'Link', type: 'url' },
      ] },
    ] },
    { id: 'seo', title: 'SEO', fields: [{ key: 'seo', label: 'SEO', type: 'seo' }] },
  ],
  defaults,
};
