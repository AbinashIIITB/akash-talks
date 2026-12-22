// Shared by the /iem, /uem, /guides/[slug] and /blog/[slug] routes: resolve an article through the records runtime,
// keep today's metadata, lay admin SEO over it, and render ArticlePage with the template texts.
import { notFound, permanentRedirect } from 'next/navigation';
import type { Metadata } from 'next';
import { ArticlePage } from '@/components/content/ArticlePage';
import { articleForDisplay, canonicalArticlePath, contentMetadata } from '@/lib/content';
import { getContent } from './content';
import { loadArticle, loadArticleExtras, articlePaths } from './record-server';
import { overlaySeo } from './record-seo';

export async function articleRouteMetadata(path: string): Promise<Metadata> {
  const canonicalPath = canonicalArticlePath(path);
  if (!canonicalPath) return { title: 'Guide not found', robots: { index: false } };
  const item = await loadArticle(canonicalPath);
  if (!item) return { title: 'Guide not found', robots: { index: false } };
  const display = articleForDisplay(item);
  const base = contentMetadata(display.path, display.title, display.description, display);
  return overlaySeo(base, item.seo);
}

export async function renderArticleRoute(path: string) {
  const canonicalPath = canonicalArticlePath(path);
  if (!canonicalPath) notFound();
  if (canonicalPath !== path) permanentRedirect(canonicalPath);
  const item = await loadArticle(canonicalPath);
  if (!item) notFound();
  const display = articleForDisplay(item);
  const [labels, extras] = await Promise.all([getContent<Record<string, string>>('article-page'), loadArticleExtras(display)]);
  return <ArticlePage item={display} labels={labels} related={extras.related} topics={extras.topics} sources={extras.sources} />;
}

/** generateStaticParams helper: article paths for a section, e.g. sectionPaths("/iem") or sectionPaths("/guides/"). */
export async function sectionPaths(prefix: string): Promise<string[]> {
  return articlePaths((p) => (prefix.endsWith('/') ? p.startsWith(prefix) : p === prefix || p.startsWith(`${prefix}/`)));
}
