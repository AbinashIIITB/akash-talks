import type { ContentDefinition } from '@/lib/cms/types';
import { homeDefaults } from './home.defaults';
import { text, area, image, icon, url, num, bool, group, list, headingFields, seoSection } from './p2a-helpers';
import { sitePageSeo } from './page-seo';

export const definition: ContentDefinition = {
  key: 'home',
  title: 'Home page',
  group: 'Pages',
  previewPath: '/',
  sections: [
    {
      id: 'hero', title: 'Hero',
      description: 'Top banner. Leave "Brand name" empty to use the company name from Site settings.',
      fields: [group('hero', 'Hero', [
        image('image', 'Background image'), text('imageAlt', 'Image alt text'),
        text('titleLine1', 'Heading line 1'), text('titleHighlight1', 'Heading line 1 highlight'),
        text('titleLine2', 'Heading line 2 (before brand)'), text('brandName', 'Brand name (highlighted)', 'Empty = company name.'),
        area('description', 'Description'),
        text('primaryCtaLabel', 'Primary button label'), url('primaryCtaHref', 'Primary button link'), icon('primaryCtaIcon', 'Primary button icon'),
        text('secondaryCtaLabel', 'Consultation button label'), icon('secondaryCtaIcon', 'Consultation button icon'),
        bool('showContactLinks', 'Show phone numbers and email under the buttons'),
        list('pills', 'Trust pills', [icon('icon', 'Icon'), text('label', 'Label')], 'pill', 'label'),
        text('scrollLabel', 'Scroll-down button accessible label'),
      ])],
    },
    {
      id: 'features', title: 'Why choose us (3 cards)',
      fields: [group('features', 'Features section', [
        bool('enabled', 'Show this section'), ...headingFields(), area('subtitle', 'Subtitle'),
        list('items', 'Cards', [
          icon('icon', 'Icon override', 'Empty keeps the original animated illustration.'),
          text('title', 'Title'), area('description', 'Description'),
        ], 'card', 'title'),
      ])],
    },
    {
      id: 'featured', title: 'Featured institutions',
      description: 'Colleges come from the college records (first N). Edit the colleges themselves under Colleges.',
      fields: [group('featured', 'Featured institutions', [
        bool('enabled', 'Show this section'), ...headingFields(), area('subtitle', 'Subtitle'),
        num('count', 'How many colleges to show'),
        text('ratingPrefix', 'Rating prefix (before the rating number)'),
        text('viewAllLabel', '"View all" button label'), url('viewAllHref', '"View all" button link'),
      ])],
    },
    {
      id: 'testimonials', title: 'Testimonials section',
      description: 'The testimonial cards themselves are in the "Testimonials" document.',
      fields: [group('testimonials', 'Testimonials section', [
        bool('enabled', 'Show this section'), text('badge', 'Badge text'), ...headingFields(), area('subtitle', 'Subtitle'),
        num('stars', 'Stars under each testimonial'),
      ])],
    },
    {
      id: 'states', title: 'States we cover',
      description: 'The state list comes from Site settings > company.',
      fields: [group('states', 'States section', [
        bool('enabled', 'Show this section'), ...headingFields(), area('subtitle', 'Subtitle'),
      ])],
    },
    {
      id: 'cta', title: 'Call to action',
      fields: [group('cta', 'Bottom call to action', [
        bool('enabled', 'Show this section'), ...headingFields(), area('description', 'Description'),
        text('primaryLabel', 'Consultation button label'),
        text('whatsappLabel', 'WhatsApp button label'), url('whatsappHref', 'WhatsApp link'),
        bool('showPhones', 'Show phone numbers'),
      ]), text('scrollTopLabel', 'Scroll-to-top button accessible label')],
    },
    {
      id: 'research', title: 'IEM / UEM research strip',
      fields: [group('research', 'Research strip', [
        bool('enabled', 'Show this section'), text('title', 'Heading'), area('deck', 'Intro'), text('navLabel', 'Links accessible label'),
        list('links', 'Links', [text('label', 'Label'), url('href', 'Link')], 'link', 'label'),
      ])],
    },
    seoSection,
  ],
  defaults: { ...homeDefaults, seo: sitePageSeo('/') },
};
