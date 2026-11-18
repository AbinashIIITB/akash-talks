import type { ContentDefinition } from '@/lib/cms/types';
import { legalContact, legalSections, type LegalContent } from './legal-schema';
import { sitePageSeo } from './page-seo';

const defaults: LegalContent = {
  title: 'Privacy Policy',
  lastUpdated: 'Last updated: February 2026',
  sections: [
    { heading: '1. Introduction', intro: 'Welcome to Akash Talks. We are committed to protecting your personal information and your right to privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you visit our website akashtalks.in.' },
    {
      heading: '2. Information We Collect',
      intro: 'We collect information that you voluntarily provide to us when you:',
      bullets: ['Fill out our contact or enquiry forms', 'Request a consultation or callback', 'Subscribe to our newsletter', 'Communicate with us via phone, email, or WhatsApp'],
      outro: 'This information may include your name, phone number, email address, and any other details you choose to provide.',
    },
    {
      heading: '3. How We Use Your Information',
      intro: 'We use the information we collect to:',
      bullets: ['Provide admission counseling and guidance services', 'Respond to your inquiries and requests', 'Send you relevant updates about admissions and colleges', 'Improve our website and services', 'Comply with legal obligations'],
    },
    { heading: '4. Data Protection', intro: 'We implement appropriate technical and organizational security measures to protect your personal information. However, no electronic transmission over the internet can be guaranteed to be 100% secure.' },
    { heading: '5. Third-Party Sharing', intro: 'We do not sell, trade, or rent your personal information to third parties. We may share your information with partner colleges only with your explicit consent to facilitate your admission process.' },
    { heading: '6. Cookies', intro: 'Our website may use cookies to enhance your browsing experience. You can choose to disable cookies through your browser settings.' },
    { heading: '7. Your Rights', intro: 'You have the right to access, correct, or delete your personal information. To exercise these rights, please contact us at akashtalks.in@gmail.com.' },
    { heading: '8. Contact Us', intro: 'If you have any questions about this Privacy Policy, please contact us at:', contactLines: legalContact },
  ],
  seo: sitePageSeo('/privacy-policy'),
};

export const definition: ContentDefinition<LegalContent> = {
  key: 'privacy-policy',
  title: 'Privacy policy',
  group: 'Pages',
  previewPath: '/privacy-policy',
  sections: legalSections,
  defaults,
};
