// Today's site-wide settings (copied from the previous hardcoded layout.tsx, seo.ts, robots.ts and data.ts).
import { companyInfo } from '@/lib/data';
import { GA4_ID, GOOGLE_ADS_ID, GOOGLE_ADS_LEAD_LABEL, GTM_ID } from '@/lib/gtag';
import type { SeoFields } from '@/lib/cms/types';

const SITE_URL = 'https://www.akashtalks.in';
const TITLE = 'IEM Kolkata Admission 2027: IEMJEE Guide | Akash Talks';
const DESCRIPTION =
  'Independent IEM Kolkata B.Tech guide: IEMJEE 2027, IEM Salt Lake, UEM New Town, branch eligibility and published fees. Verify applications with IEM.';

export const siteDefaults = {
  name: 'Akash Talks',
  url: SITE_URL,
  htmlLang: 'en-IN',
  seo: {
    title: TITLE,
    description: DESCRIPTION,
    keywords: [
      'IEM Kolkata admission 2027',
      'IEMJEE 2027',
      'IEM Salt Lake B.Tech admission',
      'IEM Kolkata B.Tech fees',
      'IEM admission West Bengal',
      'UEM Kolkata New Town',
      'IEMJEE eligibility',
      'IEM B.Tech admission counselling',
    ],
    canonical: SITE_URL,
    robots: { index: true, follow: true },
    og: { title: TITLE, description: DESCRIPTION, image: '/college.webp', type: 'website' },
    twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION, image: '/college.webp' },
    jsonLd: '',
  } as SeoFields,
  meta: {
    titleTemplate: '%s | Akash Talks',
    authorName: 'Akash Talks',
    creator: 'Akash Talks',
    publisher: 'Akash Talks',
    applicationName: 'Akash Talks',
    category: 'Education',
    ogLocale: 'en_IN',
    ogImageAlt: 'Akash Talks - College Admission Guidance',
    ogImageWidth: 1200,
    ogImageHeight: 630,
    rssTitle: 'Akash Talks Blog',
  },
  analytics: {
    ga4Id: GA4_ID,
    gtmId: GTM_ID,
    googleAdsId: GOOGLE_ADS_ID,
    googleAdsLeadLabel: GOOGLE_ADS_LEAD_LABEL,
    googleSiteVerification: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || '',
    bingSiteVerification: process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION || '',
  },
  company: {
    name: companyInfo.name,
    tagline: companyInfo.tagline,
    phones: [...companyInfo.phones],
    email: companyInfo.email,
    youtube: companyInfo.youtube,
    address: { ...companyInfo.address },
    officeTiming: companyInfo.officeTiming,
    services: [...companyInfo.services],
    states: [...companyInfo.states],
    whatsapp: '919874878782',
    callNumber: '+919874878782',
  },
  organization: {
    logo: `${SITE_URL}/logo.png`,
    description:
      'Akash Talks publishes independent, source-checked guides to IEMJEE and IEM/UEM admissions in Kolkata. It is not an official IEM or UEM admissions authority.',
    streetAddress: 'GN-34/1, Aurora Water Front, Unit 21, 11th Floor, Sector V',
    addressLocality: 'Kolkata',
    addressRegion: 'West Bengal',
    postalCode: '700091',
    addressCountry: 'IN',
    latitude: 22.5700581,
    longitude: 88.4289259,
    telephones: ['+91 98748 78782', '+91 78150 52090'],
    email: 'akashtalks.in@gmail.com',
    contactPoints: [
      { telephone: '+91-98748-78782', contactType: 'customer service', areaServed: 'IN', languages: ['English', 'Hindi', 'Bengali'] },
      { telephone: '+91-78150-52090', contactType: 'sales', areaServed: 'IN', languages: ['English', 'Hindi', 'Bengali'] },
    ],
    areaServed: ['West Bengal', 'Karnataka', 'Maharashtra', 'Tamil Nadu', 'Uttarakhand', 'Odisha', 'Uttar Pradesh'],
    sameAs: ['https://www.youtube.com/@akash_talks'],
    websiteLanguage: 'en-IN',
  },
  robots: {
    rules: [{ userAgent: '*', allow: ['/'], disallow: ['/api/', '/admin/'] }],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  },
  youtube: {
    headingPrefix: 'Latest from',
    headingHighlight: 'YouTube',
    blurb: 'Watch our latest videos for college reviews, exam tips, and admission guidance.',
    recentTab: 'Fresh Content',
    popularTab: 'Most Watched',
    emptyText: 'No videos found for this section.',
    emptyLinkLabel: 'Check our YouTube Channel',
    channelUrl: 'https://www.youtube.com/@akash_talks',
    subscribeUrl: 'https://www.youtube.com/@akash_talks?sub_confirmation=1',
    visitLabel: 'Visit Channel',
    subscribeLabel: 'Subscribe to Channel',
    watchOnYoutube: 'Watch on YouTube',
    iframeTitle: 'YouTube Video',
    loadingAria: 'Loading YouTube videos',
  },
};

export type SiteContent = typeof siteDefaults;
/** The slice of the site document made available to client components. */
export type SiteClientContent = Pick<SiteContent, 'name' | 'company' | 'youtube'>;
