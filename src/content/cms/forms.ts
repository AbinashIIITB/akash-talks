import type { ContentDefinition, Field } from '@/lib/cms/types';
import { formsDefaults } from './forms.defaults';

const t = (key: string, label: string, help?: string): Field => ({ key, label, type: 'text', help });
const grp = (key: string, label: string, fields: Field[]): Field => ({ key, label, type: 'group', fields });

export const definition: ContentDefinition = {
  key: 'forms',
  title: 'Forms & dialogs',
  group: 'Site',
  previewPath: null,
  sections: [
    {
      id: 'common',
      title: 'Shared form texts',
      description: 'Used by the counselling and exam counselling dialogs.',
      fields: [
        grp('common', 'Shared texts', [
          t('nameLabel', 'Name label'),
          t('namePlaceholder', 'Name placeholder'),
          t('phoneLabel', 'Phone label'),
          t('phonePlaceholder', 'Phone placeholder'),
          t('submittingLabel', 'Submitting text'),
          t('orText', 'Divider text'),
          t('whatsappLabel', 'WhatsApp button'),
          t('consent', 'Consent text'),
          t('successTitle', 'Success title'),
          t('invalidPhoneFallback', 'Invalid phone message'),
          t('submitFailed', 'Submit failed message'),
          t('genericError', 'Generic error message'),
        ]),
      ],
    },
    {
      id: 'counselling',
      title: 'Free counselling dialog',
      fields: [
        grp('counselling', 'Counselling dialog', [t('title', 'Title'), t('subtitle', 'Subtitle'), t('submitLabel', 'Submit button'), t('successMessage', 'Success message')]),
      ],
    },
    {
      id: 'exam',
      title: 'Exam counselling dialog',
      description: 'Tokens: {exam} = short exam name, {displayName} = full exam name.',
      fields: [
        grp('examCounselling', 'Exam counselling dialog', [t('badge', 'Badge'), t('title', 'Title'), t('subtitle', 'Subtitle'), t('submitLabel', 'Submit button'), t('successMessage', 'Success message')]),
      ],
    },
    {
      id: 'college',
      title: 'College enquiry form',
      description: 'Token: {college} = college name.',
      fields: [
        grp('collegeEnquiry', 'College enquiry form', [
          t('namePlaceholder', 'Name placeholder'),
          t('phonePlaceholder', 'Phone placeholder'),
          t('emailPlaceholder', 'Email placeholder'),
          t('submitLabel', 'Submit button'),
          t('submittingLabel', 'Submitting text'),
          t('successTitle', 'Success title'),
          t('successMessage', 'Success message'),
          t('anotherLabel', 'Submit-another button'),
        ]),
      ],
    },
    {
      id: 'opening',
      title: 'Opening (welcome) form',
      fields: [
        grp('opening', 'Opening form', [
          t('badge', 'Badge'),
          t('headingPrefix', 'Heading (plain part)'),
          t('headingHighlight', 'Heading (highlighted part)'),
          t('subtitle', 'Subtitle'),
          t('namePlaceholder', 'Name placeholder'),
          t('emailPlaceholder', 'Email placeholder'),
          t('phonePlaceholder', 'Phone placeholder'),
          t('collegePlaceholder', 'College selector placeholder'),
          t('filterAll', 'Filter tab: all'),
          t('filterEngineering', 'Filter tab: engineering'),
          t('filterMedical', 'Filter tab: medical'),
          t('searchPlaceholder', 'College search placeholder'),
          t('noResults', 'No-colleges text'),
          t('tagEngineering', 'Engineering tag'),
          t('tagMedical', 'Medical tag'),
          t('submitLabel', 'Submit button'),
          t('callLabel', 'Call button'),
          t('whatsappLabel', 'WhatsApp button'),
          t('closeAria', 'Close accessible label'),
          t('successMessage', 'Success message'),
          t('topCollegesHeading', 'Top colleges heading'),
          {
            key: 'topColleges',
            label: 'Top colleges',
            type: 'list',
            itemLabel: 'college',
            titleKey: 'name',
            fields: [t('slug', 'College slug (URL part)'), t('name', 'Name'), t('location', 'Location'), { key: 'imageUrl', label: 'Image', type: 'image' }, t('tag', 'Tag')],
          },
          t('exploreLabel', 'Explore-all link'),
          t('noteLabel', 'Note label'),
          t('noteText', 'Note text'),
        ]),
      ],
    },
    {
      id: 'phoneErrors',
      title: 'Phone number errors',
      description: 'Shown under every lead form (dialogs, contact page, admissions page) when the mobile number fails a check.',
      fields: [
        grp('phoneErrors', 'Phone number errors', [
          t('required', 'Number missing'),
          t('length', 'Not 10 digits'),
          t('prefix', 'Does not start with 6, 7, 8 or 9'),
          t('identical', 'All digits identical'),
          t('fewUnique', 'Fewer than 4 different digits'),
          t('repeating', '5 or more repeated digits in a row'),
          t('pattern', 'Two runs of repeated digits'),
          t('personal', 'Repeating 2- or 3-digit pattern'),
          t('sequential', 'Sequential digits (e.g. 987654)'),
          t('dummy', 'Known test/dummy number'),
        ]),
      ],
    },
  ],
  defaults: formsDefaults,
};
