// SEO helpers for record pages (pure: no next/headers, no Supabase). Today's metadata functions stay the default;
// these only lay admin-set fields over them and make the article JSON-LD tolerate sources added in the admin.
import type { Metadata } from 'next';
import { articleSchema, sources as bundledSources, type Article } from '@/lib/content';
import { buildMetadata } from './seo';
import type { SeoFields } from './types';

type Loose = Record<string, unknown> | undefined;

/** Today's metadata with only the admin-set SEO fields laid over it (nested openGraph / twitter / alternates / robots merge). */
export function overlaySeo(base: Metadata, seo: SeoFields | undefined): Metadata {
  const over = buildMetadata(seo);
  if (Object.keys(over).length === 0) return base;
  const out: Metadata = { ...base, ...over };
  if (over.openGraph) out.openGraph = { ...(base.openGraph as Loose), ...(over.openGraph as Loose) } as Metadata['openGraph'];
  if (over.twitter) out.twitter = { ...(base.twitter as Loose), ...(over.twitter as Loose) } as Metadata['twitter'];
  if (over.alternates) out.alternates = { ...(base.alternates as Loose), ...(over.alternates as Loose) } as Metadata['alternates'];
  if (over.robots && base.robots && typeof base.robots === 'object' && typeof over.robots === 'object') {
    out.robots = { ...(base.robots as object), ...(over.robots as object) } as Metadata['robots'];
  }
  return out;
}

export type SourceMap = Record<string, { title: string; url: string; scope: string }>;

/**
 * articleSchema() for an article whose source keys may not exist in the bundled catalogue (sources added or
 * edited in the admin). Identical to articleSchema(item) when every key is bundled and unedited.
 */
export function articleSchemaWithSources(item: Article, sources: SourceMap): Record<string, unknown> {
  const bundledKeys = item.sources.filter((key) => key in bundledSources);
  const schema = articleSchema({ ...item, sources: bundledKeys }) as { '@graph': Record<string, unknown>[] };
  schema['@graph'][0].citation = item.sources.filter((key) => sources[key]).map((key) => sources[key].url);
  return schema;
}
