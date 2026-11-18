// Pure data + types (no server imports) so the client page component can use them.
import type { SeoFields } from '@/lib/cms/types';

export interface ExamsIndexContent {
  titlePrefix: string;
  titleHighlight: string;
  deck: string;
  dateIcon: string;
  detailsLabel: string;
  detailsIcon: string;
  applyLabel: string;
  applyIcon: string;
  seo: SeoFields;
}

export const examsIndexDefaults: ExamsIndexContent = {
  titlePrefix: 'Entrance Exams',
  titleHighlight: '2027',
  deck: 'Stay updated with the latest entrance exam dates, syllabus, and application details for top engineering colleges.',
  dateIcon: 'calendar',
  detailsLabel: 'Details',
  detailsIcon: 'graduation-cap',
  applyLabel: 'Apply',
  applyIcon: 'external-link',
  seo: {},
};
