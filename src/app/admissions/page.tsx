import type { Metadata } from 'next';
import { AdmissionsClient } from './AdmissionsClient';
import { getContents } from '@/lib/cms/content';
import { followCompanyPhone } from '@/lib/cms/site-helpers';
import { overlaySeo, seoOverrides } from '@/content/cms/p2a-helpers';
import { ADMISSIONS_SEO } from '@/content/cms/page-seo';
import type { AdmissionsContent } from '@/content/cms/admissions.defaults';

const baseMetadata: Metadata = {
    title: ADMISSIONS_SEO.title,
    description: ADMISSIONS_SEO.description,
    alternates: {
        canonical: 'https://www.akashtalks.in/admissions',
    },
    openGraph: {
        title: ADMISSIONS_SEO.og?.title,
        description: ADMISSIONS_SEO.og?.description,
        url: 'https://www.akashtalks.in/admissions',
        siteName: 'Akash Talks',
        locale: 'en_IN',
        type: 'website',
    },
    robots: {
        index: true,
        follow: true,
        'max-snippet': -1,
        'max-image-preview': 'large',
        'max-video-preview': -1,
    },
};

export const dynamic = 'force-static';
export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
    const { admissions } = await getContents(['admissions']);
    return overlaySeo(baseMetadata, seoOverrides((admissions as AdmissionsContent).seo, ADMISSIONS_SEO));
}

export default async function AdmissionsPage() {
    const { admissions, site } = await getContents(['admissions', 'site']);
    const mainPhone = (site as { company?: { phones?: string[] } } | undefined)?.company?.phones?.[0];
    return <AdmissionsClient content={followCompanyPhone(admissions as AdmissionsContent, mainPhone)} />;
}
