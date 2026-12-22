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
  budgetTool: { title: 'IEM and UEM Kolkata B.Tech Fee and Budget Planner', description: 'Estimate four years of B.Tech tuition, hostel, travel and deposits. Compare written IEM Salt Lake and UEM Kolkata offers with an English and Bengali checklist.' },
  guides: { title: 'IEM & UEM Admission Guides and IEMJEE Preparation', description: 'Find IEM and UEM admission guides, fees, course comparisons and original IEMJEE and IEMCET preparation lessons with official-source references.' },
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
  title: 'IEM Kolkata B.Tech Admission 2027: IEMJEE, Fees & Eligibility',
  description: 'IEM Kolkata B.Tech admission guidance for 2027: check IEMJEE, branch-wise eligibility, campus and published fees. Confirm seat and fee terms with IEM.',
  og: {
    title: 'IEM Kolkata B.Tech Admission 2027: IEMJEE, Fees & Eligibility | Akash Talks',
    description: 'Independent IEM B.Tech guidance. Review IEMJEE, branch-specific marks, campus and the published fee schedule; confirm current terms with IEM.',
  },
};
