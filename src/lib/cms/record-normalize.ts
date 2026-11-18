// Turns CMS records (possibly partial or half-filled by the admin form) into the exact shapes the public pages
// render. Pure and idempotent. For the bundled data every function is the identity (nothing is empty there).
import type { Article } from '@/lib/content';
import type { ArticleRecord, ArticleSectionRecord, CollegeRecord, ExamRecord, MedicalCollegeRecord, PublicArticle } from './record-shapes';

/** Removes blank strings, null/undefined, empty arrays and empty objects, recursively. Numbers and booleans are kept. */
export function pruneEmpty<T>(value: T): T | undefined {
  if (value === null || value === undefined) return undefined;
  if (typeof value === 'string') return (value.trim() === '' ? undefined : value) as T | undefined;
  if (Array.isArray(value)) {
    const items = value.map((v) => pruneEmpty(v)).filter((v) => v !== undefined);
    return (items.length ? items : undefined) as T | undefined;
  }
  if (typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      const p = pruneEmpty(v);
      if (p !== undefined) out[k] = p;
    }
    return (Object.keys(out).length ? out : undefined) as T | undefined;
  }
  return value;
}

type Rec = Record<string, any>;

function clean(record: Rec): Rec {
  const out: Rec = {};
  for (const [k, v] of Object.entries(record)) {
    const p = pruneEmpty(v);
    if (p !== undefined) out[k] = p;
  }
  return out;
}

export function normalizeCollege(record: CollegeRecord): CollegeRecord {
  const c = clean(record as Rec);
  c.id = c.id ?? c.slug ?? '';
  for (const k of ['slug', 'name', 'location', 'state', 'fees']) c[k] = c[k] ?? '';
  c.type = c.type ?? 'Private';
  c.rating = typeof c.rating === 'number' ? c.rating : 0;
  c.reviews = typeof c.reviews === 'number' ? c.reviews : 0;
  c.courses = c.courses ?? [];
  c.tags = c.tags ?? [];
  if (c.placements) {
    c.placements = { ...c.placements, stats: c.placements.stats ?? [] };
    if (c.placements.topRecruiters) {
      c.placements.topRecruiters = c.placements.topRecruiters.map((r: Rec) => ({ ...r, category: r.category ?? '', companies: r.companies ?? [] }));
    }
  }
  if (c.admissions) c.admissions = { ...c.admissions, process: c.admissions.process ?? [], eligibility: c.admissions.eligibility ?? [], documents: c.admissions.documents ?? [] };
  for (const k of ['cutoffs', 'feesDetails', 'scholarships']) {
    if (c[k]) c[k] = c[k].map((t: Rec) => ({ ...t, title: t.title ?? '', ...(k === 'cutoffs' ? { table: t.table ?? [] } : { items: t.items ?? [] }) }));
  }
  if (c.galleryImages) c.galleryImages = c.galleryImages.filter((g: Rec) => g.url).map((g: Rec) => ({ ...g, alt: g.alt ?? '' }));
  return c as CollegeRecord;
}

export function normalizeMedicalCollege(record: MedicalCollegeRecord): MedicalCollegeRecord {
  const c = clean(record as Rec);
  c.id = c.id ?? c.slug ?? '';
  for (const k of ['slug', 'name', 'location', 'state', 'established', 'imageUrl', 'description', 'about', 'securityDeposit']) c[k] = c[k] ?? '';
  c.type = c.type ?? 'Private';
  c.rating = typeof c.rating === 'number' ? c.rating : 0;
  c.reviews = typeof c.reviews === 'number' ? c.reviews : 0;
  for (const k of ['courses', 'highlights', 'neetCutoffs', 'hostelFees', 'miscFees', 'coursesSeats', 'admissionProcess', 'facultyDepartments', 'faqs', 'whyChooseAkashTalks']) {
    c[k] = c[k] ?? [];
  }
  // Optional groups need their required member, otherwise the page would print "undefined".
  if (c.mqFees && c.mqFees.total === undefined) c.mqFees = { ...c.mqFees, total: '' };
  if (c.hospital) c.hospital = { ...c.hospital, name: c.hospital.name ?? '', beds: typeof c.hospital.beds === 'number' ? c.hospital.beds : 0 };
  if (c.internship) c.internship = { ...c.internship, duration: c.internship.duration ?? '', stipend: c.internship.stipend ?? '' };
  if (c.scholarships) c.scholarships = c.scholarships.map((s: Rec) => ({ ...s, title: s.title ?? '', items: s.items ?? [] }));
  return c as MedicalCollegeRecord;
}

export function normalizeExam(record: ExamRecord): ExamRecord {
  const e = clean(record as Rec);
  e.id = e.id ?? e.slug ?? '';
  for (const k of ['slug', 'name', 'fullName', 'logoUrl', 'description', 'date', 'applicationLink', 'introduction', 'overview', 'aboutExam', 'counselling']) e[k] = e[k] ?? '';
  for (const k of ['importantDates', 'applicationProcess', 'documents', 'eligibility', 'faqs']) e[k] = e[k] ?? [];
  e.examPattern = { mode: '', duration: '', totalMarks: '', markingScheme: '', ...(e.examPattern ?? {}), subjects: e.examPattern?.subjects ?? [] };
  return e as ExamRecord;
}

/** Admin-shaped article (table rows as `{ cells }`) -> the shape ArticlePage renders (rows as string[][]). */
export function toPublicArticle(record: ArticleRecord | PublicArticle): PublicArticle {
  const { sections: rawSections, ...rest } = record as Rec;
  const a = clean(rest);
  for (const k of ['path', 'title', 'description', 'category', 'published', 'updated', 'author', 'summary']) a[k] = a[k] ?? '';
  a.sources = a.sources ?? [];
  a.faqs = a.faqs ?? [];
  a.related = a.related ?? [];
  // Sections are cleaned by hand: blank table cells are meaningful (they keep the columns aligned).
  a.sections = ((rawSections ?? []) as ArticleSectionRecord[]).map((raw) => {
    const s: Rec = {
      heading: raw.heading ?? '',
      paragraphs: (raw.paragraphs ?? []).filter((p) => typeof p === 'string' && p.trim() !== ''),
    };
    const bullets = (raw.bullets ?? []).filter((b) => typeof b === 'string' && b.trim() !== '');
    if (bullets.length) s.bullets = bullets;
    const table = raw.table as { columns?: string[]; rows?: unknown[] } | undefined;
    const columns = (table?.columns ?? []).filter((c) => typeof c === 'string' && c.trim() !== '');
    if (table && columns.length) {
      const rows = (table.rows ?? [])
        .map((row) => (Array.isArray(row) ? (row as string[]) : ((row as { cells?: string[] })?.cells ?? [])))
        .filter((row) => row.some((cell) => typeof cell === 'string' && cell.trim() !== ''));
      s.table = { columns, rows };
    }
    return s;
  });
  return a as Article as PublicArticle;
}
