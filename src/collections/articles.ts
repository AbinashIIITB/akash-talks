import type { CollectionDefinition } from '@/lib/cms/records-types';
import { ARTICLE_CATEGORIES, ARTICLE_PATH_RE, type ArticleRecord } from '@/lib/cms/record-shapes';
import { articles as bundledArticles, sources as bundledSources } from '@/lib/content';
import { ISO_DATE_RE, area, date, faqList, group, isBlank, list, seoSection, select, strings, text } from './_fields';

let cache: ArticleRecord[] | null = null;

/** Bundled articles in the admin shape: table rows become `{ cells }` objects (the form edits objects, not nested arrays). */
function bundled(): ArticleRecord[] {
  if (!cache) {
    cache = bundledArticles.map((a) => ({
      ...a,
      sections: a.sections.map((s) => {
        const section = s as { heading: string; paragraphs: string[]; bullets?: string[]; table?: { columns: string[]; rows: string[][] } };
        return {
          ...section,
          ...(section.table ? { table: { columns: section.table.columns, rows: section.table.rows.map((cells) => ({ cells })) } } : {}),
        };
      }),
    })) as ArticleRecord[];
  }
  return cache;
}

const KNOWN_SOURCE_KEYS = new Set(Object.keys(bundledSources));

export const collection: CollectionDefinition<ArticleRecord> = {
  key: 'articles',
  title: 'Articles, guides & blog',
  singular: 'article',
  idField: 'path',
  sections: [
    {
      id: 'basics',
      title: 'Basics',
      description:
        'The path is the URL. Use /guides/<slug> or /blog/<slug> for new pages, or /iem/<slug> and /uem/<slug> for campus pages. Lowercase letters, numbers and hyphens only.',
      fields: [
        text('path', 'Path (URL)', { placeholder: '/guides/my-new-guide' }),
        text('title', 'Title (H1)'),
        area('description', 'Description (meta description and cards)'),
        select('category', 'Category', [...ARTICLE_CATEGORIES], { help: '"Blog" puts the page under Blog; every other category is a guide.' }),
        text('author', 'Author / byline'),
        date('published', 'Published'),
        date('updated', 'Updated'),
        area('summary', 'Summary (the intro line under the title)'),
      ],
    },
    {
      id: 'body',
      title: 'Sections',
      description: 'Each section has a heading, paragraphs, optional bullets and an optional table. At least three sections are required.',
      fields: [
        list(
          'sections',
          'Sections',
          [
            text('heading', 'Heading'),
            strings('paragraphs', 'Paragraphs'),
            strings('bullets', 'Bullets (optional)'),
            group(
              'table',
              'Table (optional)',
              [strings('columns', 'Column headings'), list('rows', 'Rows', [strings('cells', 'Cells (first cell is the row heading)')], 'row')],
              { help: 'Leave empty for no table.' },
            ),
          ],
          'section',
          'heading',
        ),
      ],
    },
    {
      id: 'links',
      title: 'Sources, FAQs & related reading',
      fields: [
        strings('sources', 'Source keys', { help: 'Keys from the Sources collection (for example "exam", "iem"). They render in "Official sources and verification".' }),
        faqList(),
        strings('related', 'Related article paths', { help: 'Paths such as /guides/direct-admission, shown under "Continue your research".' }),
      ],
    },
    seoSection,
  ],
  bundled,
  blank: () => ({
    path: '/guides/',
    title: '',
    description: '',
    category: 'Admissions',
    published: new Date().toISOString().slice(0, 10),
    updated: new Date().toISOString().slice(0, 10),
    author: 'Akash Talks Editorial Team',
    summary: '',
    sections: [
      { heading: '', paragraphs: [''] },
      { heading: '', paragraphs: [''] },
      { heading: '', paragraphs: [''] },
    ],
    sources: [],
    faqs: [],
    related: [],
  }),
  publicPath: (r) => r.path || null,
  titleOf: (r) => r.title || r.path || '',
  subtitleOf: (r) => [r.category, r.path].filter(Boolean).join(' · '),
  validate: (r) => {
    const errors: Record<string, string> = {};
    if (isBlank(r.path) || !ARTICLE_PATH_RE.test(r.path)) {
      errors.path = 'Path must start with /iem, /uem, /guides or /blog and use only lowercase letters, numbers and hyphens, for example /guides/my-guide.';
    } else if (/^\/(guides|blog)(\/|$)/.test(r.path) && !/^\/(guides|blog)\/[a-z0-9-]+$/.test(r.path)) {
      errors.path = 'Guides and blog posts take exactly one segment after the section, for example /guides/my-guide.';
    }
    if (isBlank(r.title)) errors.title = 'Title is required.';
    if (isBlank(r.description)) errors.description = 'Description is required.';
    if (isBlank(r.summary)) errors.summary = 'Summary is required.';
    if (isBlank(r.author)) errors.author = 'Author is required.';
    if (!(ARTICLE_CATEGORIES as readonly string[]).includes(r.category)) errors.category = 'Choose a category.';
    if (isBlank(r.published) || !ISO_DATE_RE.test(r.published)) errors.published = 'Use a date.';
    if (isBlank(r.updated) || !ISO_DATE_RE.test(r.updated)) errors.updated = 'Use a date.';
    else if (!isBlank(r.published) && r.updated < r.published) errors.updated = 'Updated cannot be earlier than published.';
    const sections = Array.isArray(r.sections) ? r.sections : [];
    if (sections.length < 3) {
      errors.sections = 'Add at least three sections.';
    } else {
      const bad = sections.findIndex(
        (s) => isBlank(s?.heading) || !Array.isArray(s.paragraphs) || s.paragraphs.length === 0 || s.paragraphs.some((p) => isBlank(p)),
      );
      if (bad >= 0) errors.sections = `Section ${bad + 1} needs a heading and at least one non-empty paragraph (no blank paragraphs).`;
      else {
        const headings = sections.map((s) => s.heading.trim());
        if (new Set(headings).size !== headings.length) errors.sections = 'Section headings must be unique within an article.';
      }
    }
    const keys = Array.isArray(r.sources) ? r.sources : [];
    // Keys of sources added in the admin cannot be checked here (the record alone is all we get); the page skips unknown keys.
    const badKey = keys.find((k) => isBlank(k) || (!KNOWN_SOURCE_KEYS.has(k) && !/^[a-z0-9][a-z0-9-]*$/.test(k)));
    if (badKey !== undefined) errors.sources = `"${badKey}" is not a valid source key.`;
    const related = Array.isArray(r.related) ? r.related : [];
    const badRel = related.find((p) => !ARTICLE_PATH_RE.test(p) || p === r.path);
    if (badRel !== undefined) errors.related = `"${badRel}" is not a valid related path (and an article cannot relate to itself).`;
    return errors;
  },
};
