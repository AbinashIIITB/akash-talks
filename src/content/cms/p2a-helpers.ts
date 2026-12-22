// Small schema builders + SEO overlay shared by the page documents owned by lane P2a.
import type { Metadata } from 'next';
import type { Field, SchemaSection, SeoFields } from '@/lib/cms/types';
import { buildMetadata } from '@/lib/cms/seo';

export const text = (key: string, label: string, help?: string): Field => ({ key, label, type: 'text', ...(help ? { help } : {}) });
export const area = (key: string, label: string, help?: string): Field => ({ key, label, type: 'textarea', ...(help ? { help } : {}) });
export const rich = (key: string, label: string, help?: string): Field => ({ key, label, type: 'richtext', ...(help ? { help } : {}) });
export const url = (key: string, label: string, help?: string): Field => ({ key, label, type: 'url', ...(help ? { help } : {}) });
export const image = (key: string, label: string, help?: string): Field => ({ key, label, type: 'image', ...(help ? { help } : {}) });
export const icon = (key: string, label: string, help?: string): Field => ({ key, label, type: 'icon', ...(help ? { help } : {}) });
export const num = (key: string, label: string, help?: string): Field => ({ key, label, type: 'number', ...(help ? { help } : {}) });
export const bool = (key: string, label: string, help?: string): Field => ({ key, label, type: 'boolean', ...(help ? { help } : {}) });
export const strings = (key: string, label: string, help?: string): Field => ({ key, label, type: 'stringList', ...(help ? { help } : {}) });
export const group = (key: string, label: string, fields: Field[], help?: string): Field => ({ key, label, type: 'group', fields, ...(help ? { help } : {}) });
export const list = (key: string, label: string, fields: Field[], itemLabel: string, titleKey?: string, help?: string): Field => ({
  key, label, type: 'list', fields, itemLabel, ...(titleKey ? { titleKey } : {}), ...(help ? { help } : {}),
});

/** Heading made of plain text followed by a highlighted (yellow) word. */
export const headingFields = (prefix = 'title', hl = 'highlight'): Field[] => [
  text(prefix, 'Heading'),
  text(hl, 'Highlighted word(s)', 'Shown in the accent colour right after the heading.'),
];

export const seoSection: SchemaSection = {
  id: 'seo',
  title: 'SEO & social',
  description: 'Leave blank to keep the current tags. Only fields you fill in replace today’s values.',
  fields: [{ key: 'seo', label: 'Search & social tags', type: 'seo' }],
};

type Loose = Record<string, unknown> | undefined;

/** Today's metadata with only the admin-set SEO fields laid over it (nested og/twitter/alternates merge). */
export function overlaySeo(base: Metadata, seo: SeoFields | undefined): Metadata {
  const over = buildMetadata(seo);
  const out: Metadata = { ...base, ...over };
  if (over.openGraph) out.openGraph = { ...(base.openGraph as Loose), ...(over.openGraph as Loose) } as Metadata['openGraph'];
  else if (base.openGraph) out.openGraph = base.openGraph;
  if (over.twitter) out.twitter = { ...(base.twitter as Loose), ...(over.twitter as Loose) } as Metadata['twitter'];
  else if (base.twitter) out.twitter = base.twitter;
  if (over.alternates) out.alternates = { ...(base.alternates as Loose), ...(over.alternates as Loose) } as Metadata['alternates'];
  else if (base.alternates) out.alternates = base.alternates;
  if (over.robots && base.robots && typeof base.robots === 'object' && typeof over.robots === 'object') {
    out.robots = { ...(base.robots as object), ...(over.robots as object) } as Metadata['robots'];
  }
  return out;
}

/** The admin SEO block minus a title/description still equal to its default, so base tags built from that default render unchanged. */
export function seoOverrides(seo: SeoFields | undefined, defaults: SeoFields): SeoFields {
  const out: SeoFields = { ...(seo ?? {}) };
  if (out.title === defaults.title) delete out.title;
  if (out.description === defaults.description) delete out.description;
  return out;
}

/** Refresh known published defaults while honoring distinct editor-authored metadata. */
export function listingMetadata(
  base: Metadata,
  seo: SeoFields | undefined,
  defaults: { title: string; description: string },
  legacy: { titles?: string[]; descriptions?: string[] } = {},
): Metadata {
  const title = (value?: string) => value && !legacy.titles?.includes(value) ? value : undefined;
  const description = (value?: string) => value && !legacy.descriptions?.includes(value) ? value : undefined;
  const resolvedTitle = title(seo?.title) || defaults.title;
  const resolvedDescription = description(seo?.description) || defaults.description;

  return overlaySeo(base, {
    ...seo,
    title: resolvedTitle,
    description: resolvedDescription,
    og: {
      ...seo?.og,
      title: title(seo?.og?.title) || resolvedTitle,
      description: description(seo?.og?.description) || resolvedDescription,
    },
    twitter: {
      ...seo?.twitter,
      title: title(seo?.twitter?.title) || resolvedTitle,
      description: description(seo?.twitter?.description) || resolvedDescription,
    },
  });
}
