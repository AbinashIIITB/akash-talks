import dotenv from 'dotenv';
import path from 'path';
dotenv.config({ path: path.join(process.cwd(), '.env.local') });
import { pool } from '../db';
import { colleges, exams, medicalColleges } from '../src/lib/data';
import testimonials from '../src/data/testimonials.json';
import { existsSync, readFileSync } from 'fs';

const MAP_PATH = path.join(process.cwd(), 'public', 'image-map.json');
let imageMap: Record<string, string> = {};

if (existsSync(MAP_PATH)) {
  try {
    imageMap = JSON.parse(readFileSync(MAP_PATH, 'utf-8'));
    console.log(`ℹ️  Loaded image map with ${Object.keys(imageMap).length} entries`);
  } catch (err) {
    console.warn('⚠️  Could not parse image-map.json:', (err as Error).message);
  }
} else {
  console.log('ℹ️  No image-map.json found. Using original local paths.');
}

function cdnUrl(localPath?: string) {
  if (!localPath) return null;
  return imageMap[localPath] ?? localPath;
}

async function seed() {
  const client = await pool.connect();
  console.log('🌱  Connected to DB, starting seed…');

  try {
    await client.query('BEGIN');

    // ── Engineering Colleges ──────────────────────────────
    for (const c of colleges) {
      await client.query(
        `INSERT INTO colleges
           (id, slug, name, location, state, type, rating, reviews, fees,
            established, description, about, image_url, logo_url, cover_url,
            courses, tags, highlights, infrastructure, cutoffs, courses_details,
            fees_details, placements, admissions, key_dates, why_choose,
            scholarships, alumni, compare, faqs, gallery_images, contact,
            why_choose_akash_talks)
         VALUES
           ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,
            $16,$17,$18,$19,$20,$21,$22,$23,$24,$25,$26,$27,$28,$29,$30,$31,$32,$33)
         ON CONFLICT (slug) DO UPDATE SET
           name = EXCLUDED.name,
           location = EXCLUDED.location,
           state = EXCLUDED.state,
           type = EXCLUDED.type,
           rating = EXCLUDED.rating,
           reviews = EXCLUDED.reviews,
           fees = EXCLUDED.fees,
           established = EXCLUDED.established,
           description = EXCLUDED.description,
           about = EXCLUDED.about,
           image_url = EXCLUDED.image_url,
           logo_url = EXCLUDED.logo_url,
           cover_url = EXCLUDED.cover_url,
           courses = EXCLUDED.courses,
           tags = EXCLUDED.tags,
           highlights = EXCLUDED.highlights,
           infrastructure = EXCLUDED.infrastructure,
           cutoffs = EXCLUDED.cutoffs,
           courses_details = EXCLUDED.courses_details,
           fees_details = EXCLUDED.fees_details,
           placements = EXCLUDED.placements,
           admissions = EXCLUDED.admissions,
           key_dates = EXCLUDED.key_dates,
           why_choose = EXCLUDED.why_choose,
           scholarships = EXCLUDED.scholarships,
           alumni = EXCLUDED.alumni,
           compare = EXCLUDED.compare,
           faqs = EXCLUDED.faqs,
           gallery_images = EXCLUDED.gallery_images,
           contact = EXCLUDED.contact,
           why_choose_akash_talks = EXCLUDED.why_choose_akash_talks,
           updated_at = NOW()`,
        [
          c.id, c.slug, c.name, c.location, c.state, c.type,
          c.rating, c.reviews, c.fees ?? null, c.established ?? null,
          c.description ?? null, c.about ?? null,
          cdnUrl(c.imageUrl), cdnUrl(c.logoUrl), cdnUrl(c.coverUrl),
          JSON.stringify(c.courses ?? []),
          JSON.stringify(c.tags ?? []),
          JSON.stringify(c.highlights ?? []),
          JSON.stringify(c.infrastructure ?? []),
          JSON.stringify(c.cutoffs ?? []),
          JSON.stringify(c.coursesDetails ?? []),
          JSON.stringify(c.feesDetails ?? []),
          JSON.stringify(c.placements ?? null),
          JSON.stringify(c.admissions ?? null),
          JSON.stringify(c.keyDates ?? []),
          JSON.stringify(c.whyChoose ?? []),
          JSON.stringify(c.scholarships ?? []),
          JSON.stringify(c.alumni ?? null),
          JSON.stringify(c.compare ?? []),
          JSON.stringify(c.faqs ?? []),
          JSON.stringify(c.galleryImages ?? []),
          JSON.stringify(c.contact ?? null),
          JSON.stringify(c.whyChooseAkashTalks ?? []),
        ],
      );
    }
    console.log(`✅  ${colleges.length} engineering colleges inserted/updated`);

    // ── Medical Colleges ──────────────────────────────────
    for (const m of medicalColleges) {
      await client.query(
        `INSERT INTO medical_colleges
           (id, slug, name, location, state, type, established, image_url,
            rating, reviews, description, about, security_deposit,
            courses, highlights, neet_cutoffs, mq_fees, hostel_fees, misc_fees,
            courses_seats, hospital, internship, admission_process,
            faculty_departments, scholarships, compare, faqs, why_choose_akash_talks)
         VALUES
           ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,
            $14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24,$25,$26,$27,$28)
         ON CONFLICT (slug) DO UPDATE SET
           name = EXCLUDED.name,
           location = EXCLUDED.location,
           state = EXCLUDED.state,
           type = EXCLUDED.type,
           established = EXCLUDED.established,
           image_url = EXCLUDED.image_url,
           rating = EXCLUDED.rating,
           reviews = EXCLUDED.reviews,
           description = EXCLUDED.description,
           about = EXCLUDED.about,
           security_deposit = EXCLUDED.security_deposit,
           courses = EXCLUDED.courses,
           highlights = EXCLUDED.highlights,
           neet_cutoffs = EXCLUDED.neet_cutoffs,
           mq_fees = EXCLUDED.mq_fees,
           hostel_fees = EXCLUDED.hostel_fees,
           misc_fees = EXCLUDED.misc_fees,
           courses_seats = EXCLUDED.courses_seats,
           hospital = EXCLUDED.hospital,
           internship = EXCLUDED.internship,
           admission_process = EXCLUDED.admission_process,
           faculty_departments = EXCLUDED.faculty_departments,
           scholarships = EXCLUDED.scholarships,
           compare = EXCLUDED.compare,
           faqs = EXCLUDED.faqs,
           why_choose_akash_talks = EXCLUDED.why_choose_akash_talks,
           updated_at = NOW()`,
        [
          m.id, m.slug, m.name, m.location, m.state, m.type,
          m.established ?? null, cdnUrl(m.imageUrl),
          m.rating, m.reviews, m.description, m.about,
          m.securityDeposit ?? null,
          JSON.stringify(m.courses ?? []),
          JSON.stringify(m.highlights ?? []),
          JSON.stringify(m.neetCutoffs ?? []),
          JSON.stringify(m.mqFees ?? null),
          JSON.stringify(m.hostelFees ?? []),
          JSON.stringify(m.miscFees ?? []),
          JSON.stringify(m.coursesSeats ?? []),
          JSON.stringify(m.hospital ?? null),
          JSON.stringify(m.internship ?? null),
          JSON.stringify(m.admissionProcess ?? []),
          JSON.stringify(m.facultyDepartments ?? []),
          JSON.stringify(m.scholarships ?? []),
          JSON.stringify(m.compare ?? []),
          JSON.stringify(m.faqs ?? []),
          JSON.stringify(m.whyChooseAkashTalks ?? []),
        ],
      );
    }
    console.log(`✅  ${medicalColleges.length} medical colleges inserted/updated`);

    // ── Exams ─────────────────────────────────────────────
    for (const e of exams) {
      await client.query(
        `INSERT INTO exams
           (id, slug, name, full_name, logo_url, description, exam_date,
            application_link, introduction, about_exam, overview, counselling,
            important_dates, application_process, documents, eligibility,
            exam_pattern, faqs)
         VALUES
           ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18)
         ON CONFLICT (slug) DO UPDATE SET
           name = EXCLUDED.name,
           full_name = EXCLUDED.full_name,
           logo_url = EXCLUDED.logo_url,
           description = EXCLUDED.description,
           exam_date = EXCLUDED.exam_date,
           application_link = EXCLUDED.application_link,
           introduction = EXCLUDED.introduction,
           about_exam = EXCLUDED.about_exam,
           overview = EXCLUDED.overview,
           counselling = EXCLUDED.counselling,
           important_dates = EXCLUDED.important_dates,
           application_process = EXCLUDED.application_process,
           documents = EXCLUDED.documents,
           eligibility = EXCLUDED.eligibility,
           exam_pattern = EXCLUDED.exam_pattern,
           faqs = EXCLUDED.faqs,
           updated_at = NOW()`,
        [
          e.id, e.slug, e.name, e.fullName ?? null,
          cdnUrl(e.logoUrl), e.description ?? null,
          e.date ?? null, e.applicationLink ?? null,
          e.introduction ?? null, e.aboutExam ?? null,
          e.overview ?? null, e.counselling ?? null,
          JSON.stringify(e.importantDates ?? []),
          JSON.stringify(e.applicationProcess ?? []),
          JSON.stringify(e.documents ?? []),
          JSON.stringify(e.eligibility ?? []),
          JSON.stringify(e.examPattern ?? null),
          JSON.stringify(e.faqs ?? []),
        ],
      );
    }
    console.log(`✅  ${exams.length} exams inserted/updated`);

    // ── Testimonials ──────────────────────────────────────
    for (let i = 0; i < testimonials.length; i++) {
      const t = testimonials[i];
      await client.query(
        `INSERT INTO testimonials (name, role, message, avatar_url, sort_order)
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (id) DO UPDATE SET
           name = EXCLUDED.name,
           role = EXCLUDED.role,
           message = EXCLUDED.message,
           avatar_url = EXCLUDED.avatar_url,
           sort_order = EXCLUDED.sort_order`,
        [t.name, t.role, t.message, cdnUrl(t.avatarUrl), i],
      );
    }
    console.log(`✅  ${testimonials.length} testimonials inserted/updated`);

    await client.query('COMMIT');
    console.log('🎉  Seed complete!');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('❌  Seed failed, rolling back:', err);
    throw err;
  } finally {
    client.release();
    await pool.end();
  }
}

seed().then(() => process.exit(0)).catch((err) => {
  console.error('Fatal seed error:', err);
  process.exit(1);
});
