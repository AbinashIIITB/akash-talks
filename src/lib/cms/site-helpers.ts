// Pure helpers shared by server and client code that renders site-wide content.

/** Replaces {name} tokens in `template` with values from `vars` (unknown tokens are left as-is). */
export function fillTemplate(template: string, vars: Record<string, string | number | undefined>): string {
  return String(template ?? '').replace(/\{(\w+)\}/g, (m, k: string) => {
    const v = vars[k];
    return v === undefined ? m : String(v);
  });
}

/** https://wa.me/<digits> link built from the company `whatsapp` number. */
export function whatsappUrl(company: { whatsapp?: string } | undefined): string {
  return `https://wa.me/${company?.whatsapp ?? ''}`;
}

/** tel: link built from the company `callNumber`. */
export function telHref(company: { callNumber?: string } | undefined): string {
  return `tel:${company?.callNumber ?? ''}`;
}

const DEFAULT_PHONE_DIGITS = '919874878782';
const DEFAULT_PHONE_LABEL = '+91 98748 78782';

/**
 * Page docs (admissions, thank-you) carry the default company number inside tel:/wa.me links and labels.
 * When the admin changes the main phone (site.company.phones[0]), every spot that still holds the default
 * number follows it; spots the admin set to some other number are left alone.
 */
export function followCompanyPhone<T>(doc: T, mainPhone: string | undefined): T {
  const digits = String(mainPhone ?? '').replace(/\D/g, '');
  if (!digits || digits === DEFAULT_PHONE_DIGITS) return doc;
  const full = digits.length === 10 ? `91${digits}` : digits;
  const local = full.slice(-10);
  const label = `+${full.slice(0, full.length - 10)} ${local.slice(0, 5)} ${local.slice(5)}`;
  const walk = (v: unknown): unknown => {
    if (typeof v === 'string') return v.split(DEFAULT_PHONE_LABEL).join(label).split(DEFAULT_PHONE_DIGITS).join(full);
    if (Array.isArray(v)) return v.map(walk);
    if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, walk(x)]));
    return v;
  };
  return walk(doc) as T;
}
