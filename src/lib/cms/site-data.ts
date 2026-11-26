// Server wrappers that feed the pure generators (sitemap-data.ts, feed, search index, IndexNow) with
// MERGED records (bundled + site_records: edited, added, hidden) so changes appear without a rebuild.
// Always published data only (never drafts). With no Supabase, or when a collection's bundled list is
// empty, they fall back to exactly what the bundled modules contain today.
import { articles as bundledArticles, cmsContentAuthorityPaths, type Article } from '@/lib/content';
import { colleges, exams, medicalColleges } from '@/lib/data';
import { liveSitemapUrls, type SitemapInput } from '@/lib/sitemap-data';
import guideRedirects from '@/content/guide-redirects.json';
import { getPublishedCollection } from './records';

export type SearchIndexItem = { path: string; title: string; description: string; category: string };

async function merged<T>(key: Parameters<typeof getPublishedCollection>[0], fallback: T[]): Promise<T[]> {
  const list = await getPublishedCollection<T>(key);
  return list.length > 0 ? list : fallback;
}

export async function getRuntimeArticles(): Promise<Article[]> {
  const runtime = await merged<Article>('articles', bundledArticles);
  const reviewed = new Map(bundledArticles.filter((a) => cmsContentAuthorityPaths.has(a.path)).map((a) => [a.path, a]));
  const redirectSources = new Set(Object.keys(guideRedirects));
  return runtime.filter((article) => !redirectSources.has(article.path)).map((a) => reviewed.get(a.path) ?? a);
}

export async function getRuntimeSitemapInput(): Promise<SitemapInput> {
  const [a, c, m, e] = await Promise.all([
    getRuntimeArticles(),
    merged('colleges', colleges as { slug: string }[]),
    merged('medical-colleges', medicalColleges as { slug: string }[]),
    merged('exams', exams as { slug: string }[]),
  ]);
  return { articles: a, colleges: c, medicalColleges: m, exams: e };
}

/** Same shape as src/content/search-index.json. */
export async function getRuntimeSearchIndex(): Promise<SearchIndexItem[]> {
  return (await getRuntimeArticles()).map(({ path, title, description, category }) => ({ path, title, description, category }));
}

/** Union of the bundled and the runtime sitemap URLs (so a URL that was just hidden can still be submitted for removal). */
export async function getRuntimeSitemapUrls(): Promise<string[]> {
  return liveSitemapUrls(await getRuntimeSitemapInput());
}
