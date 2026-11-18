import type { CollectionDefinition } from '@/lib/cms/records-types';
import type { CollegeRecord } from '@/lib/cms/record-shapes';
import { colleges as bundledColleges } from '@/lib/data';
import { SLUG_RE, area, faqList, group, image, isBlank, labelValueList, list, num, select, seoSection, strings, text, url } from './_fields';

const TYPES = ['Private', 'Government', 'Deemed'];

export const collection: CollectionDefinition<CollegeRecord> = {
  key: 'colleges',
  title: 'Engineering colleges',
  singular: 'college',
  idField: 'slug',
  sections: [
    {
      id: 'basics',
      title: 'Basics',
      description: 'Shown in the page hero, the college directory and search. The slug is the URL: /colleges/<slug>.',
      fields: [
        text('slug', 'Slug (URL)', { help: 'Lowercase letters, numbers and hyphens only. Do not change it after publishing: the old URL would stop working.' }),
        text('id', 'Internal id', { help: 'Any unique short id (for example the next number).' }),
        text('name', 'College name'),
        text('location', 'Location', { placeholder: 'Salt Lake, Kolkata' }),
        text('state', 'State'),
        select('type', 'Type', TYPES),
        text('established', 'Established (year)'),
        num('rating', 'Rating (0 to 5)'),
        num('reviews', 'Number of reviews'),
        text('fees', 'Fees summary', { placeholder: '₹4.5 Lakhs - ₹8 Lakhs' }),
        strings('tags', 'Tags / badges', { help: 'Shown as outline badges in the hero.' }),
        strings('courses', 'Courses (short list)', { help: 'Used for badges and as the fallback course cards when detailed courses are empty.' }),
        area('description', 'Short description', { help: 'Shown on directory cards; also the About text when the long About is empty.' }),
      ],
    },
    {
      id: 'images',
      title: 'Images',
      fields: [
        image('imageUrl', 'Logo / main image'),
        text('imageAlt', 'Main image alt text', { help: 'Leave blank to use the college name.' }),
        image('logoUrl', 'Logo (directory)'),
        image('coverUrl', 'Cover image'),
        list('galleryImages', 'Campus gallery', [image('url', 'Image'), text('alt', 'Alt text / caption')], 'image', 'alt'),
      ],
    },
    {
      id: 'about',
      title: 'About, highlights & facilities',
      fields: [
        area('about', 'About (long text)'),
        strings('highlights', 'Highlights'),
        strings('infrastructure', 'Infrastructure & facilities'),
        strings('whyChoose', 'Why choose this college'),
        strings('whyChooseAkashTalks', 'Why choose it through Akash Talks'),
      ],
    },
    {
      id: 'cutoffs',
      title: 'Cutoffs',
      fields: [
        list(
          'cutoffs',
          'Cutoff tables',
          [text('title', 'Table title'), labelValueList('table', 'Rows'), area('description', 'Note under the table')],
          'cutoff table',
          'title',
        ),
      ],
    },
    {
      id: 'courses-fees',
      title: 'Courses & fees',
      fields: [
        list('coursesDetails', 'Course cards', [text('name', 'Course'), text('duration', 'Duration'), text('type', 'Mode / type')], 'course', 'name'),
        list(
          'feesDetails',
          'Fee tables',
          [text('title', 'Table title'), labelValueList('items', 'Rows'), area('note', 'Note under the table')],
          'fee table',
          'title',
        ),
        list(
          'scholarships',
          'Scholarships',
          [text('title', 'Title'), labelValueList('items', 'Rows')],
          'scholarship',
          'title',
        ),
      ],
    },
    {
      id: 'placements',
      title: 'Placements & alumni',
      fields: [
        group('placements', 'Placements', [
          labelValueList('stats', 'Statistics', 'statistic'),
          strings('highlights', 'Highlights'),
          list('topRecruiters', 'Top recruiters', [text('category', 'Category'), strings('companies', 'Companies')], 'category', 'category'),
        ]),
        group('alumni', 'Alumni', [area('description', 'Description'), strings('companies', 'Companies'), strings('achievements', 'Achievements')]),
      ],
    },
    {
      id: 'admissions',
      title: 'Admissions & dates',
      fields: [
        group('admissions', 'How to apply', [strings('process', 'Application steps'), strings('eligibility', 'Eligibility'), strings('documents', 'Documents required')]),
        list('keyDates', 'Key dates', [text('event', 'Event'), text('date', 'Date')], 'date', 'event'),
      ],
    },
    {
      id: 'compare',
      title: 'Comparison & FAQs',
      fields: [
        list(
          'compare',
          'Comparison table',
          [text('parameter', 'Parameter'), text('thisCollege', 'This college'), text('competitor1', 'Competitor 1'), text('competitor2', 'Competitor 2')],
          'row',
          'parameter',
        ),
        faqList(),
      ],
    },
    {
      id: 'contact',
      title: 'Contact',
      fields: [
        group('contact', 'Contact details', [
          text('phone', 'Phone'),
          text('email', 'Email'),
          url('website', 'Website'),
          area('address', 'Address'),
          text('whatsapp', 'WhatsApp number', { help: 'Used for the "Chat on WhatsApp" button. Blank keeps the Akash Talks number.' }),
        ]),
      ],
    },
    seoSection,
  ],
  bundled: () => bundledColleges as CollegeRecord[],
  blank: () => ({
    id: '',
    slug: '',
    name: '',
    location: '',
    state: '',
    rating: 0,
    reviews: 0,
    fees: '',
    courses: [],
    type: 'Private',
    tags: [],
  }),
  publicPath: (r) => (r.slug ? `/colleges/${r.slug}` : null),
  titleOf: (r) => r.name || r.slug || '',
  subtitleOf: (r) => [[r.location, r.state].filter(Boolean).join(', '), r.type].filter(Boolean).join(' · '),
  validate: (r) => {
    const errors: Record<string, string> = {};
    if (isBlank(r.slug) || !SLUG_RE.test(r.slug)) errors.slug = 'Use lowercase letters, numbers and single hyphens, for example "my-college-kolkata".';
    if (isBlank(r.name)) errors.name = 'Name is required.';
    if (isBlank(r.location)) errors.location = 'Location is required.';
    if (isBlank(r.state)) errors.state = 'State is required.';
    if (!TYPES.includes(r.type)) errors.type = 'Choose Private, Government or Deemed.';
    if (typeof r.rating === 'number' && (r.rating < 0 || r.rating > 5)) errors.rating = 'Rating must be between 0 and 5.';
    return errors;
  },
};
