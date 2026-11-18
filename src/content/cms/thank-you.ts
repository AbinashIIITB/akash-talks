import type { ContentDefinition } from '@/lib/cms/types';
import { thankYouDefaults } from './thank-you.defaults';
import { text, area, icon, url, bool, group, list, seoSection } from './p2a-helpers';
import { THANK_YOU_SEO } from './page-seo';

const accent = { key: 'accent', label: 'Number colour', type: 'select' as const, options: [{ label: 'Yellow', value: 'yellow' }, { label: 'Green', value: 'emerald' }] };
const tone = { key: 'tone', label: 'Icon colour', type: 'select' as const, options: [{ label: 'Blue', value: 'blue' }, { label: 'Yellow', value: 'yellow' }, { label: 'Green', value: 'emerald' }, { label: 'Purple', value: 'purple' }] };

export const definition: ContentDefinition = {
  key: 'thank-you',
  title: 'Thank-you page',
  group: 'Pages',
  previewPath: '/thank-you',
  sections: [
    {
      id: 'hero', title: 'Confirmation card',
      fields: [group('hero', 'Confirmation card', [
        icon('icon', 'Main icon'), icon('badgeIcon', 'Badge icon'), text('badge', 'Badge text'), text('title', 'Heading'),
        area('bodyBefore', 'Paragraph (before bold text)'), text('bodyBold', 'Paragraph bold text'), area('bodyAfter', 'Paragraph (after bold text)'),
        icon('callIcon', 'Call button icon'), text('callLabel', 'Call button label'), url('callHref', 'Call link (tel:)'),
        icon('whatsappIcon', 'WhatsApp button icon'), text('whatsappLabel', 'WhatsApp button label'), url('whatsappHref', 'WhatsApp link'),
      ])],
    },
    {
      id: 'next', title: 'What happens next',
      fields: [group('next', 'Steps', [icon('icon', 'Heading icon'), text('title', 'Heading'), area('intro', 'Intro'),
        list('steps', 'Steps (numbered automatically)', [text('title', 'Title'), area('description', 'Description'), accent], 'step', 'title')])],
    },
    {
      id: 'office', title: 'Office & timings',
      fields: [
        group('visit', 'Office visit card', [icon('icon', 'Icon'), text('title', 'Title'), bool('useCompanyAddress', 'Use the address from Site settings'), area('address', 'Custom address (when not using Site settings)'), text('note', 'Note')]),
        group('timing', 'Timings card', [icon('icon', 'Icon'), text('title', 'Title'), text('linePrefix', 'Line (before bold)'), text('lineBold', 'Line (bold)'), text('note', 'Note')]),
      ],
    },
    {
      id: 'resources', title: 'Resources',
      fields: [
        group('resources', 'Resource cards', [text('title', 'Heading'), icon('ctaIcon', 'Card link icon'),
          list('items', 'Cards', [icon('icon', 'Icon'), tone, text('title', 'Title'), area('description', 'Description'), url('href', 'Link'), text('cta', 'Link label')], 'card', 'title')]),
        group('back', 'Back link', [icon('icon', 'Icon'), text('label', 'Label'), url('href', 'Link')]),
      ],
    },
    {
      id: 'tracking', title: 'Tracking',
      fields: [group('tracking', 'Analytics event', [text('pageTitle', 'page_title sent with the thank-you event')])],
    },
    { ...seoSection, description: 'This page stays noindex/nofollow regardless of these settings.' },
  ],
  defaults: { ...thankYouDefaults, seo: THANK_YOU_SEO },
};
