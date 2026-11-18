import type { ContentDefinition, Field } from '@/lib/cms/types';
import { siteDefaults } from './site.defaults';

const t = (key: string, label: string, help?: string, placeholder?: string): Field => ({ key, label, type: 'text', help, placeholder });
const ta = (key: string, label: string, help?: string): Field => ({ key, label, type: 'textarea', help });
const sl = (key: string, label: string, help?: string): Field => ({ key, label, type: 'stringList', help });

export const definition: ContentDefinition = {
  key: 'site',
  title: 'Site settings & SEO',
  group: 'Site',
  previewPath: null,
  sections: [
    {
      id: 'seo',
      title: 'Default SEO (every page)',
      description: 'Used when a page does not set its own tags. Pages can override any of these.',
      fields: [
        { key: 'seo', label: 'Site-wide SEO', type: 'seo' },
        {
          key: 'meta',
          label: 'More tags',
          type: 'group',
          fields: [
            t('titleTemplate', 'Title template', 'Use %s where the page title goes, e.g. "%s | Akash Talks".'),
            t('ogLocale', 'Open Graph locale', 'e.g. en_IN'),
            t('ogImageAlt', 'Share image alt text'),
            { key: 'ogImageWidth', label: 'Share image width (px)', type: 'number' },
            { key: 'ogImageHeight', label: 'Share image height (px)', type: 'number' },
            t('authorName', 'Author name'),
            t('creator', 'Creator'),
            t('publisher', 'Publisher'),
            t('applicationName', 'Application name'),
            t('category', 'Category'),
            t('rssTitle', 'RSS feed link title'),
          ],
        },
      ],
    },
    {
      id: 'identity',
      title: 'Site identity',
      fields: [
        t('name', 'Site name'),
        { key: 'url', label: 'Canonical site URL', type: 'url', help: 'No trailing slash. Used for metadata base, canonical, structured data and robots.txt.' },
        t('htmlLang', 'HTML language code', 'e.g. en-IN'),
      ],
    },
    {
      id: 'company',
      title: 'Company information',
      description: 'Phones, email, address and office timing shown across the site.',
      fields: [
        {
          key: 'company',
          label: 'Company',
          type: 'group',
          fields: [
            t('name', 'Company name'),
            t('tagline', 'Tagline'),
            sl('phones', 'Phone numbers'),
            t('email', 'Email'),
            { key: 'youtube', label: 'YouTube channel URL', type: 'url' },
            t('whatsapp', 'WhatsApp number (digits only)', 'Builds https://wa.me/<number>, e.g. 919874878782'),
            t('callNumber', 'Call-us number', 'Used for the tel: link, e.g. +919874878782'),
            t('officeTiming', 'Office timing'),
            {
              key: 'address',
              label: 'Address',
              type: 'group',
              fields: [t('line1', 'Line 1'), t('line2', 'Line 2'), t('city', 'City'), t('state', 'State'), t('pincode', 'PIN code'), ta('full', 'Full address (one line)')],
            },
            sl('services', 'Services'),
            sl('states', 'States served'),
          ],
        },
      ],
    },
    {
      id: 'organization',
      title: 'Structured data (Organization / WebSite)',
      description: 'Feeds the JSON-LD on every page.',
      fields: [
        {
          key: 'organization',
          label: 'Organization JSON-LD',
          type: 'group',
          fields: [
            { key: 'logo', label: 'Logo URL', type: 'url' },
            ta('description', 'Description'),
            t('streetAddress', 'Street address'),
            t('addressLocality', 'City'),
            t('addressRegion', 'Region / state'),
            t('postalCode', 'Postal code'),
            t('addressCountry', 'Country code'),
            { key: 'latitude', label: 'Latitude', type: 'number' },
            { key: 'longitude', label: 'Longitude', type: 'number' },
            sl('telephones', 'Telephones'),
            t('email', 'Email'),
            {
              key: 'contactPoints',
              label: 'Contact points',
              type: 'list',
              itemLabel: 'contact point',
              titleKey: 'telephone',
              fields: [t('telephone', 'Telephone'), t('contactType', 'Contact type'), t('areaServed', 'Area served'), sl('languages', 'Languages')],
            },
            sl('areaServed', 'Area served'),
            sl('sameAs', 'Profile links (sameAs)'),
            t('websiteLanguage', 'WebSite inLanguage'),
          ],
        },
      ],
    },
    {
      id: 'analytics',
      title: 'Analytics & verification',
      description: 'Defaults come from the NEXT_PUBLIC_* environment variables. Lead conversion events in the browser still read the env values.',
      fields: [
        {
          key: 'analytics',
          label: 'Tracking IDs',
          type: 'group',
          fields: [
            t('ga4Id', 'GA4 measurement ID', undefined, 'G-XXXXXXXXXX'),
            t('gtmId', 'Google Tag Manager ID', undefined, 'GTM-XXXXXXX'),
            t('googleAdsId', 'Google Ads ID', undefined, 'AW-XXXXXXXXX'),
            t('googleAdsLeadLabel', 'Google Ads lead conversion label'),
            t('googleSiteVerification', 'Google Search Console verification code'),
            t('bingSiteVerification', 'Bing Webmaster verification code'),
          ],
        },
      ],
    },
    {
      id: 'robots',
      title: 'robots.txt',
      description: '/api/ and /admin/ are always kept disallowed.',
      fields: [
        {
          key: 'robots',
          label: 'Robots',
          type: 'group',
          fields: [
            {
              key: 'rules',
              label: 'Rules',
              type: 'list',
              itemLabel: 'rule',
              titleKey: 'userAgent',
              fields: [t('userAgent', 'User agent'), sl('allow', 'Allow paths'), sl('disallow', 'Disallow paths')],
            },
            { key: 'sitemap', label: 'Sitemap URL', type: 'url' },
            { key: 'host', label: 'Host', type: 'url' },
          ],
        },
      ],
    },
    {
      id: 'youtube',
      title: 'YouTube section (home page)',
      fields: [
        {
          key: 'youtube',
          label: 'YouTube section',
          type: 'group',
          fields: [
            t('headingPrefix', 'Heading (plain part)'),
            t('headingHighlight', 'Heading (highlighted part)'),
            ta('blurb', 'Intro text'),
            t('recentTab', 'Recent tab label'),
            t('popularTab', 'Popular tab label'),
            t('emptyText', 'Empty-state text'),
            t('emptyLinkLabel', 'Empty-state link label'),
            { key: 'channelUrl', label: 'Channel URL', type: 'url' },
            { key: 'subscribeUrl', label: 'Subscribe URL', type: 'url' },
            t('visitLabel', 'Visit button label'),
            t('subscribeLabel', 'Subscribe button label'),
            t('watchOnYoutube', 'Video popup: "Watch on YouTube" link label'),
            t('iframeTitle', 'Video popup: embedded player title (accessibility)'),
            t('loadingAria', 'Loading placeholder: accessible label'),
          ],
        },
      ],
    },
  ],
  defaults: siteDefaults,
};
