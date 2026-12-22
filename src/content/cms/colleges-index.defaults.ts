// Pure data + types (no server imports) so the client page component can use them.
import type { SeoFields } from '@/lib/cms/types';

export interface CollegesIndexContent {
  titlePrefix: string;
  titleHighlight: string;
  deck: string;
  allLabel: string;
  allIcon: string;
  engineeringLabel: string;
  engineeringIcon: string;
  medicalLabel: string;
  medicalIcon: string;
  /** Shown on the "All" state pill. */
  allStatesLabel: string;
  engineeringBadge: string;
  medicalBadge: string;
  fallbackImage: string;
  locationIcon: string;
  mqFeesLabel: string;
  detailsLabel: string;
  detailsIcon: string;
  emptyText: string;
  seo: SeoFields;
}

export const collegesIndexDefaults: CollegesIndexContent = {
  titlePrefix: 'Engineering & Medical',
  titleHighlight: 'Colleges',
  deck: 'Explore IEM Kolkata and other engineering and medical colleges by state. Compare courses, fees and admission requirements.',
  allLabel: 'All Colleges',
  allIcon: 'building-2',
  engineeringLabel: 'Engineering',
  engineeringIcon: 'graduation-cap',
  medicalLabel: 'Medical',
  medicalIcon: 'stethoscope',
  allStatesLabel: 'All',
  engineeringBadge: 'B.Tech',
  medicalBadge: 'MBBS',
  fallbackImage: '/college.webp',
  locationIcon: 'map-pin',
  mqFeesLabel: 'MQ Fees: ',
  detailsLabel: 'See Details',
  detailsIcon: 'arrow-right',
  emptyText: 'No colleges found for this filter.',
  seo: {},
};
