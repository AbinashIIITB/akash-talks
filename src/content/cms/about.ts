import type { ContentDefinition } from '@/lib/cms/types';
import { aboutDefaults } from './about.defaults';
import { text, area, icon, url, bool, group, list, strings, seoSection } from './p2a-helpers';
import { sitePageSeo } from './page-seo';

export const definition: ContentDefinition = {
  key: 'about',
  title: 'About page',
  group: 'Pages',
  previewPath: '/about',
  sections: [
    { id: 'hero', title: 'Hero', fields: [group('hero', 'Hero', [text('titlePrefix', 'Heading'), text('titleHighlight', 'Highlighted part of heading'), area('description', 'Description')])] },
    {
      id: 'stats', title: 'Stats',
      fields: [group('stats', 'Stats', [bool('enabled', 'Show this section'), list('items', 'Stats', [text('number', 'Number'), text('label', 'Label'), icon('icon', 'Icon')], 'stat', 'label')])],
    },
    {
      id: 'mission', title: 'Mission',
      description: 'The "States We Cover" chips come from Site settings > company.',
      fields: [group('mission', 'Mission', [
        text('title', 'Heading'), area('intro', 'Intro'), icon('bulletIcon', 'Bullet icon'),
        strings('services', 'Bullet points'),
        text('statesTitle', 'States box title'),
        text('basedPrefix', 'Location note: text before bold'), text('basedBold', 'Location note: bold text'), text('basedSuffix', 'Location note: text after bold'),
      ])],
    },
    {
      id: 'values', title: 'Values',
      fields: [group('values', 'Values', [text('title', 'Heading'), area('subtitle', 'Subtitle'),
        list('items', 'Values', [icon('icon', 'Icon'), text('title', 'Title'), area('description', 'Description')], 'value', 'title')])],
    },
    {
      id: 'contact', title: 'Get in touch',
      fields: [group('contact', 'Get in touch block', [
        bool('enabled', 'Show this section'), text('title', 'Heading'), area('description', 'Description'),
        text('contactLabel', 'Contact button label'), url('contactHref', 'Contact button link'),
        text('whatsappLabel', 'WhatsApp button label'), url('whatsappHref', 'WhatsApp link'),
      ]), bool('showCtaBanner', 'Show the interactive call-to-action banner at the bottom')],
    },
    {
      id: 'ctaBanner', title: 'Call-to-action banner',
      description: 'The dark interactive banner at the bottom. The first button opens the counselling form.',
      fields: [group('ctaBanner', 'Call-to-action banner', [
        text('titlePrefix', 'Heading'), text('titleHighlight', 'Highlighted part of heading'), area('description', 'Description'),
        text('primaryLabel', 'Counselling button label'),
        text('secondaryLabel', 'Second button label'), url('secondaryHref', 'Second button link'),
      ])],
    },
    seoSection,
  ],
  defaults: { ...aboutDefaults, seo: sitePageSeo('/about') },
};
