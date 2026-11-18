import type { ContentDefinition } from '@/lib/cms/types';
import { ogImageDefaults } from './og-image.defaults';

export const definition: ContentDefinition = {
  key: 'og-image',
  title: 'Default share image',
  group: 'Site',
  previewPath: null,
  sections: [
    {
      id: 'text',
      title: 'Texts',
      description: 'The generated 1200x630 image used when a page has no image of its own (/opengraph-image).',
      fields: [
        { key: 'brand', label: 'Brand name', type: 'text' },
        { key: 'headline', label: 'Headline', type: 'text' },
        { key: 'subline', label: 'Sub-line', type: 'text' },
        { key: 'footer', label: 'Footer line', type: 'text' },
      ],
    },
    {
      id: 'colours',
      title: 'Colours',
      fields: [
        { key: 'background', label: 'Background', type: 'color' },
        { key: 'textColor', label: 'Text', type: 'color' },
        { key: 'mutedColor', label: 'Muted text', type: 'color' },
        { key: 'accentColor', label: 'Accent square', type: 'color' },
      ],
    },
  ],
  defaults: ogImageDefaults,
};
