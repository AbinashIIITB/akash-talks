import type { ContentDefinition } from '@/lib/cms/types';
import { contactDefaults } from './contact.defaults';
import { text, area, group, seoSection } from './p2a-helpers';
import { sitePageSeo } from './page-seo';

export const definition: ContentDefinition = {
  key: 'contact',
  title: 'Contact page',
  group: 'Pages',
  previewPath: '/contact',
  sections: [
    {
      id: 'hero', title: 'Heading',
      description: '"Your enquiry:" appears when a guide page links here with ?guide=.',
      fields: [group('hero', 'Heading', [text('title', 'Heading'), text('enquiryLabel', '"Your enquiry" label'), area('subtitle', 'Subtitle'), text('consultLabel', 'Consultation button label')])],
    },
    {
      id: 'info', title: 'Contact details',
      description: 'Address, email, phone numbers and states come from Site settings > company.',
      fields: [group('info', 'Contact details', [
        text('visitTitle', 'Address block title'), text('emailTitle', 'Email block title'), text('callTitle', 'Phone block title'),
        text('timingTitle', 'Timing block title'), text('timing', 'Office timing', 'Leave empty to use the timing from Site settings.'),
        text('statesTitle', 'States box title'),
      ])],
    },
    {
      id: 'form', title: 'Form',
      fields: [group('form', 'Form labels', [
        text('title', 'Form heading'), text('note', 'Form note'), text('optionalLabel', '"(Optional)" label'),
        text('firstNameLabel', 'First name label'), text('firstNamePlaceholder', 'First name placeholder'),
        text('phoneLabel', 'Phone label'), text('phonePlaceholder', 'Phone placeholder'),
        text('lastNameLabel', 'Last name label'), text('lastNamePlaceholder', 'Last name placeholder'),
        text('emailLabel', 'Email label'), text('emailPlaceholder', 'Email placeholder'),
        text('messageLabel', 'Message label'), text('messagePlaceholder', 'Message placeholder'),
        text('submitLabel', 'Submit button'), text('sendingLabel', 'Submitting label'),
        text('successTitle', 'Success heading'), area('successText', 'Success message'), text('anotherLabel', '"Send another" button'),
        text('invalidPhone', 'Invalid phone message (fallback)', 'Specific phone errors are edited under Forms & dialogs > Phone number errors.'),
        text('serverError', 'Error when the server rejects the message'), text('submitFailed', 'Error when the message cannot be sent'),
      ])],
    },
    seoSection,
  ],
  defaults: { ...contactDefaults, seo: sitePageSeo('/contact') },
};
