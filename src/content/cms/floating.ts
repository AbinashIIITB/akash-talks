import type { ContentDefinition } from '@/lib/cms/types';
import { floatingDefaults } from './floating.defaults';

export const definition: ContentDefinition = {
  key: 'floating',
  title: 'Floating contact button',
  group: 'Site',
  previewPath: null,
  sections: [
    {
      id: 'button',
      title: 'Button',
      fields: [
        { key: 'icon', label: 'Icon', type: 'icon' },
        { key: 'ariaLabel', label: 'Accessible label', type: 'text', help: 'Optional. Empty keeps today\'s markup (no label).' },
        { key: 'hideOnPaths', label: 'Hide on these paths', type: 'stringList', help: 'Exact paths, e.g. /contact' },
      ],
    },
  ],
  defaults: floatingDefaults,
};
