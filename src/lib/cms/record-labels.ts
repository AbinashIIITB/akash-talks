// Helpers for the record-page template documents (college-page, medical-college-page, exam-page, article-page).
// Pure: used by the content definitions (admin schema + defaults) and by the public pages.
import type { Field } from './types';

/** One editable template text: [key, admin label, default value, optional field type]. */
export type LabelRow = readonly [key: string, label: string, value: string, type?: 'text' | 'textarea' | 'image' | 'icon' | 'url'];

export function labelDefaults<T extends Record<string, string>>(rows: readonly LabelRow[]): T {
  return Object.fromEntries(rows.map(([key, , value]) => [key, value])) as T;
}

export function labelFields(rows: readonly LabelRow[]): Field[] {
  return rows.map(([key, label, , type]) => ({ key, label, type: type ?? 'text' }) as Field);
}

/** Replaces {name}-style placeholders. Unknown placeholders are left as written. */
export function fill(template: string | undefined, vars: Record<string, string | number>): string {
  return String(template ?? '').replace(/\{(\w+)\}/g, (match, key: string) => (key in vars ? String(vars[key]) : match));
}
