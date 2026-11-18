import type { CollectionDefinition } from '@/lib/cms/records-types';
import type { SourceRecord } from '@/lib/cms/record-shapes';
import { sources as bundledSources } from '@/lib/content';
import { area, isBlank, text, url } from './_fields';

export const collection: CollectionDefinition<SourceRecord> = {
  key: 'sources',
  title: 'Sources',
  singular: 'source',
  idField: 'key',
  sections: [
    {
      id: 'source',
      title: 'Source',
      description: 'Official sources cited by guides and shown in the "Official sources and verification" list.',
      fields: [
        text('key', 'Key', { help: 'Short lowercase id that articles refer to, for example "exam". Do not change it after articles use it.' }),
        text('title', 'Title'),
        url('url', 'Link', { help: 'Full https:// link to the official page.' }),
        area('scope', 'Scope note', { help: 'What this source supports (shown under the link).' }),
      ],
    },
  ],
  bundled: () => Object.entries(bundledSources as Record<string, Omit<SourceRecord, 'key'>>).map(([key, value]) => ({ key, ...value })),
  blank: () => ({ key: '', title: '', url: 'https://', scope: '' }),
  publicPath: () => null,
  titleOf: (r) => r.title || r.key || '',
  subtitleOf: (r) => r.key || '',
  validate: (r) => {
    const errors: Record<string, string> = {};
    if (isBlank(r.key) || !/^[a-z0-9][a-z0-9-]*$/.test(r.key)) errors.key = 'Use lowercase letters, numbers and hyphens.';
    if (isBlank(r.title)) errors.title = 'Title is required.';
    if (isBlank(r.url) || !/^https:\/\/\S+$/i.test(r.url)) errors.url = 'Use a full https:// link.';
    if (isBlank(r.scope)) errors.scope = 'Add a short scope note.';
    return errors;
  },
};
