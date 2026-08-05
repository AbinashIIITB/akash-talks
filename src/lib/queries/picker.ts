import { query } from '../../../db';

export type CollegeOption = {
  name: string;
  type: 'engineering' | 'medical';
  reviews: number;
};

export type TopCollege = {
  slug: string;
  name: string;
  location: string;
  imageUrl: string | null;
};

/**
 * Flat name list of every engineering + medical college, for the enquiry-form
 * college picker. Unioned in one round trip so the dialog costs a single query.
 */
export const getCollegeOptions = async (): Promise<CollegeOption[]> => {
  const { rows } = await query(
    `SELECT name, 'engineering' AS type, reviews FROM colleges
     UNION ALL
     SELECT name, 'medical' AS type, reviews FROM medical_colleges`,
  );
  return rows.map((r) => ({
    name: r.name,
    type: r.type,
    reviews: Number(r.reviews),
  }));
};

/**
 * Look up a curated set of engineering colleges by slug. Returns them in the
 * order the slugs were given, so editorial ordering survives the DB round trip.
 */
export const getCollegesBySlugs = async (slugs: string[]): Promise<TopCollege[]> => {
  if (slugs.length === 0) return [];

  const { rows } = await query(
    `SELECT slug, name, location, image_url
     FROM colleges
     WHERE slug = ANY($1::text[])`,
    [slugs],
  );

  const bySlug = new Map(
    rows.map((r) => [
      r.slug,
      { slug: r.slug, name: r.name, location: r.location, imageUrl: r.image_url },
    ]),
  );

  return slugs.map((s) => bySlug.get(s)).filter((c): c is TopCollege => Boolean(c));
};
