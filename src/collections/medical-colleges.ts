import type { CollectionDefinition } from '@/lib/cms/records-types';
import type { MedicalCollegeRecord } from '@/lib/cms/record-shapes';
import { medicalColleges as bundledMedical } from '@/lib/data';
import { SLUG_RE, area, faqList, group, image, isBlank, labelValueList, list, num, select, seoSection, strings, text } from './_fields';

const TYPES = ['Private', 'Government', 'Deemed'];
const quota = (key: string, label: string) => group(key, label, [text('rank', 'Rank'), text('score', 'Score')]);

export const collection: CollectionDefinition<MedicalCollegeRecord> = {
  key: 'medical-colleges',
  title: 'Medical colleges',
  singular: 'medical college',
  idField: 'slug',
  sections: [
    {
      id: 'basics',
      title: 'Basics',
      description: 'Shown in the page hero, the college directory and search. The slug is the URL: /medical-colleges/<slug>.',
      fields: [
        text('slug', 'Slug (URL)', { help: 'Lowercase letters, numbers and hyphens only. Do not change it after publishing.' }),
        text('id', 'Internal id', { help: 'Any unique short id (for example the next number).' }),
        text('name', 'College name'),
        text('location', 'Location'),
        text('state', 'State'),
        select('type', 'Type', TYPES),
        text('established', 'Established (year)'),
        image('imageUrl', 'Image'),
        num('rating', 'Rating (0 to 5)'),
        num('reviews', 'Number of reviews'),
        strings('courses', 'Courses', { help: 'Shown as badges in the hero.' }),
        area('description', 'Short description', { help: 'Shown on directory cards.' }),
        area('about', 'About (long text)'),
        strings('highlights', 'Highlights'),
      ],
    },
    {
      id: 'neet',
      title: 'NEET cutoffs',
      fields: [
        list(
          'neetCutoffs',
          'Cutoffs by year',
          [text('year', 'Year'), quota('stateQuota', 'State quota'), quota('aiq', 'All India quota (AIQ)'), quota('managementQuota', 'Management quota')],
          'year',
          'year',
        ),
      ],
    },
    {
      id: 'fees',
      title: 'Fees',
      fields: [
        group('mqFees', 'Management quota fees', [
          text('total', 'Total course fee'),
          text('perSemester', 'Per semester'),
          text('admissionFee', 'Admission fee'),
          text('breakdown', 'Breakdown'),
        ]),
        list('hostelFees', 'Hostel fees', [text('roomType', 'Room type'), text('annual', 'Annual cost'), text('deposit', 'Deposit')], 'room type', 'roomType'),
        labelValueList('miscFees', 'Miscellaneous fees', 'fee'),
        text('securityDeposit', 'Security deposit'),
      ],
    },
    {
      id: 'seats',
      title: 'Courses & seats',
      fields: [
        list(
          'coursesSeats',
          'Seat matrix',
          [text('course', 'Course'), num('totalSeats', 'Total seats'), num('stateQuota', 'State quota seats'), num('aiq', 'AIQ seats'), num('managementQuota', 'Management quota seats')],
          'course',
          'course',
        ),
      ],
    },
    {
      id: 'hospital',
      title: 'Hospital, internship & faculty',
      fields: [
        group('hospital', 'Hospital', [text('name', 'Hospital name'), num('beds', 'Bed strength'), text('patientLoad', 'Patient load'), strings('specialities', 'Specialities')]),
        group('internship', 'Internship', [text('duration', 'Duration'), text('stipend', 'Stipend')]),
        strings('facultyDepartments', 'Faculty & departments'),
      ],
    },
    {
      id: 'admission',
      title: 'Admission, scholarships & comparison',
      fields: [
        strings('admissionProcess', 'Admission process steps'),
        list('scholarships', 'Scholarships', [text('title', 'Title'), labelValueList('items', 'Rows')], 'scholarship', 'title'),
        list(
          'compare',
          'Comparison table',
          [text('parameter', 'Parameter'), text('thisCollege', 'This college'), text('competitor1', 'Competitor'), text('competitor2', 'Competitor 2 (not shown on the page)')],
          'row',
          'parameter',
        ),
      ],
    },
    {
      id: 'faqs',
      title: 'FAQs & Akash Talks',
      fields: [faqList(), strings('whyChooseAkashTalks', 'Why choose it through Akash Talks')],
    },
    seoSection,
  ],
  bundled: () => bundledMedical as MedicalCollegeRecord[],
  blank: () => ({
    id: '',
    slug: '',
    name: '',
    location: '',
    state: '',
    type: 'Private',
    established: '',
    imageUrl: '',
    rating: 0,
    reviews: 0,
    courses: ['MBBS'],
    description: '',
    about: '',
    highlights: [],
    neetCutoffs: [],
    hostelFees: [],
    miscFees: [],
    securityDeposit: '',
    coursesSeats: [],
    admissionProcess: [],
    facultyDepartments: [],
    faqs: [],
    whyChooseAkashTalks: [],
  }),
  publicPath: (r) => (r.slug ? `/medical-colleges/${r.slug}` : null),
  titleOf: (r) => r.name || r.slug || '',
  subtitleOf: (r) => [[r.location, r.state].filter(Boolean).join(', '), r.type].filter(Boolean).join(' · '),
  validate: (r) => {
    const errors: Record<string, string> = {};
    if (isBlank(r.slug) || !SLUG_RE.test(r.slug)) errors.slug = 'Use lowercase letters, numbers and single hyphens, for example "my-medical-college".';
    if (isBlank(r.name)) errors.name = 'Name is required.';
    if (isBlank(r.location)) errors.location = 'Location is required.';
    if (isBlank(r.state)) errors.state = 'State is required.';
    if (!TYPES.includes(r.type)) errors.type = 'Choose Private, Government or Deemed.';
    if (typeof r.rating === 'number' && (r.rating < 0 || r.rating > 5)) errors.rating = 'Rating must be between 0 and 5.';
    return errors;
  },
};
