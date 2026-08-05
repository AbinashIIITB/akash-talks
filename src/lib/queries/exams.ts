import { query } from '../../../db';
import { Exam } from '@/lib/data';

function mapExam(r: any): Exam {
  return {
    id: r.id,
    slug: r.slug,
    name: r.name,
    fullName: r.full_name,
    logoUrl: r.logo_url,
    description: r.description,
    date: r.exam_date,
    applicationLink: r.application_link,
    introduction: r.introduction,
    aboutExam: r.about_exam,
    overview: r.overview,
    counselling: r.counselling,
    importantDates: r.important_dates,
    applicationProcess: r.application_process,
    documents: r.documents,
    eligibility: r.eligibility,
    examPattern: r.exam_pattern,
    faqs: r.faqs,
  };
}

/** Get all exams */
export const getExams = async (): Promise<Exam[]> => {
  const { rows } = await query(
    `SELECT * FROM exams ORDER BY name`
  );
  return rows.map(mapExam);
};

/** Get exam by slug */
export const getExamBySlug = async (slug: string): Promise<Exam | null> => {
  const { rows } = await query(`SELECT * FROM exams WHERE slug = $1 LIMIT 1`, [slug]);
  return rows[0] ? mapExam(rows[0]) : null;
};

/** Get all exam slugs */
export const getAllExamSlugs = async () => {
  const { rows } = await query(`SELECT slug FROM exams ORDER BY slug`);
  return rows;
};
