import type { ContentDefinition } from '@/lib/cms/types';
import { budgetToolDefaults, type BudgetToolContent } from './budget-tool.defaults';
import { LISTING_META, listingSeo } from './page-seo';

export type { BudgetToolContent };

export const definition: ContentDefinition<BudgetToolContent> = {
  key: 'budget-tool',
  title: 'Admission budget tool',
  group: 'Pages',
  previewPath: '/tools/admission-budget',
  sections: [
    { id: 'hero', title: 'Heading and footer', fields: [
      { key: 'title', label: 'Page title (H1)', type: 'text' },
      { key: 'deck', label: 'Intro line', type: 'textarea' },
      { key: 'bottomNote', label: 'Bottom note (fee reference, "Checked" date, links)', type: 'textarea' },
    ] },
    { id: 'fees', title: 'Programme fee table', description: 'Drives the programme dropdown and the cost calculation.', fields: [
      { key: 'fees', label: 'Programmes', type: 'list', itemLabel: 'programme', titleKey: 'name', fields: [
        { key: 'name', label: 'Programme name', type: 'text' },
        { key: 'total', label: 'Total fee (₹)', type: 'number' },
        { key: 'years', label: 'Duration (years)', type: 'number' },
      ] },
    ] },
    { id: 'inputs', title: 'Input labels', fields: [
      { key: 'programmeLabel', label: 'Programme label', type: 'text' },
      { key: 'programmeOption', label: 'Dropdown option text', type: 'text', help: '{name} {years}' },
      { key: 'programmeHelp', label: 'Programme help text', type: 'textarea' },
      { key: 'monthlyLabel', label: 'Monthly living costs label', type: 'text' },
      { key: 'monthlyHelp', label: 'Monthly living costs help', type: 'textarea' },
      { key: 'extraLabel', label: 'Other costs label', type: 'text' },
      { key: 'extraHelp', label: 'Other costs help', type: 'textarea' },
      { key: 'depositLabel', label: 'Deposits label', type: 'text' },
      { key: 'depositHelp', label: 'Deposits help', type: 'textarea' },
      { key: 'resetLabel', label: 'Reset button', type: 'text' },
    ] },
    { id: 'result', title: 'Result panel', fields: [
      { key: 'totalHeading', label: 'Heading', type: 'text' },
      { key: 'feeRefLabel', label: 'Fee reference row', type: 'text' },
      { key: 'livingLabel', label: 'Living costs row', type: 'text', help: '{months}' },
      { key: 'otherLabel', label: 'Other costs row', type: 'text' },
      { key: 'depositsLabel', label: 'Deposits row', type: 'text' },
      { key: 'costLabel', label: 'Cost excluding deposits row', type: 'text' },
      { key: 'disclaimer', label: 'Disclaimer', type: 'textarea' },
    ] },
    { id: 'seo', title: 'SEO', fields: [{ key: 'seo', label: 'SEO', type: 'seo' }] },
  ],
  defaults: { ...budgetToolDefaults, seo: listingSeo(LISTING_META.budgetTool) },
};
