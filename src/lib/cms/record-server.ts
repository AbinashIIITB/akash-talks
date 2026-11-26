// Server-side loaders for the public record pages. Everything reads through records.ts (bundled data when no
// database is connected) and returns the exact shapes the pages render. Never throws.
// NOTE: like content.ts this is server-only by construction (records.ts uses next/headers and the service client).
import type { Article } from '@/lib/content';
import { getCollection, getRecordById, getRecordIds } from './records';
import { normalizeCollege, normalizeExam, normalizeMedicalCollege, toPublicArticle } from './record-normalize';
import type { ArticleRecord, CollegeRecord, ExamRecord, MedicalCollegeRecord, PublicArticle, SourceRecord } from './record-shapes';
import type { SourceMap } from './record-seo';

// Keep article-card links on the current canonical routes when a related legacy article
// has been consolidated into a different collection's page.
const RELATED_CANONICAL_PATHS: Record<string, string> = {
  '/iem/salt-lake': '/colleges/institute-of-engineering-management-kolkata',
};

export async function loadCollege(slug: string): Promise<CollegeRecord | null> {
  const record = await getRecordById<CollegeRecord>('colleges', slug);
  return record ? normalizeCollege(record) : null;
}

export async function loadMedicalCollege(slug: string): Promise<MedicalCollegeRecord | null> {
  const record = await getRecordById<MedicalCollegeRecord>('medical-colleges', slug);
  return record ? normalizeMedicalCollege(record) : null;
}

export async function loadExam(slug: string): Promise<ExamRecord | null> {
  const record = await getRecordById<ExamRecord>('exams', slug);
  return record ? normalizeExam(record) : null;
}

/** Published colleges in the same state (first four), for the "Related colleges" block. */
export async function loadRelatedColleges(state: string, slug: string): Promise<CollegeRecord[]> {
  const all = await getCollection<CollegeRecord>('colleges');
  return all.filter((c) => c.state === state && c.slug !== slug).slice(0, 4);
}

export async function loadRelatedMedicalColleges(state: string, slug: string): Promise<MedicalCollegeRecord[]> {
  const all = await getCollection<MedicalCollegeRecord>('medical-colleges');
  return all.filter((c) => c.state === state && c.slug !== slug).slice(0, 4);
}

export async function loadRelatedExams(slug: string): Promise<ExamRecord[]> {
  const all = await getCollection<ExamRecord>('exams');
  return all.filter((e) => e.slug !== slug).slice(0, 4);
}

export async function loadArticle(path: string): Promise<PublicArticle | null> {
  const record = await getRecordById<ArticleRecord>('articles', path);
  return record ? toPublicArticle(record) : null;
}

/** Article ids under a section prefix ("/iem", "/guides/", ...), in catalogue order. */
export async function articlePaths(match: (path: string) => boolean): Promise<string[]> {
  return (await getRecordIds('articles')).filter(match);
}

/** Everything ArticlePage needs besides the article itself. */
export async function loadArticleExtras(item: Article): Promise<{
  related: Pick<Article, 'path' | 'category' | 'title' | 'description'>[];
  topics: Pick<Article, 'path' | 'title'>[];
  sources: SourceMap;
}> {
  const [all, sourceRecords] = await Promise.all([getCollection<ArticleRecord>('articles'), getCollection<SourceRecord>('sources')]);
  const byPath = new Map(all.map((a) => [a.path, a]));
  const related = item.related
    .map((path) => byPath.get(path))
    .filter((a): a is ArticleRecord => Boolean(a))
    .map((a) => ({ path: RELATED_CANONICAL_PATHS[a.path] ?? a.path, category: a.category, title: a.title, description: a.description }));
  const isHub = item.path === '/iem' || item.path === '/uem';
  const topics = isHub
    ? all.filter((a) => a.path.startsWith(`${item.path}/`) && a.category !== 'Blog').map((a) => ({ path: a.path, title: a.title }))
    : [];
  const sources: SourceMap = {};
  for (const s of sourceRecords) sources[s.key] = { title: s.title, url: s.url, scope: s.scope };
  return { related, topics, sources };
}
