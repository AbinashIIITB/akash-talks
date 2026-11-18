import type { SeoFields } from '@/lib/cms/types';

export interface ContactContent {
  hero: { title: string; enquiryLabel: string; subtitle: string; consultLabel: string };
  info: {
    visitTitle: string; emailTitle: string; callTitle: string; timingTitle: string;
    /** Empty = use the office timing from Site settings. */
    timing: string; statesTitle: string;
  };
  form: {
    title: string; note: string; optionalLabel: string;
    firstNameLabel: string; firstNamePlaceholder: string;
    phoneLabel: string; phonePlaceholder: string;
    lastNameLabel: string; lastNamePlaceholder: string;
    emailLabel: string; emailPlaceholder: string;
    messageLabel: string; messagePlaceholder: string;
    submitLabel: string; sendingLabel: string;
    successTitle: string; successText: string; anotherLabel: string;
    invalidPhone: string; serverError: string; submitFailed: string;
  };
  seo: SeoFields;
}

export const contactDefaults: ContactContent = {
  hero: {
    title: 'Contact Us',
    enquiryLabel: 'Your enquiry:',
    subtitle: 'Get in touch with our expert counselors for personalized guidance on B.Tech admissions.',
    consultLabel: 'Book a Free Consultation',
  },
  info: {
    visitTitle: 'Visit Us',
    emailTitle: 'Email Us',
    callTitle: 'Call Us',
    timingTitle: 'Office Timing',
    timing: '',
    statesTitle: 'States We Cover',
  },
  form: {
    title: 'Send us a message',
    note: 'We usually respond within 24 hours.',
    optionalLabel: '(Optional)',
    firstNameLabel: 'First name', firstNamePlaceholder: 'Akash',
    phoneLabel: 'Phone Number', phonePlaceholder: '+91 98765 43210',
    lastNameLabel: 'Last name', lastNamePlaceholder: 'Sharma',
    emailLabel: 'Email', emailPlaceholder: 'akash@example.com',
    messageLabel: 'Message', messagePlaceholder: 'How can we help you?',
    submitLabel: 'Send Message',
    sendingLabel: 'Sending...',
    successTitle: 'Thank You!',
    successText: 'Your message has been received. We will contact you soon.',
    anotherLabel: 'Send Another Message',
    invalidPhone: 'Please enter a valid 10-digit Indian mobile number',
    serverError: 'Something went wrong',
    submitFailed: 'Failed to submit form',
  },
  seo: {},
};
