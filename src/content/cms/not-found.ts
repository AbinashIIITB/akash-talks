import type { ContentDefinition } from '@/lib/cms/types';
import { notFoundDefaults } from './not-found.defaults';

export const definition: ContentDefinition = {
  key: 'not-found',
  title: '404 page',
  group: 'Pages',
  previewPath: null,
  sections: [
    {
      id: 'content',
      title: 'Content',
      fields: [
        { key: 'heading', label: 'Heading', type: 'text' },
        { key: 'deck', label: 'Intro text', type: 'textarea' },
        { key: 'linksAriaLabel', label: 'Links accessible label', type: 'text' },
        {
          key: 'links',
          label: 'Shortcut links',
          type: 'list',
          itemLabel: 'link',
          titleKey: 'label',
          fields: [{ key: 'label', label: 'Label', type: 'text' }, { key: 'href', label: 'URL', type: 'url' }],
        },
      ],
    },
  ],
  defaults: notFoundDefaults,
};
