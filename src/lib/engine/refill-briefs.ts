export const AUTO_REVIEW_MARKER = '[auto-refill]';

// Reviewed editorial briefs; auto-refilled articles remain CMS drafts for owner review.
export const AUTO_REFILL_BRIEFS = ([
  ['IEM admission document checklist: how applicants can verify current requirements before applying', 'IEM admission documents'],
  ['IEM direct admission enquiry: what to ask before sharing documents or paying a fee', 'IEM direct admission enquiry'],
  ['IEM admission counselling checklist for comparing branches without relying on unverified cutoffs', 'IEM admission counselling'],
  ['IEM admission payment safety: how families can confirm official instructions and keep receipts', 'IEM admission fee payment'],
  ['IEM admission offer review: questions to resolve about campus, course and next steps', 'IEM admission offer'],
  ['IEMJEE mock test review: how to turn a mistake log into next week’s study plan', 'IEMJEE preparation'],
] as const).map(([topic, keyword]) => ({
  topic,
  keyword,
  cluster: topic.startsWith('IEMJEE') ? 'iemjee' : 'iem-admission',
  priority: 50,
  status: 'queued' as const,
  angle: `${AUTO_REVIEW_MARKER} Curated topic brief; resulting article must be reviewed before publication.`,
  notes: `${AUTO_REVIEW_MARKER} Curated topic brief; resulting article must be reviewed before publication.`,
}));
