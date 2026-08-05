import { query } from '../../../db';
import { MedicalCollege } from '@/lib/data';

function mapMedicalCollege(r: any): MedicalCollege {
  return {
    id: r.id,
    slug: r.slug,
    name: r.name,
    location: r.location,
    state: r.state,
    type: r.type,
    established: r.established,
    imageUrl: r.image_url,
    rating: Number(r.rating),
    reviews: Number(r.reviews),
    courses: r.courses,
    description: r.description,
    about: r.about,
    highlights: r.highlights,
    neetCutoffs: r.neet_cutoffs,
    mqFees: r.mq_fees,
    hostelFees: r.hostel_fees,
    miscFees: r.misc_fees,
    securityDeposit: r.security_deposit,
    coursesSeats: r.courses_seats,
    hospital: r.hospital,
    internship: r.internship,
    admissionProcess: r.admission_process,
    facultyDepartments: r.faculty_departments,
    scholarships: r.scholarships,
    compare: r.compare,
    faqs: r.faqs,
    whyChooseAkashTalks: r.why_choose_akash_talks,
  };
}

/** Get all medical colleges */
export const getMedicalColleges = async (filters?: { state?: string; type?: string }): Promise<MedicalCollege[]> => {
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
    `SELECT * FROM medical_colleges
     WHERE ${conds.join(' AND ')}
     ORDER BY rating DESC`,
    params
  );
  return rows.map(mapMedicalCollege);
};

/** Get medical college by slug */
export const getMedicalCollegeBySlug = async (slug: string): Promise<MedicalCollege | null> => {
  const { rows } = await query(`SELECT * FROM medical_colleges WHERE slug = $1 LIMIT 1`, [slug]);
  return rows[0] ? mapMedicalCollege(rows[0]) : null;
};

/** Get all medical college slugs */
export const getAllMedicalCollegeSlugs = async () => {
  const { rows } = await query(`SELECT slug FROM medical_colleges ORDER BY slug`);
  return rows;
};

/** Search medical colleges */
export const searchMedicalColleges = async (q: string) => {
  const { rows } = await query(
    `SELECT id, slug, name, location, state, type, rating, reviews, image_url
     FROM medical_colleges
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
  }));
};
