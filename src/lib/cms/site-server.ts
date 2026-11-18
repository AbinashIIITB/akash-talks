// Server-only helpers that turn the `site` content document into Next metadata and JSON-LD.
// Kept out of src/lib/seo.ts so that file stays pure. With default content the output is identical
// to the previous hardcoded layout.tsx / seo.ts / robots.ts.
import type { Metadata, MetadataRoute } from 'next';
import { getContent } from './content';
import type { SiteContent } from '@/content/cms/site.defaults';

export function getSiteContent(): Promise<SiteContent> {
  return getContent<SiteContent>('site');
}

const clean = (s: unknown): string => (typeof s === 'string' ? s : '');

export function buildRootMetadata(site: SiteContent): Metadata {
  const { seo, meta, analytics } = site;
  const title = clean(seo.title);
  const description = clean(seo.description);
  const index = seo.robots?.index ?? true;
  const follow = seo.robots?.follow ?? true;
  const ogImage = clean(seo.og?.image);
  const twImage = clean(seo.twitter?.image);
  const bing = clean(analytics.bingSiteVerification);
  const google = clean(analytics.googleSiteVerification);

  return {
    metadataBase: new URL(site.url),
    title: { default: title, template: meta.titleTemplate },
    description,
    keywords: (seo.keywords ?? []).filter((k) => typeof k === 'string' && k.trim() !== ''),
    authors: [{ name: meta.authorName }],
    creator: meta.creator,
    publisher: meta.publisher,
    robots: {
      index,
      follow,
      googleBot: { index, follow, 'max-video-preview': -1, 'max-image-preview': 'large', 'max-snippet': -1 },
    },
    openGraph: {
      type: seo.og?.type === 'article' ? 'article' : 'website',
      locale: meta.ogLocale,
      url: site.url,
      siteName: site.name,
      title: clean(seo.og?.title) || title,
      description: clean(seo.og?.description) || description,
      images: ogImage ? [{ url: ogImage, width: meta.ogImageWidth, height: meta.ogImageHeight, alt: meta.ogImageAlt }] : [],
    },
    twitter: {
      card: seo.twitter?.card === 'summary' ? 'summary' : 'summary_large_image',
      title: clean(seo.twitter?.title) || title,
      description: clean(seo.twitter?.description) || description,
      images: twImage ? [twImage] : [],
    },
    verification: {
      ...(google ? { google } : {}),
      ...(bing ? { other: { 'msvalidate.01': bing } } : {}),
    },
    alternates: { canonical: clean(seo.canonical) || site.url },
    category: meta.category,
    other: { 'application-name': meta.applicationName },
  };
}

export function buildOrganizationJsonLd(site: SiteContent) {
  const o = site.organization;
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${site.url}/#organization`,
    name: site.name,
    url: site.url,
    logo: o.logo,
    description: o.description,
    address: {
      '@type': 'PostalAddress',
      streetAddress: o.streetAddress,
      addressLocality: o.addressLocality,
      addressRegion: o.addressRegion,
      postalCode: o.postalCode,
      addressCountry: o.addressCountry,
    },
    geo: { '@type': 'GeoCoordinates', latitude: o.latitude, longitude: o.longitude },
    telephone: o.telephones,
    email: o.email,
    contactPoint: o.contactPoints.map((c) => ({
      '@type': 'ContactPoint',
      telephone: c.telephone,
      contactType: c.contactType,
      areaServed: c.areaServed,
      availableLanguage: c.languages,
    })),
    areaServed: o.areaServed,
    sameAs: o.sameAs,
  };
}

export function buildWebsiteJsonLd(site: SiteContent) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${site.url}/#website`,
    name: site.name,
    url: site.url,
    inLanguage: site.organization.websiteLanguage,
  };
}

export function buildRobots(site: SiteContent): MetadataRoute.Robots {
  const must = ['/api/', '/admin/'];
  return {
    rules: site.robots.rules.map((r) => {
      const disallow = [...(r.disallow ?? [])];
      for (const p of must) if (!disallow.includes(p)) disallow.push(p);
      const allow = r.allow ?? [];
      return { userAgent: r.userAgent, allow: allow.length === 1 ? allow[0] : allow, disallow };
    }),
    sitemap: site.robots.sitemap,
    host: site.robots.host,
  };
}
