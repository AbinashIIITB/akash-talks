import type { Metadata } from 'next';
import { IemAdmissionClient } from './IemAdmissionClient';

export const metadata: Metadata = {
    title: 'IEM Kolkata Admission 2027: B.Tech Direct Seats, Fees & Cutoffs | Akash Talks',
    description: 'Apply for direct B.Tech admission at IEM Kolkata (Salt Lake). Transparent 4-year fee structure (₹10,05,000), eligibility criteria, MAKAUT seat quota, and verified counselling.',
    alternates: {
        canonical: 'https://www.akashtalks.in/iem-admission',
    },
    openGraph: {
        title: 'IEM Kolkata Admission 2027: B.Tech Direct Seats, Fees & Cutoffs | Akash Talks',
        description: 'Official seat booking guidance, MAKAUT quota vs institutional quota, 4-year fee breakdown (₹10,05,000), and branch cutoffs for IEM Kolkata.',
        url: 'https://www.akashtalks.in/iem-admission',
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

export default function IemAdmissionPage() {
    return <IemAdmissionClient />;
}

