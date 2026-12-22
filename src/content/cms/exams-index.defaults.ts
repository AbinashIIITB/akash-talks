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
  deck: 'Find dates, eligibility, syllabus and application details for IEMJEE, IEMCET, WBJEE, BITSAT and SRMJEEE.',
  dateIcon: 'calendar',
  detailsLabel: 'Details',
  detailsIcon: 'graduation-cap',
  applyLabel: 'Apply',
  applyIcon: 'external-link',
  seo: {},
};

/** The dedicated IEM exam guides are authoritative at these routes. */
export function examListingPath(slug: string): string {
  if (slug === "iemjee" || slug === "iemjee-2027") return "/iem/exams/iemjee";
  if (slug === "iemcet" || slug === "iemcet-entrance-exam" || slug === "iemcet-2027") return "/iem/exams/iemcet";
  if (slug === "bitsat-2026") return "/exams/bitsat-2027";
  if (slug === "srmjeee-2026") return "/exams/srmjeee-2027";
  if (slug === "wbjee-2026") return "/exams/wbjee-2027";
  return `/exams/${slug}`;
}
