// Today's 404 page (previously hardcoded in app/not-found.tsx).
export const notFoundDefaults = {
  heading: 'This guide is not available.',
  deck: 'Browse the current library for verified IEM and UEM information.',
  linksAriaLabel: 'Find another guide',
  links: [
    { label: 'Search all guides', href: '/guides' },
    { label: 'IEM', href: '/iem' },
    { label: 'UEM', href: '/uem' },
    { label: 'Blog', href: '/blog' },
  ],
};

export type NotFoundContent = typeof notFoundDefaults;
