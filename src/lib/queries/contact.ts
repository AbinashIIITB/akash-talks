import { query } from '../../../db';

export const insertContactSubmission = async (data: {
  name: string;
  email: string;
  phone?: string;
  message?: string;
  collegeInterest?: string;
}) => {
  const { rows } = await query(
    `INSERT INTO contact_submissions (name, email, phone, message, college_interest)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id`,
    [
      data.name,
      data.email,
      data.phone ?? null,
      data.message ?? null,
      data.collegeInterest ?? null,
    ]
  );
  return rows[0]?.id;
};
