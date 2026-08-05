import { query } from '../../../db';

function mapTestimonial(r: any): any {
  if (!r) return null;
  return {
    id: r.id,
    name: r.name,
    role: r.role,
    message: r.message,
    avatarUrl: r.avatar_url,
  };
}

/** Get active testimonials ordered by sort_order */
export const getTestimonials = async () => {
  const { rows } = await query(
    `SELECT id, name, role, message, avatar_url
     FROM testimonials
     WHERE is_active = true
     ORDER BY sort_order`
  );
  return rows.map(mapTestimonial);
};
