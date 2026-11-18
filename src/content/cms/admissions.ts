import type { ContentDefinition } from '@/lib/cms/types';
import { admissionsDefaults } from './admissions.defaults';
import { text, area, icon, url, bool, group, list, strings, seoSection } from './p2a-helpers';
import { ADMISSIONS_SEO } from './page-seo';

const sel = (key: string, label: string, options: [string, string][]) => ({ key, label, type: 'select' as const, options: options.map(([label, value]) => ({ label, value })) });

export const definition: ContentDefinition = {
  key: 'admissions',
  title: 'Admissions landing page',
  group: 'Pages',
  previewPath: '/admissions',
  sections: [
    {
      id: 'topBar', title: 'Top announcement bar',
      fields: [group('topBar', 'Announcement bar', [text('boldText', 'Bold text'), text('text', 'Text'), text('phoneLabel', 'Phone label'), url('phoneHref', 'Phone link (tel:)'), text('callbackText', 'Callback text')])],
    },
    {
      id: 'hero', title: 'Hero',
      fields: [group('hero', 'Hero', [
        icon('badgeIcon', 'Badge icon'), text('badge', 'Badge text'),
        text('titleLine1', 'Heading line 1'), text('titleHighlight', 'Heading highlighted part'), text('titleRest', 'Heading end'),
        area('description', 'Description'),
        list('stats', 'Highlight tiles', [text('value', 'Value'), text('label', 'Label'), sel('tone', 'Value colour', [['Default', 'foreground'], ['Yellow', 'yellow'], ['Green', 'emerald']])], 'tile', 'value'),
        icon('trustIcon', 'Trust box icon'), text('trustTitle', 'Trust box title'), icon('trustItemIcon', 'Trust bullet icon'), strings('trustItems', 'Trust bullets'),
        text('callLabel', 'Call button label'), url('callHref', 'Call link (tel:)'), text('whatsappLabel', 'WhatsApp button label'), url('whatsappHref', 'WhatsApp link'),
      ])],
    },
    {
      id: 'form', title: 'Lead form',
      description: 'Labels, placeholders and the dropdown choices. The text sent to the CRM (Campus:, Course/Branch: …) is not editable.',
      fields: [group('form', 'Lead form', [
        text('ribbon', 'Ribbon text'), icon('titleIcon', 'Title icon'), text('title', 'Title'), area('note', 'Note'),
        text('fullNameLabel', 'Full name label'), text('fullNamePlaceholder', 'Full name placeholder'),
        text('phoneLabel', 'Phone label'), text('phoneHint', 'Phone hint'), text('phonePrefix', 'Phone prefix'), text('phonePlaceholder', 'Phone placeholder'),
        text('emailLabel', 'Email label'), text('emailPlaceholder', 'Email placeholder'),
        text('campusLabel', 'Campus label'), text('courseLabel', 'Course label'), text('statusLabel', 'Entrance/status label'),
        text('cityLabel', 'City label'), text('cityPlaceholder', 'City placeholder'),
        text('submitLabel', 'Submit button'), text('submittingLabel', 'Submitting label'), text('privacyNote', 'Privacy note'),
        text('phoneRequired', 'Error: phone left empty'),
        text('phoneInvalidLive', 'Error while typing an invalid number (fallback)', 'Specific phone errors are edited under Forms & dialogs > Phone number errors.'),
        text('phoneInvalid', 'Error: invalid number (fallback)'),
        text('submitFailed', 'Error when the server rejects the enquiry'),
        text('submitError', 'Error when the enquiry cannot be sent'),
        list('campuses', 'Campus options', [text('id', 'ID'), text('name', 'Name')], 'campus', 'name'),
        strings('courses', 'Course options'), strings('statuses', 'Entrance / status options'),
      ])],
    },
    {
      id: 'fees', title: 'Fee table',
      fields: [group('fees', 'Fee table', [
        text('eyebrow', 'Small heading'), text('title', 'Heading'), area('subtitle', 'Subtitle'),
        strings('headers', 'Column headings (4)'),
        list('rows', 'Rows', [text('component', 'Component'), text('frequency', 'Payment frequency'), text('amount', 'Amount'), text('remarks', 'Remarks'), bool('emphasis', 'Highlight row (total)'), bool('boldAmount', 'Bold amount (normal rows)')], 'row', 'component'),
      ])],
    },
    {
      id: 'routes', title: 'Admission routes',
      fields: [group('routes', 'Route cards', [
        text('title', 'Heading'), area('subtitle', 'Subtitle'), icon('bulletIcon', 'Bullet icon'),
        list('items', 'Routes', [
          text('badge', 'Badge'), sel('badgeTone', 'Badge colour', [['Blue', 'blue'], ['Yellow', 'yellow']]),
          bool('featured', 'Featured (yellow border, solid badge)'), text('title', 'Title'), area('description', 'Description'), strings('points', 'Bullet points'),
        ], 'route', 'title'),
      ])],
    },
    {
      id: 'steps', title: 'Process steps',
      fields: [group('steps', 'Steps', [
        text('eyebrow', 'Small heading'), text('title', 'Heading'), area('subtitle', 'Subtitle'),
        list('items', 'Steps (numbered 01, 02 … automatically)', [text('title', 'Title'), area('description', 'Description'), sel('accent', 'Number colour', [['Yellow', 'yellow'], ['Green', 'emerald']])], 'step', 'title'),
      ])],
    },
    {
      id: 'faq', title: 'FAQ',
      fields: [group('faq', 'FAQ', [text('eyebrow', 'Small heading'), text('title', 'Heading'), list('items', 'Questions', [text('q', 'Question'), area('a', 'Answer')], 'question', 'q')])],
    },
    {
      id: 'mobileBar', title: 'Mobile bottom bar',
      fields: [group('mobileBar', 'Mobile bar', [text('callLabel', 'Call label'), url('callHref', 'Call link'), text('whatsappLabel', 'WhatsApp label'), url('whatsappHref', 'WhatsApp link')])],
    },
    seoSection,
  ],
  defaults: { ...admissionsDefaults, seo: ADMISSIONS_SEO },
};
