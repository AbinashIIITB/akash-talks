import type { ContentDefinition, SeoFields } from '@/lib/cms/types';
import { LISTING_META, listingSeo } from './page-seo';

export interface SourcesPageContent {
  title: string;
  deck: string;
  /** Closing note; supports [label](/path) links. */
  bottomNote: string;
  seo: SeoFields;
}

const defaults: SourcesPageContent = {
  title: 'Follow the information to its source.',
  deck: 'Official documents behind our IEM and UEM guides. Checked 26 October 2026; each source has a specific scope.',
  bottomNote: 'Source inclusion does not establish a partnership or endorsement. [Read our editorial policy.](/editorial-policy)',
  seo: listingSeo(LISTING_META.sources),
};

export const definition: ContentDefinition<SourcesPageContent> = {
  key: 'sources-page',
  title: 'Sources page',
  group: 'Pages',
  previewPath: '/sources',
  sections: [
    { id: 'hero', title: 'Heading', description: 'The list of sources itself is managed under Sources (records).', fields: [
      { key: 'title', label: 'Page title (H1)', type: 'text' },
      { key: 'deck', label: 'Intro line (includes the "Checked" date)', type: 'textarea' },
      { key: 'bottomNote', label: 'Note below the list', type: 'textarea' },
    ] },
    { id: 'seo', title: 'SEO', fields: [{ key: 'seo', label: 'SEO', type: 'seo' }] },
  ],
  defaults,
};
