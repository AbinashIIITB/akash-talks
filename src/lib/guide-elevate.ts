// Shared, source-conscious context for IEM and UEM guides.
import type { Article } from '@/lib/content';

export interface GuideFaq {
  question: string;
  answer: string;
}

export interface GuideContext {
  relevant: boolean;
  isIemjee: boolean;
  isIemcet: boolean;
  isDirectAdmission: boolean;
  isFees: boolean;
  isSaltLake: boolean;
  isNewtown: boolean;
  isUem: boolean;
  examBadge: string;
  campusBadge: string;
  routeBadge: string;
  contextTitle: string;
  contextText: string;
  faqs: GuideFaq[];
}

export function getGuideContext(item: Pick<Article, 'path' | 'title' | 'category' | 'faqs'>): GuideContext {
  const p = item.path.toLowerCase();
  const t = item.title.toLowerCase();
  const c = (item.category ?? '').toLowerCase();

  const relevant = /^\/(iem|uem)(\/|$)/.test(p) || /\b(iem|uem|iemjee|iemcet)\b/.test(t);
  const isIemjee = p.includes('iemjee') || t.includes('iemjee') || (relevant && /^(maths|physics|chemistry) preparation$/.test(c));
  const isIemcet = p.includes('iemcet') || t.includes('iemcet') || (relevant && /^(computing|aptitude) preparation$/.test(c));
  const isDirectAdmission = p.includes('direct') || p.includes('management-quota') || t.includes('direct admission');
  const isFees = p.includes('fees') || t.includes('fees') || p.includes('budget');
  const isSaltLake = p.includes('salt-lake') || t.includes('salt lake');
  const isNewtown = p.includes('new-town') || p.includes('newtown') || t.includes('newtown') || t.includes('new town');
  const isUem = p.startsWith('/uem') || t.includes('uem');

  const examBadge = isIemjee ? 'IEMJEE 2027 B.Tech' : isIemcet ? 'IEMCET 2027' : 'IEM & UEM admission guides';
  const campusBadge = isSaltLake
    ? 'IEM Salt Lake (Sector V)'
    : isNewtown
      ? 'UEM Kolkata (New Town)'
      : 'Kolkata campuses';
  const routeBadge = isIemjee ? 'B.Tech route: IEMJEE' : isIemcet ? 'Other programmes: IEMCET' : 'Check current official requirements';

  let contextTitle = 'Institute of Engineering & Management (IEM) and UEM Kolkata';
  let contextText = 'Use this independent guide alongside current official notices. IEM Salt Lake and UEM Kolkata New Town are distinct institutions and campus locations; confirm the institution, programme and campus shown on the official application or offer.';

  if (isIemjee) {
    contextTitle = 'IEMJEE 2027 for B.Tech admission';
    contextText = 'IEM identifies IEMJEE as its B.Tech entrance examination for IEM and UEM. Check the official portal for the latest syllabus, exam mode, date, venue and application instructions; this guide does not claim chapter weightage or predict cutoffs.';
  } else if (isIemcet) {
    contextTitle = 'IEMCET 2027 for other programmes';
    contextText = 'The IEM-UEM group directs non-B.Tech applicants to IEMCET. Confirm the current programme list, exam details and eligibility on the official portal before applying.';
  } else if (isDirectAdmission) {
    contextTitle = 'IEM direct admission: verify the official route';
    contextText = 'The official sources reviewed for this guide do not confirm a guaranteed direct or management-quota seat. Ask IEM or UEM admissions to confirm the valid route, eligibility, campus, branch, fees and written offer for your case.';
  } else if (isFees) {
    contextTitle = 'IEM and UEM fees: verify the current written schedule';
    contextText = 'Published fee tables may differ by institution, course, campus and intake. Confirm the full amount, additional charges, hostel costs and refund terms in writing before paying.';
  }

  // Exam, eligibility, cutoff, fee and admission answers must be sourced in the article itself.
  return { relevant, isIemjee, isIemcet, isDirectAdmission, isFees, isSaltLake, isNewtown, isUem, examBadge, campusBadge, routeBadge, contextTitle, contextText, faqs: item.faqs ?? [] };
}
