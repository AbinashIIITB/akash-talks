// Server-side loaders for the public record pages. Everything reads through records.ts (bundled data when no
// database is connected) and returns the exact shapes the pages render. Never throws.
// NOTE: like content.ts this is server-only by construction (records.ts uses next/headers and the service client).
import { articles as bundledArticles, canonicalArticlePath, cmsContentAuthorityPaths, sources as bundledSources, type Article } from '@/lib/content';
import { colleges as bundledColleges } from '@/lib/data';
import { getCollection, getRecordById, getRecordIds } from './records';
import { normalizeCollege, normalizeExam, normalizeMedicalCollege, toPublicArticle } from './record-normalize';
import type { ArticleRecord, CollegeRecord, ExamRecord, MedicalCollegeRecord, PublicArticle, SourceRecord } from './record-shapes';
import type { SourceMap } from './record-seo';

export async function loadCollege(slug: string): Promise<CollegeRecord | null> {
  const record = await getRecordById<CollegeRecord>('colleges', slug);
  if (!record) return null;
  const college = normalizeCollege(record);
  if (slug === 'institute-of-engineering-management-kolkata') {
    // Keep the sourced NIRF cohort together until the older CMS figures are reconciled.
    const reviewed = bundledColleges.find((item) => item.slug === slug);
    college.placements = reviewed?.placements;
    if (reviewed?.keyDates && college.keyDates?.some(row => row.date.includes('3 April 2027, 11 am'))) {
      college.keyDates = reviewed.keyDates;
    }
  }
  return college;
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
  if (!record) return null;
  if (cmsContentAuthorityPaths.has(path)) {
    const reviewed = bundledArticles.find((article) => article.path === path);
    return reviewed ? toPublicArticle(reviewed as unknown as ArticleRecord) : null;
  }
  return toPublicArticle(record);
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
  const reviewed = new Map(bundledArticles.filter((a) => cmsContentAuthorityPaths.has(a.path)).map((a) => [a.path, a]));
  const reconciled = all.filter((a) => canonicalArticlePath(a.path) === a.path).map((a) => reviewed.get(a.path) ?? a);
  const byPath = new Map(reconciled.map((a) => [a.path, a]));
  const related = [...new Set(item.related.map(canonicalArticlePath).filter((path): path is string => Boolean(path) && path !== item.path))]
    .map((path) => byPath.get(path))
    .filter((a): a is ArticleRecord => Boolean(a))
    .map((a) => ({ path: a.path, category: a.category, title: a.title, description: a.description }));
  const isHub = item.path === '/iem' || item.path === '/uem';
  const topics = isHub
    ? reconciled.filter((a) => a.path.startsWith(`${item.path}/`) && a.category !== 'Blog').map((a) => ({ path: a.path, title: a.title }))
    : [];
  const sources: SourceMap = {};
  if (cmsContentAuthorityPaths.has(item.path)) {
    for (const key of item.sources) {
      const source = bundledSources[key as keyof typeof bundledSources];
      if (source) sources[key] = source;
    }
  } else {
    for (const s of sourceRecords) sources[s.key] = { title: s.title, url: s.url, scope: s.scope };
  }
  return { related, topics, sources };
}
