// Search titles and descriptions of pages whose tags are built in code. They are the `seo` defaults of each
// page document (so the admin shows the live values) and the input of the page's own base metadata (so the
// rendered tags stay exactly the same until an editor changes them).
import type { SeoFields } from '@/lib/cms/types';
import { SITE_NAME, sitePageByPath } from '@/lib/seo';

type PageMeta = { title: string; description: string };

/** Pages built with contentMetadata(path, title, description): the tab title is "<title> | Akash Talks". */
export const LISTING_META = {
  sitemap: { title: 'Admission guides sitemap', description: 'Browse every IEM and UEM admission guide and Akash Talks blog article by topic.' },
  blog: { title: 'Akash Talks blog: better college decisions', description: 'Practical articles on IEM and UEM admission choices, fees, branches, placements, preparation and campus life.' },
  editorialPolicy: { title: 'Editorial policy and independent publisher disclosure', description: 'How Akash Talks checks IEM and UEM admission information, handles source conflicts, publishes corrections and distinguishes independent guidance from official notices.' },
  sources: { title: 'IEM and UEM official source register', description: 'Find the official IEM, UEM, examination, fee, recognition and placement sources used in Akash Talks admission guides.' },
  budgetTool: { title: 'IEM and UEM college budget planner', description: 'Estimate tuition, living costs, additional expenses and deposits using the dated UEM Kolkata 2026 fee table and your own quotations.' },
  guides: { title: 'IEM and UEM admission and exam preparation library', description: 'Browse IEM/UEM admission decisions, fees, course comparisons and original IEMJEE/IEMCET preparation lessons with scoped sources.' },
} satisfies Record<string, PageMeta>;

export const listingSeo = (meta: PageMeta): SeoFields => ({ title: `${meta.title} | ${SITE_NAME}`, description: meta.description });

/** Pages built with sitePageMetadata(): the stored title is already absolute, so these defaults render identically. */
export function sitePageSeo(path: string): SeoFields {
  const page = sitePageByPath(path);
  return { title: page.title, description: page.description };
}

export const THANK_YOU_SEO: SeoFields = {
  title: 'Thank You | Enquiry Received | Akash Talks',
  description: 'Thank you for contacting Akash Talks. Our senior admission counsellor will review your profile and reach out to you shortly.',
};

export const ADMISSIONS_SEO: SeoFields = {
  title: 'IEM Kolkata Admission 2027: B.Tech Direct Seats, Fees & Cutoffs | Akash Talks',
  description: 'Apply for direct B.Tech admission at IEM Kolkata (Salt Lake). Transparent 4-year fee structure (₹10,05,000), eligibility criteria, MAKAUT seat quota, and verified counselling.',
  og: {
    title: 'IEM Kolkata Admission 2027: B.Tech Direct Seats, Fees & Cutoffs | Akash Talks',
    description: 'Official seat booking guidance, MAKAUT quota vs institutional quota, 4-year fee breakdown (₹10,05,000), and branch cutoffs for IEM Kolkata.',
  },
};
