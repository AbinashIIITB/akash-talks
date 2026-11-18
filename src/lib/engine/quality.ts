// Automatic quality gate for engine articles. Pure (no imports) so tests can load it directly.
// An article that fails a "hold" check is saved as a draft for a human instead of being published.

export interface DraftArticle {
  title: string;
  description: string;
  summary: string;
  sections: { heading: string; paragraphs: string[]; bullets?: string[] }[];
  faqs: { question: string; answer: string }[];
}

export interface QualityResult {
  ok: boolean;
  /** Reasons the article was held (empty when ok). */
  problems: string[];
  words: number;
  /** Highest text similarity to an existing article (0–1). */
  similarity: number;
}

export const MIN_WORDS = 900;
export const MAX_SIMILARITY = 0.45;

export function articleText(a: DraftArticle): string {
  return [
    a.title,
    a.summary,
    ...a.sections.flatMap((s) => [s.heading, ...s.paragraphs, ...(s.bullets ?? [])]),
    ...a.faqs.flatMap((f) => [f.question, f.answer]),
  ].join('\n');
}

export const wordCount = (t: string) => (t.match(/[A-Za-z0-9₹][\w'’.,-]*/g) ?? []).length;

// ---------------------------------------------------------------- numbers that must come from the facts table

const MONTHS = 'jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec';

/** Rupee amounts in a text, normalised to whole rupees ("Rs 10,05,000", "₹9.45 lakh", "4.9 lakhs"). */
export function rupeeAmounts(text: string): number[] {
  const out: number[] = [];
  const re = /(?:rs\.?|inr|₹)\s*([\d,]+(?:\.\d+)?)\s*(lakhs?|lacs?|l\b|crores?|cr\b)?|([\d]+(?:\.\d+)?)\s*(lakhs?|lacs?|crores?)\b/gi;
  for (const m of text.matchAll(re)) {
    const raw = (m[1] ?? m[3] ?? '').replace(/,/g, '');
    const unit = (m[2] ?? m[4] ?? '').toLowerCase();
    let n = Number(raw);
    if (!Number.isFinite(n)) continue;
    if (/^(lakh|lac|l)/.test(unit)) n *= 100000;
    else if (/^(crore|cr)/.test(unit)) n *= 10000000;
    if (n >= 1000) out.push(Math.round(n));
  }
  return out;
}

/** Calendar dates with a year ("8 December 2025", "May 30, 2026"), as "YYYY-M-D". */
export function calendarDates(text: string): string[] {
  const out: string[] = [];
  const monthNames = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
  const idx = (m: string) => {
    const norm = m.toLowerCase().startsWith('sept') ? 'sep' : m.toLowerCase().slice(0, 3);
    return monthNames.indexOf(norm) + 1;
  };
  const a = new RegExp(`\\b(\\d{1,2})(?:st|nd|rd|th)?\\s+(${MONTHS})[a-z]*,?\\s+(20\\d\\d)\\b`, 'gi');
  const b = new RegExp(`\\b(${MONTHS})[a-z]*\\s+(\\d{1,2})(?:st|nd|rd|th)?,?\\s+(20\\d\\d)\\b`, 'gi');
  for (const m of text.matchAll(a)) out.push(`${m[3]}-${idx(m[2])}-${Number(m[1])}`);
  for (const m of text.matchAll(b)) out.push(`${m[3]}-${idx(m[1])}-${Number(m[2])}`);
  return out;
}

/** Ranks / cutoffs stated as numbers ("rank 12,000", "cutoff of 45000"). None are published, so any is held. */
export function rankClaims(text: string): string[] {
  return [...text.matchAll(/\b(?:rank|cut-?off|closing rank)s?\s+(?:of\s+|around\s+|below\s+|under\s+|up to\s+|till\s+)?([\d,]{3,})/gi)].map((m) => m[0]);
}

/** Salary packages ("12 LPA", "4.5 lakh per annum" is covered by rupeeAmounts). */
export function packageClaims(text: string): string[] {
  return [...text.matchAll(/\b(\d+(?:\.\d+)?)\s*LPA\b/gi)].map((m) => String(Number(m[1])));
}

// ---------------------------------------------------------------- similarity

function shingles(text: string, n = 5): Set<string> {
  const w = text.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(Boolean);
  const out = new Set<string>();
  for (let i = 0; i + n <= w.length; i++) out.add(w.slice(i, i + n).join(' '));
  return out;
}

export function similarity(a: Set<string>, b: Set<string>): number {
  if (!a.size || !b.size) return 0;
  let inter = 0;
  const [small, big] = a.size < b.size ? [a, b] : [b, a];
  for (const s of small) if (big.has(s)) inter++;
  return inter / (a.size + b.size - inter);
}

export const shingleSet = shingles;

// ---------------------------------------------------------------- the gate

export function checkArticle(
  a: DraftArticle,
  opts: { factsText: string; bannedPhrases: string[]; existing: Set<string>[] },
): QualityResult {
  const problems: string[] = [];
  const text = articleText(a);
  const words = wordCount(text);
  const lower = text.toLowerCase();

  if (words < MIN_WORDS) problems.push(`Too short: ${words} words (minimum ${MIN_WORDS}).`);
  if (a.sections.length < 4) problems.push('Needs at least 4 sections.');
  if (a.faqs.length < 3) problems.push('Needs at least 3 FAQs.');
  if (!a.title || a.title.length > 70) problems.push('Title missing or longer than 70 characters.');
  if (!a.description || a.description.length > 165) problems.push('Description missing or longer than 165 characters.');
  const headings = a.sections.map((s) => s.heading.trim().toLowerCase());
  if (new Set(headings).size !== headings.length) problems.push('Duplicate section headings.');

  for (const p of opts.bannedPhrases) if (p && lower.includes(p.toLowerCase())) problems.push(`Contains blocked phrase "${p}".`);

  const allowedAmounts = new Set(rupeeAmounts(opts.factsText));
  const badAmounts = [...new Set(rupeeAmounts(text))].filter((n) => !allowedAmounts.has(n));
  if (badAmounts.length) problems.push(`Fee amounts not in the facts table: ${badAmounts.map((n) => `Rs ${n.toLocaleString('en-IN')}`).join(', ')}.`);

  const allowedDates = new Set(calendarDates(opts.factsText));
  const badDates = [...new Set(calendarDates(text))].filter((d) => !allowedDates.has(d));
  if (badDates.length) problems.push(`Dates not in the facts table: ${badDates.join(', ')}.`);

  const allowedLpa = new Set(packageClaims(opts.factsText));
  const badLpa = [...new Set(packageClaims(text))].filter((x) => !allowedLpa.has(x));
  if (badLpa.length) problems.push(`Salary packages not in the facts table: ${badLpa.join(', ')} LPA.`);

  const ranks = rankClaims(text);
  if (ranks.length) problems.push(`States ranks/cutoffs that are not published: ${ranks.slice(0, 3).join('; ')}.`);

  const mine = shingles(text);
  let maxSim = 0;
  for (const other of opts.existing) maxSim = Math.max(maxSim, similarity(mine, other));
  if (maxSim > MAX_SIMILARITY) problems.push(`Too similar to an existing article (${Math.round(maxSim * 100)}% overlap).`);

  return { ok: problems.length === 0, problems, words, similarity: Math.round(maxSim * 100) / 100 };
}

/** URL slug from a title: lowercase, hyphens, max ~70 chars at a word boundary. */
export function slugify(title: string): string {
  const s = title
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  if (s.length <= 70) return s;
  return s.slice(0, 70).replace(/-[^-]*$/, '');
}
