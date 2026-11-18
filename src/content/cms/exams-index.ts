import type { ContentDefinition } from '@/lib/cms/types';
import { examsIndexDefaults, type ExamsIndexContent } from './exams-index.defaults';
import { sitePageSeo } from './page-seo';

export type { ExamsIndexContent };

export const definition: ContentDefinition<ExamsIndexContent> = {
  key: 'exams-index',
  title: 'Exams listing',
  group: 'Pages',
  previewPath: '/exams',
  sections: [
    { id: 'hero', title: 'Heading', description: 'The exams themselves are managed under Exams (records).', fields: [
      { key: 'titlePrefix', label: 'Title (plain part)', type: 'text' },
      { key: 'titleHighlight', label: 'Title (highlighted part)', type: 'text' },
      { key: 'deck', label: 'Intro text', type: 'textarea' },
    ] },
    { id: 'cards', title: 'Exam cards', fields: [
      { key: 'dateIcon', label: 'Date icon', type: 'icon' },
      { key: 'detailsLabel', label: 'Details button', type: 'text' },
      { key: 'detailsIcon', label: 'Details icon', type: 'icon' },
      { key: 'applyLabel', label: 'Apply button', type: 'text' },
      { key: 'applyIcon', label: 'Apply icon', type: 'icon' },
    ] },
    { id: 'seo', title: 'SEO', fields: [{ key: 'seo', label: 'SEO', type: 'seo' }] },
  ],
  defaults: { ...examsIndexDefaults, seo: sitePageSeo('/exams') },
};
