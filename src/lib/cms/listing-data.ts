// Server loaders for the public LISTING pages (home, colleges, exams, blog, guides, sitemap, sources, enquiry form).
// They read the merged runtime records (bundled + site_records) and return the exact bundled shapes, so the
// listings render identically with no database. Server-only (records.ts uses next/headers).
import type { Article } from '@/lib/content';
import type { College, Exam, MedicalCollege } from '@/lib/data';
import { getCollection } from './records';
import { normalizeCollege, normalizeExam, normalizeMedicalCollege, toPublicArticle } from './record-normalize';
import type { ArticleRecord, CollegeRecord, ExamRecord, MedicalCollegeRecord, SourceRecord } from './record-shapes';

export type SourcesMap = Record<string, { title: string; url: string; scope: string }>;

export async function getListingColleges(): Promise<College[]> {
  return (await getCollection<CollegeRecord>('colleges')).map(normalizeCollege) as unknown as College[];
}

export async function getListingMedicalColleges(): Promise<MedicalCollege[]> {
  return (await getCollection<MedicalCollegeRecord>('medical-colleges')).map(normalizeMedicalCollege) as unknown as MedicalCollege[];
}

export async function getListingExams(): Promise<Exam[]> {
  return (await getCollection<ExamRecord>('exams')).map(normalizeExam) as unknown as Exam[];
}

/** Published articles (draft-aware) in the public shape. */
export async function getListingArticles(): Promise<Article[]> {
  return (await getCollection<ArticleRecord>('articles')).map((a) => toPublicArticle(a)) as unknown as Article[];
}

export async function getListingSources(): Promise<SourcesMap> {
  const rows = await getCollection<SourceRecord>('sources');
  const out: SourcesMap = {};
  for (const s of rows) out[s.key] = { title: s.title, url: s.url, scope: s.scope };
  return out;
}
