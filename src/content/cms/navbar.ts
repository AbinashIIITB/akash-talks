import type { ContentDefinition, Field } from '@/lib/cms/types';
import { navbarDefaults } from './navbar.defaults';

const t = (key: string, label: string, help?: string): Field => ({ key, label, type: 'text', help });

export const definition: ContentDefinition = {
  key: 'navbar',
  title: 'Navigation bar',
  group: 'Site',
  previewPath: null,
  sections: [
    {
      id: 'logo',
      title: 'Logo',
      fields: [
        { key: 'logo', label: 'Logo (light theme)', type: 'image' },
        { key: 'logoDark', label: 'Logo (dark theme)', type: 'image', help: 'Optional. Leave empty to use the same logo in dark mode.' },
        t('logoAlt', 'Logo alt text'),
      ],
    },
    {
      id: 'links',
      title: 'Menu links',
      fields: [
        { key: 'links', label: 'Links', type: 'list', itemLabel: 'link', titleKey: 'name', fields: [t('name', 'Label'), { key: 'href', label: 'URL', type: 'url' }] },
      ],
    },
    {
      id: 'mobile',
      title: 'Mobile menu & button texts',
      fields: [
        t('ctaLabel', 'Call-to-action button'),
        t('menuBrandText', 'Brand text in mobile menu'),
        t('menuWhatsappLabel', 'WhatsApp link in mobile menu'),
        t('whatsappAria', 'WhatsApp button accessible label'),
        t('menuOpenAria', 'Menu button accessible label (closed)'),
        t('menuCloseAria', 'Menu button accessible label (open)'),
        t('themeToggleAria', 'Light/dark switch accessible label'),
        t('skipToContent', 'Skip-to-content link (keyboard users)'),
      ],
    },
    {
      id: 'search',
      title: 'Search',
      fields: [
        t('searchPlaceholderDesktop', 'Placeholder (desktop)'),
        t('searchPlaceholderMobile', 'Placeholder (mobile overlay)'),
        t('searchPlaceholderMenu', 'Placeholder (inside mobile menu)'),
        t('searchAria', 'Search button accessible label'),
        t('openSearchAria', 'Open-search accessible label'),
        t('closeSearchAria', 'Close-search accessible label'),
        t('searchGroupColleges', 'Results heading: engineering colleges'),
        t('searchGroupMedical', 'Results heading: medical colleges'),
        t('searchGroupExams', 'Results heading: exams'),
        t('searchNoResults', 'No-results text'),
      ],
    },
  ],
  defaults: navbarDefaults,
};
