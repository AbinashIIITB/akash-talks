import type { ContentDefinition, Field } from '@/lib/cms/types';
import { footerDefaults } from './footer.defaults';

const t = (key: string, label: string, help?: string): Field => ({ key, label, type: 'text', help });
const link: Field[] = [t('label', 'Label'), { key: 'href', label: 'URL', type: 'url' }];

export const definition: ContentDefinition = {
  key: 'footer',
  title: 'Footer',
  group: 'Site',
  previewPath: null,
  sections: [
    {
      id: 'brand',
      title: 'Branding',
      fields: [{ key: 'logo', label: 'Logo', type: 'image' }, t('logoAlt', 'Logo alt text'), t('tagline', 'Tagline')],
    },
    {
      id: 'links',
      title: 'Quick links',
      fields: [
        t('navAriaLabel', 'Navigation accessible label'),
        { key: 'links', label: 'Links', type: 'list', itemLabel: 'link', titleKey: 'label', fields: link },
      ],
    },
    {
      id: 'socials',
      title: 'Social links',
      fields: [
        {
          key: 'socials',
          label: 'Social links',
          type: 'list',
          itemLabel: 'social link',
          titleKey: 'ariaLabel',
          fields: [
            {
              key: 'platform',
              label: 'Platform',
              type: 'select',
              options: [
                { label: 'Instagram', value: 'instagram' },
                { label: 'Facebook', value: 'facebook' },
                { label: 'X', value: 'x' },
                { label: 'YouTube', value: 'youtube' },
                { label: 'Other', value: 'other' },
              ],
            },
            t('ariaLabel', 'Accessible label'),
            { key: 'href', label: 'URL', type: 'url' },
            { key: 'icon', label: 'Icon override', type: 'icon', help: 'Optional. Empty keeps the platform\'s own icon.' },
          ],
        },
      ],
    },
    {
      id: 'contact',
      title: 'Contact column',
      description: 'Address and email come from Site settings > Company information.',
      fields: [
        t('locationLabel', 'Office location label'),
        t('emailLabel', 'Email label'),
        { key: 'mapEmbedUrl', label: 'Google Maps embed URL', type: 'url' },
        t('mapTitle', 'Map title'),
        t('mapAriaLabel', 'Map accessible label'),
        t('mapLoadingText', 'Map loading text'),
        t('contactLabel', 'Contact button label'),
        { key: 'contactHref', label: 'Contact button URL', type: 'url' },
        t('whatsappAria', 'WhatsApp button accessible label'),
      ],
    },
    {
      id: 'bottom',
      title: 'Bottom bar',
      fields: [
        t('copyright', 'Copyright text', 'Use {name} for the company name.'),
        { key: 'policyLinks', label: 'Policy links', type: 'list', itemLabel: 'link', titleKey: 'label', fields: link },
      ],
    },
  ],
  defaults: footerDefaults,
};
