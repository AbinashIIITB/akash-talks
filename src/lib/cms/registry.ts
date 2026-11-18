// Registry of every editable content document (one file per key in src/content/cms/).
import type { ContentDefinition } from './types';
import { definition as site } from '@/content/cms/site';
import { definition as navbar } from '@/content/cms/navbar';
import { definition as footer } from '@/content/cms/footer';
import { definition as floating } from '@/content/cms/floating';
import { definition as forms } from '@/content/cms/forms';
import { definition as home } from '@/content/cms/home';
import { definition as testimonials } from '@/content/cms/testimonials';
import { definition as about } from '@/content/cms/about';
import { definition as contact } from '@/content/cms/contact';
import { definition as privacyPolicy } from '@/content/cms/privacy-policy';
import { definition as terms } from '@/content/cms/terms';
import { definition as editorialPolicy } from '@/content/cms/editorial-policy';
import { definition as sourcesPage } from '@/content/cms/sources-page';
import { definition as sitemapPage } from '@/content/cms/sitemap-page';
import { definition as thankYou } from '@/content/cms/thank-you';
import { definition as notFound } from '@/content/cms/not-found';
import { definition as admissions } from '@/content/cms/admissions';
import { definition as blogIndex } from '@/content/cms/blog-index';
import { definition as guidesIndex } from '@/content/cms/guides-index';
import { definition as budgetTool } from '@/content/cms/budget-tool';
import { definition as collegesIndex } from '@/content/cms/colleges-index';
import { definition as examsIndex } from '@/content/cms/exams-index';
import { definition as collegePage } from '@/content/cms/college-page';
import { definition as medicalCollegePage } from '@/content/cms/medical-college-page';
import { definition as examPage } from '@/content/cms/exam-page';
import { definition as articlePage } from '@/content/cms/article-page';
import { definition as ogImage } from '@/content/cms/og-image';
import { definition as contentEngine } from '@/content/cms/content-engine';

export const CONTENT_DEFINITIONS: ContentDefinition[] = [
  site,
  navbar,
  footer,
  floating,
  forms,
  home,
  testimonials,
  about,
  contact,
  privacyPolicy,
  terms,
  editorialPolicy,
  sourcesPage,
  sitemapPage,
  thankYou,
  notFound,
  admissions,
  blogIndex,
  guidesIndex,
  budgetTool,
  collegesIndex,
  examsIndex,
  collegePage,
  medicalCollegePage,
  examPage,
  articlePage,
  ogImage,
  contentEngine,
];

const BY_KEY = new Map(CONTENT_DEFINITIONS.map((d) => [d.key, d]));

export function getDefinition(key: string): ContentDefinition | undefined {
  return BY_KEY.get(key);
}
