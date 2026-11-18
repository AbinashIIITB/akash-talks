// Record shapes used by the CMS collections and the public record pages (pure, type-only imports).
import type { College, Exam, MedicalCollege } from '@/lib/data';
import type { Article } from '@/lib/content';
import type { RecordCmsExtras } from './records-types';

/** Engineering college record as the CMS sees it (today's College + per-record SEO + image alt text). */
export type CollegeRecord = College & RecordCmsExtras & { imageAlt?: string };
export type MedicalCollegeRecord = MedicalCollege & RecordCmsExtras;
export type ExamRecord = Exam & RecordCmsExtras & { logoAlt?: string };

export interface SourceRecord {
  key: string;
  title: string;
  url: string;
  scope: string;
}

/** Table rows are stored as `{ cells }` objects so the admin form can edit them; the public site converts them back to string[][]. */
export interface ArticleTableRecord {
  columns: string[];
  rows: { cells: string[] }[];
}
export interface ArticleSectionRecord {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  table?: ArticleTableRecord;
}
export interface ArticleRecord extends RecordCmsExtras {
  path: string;
  title: string;
  description: string;
  category: string;
  published: string;
  updated: string;
  author: string;
  summary: string;
  sections: ArticleSectionRecord[];
  sources: string[];
  faqs: { question: string; answer: string }[];
  related: string[];
}

/** What ArticlePage renders: the bundled `Article` shape (table rows as string[][]) plus per-record SEO. */
export type PublicArticle = Article & RecordCmsExtras;

export const ARTICLE_CATEGORIES = [
  'Campuses',
  'Fees',
  'Placements',
  'Admissions',
  'Comparisons',
  'Exams',
  'Student life',
  'Courses',
  'Blog',
  'Maths preparation',
  'Physics preparation',
  'Chemistry preparation',
  'Computing preparation',
  'Aptitude preparation',
] as const;

export const ARTICLE_PATH_RE = /^\/(iem|uem|guides|blog)(\/[a-z0-9-]+)*$/;
