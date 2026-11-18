import type { CollectionDefinition } from '@/lib/cms/records-types';
import type { ExamRecord } from '@/lib/cms/record-shapes';
import { exams as bundledExams } from '@/lib/data';
import { SLUG_RE, area, faqList, group, image, isBlank, list, seoSection, strings, text, url } from './_fields';

export const collection: CollectionDefinition<ExamRecord> = {
  key: 'exams',
  title: 'Exams',
  singular: 'exam',
  idField: 'slug',
  sections: [
    {
      id: 'basics',
      title: 'Basics',
      description: 'The slug is the URL: /exams/<slug>.',
      fields: [
        text('slug', 'Slug (URL)', { help: 'Lowercase letters, numbers and hyphens only. Do not change it after publishing.' }),
        text('id', 'Internal id'),
        text('name', 'Short name', { placeholder: 'WBJEE 2027' }),
        text('fullName', 'Full name'),
        image('logoUrl', 'Logo'),
        text('logoAlt', 'Logo alt text', { help: 'Leave blank to use the short name.' }),
        area('description', 'Short description (hero and directory)'),
        text('date', 'Exam date (summary)'),
        url('applicationLink', 'Official website / application link'),
      ],
    },
    {
      id: 'content',
      title: 'Introduction, overview & about',
      fields: [area('introduction', 'Introduction'), area('overview', 'Overview'), area('aboutExam', 'About the exam and conducting body')],
    },
    {
      id: 'dates',
      title: 'Dates, application & documents',
      fields: [
        list('importantDates', 'Important dates', [text('event', 'Event'), text('date', 'Date', { help: 'Start with the month name: the first three letters show in the calendar chip.' })], 'date', 'event'),
        list('applicationProcess', 'Application process', [text('step', 'Step title'), area('description', 'Description')], 'step', 'step'),
        strings('documents', 'Documents required'),
        strings('eligibility', 'Eligibility criteria'),
      ],
    },
    {
      id: 'pattern',
      title: 'Exam pattern & counselling',
      fields: [
        group('examPattern', 'Exam pattern', [
          text('mode', 'Mode'),
          text('duration', 'Duration'),
          text('totalMarks', 'Total marks'),
          text('markingScheme', 'Marking scheme'),
          strings('subjects', 'Subjects'),
        ]),
        area('counselling', 'Counselling process'),
      ],
    },
    { id: 'faqs', title: 'FAQs', fields: [faqList()] },
    seoSection,
  ],
  bundled: () => bundledExams as ExamRecord[],
  blank: () => ({
    id: '',
    slug: '',
    name: '',
    fullName: '',
    logoUrl: '',
    description: '',
    date: '',
    applicationLink: '',
    introduction: '',
    overview: '',
    aboutExam: '',
    importantDates: [],
    applicationProcess: [],
    documents: [],
    eligibility: [],
    examPattern: { mode: '', duration: '', totalMarks: '', markingScheme: '', subjects: [] },
    counselling: '',
    faqs: [],
  }),
  publicPath: (r) => (r.slug ? `/exams/${r.slug}` : null),
  titleOf: (r) => r.name || r.slug || '',
  subtitleOf: (r) => r.fullName || '',
  validate: (r) => {
    const errors: Record<string, string> = {};
    if (isBlank(r.slug) || !SLUG_RE.test(r.slug)) errors.slug = 'Use lowercase letters, numbers and single hyphens, for example "wbjee-2028".';
    if (isBlank(r.name)) errors.name = 'Name is required.';
    if (isBlank(r.fullName)) errors.fullName = 'Full name is required.';
    if (!isBlank(r.applicationLink) && !/^https?:\/\//i.test(r.applicationLink)) errors.applicationLink = 'Use a full link starting with https://';
    return errors;
  },
};
