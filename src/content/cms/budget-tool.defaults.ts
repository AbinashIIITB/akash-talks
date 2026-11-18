// Pure data + types (no server imports) so the client BudgetPlanner can use them.
import type { SeoFields } from '@/lib/cms/types';
import { programmeFees } from '@/lib/budget';

export interface BudgetFee { name: string; total: number; years: number }

export interface BudgetLabels {
  /** {name} {years} */
  programmeLabel: string;
  programmeOption: string;
  programmeHelp: string;
  monthlyLabel: string;
  monthlyHelp: string;
  extraLabel: string;
  extraHelp: string;
  depositLabel: string;
  depositHelp: string;
  resetLabel: string;
  totalHeading: string;
  feeRefLabel: string;
  /** {months} */
  livingLabel: string;
  otherLabel: string;
  depositsLabel: string;
  costLabel: string;
  disclaimer: string;
  fees: BudgetFee[];
}

export interface BudgetToolContent extends BudgetLabels {
  title: string;
  deck: string;
  /** Supports [label](href) links; include the "Checked" date here. */
  bottomNote: string;
  seo: SeoFields;
}

export const budgetLabelDefaults: BudgetLabels = {
  programmeLabel: 'Programme reference',
  programmeOption: '{name} — {years} years',
  programmeHelp: 'Uses the official UEM Kolkata 2026 table. Confirm campus, programme and next-batch fees in writing.',
  monthlyLabel: 'Monthly living costs (₹)',
  monthlyHelp: 'Enter your own hostel/rent, mess, utilities and local transport estimate. Starts at zero until you supply a quotation.',
  extraLabel: 'Other nonrefundable costs per year (₹)',
  extraHelp: 'Travel, examination charges and equipment not already included in your fee letter.',
  depositLabel: 'Refundable deposits, paid once (₹)',
  depositHelp: 'Counted in cash needed, separately from nonrefundable cost.',
  resetLabel: 'Reset planner',
  totalHeading: 'Estimated cash needed',
  feeRefLabel: 'Published fee reference',
  livingLabel: 'Living costs, {months} months',
  otherLabel: 'Other costs',
  depositsLabel: 'Refundable deposits',
  costLabel: 'Cost excluding refundable deposits',
  disclaimer: 'Planning estimate, not a quotation. Uses 12 months per year and no inflation or scholarships. Avoid adding a booking amount again if it is credited toward tuition. A zero living-cost input means those costs are missing.',
  fees: programmeFees.map((f) => ({ ...f })),
};

export const budgetToolDefaults: BudgetToolContent = {
  ...budgetLabelDefaults,
  title: 'Plan beyond the tuition fee.',
  deck: 'Build a complete college budget from a published fee reference and your own living-cost quotations.',
  bottomNote: 'Fee reference: [official UEM Kolkata 2026 admission table](https://uem.edu.in/uem-kolkata/admissions/). Checked 26 October 2026. [Read the scope and exclusions](/uem/kolkata/fees).',
  seo: {},
};
