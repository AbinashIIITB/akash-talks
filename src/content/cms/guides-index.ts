import type { ContentDefinition } from '@/lib/cms/types';
import { guidesIndexDefaults, type GuidesIndexContent } from './guides-index.defaults';
import { LISTING_META, listingSeo } from './page-seo';

export type { GuidesIndexContent };

export const definition: ContentDefinition<GuidesIndexContent> = {
  key: 'guides-index',
  title: 'Guides library',
  group: 'Pages',
  previewPath: '/guides',
  sections: [
    { id: 'hero', title: 'Heading', description: 'Guides themselves are managed under Articles (records). Use {page} for the page number.', fields: [
      { key: 'title', label: 'Page title (H1, first page)', type: 'text' },
      { key: 'pagedTitle', label: 'Page title (H1, later pages)', type: 'text', help: '{page} = page number' },
      { key: 'deck', label: 'Intro line', type: 'textarea' },
      { key: 'shortcutsLabel', label: 'Shortcuts accessible label', type: 'text' },
      { key: 'shortcuts', label: 'Shortcut links', type: 'list', itemLabel: 'link', titleKey: 'label', fields: [
        { key: 'label', label: 'Label', type: 'text' },
        { key: 'href', label: 'Link', type: 'url' },
      ] },
    ] },
    { id: 'search', title: 'Search and filters', fields: [
      { key: 'searchLabel', label: 'Search label', type: 'text' },
      { key: 'searchPlaceholder', label: 'Search placeholder', type: 'text' },
      { key: 'searchIcon', label: 'Search icon', type: 'icon' },
      { key: 'topicLabel', label: 'Topic dropdown label', type: 'text' },
      { key: 'allTopics', label: '"All topics" option', type: 'text' },
      { key: 'matchingText', label: 'Match count text', type: 'text', help: '{count}' },
      { key: 'truncatedText', label: 'Text when over 100 matches', type: 'text' },
      { key: 'showingText', label: 'Page range text', type: 'text', help: '{start} {end} {total}' },
      { key: 'cardIcon', label: 'Card arrow icon', type: 'icon' },
    ] },
    { id: 'empty', title: 'Empty state', fields: [
      { key: 'emptyTitle', label: 'Heading', type: 'text' },
      { key: 'emptyText', label: 'Text', type: 'text' },
      { key: 'clearLabel', label: 'Button label', type: 'text' },
    ] },
    { id: 'pager', title: 'Pagination and footer', fields: [
      { key: 'pagesNavLabel', label: 'Pager accessible label', type: 'text' },
      { key: 'prevLabel', label: 'Previous link', type: 'text' },
      { key: 'nextLabel', label: 'Next link', type: 'text' },
      { key: 'pageLabel', label: 'Page-number link', type: 'text', help: '{page}' },
      { key: 'bottomNote', label: 'Bottom note ([label](/path) links)', type: 'textarea' },
    ] },
    { id: 'paged-seo', title: 'Later pages (/guides/page/2 …)', fields: [
      { key: 'pagedSeoTitle', label: 'Search title', type: 'text', help: '{page} = page number; " | Akash Talks" is added automatically' },
      { key: 'pagedSeoDescription', label: 'Search description', type: 'textarea', help: '{page} = page number' },
      { key: 'notFoundTitle', label: 'Browser-tab title for a page number that does not exist', type: 'text' },
    ] },
    { id: 'seo', title: 'SEO', description: 'Applies to the first page (/guides).', fields: [{ key: 'seo', label: 'SEO', type: 'seo' }] },
  ],
  defaults: { ...guidesIndexDefaults, seo: listingSeo(LISTING_META.guides) },
};
