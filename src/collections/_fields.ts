// Small schema builders + shared validators for the record collections (pure: importable from admin client components).
import type { Field, SchemaSection } from '@/lib/cms/types';

type Extra = { help?: string; placeholder?: string };
const x = (e?: Extra) => ({ ...(e?.help ? { help: e.help } : {}), ...(e?.placeholder ? { placeholder: e.placeholder } : {}) });

export const text = (key: string, label: string, e?: Extra): Field => ({ key, label, type: 'text', ...x(e) });
export const area = (key: string, label: string, e?: Extra): Field => ({ key, label, type: 'textarea', ...x(e) });
export const url = (key: string, label: string, e?: Extra): Field => ({ key, label, type: 'url', ...x(e) });
export const image = (key: string, label: string, e?: Extra): Field => ({ key, label, type: 'image', ...x(e) });
export const num = (key: string, label: string, e?: Extra): Field => ({ key, label, type: 'number', ...x(e) });
export const date = (key: string, label: string, e?: Extra): Field => ({ key, label, type: 'date', ...x(e) });
export const strings = (key: string, label: string, e?: Extra): Field => ({ key, label, type: 'stringList', ...x(e) });
export const select = (key: string, label: string, options: string[], e?: Extra): Field => ({
  key,
  label,
  type: 'select',
  options: options.map((o) => ({ label: o, value: o })),
  ...x(e),
});
export const group = (key: string, label: string, fields: Field[], e?: Extra): Field => ({ key, label, type: 'group', fields, ...x(e) });
export const list = (key: string, label: string, fields: Field[], itemLabel: string, titleKey?: string, e?: Extra): Field => ({
  key,
  label,
  type: 'list',
  fields,
  itemLabel,
  ...(titleKey ? { titleKey } : {}),
  ...x(e),
});

export const labelValueList = (key: string, label: string, itemLabel = 'row'): Field =>
  list(key, label, [text('label', 'Label'), text('value', 'Value')], itemLabel, 'label');

export const faqList = (key = 'faqs', label = 'FAQs'): Field =>
  list(key, label, [text('question', 'Question'), area('answer', 'Answer')], 'question', 'question');

/** Per-record SEO overrides (anything left blank keeps today's computed tags). */
export const seoSection: SchemaSection = {
  id: 'seo',
  title: 'SEO & social',
  description: 'Leave blank to keep the current title, description, canonical, Open Graph and JSON-LD. Only fields you fill in replace today’s values.',
  fields: [{ key: 'seo', label: 'Search & social tags', type: 'seo' }],
};

export const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export const isBlank = (v: unknown): boolean => typeof v !== 'string' || v.trim() === '';
export const str = (v: unknown): string => (typeof v === 'string' ? v : '');
