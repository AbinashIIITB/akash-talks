import type { ContentDefinition } from '@/lib/cms/types';
import { legalContact, legalSections, type LegalContent } from './legal-schema';
import { sitePageSeo } from './page-seo';

const defaults: LegalContent = {
  title: 'Terms & Conditions',
  lastUpdated: 'Last updated: February 2026',
  sections: [
    { heading: '1. Agreement to Terms', intro: 'By accessing and using the Akash Talks website (akashtalks.in), you agree to be bound by these Terms and Conditions. If you do not agree with any part of these terms, please do not use our website or services.' },
    {
      heading: '2. Services',
      intro: 'Akash Talks provides educational counseling and admission guidance services for engineering, medical, and management colleges across India. Our services include:',
      tightIntro: true,
      bullets: ['College admission counseling and guidance', 'Information about entrance exams (WBJEE, COMEDK, MHT-CET, NEET, etc.)', 'College comparison and selection assistance', 'Application and admission process support'],
    },
    { heading: '3. Information Accuracy', intro: 'While we strive to provide accurate and up-to-date information about colleges, fees, placements, and admissions, we cannot guarantee the accuracy of all information. College policies, fees, and requirements may change. We recommend verifying critical information directly with the respective institutions.' },
    { heading: '4. No Guarantee of Admission', intro: 'Our services are advisory in nature. We do not guarantee admission to any college or university. Admission decisions are made solely by the respective institutions based on their criteria and availability.' },
    {
      heading: '5. User Responsibilities',
      intro: 'When using our services, you agree to:',
      bullets: ['Provide accurate and truthful information', 'Not misuse our services for any unlawful purpose', 'Respect the intellectual property rights of Akash Talks', 'Not reproduce or distribute our content without permission'],
    },
    { heading: '6. Intellectual Property', intro: 'All content on this website, including text, graphics, logos, and images, is the property of Akash Talks and is protected by copyright laws. Unauthorized use of any content may violate copyright and other laws.' },
    { heading: '7. Limitation of Liability', intro: 'Akash Talks shall not be liable for any direct, indirect, incidental, or consequential damages arising from the use of our website or services. We are not responsible for decisions made based on information provided on this website.' },
    { heading: '8. Third-Party Links', intro: 'Our website may contain links to third-party websites. We are not responsible for the content, privacy policies, or practices of any third-party sites.' },
    { heading: '9. Changes to Terms', intro: 'We reserve the right to modify these terms at any time. Changes will be effective immediately upon posting on this page. Your continued use of the website after changes constitutes acceptance of the new terms.' },
    { heading: '10. Governing Law', intro: 'These Terms and Conditions shall be governed by and construed in accordance with the laws of India. Any disputes shall be subject to the exclusive jurisdiction of the courts in Kolkata, West Bengal.' },
    { heading: '11. Contact Us', intro: 'If you have any questions about these Terms and Conditions, please contact us at:', contactLines: legalContact },
  ],
  seo: sitePageSeo('/terms'),
};

export const definition: ContentDefinition<LegalContent> = {
  key: 'terms',
  title: 'Terms & conditions',
  group: 'Pages',
  previewPath: '/terms',
  sections: legalSections,
  defaults,
};
