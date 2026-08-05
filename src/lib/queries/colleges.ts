import { query } from '../../../db';
import { College } from '@/lib/data';

function mapCollege(r: any): College {
  return {
    id: r.id,
    slug: r.slug,
    name: r.name,
    location: r.location,
    state: r.state,
    rating: Number(r.rating),
    reviews: Number(r.reviews),
    fees: r.fees,
    courses: r.courses,
    type: r.type,
    description: r.description,
    imageUrl: r.image_url,
    logoUrl: r.logo_url,
    coverUrl: r.cover_url,
    tags: r.tags,
    established: r.established,
    about: r.about,
    highlights: r.highlights,
    infrastructure: r.infrastructure,
    cutoffs: r.cutoffs,
    coursesDetails: r.courses_details,
    feesDetails: r.fees_details,
    placements: r.placements,
    scholarships: r.scholarships,
    faqs: r.faqs,
    admissions: r.admissions,
    keyDates: r.key_dates,
    whyChoose: r.why_choose,
    alumni: r.alumni,
    compare: r.compare,
    contact: r.contact,
    galleryImages: r.gallery_images,
    whyChooseAkashTalks: r.why_choose_akash_talks,
  };
}

/** Get all colleges (filtered or unfiltered) */
export const getColleges = async (filters?: { state?: string; type?: string }): Promise<College[]> => {
  const conds: string[] = ['1=1'];
  const params: any[] = [];
  let i = 1;

  if (filters?.state) {
    conds.push(`state = $${i++}`);
    params.push(filters.state);
  }
  if (filters?.type) {
    conds.push(`type = $${i++}`);
    params.push(filters.type);
  }

  const { rows } = await query(
    `SELECT * FROM colleges
     WHERE ${conds.join(' AND ')}
     ORDER BY rating DESC`,
    params
  );
  return rows.map(mapCollege);
};

/** Get college by slug */
export const getCollegeBySlug = async (slug: string): Promise<College | null> => {
  const { rows } = await query(`SELECT * FROM colleges WHERE slug = $1 LIMIT 1`, [slug]);
  return rows[0] ? mapCollege(rows[0]) : null;
};

/** Get all college slugs */
export const getAllCollegeSlugs = async () => {
  const { rows } = await query(`SELECT slug FROM colleges ORDER BY slug`);
  return rows;
};

/** Search colleges */
export const searchColleges = async (q: string) => {
  const { rows } = await query(
    `SELECT id, slug, name, location, state, type, rating, reviews, image_url, logo_url
     FROM colleges
     WHERE name ILIKE $1 OR description ILIKE $1
     ORDER BY rating DESC
     LIMIT 20`,
    [`%${q}%`]
  );
  return rows.map((r) => ({
    id: r.id,
    slug: r.slug,
    name: r.name,
    location: r.location,
    state: r.state,
    type: r.type,
    rating: Number(r.rating),
    reviews: Number(r.reviews),
    imageUrl: r.image_url,
    logoUrl: r.logo_url,
  }));
};

/** Get all distinct states */
export const getCollegeStates = async () => {
  const { rows } = await query(`SELECT DISTINCT state FROM colleges ORDER BY state`);
  return rows.map((r) => r.state);
};
