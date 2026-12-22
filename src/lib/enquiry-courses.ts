export const enquiryCourses = [
  'B.Tech',
  'BBA',
  'BCA',
  'MCA',
  'MBA',
  'Medical',
  'Others',
] as const;

export type EnquiryCourse = (typeof enquiryCourses)[number];

/** Returns the canonical course when it is one of the shared enquiry options. */
export function validateEnquiryCourse(value: unknown): EnquiryCourse | null {
  if (typeof value !== 'string') return null;
  const course = value.trim();
  return (enquiryCourses as readonly string[]).includes(course) ? course as EnquiryCourse : null;
}

export const isEnquiryCourse = (value: unknown): value is EnquiryCourse =>
  validateEnquiryCourse(value) !== null;

function safeMessage(value: unknown): string {
  return typeof value === 'string'
    ? value.replace(/\r\n?/g, '\n').replace(/[\u0000-\u0008\u000b-\u001f\u007f]+/g, '').trim().slice(0, 2000)
    : '';
}

export type EnquiryPayload = {
  course: unknown;
  exam?: unknown;
  message?: unknown;
};

/** Formats the CRM-facing fields while retaining a safe exam/message description. */
export function formatEnquiryPayload(input: EnquiryPayload) {
  const course = validateEnquiryCourse(input.course);
  if (!course) return null;

  const exam = safeMessage(input.exam);
  const message = safeMessage(input.message);
  const details = [`Course: ${course}`];
  if (exam) details.push(`Exam: ${exam}`);
  if (message) details.push(message);

  return {
    course,
    leadType: exam ? 'Exam Counselling' : `${course} Counselling`,
    message: details.join('\n').slice(0, 2000),
  } as const;
}
