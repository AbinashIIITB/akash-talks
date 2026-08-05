/**
 * Editorial curation for the "top colleges" cards in the opening enquiry dialog:
 * which colleges to feature and what to badge them as. Names, locations and
 * imagery all come from the database — only the selection and badge live here.
 *
 * Kept in its own module (no "use client") so both the server layout and the
 * client dialog can import the actual value.
 */
export const FEATURED_COLLEGES: { slug: string; tag: string }[] = [
  { slug: 'institute-of-engineering-management-kolkata', tag: 'Top Ranked' },
  { slug: 'techno-india-salt-lake', tag: 'Affordable' },
  { slug: 'haldia-institute-of-technology', tag: 'Core Placements' },
  { slug: 'rcc-institute-of-information-technology', tag: 'Semi-Government' },
  { slug: 'jis-college-of-engineering', tag: 'Autonomous' },
  { slug: 'heritage-institute-of-technology', tag: 'Top Ranked' },
];

export const TAG_BY_SLUG = new Map(FEATURED_COLLEGES.map((c) => [c.slug, c.tag]));
