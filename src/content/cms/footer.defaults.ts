// Today's footer (previously hardcoded in Footer.tsx).
export const footerDefaults = {
  logo: '/footer-logo.webp',
  logoAlt: 'Akash Talks Logo',
  tagline: 'Shaping Futures with Innovation',
  navAriaLabel: 'Footer navigation',
  links: [
    { label: 'Home', href: '/' },
    { label: 'About Us', href: '/about' },
    { label: 'Colleges', href: '/colleges' },
    { label: 'Exams', href: '/exams' },
    { label: 'IEM & UEM Guides', href: '/iem' },
    { label: 'UEM Campuses', href: '/uem' },
    { label: 'Blog', href: '/blog' },
    { label: 'All Admission Guides', href: '/sitemap' },
    { label: 'Editorial Policy', href: '/editorial-policy' },
  ],
  socials: [
    { platform: 'instagram', ariaLabel: 'Follow us on Instagram', href: 'https://www.instagram.com/akash_talks/?utm_source=ig_profile_share', icon: '' },
    { platform: 'facebook', ariaLabel: 'Follow us on Facebook', href: 'https://facebook.com/profile.php?id=61582065763156', icon: '' },
    { platform: 'x', ariaLabel: 'Follow us on X', href: 'https://x.com/akash_talks', icon: '' },
    { platform: 'youtube', ariaLabel: 'Subscribe on YouTube', href: 'https://www.youtube.com/@akash_talks', icon: '' },
  ],
  locationLabel: 'Office Location',
  emailLabel: 'Email Us',
  mapEmbedUrl:
    'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3684.241797493737!2d88.4289259!3d22.5700581!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3a02750044088917%3A0x92751991b84ceab5!2sAurora%20Waterfront!5e0!3m2!1sen!2sin!4v1770741414314!5m2!1sen!2sin',
  mapTitle: 'Aurora Waterfront - Akash Talks Office',
  mapAriaLabel: 'Google Maps showing Akash Talks office at Aurora Waterfront, Kolkata',
  mapLoadingText: 'Loading map...',
  contactLabel: 'Contact Us',
  contactHref: '/contact',
  whatsappAria: 'Contact us on WhatsApp',
  copyright: '© All copyrights by {name}',
  policyLinks: [
    { label: 'Privacy Policy', href: '/privacy-policy' },
    { label: 'Terms & Conditions', href: '/terms' },
  ],
};

export type FooterContent = typeof footerDefaults;
