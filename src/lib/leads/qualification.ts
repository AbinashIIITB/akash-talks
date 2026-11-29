export const BTECH_QUALIFICATION_LABELS = {
  qualified: 'Qualified for IEM B.Tech counselling',
  wrong_fit: 'Outside the target course, intake or region',
  duplicate: 'Duplicate enquiry',
  unreachable: 'Unreachable',
  qa: 'QA or test enquiry',
} as const;

export type BTechQualification = keyof typeof BTECH_QUALIFICATION_LABELS;

export function isBTechQualification(value: unknown): value is BTechQualification {
  return typeof value === 'string' && Object.hasOwn(BTECH_QUALIFICATION_LABELS, value);
}
