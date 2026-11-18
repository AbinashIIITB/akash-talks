import type { ContentDefinition } from '@/lib/cms/types';
import { contentEngineDefaults } from './content-engine.defaults';
import { area, bool, list, num, strings, text } from './p2a-helpers';

export const definition: ContentDefinition = {
  key: 'content-engine',
  title: 'Content engine (auto articles)',
  group: 'Site',
  previewPath: null,
  sections: [
    {
      id: 'schedule',
      title: 'Schedule',
      description: 'The engine writes and publishes articles from the topic queue (Admin → Content engine). Publish here to apply changes.',
      fields: [
        bool('enabled', 'Engine on', 'Off = nothing is written or published.'),
        num('perDay', 'Articles per day (maximum)'),
        num('perRun', 'Articles per run', 'Keep at 1 on the free Vercel plan (60-second limit per run; runs happen every 30 minutes).'),
        text('author', 'Byline on articles'),
        area('instructions', 'Extra instructions for the writer'),
      ],
    },
    {
      id: 'facts',
      title: 'Facts the articles may quote',
      description:
        'Fees, dates and other numbers an article states must match one of these. An article quoting any other fee or date is held back instead of published. Keep these current.',
      fields: [list('facts', 'Facts', [text('label', 'What'), area('value', 'Value (exact wording)'), text('note', 'Note (source / date)')], 'fact', 'label')],
    },
    {
      id: 'safety',
      title: 'Blocked phrases',
      fields: [strings('bannedPhrases', 'Articles containing any of these are held back')],
    },
  ],
  defaults: contentEngineDefaults,
};
