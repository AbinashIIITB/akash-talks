// Registry of record collections (pure: no Supabase/next imports).
import type { CollectionDefinition, CollectionKey } from '@/lib/cms/records-types';
import { collection as colleges } from './colleges';
import { collection as medicalColleges } from './medical-colleges';
import { collection as exams } from './exams';
import { collection as articles } from './articles';
import { collection as sources } from './sources';

export const COLLECTIONS: CollectionDefinition[] = [
  colleges,
  medicalColleges,
  exams,
  articles,
  sources,
];

export function getCollectionDef(id: string): CollectionDefinition | undefined {
  return COLLECTIONS.find((def) => def.key === (id as CollectionKey));
}
