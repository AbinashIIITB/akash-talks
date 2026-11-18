import type { ContentDefinition } from '@/lib/cms/types';
import { collegesIndexDefaults, type CollegesIndexContent } from './colleges-index.defaults';
import { sitePageSeo } from './page-seo';

export type { CollegesIndexContent };

export const definition: ContentDefinition<CollegesIndexContent> = {
  key: 'colleges-index',
  title: 'Colleges listing',
  group: 'Pages',
  previewPath: '/colleges',
  sections: [
    { id: 'hero', title: 'Heading', description: 'The colleges themselves are managed under Colleges / Medical colleges (records).', fields: [
      { key: 'titlePrefix', label: 'Title (plain part)', type: 'text' },
      { key: 'titleHighlight', label: 'Title (highlighted part)', type: 'text' },
      { key: 'deck', label: 'Intro text', type: 'textarea' },
    ] },
    { id: 'filters', title: 'Type toggle and state filter', fields: [
      { key: 'allLabel', label: '"All" button', type: 'text' },
      { key: 'allIcon', label: '"All" icon', type: 'icon' },
      { key: 'engineeringLabel', label: 'Engineering button', type: 'text' },
      { key: 'engineeringIcon', label: 'Engineering icon', type: 'icon' },
      { key: 'medicalLabel', label: 'Medical button', type: 'text' },
      { key: 'medicalIcon', label: 'Medical icon', type: 'icon' },
      { key: 'allStatesLabel', label: '"All" state pill', type: 'text' },
    ] },
    { id: 'cards', title: 'College cards', fields: [
      { key: 'engineeringBadge', label: 'Engineering badge', type: 'text' },
      { key: 'medicalBadge', label: 'Medical badge', type: 'text' },
      { key: 'fallbackImage', label: 'Image used when a college has none', type: 'image' },
      { key: 'locationIcon', label: 'Location icon', type: 'icon' },
      { key: 'mqFeesLabel', label: 'Medical "MQ fees" label', type: 'text' },
      { key: 'detailsLabel', label: 'Details button', type: 'text' },
      { key: 'detailsIcon', label: 'Details button icon', type: 'icon' },
      { key: 'emptyText', label: 'Empty state text', type: 'text' },
    ] },
    { id: 'seo', title: 'SEO', fields: [{ key: 'seo', label: 'SEO', type: 'seo' }] },
  ],
  defaults: { ...collegesIndexDefaults, seo: sitePageSeo('/colleges') },
};
