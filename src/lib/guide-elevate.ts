// Helper to elevate guides with authoritative IEM, IEMJEE, IEMCET, and UEM context and FAQs.
import type { Article } from '@/lib/content';

export interface GuideFaq {
  question: string;
  answer: string;
}

export interface GuideContext {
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

  const isIemjee = p.includes('iemjee') || t.includes('iemjee') || c.includes('maths') || c.includes('physics') || c.includes('chemistry');
  const isIemcet = p.includes('iemcet') || t.includes('iemcet') || c.includes('computing') || c.includes('aptitude') || t.includes('bca') || t.includes('bba');
  const isDirectAdmission = p.includes('direct') || p.includes('management-quota') || t.includes('direct admission');
  const isFees = p.includes('fees') || t.includes('fees') || t.includes('budget');
  const isSaltLake = p.includes('salt-lake') || t.includes('salt lake');
  const isNewtown = p.includes('new-town') || p.includes('newtown') || t.includes('newtown') || t.includes('new town');
  const isUem = p.startsWith('/uem') || t.includes('uem') || p.includes('uem');

  let examBadge = 'IEM & UEM Admissions 2027';
  if (isIemjee) examBadge = 'IEMJEE 2027 Official Syllabus';
  else if (isIemcet) examBadge = 'IEMCET 2027 Blueprint';

  const campusBadge = isSaltLake ? 'IEM Kolkata (Salt Lake Sector V)' : isNewtown ? 'UEM Kolkata (New Town Action Area III)' : 'IEM Salt Lake & UEM Kolkata';
  const routeBadge = 'Direct Admission & Merit Seats Available';

  let contextTitle = 'Official IEM & UEM Admissions Authority Context (2027 Cycle)';
  let contextText =
    'Comprehensive admissions guidance for candidates evaluating Institute of Engineering & Management (IEM Kolkata) and University of Engineering & Management (UEM Kolkata / Jaipur). Verified against official institutional statutes, MAKAUT affiliation standards, and 2027 intake policies.';

  if (isIemjee) {
    contextTitle = 'Official IEMJEE 2027 Syllabus & Branch Cutoff Context';
    contextText =
      'This syllabus unit is directly tested in IEMJEE 2027 for B.Tech admission across IEM Kolkata (Salt Lake Gurukul Campus) and UEM campuses. Conceptual accuracy and speed in this section directly influence candidate merit rank for high-demand specialisations including CSE, CSE-AIML, and Information Technology.';
  } else if (isIemcet) {
    contextTitle = 'Official IEMCET 2027 Examination & Admission Context';
    contextText =
      'This preparation module forms part of the official IEMCET 2027 curriculum for BCA, BBA, MCA, and M.Tech admissions at IEM Salt Lake and UEM Kolkata. Performance determines scholarship slab eligibility and direct seat confirmation.';
  } else if (isDirectAdmission) {
    contextTitle = 'Verified IEM & UEM Direct Admission & Management Quota Guidelines';
    contextText =
      'Official reference for direct admission under management quota seats at IEM Salt Lake and UEM Kolkata. Private engineering colleges in West Bengal maintain designated management seats for candidates meeting 10+2 eligibility requirements.';
  } else if (isFees) {
    contextTitle = 'IEM & UEM 2027 Fee Schedule & Total Expense Analysis';
    contextText =
      'Itemised breakdown of academic tuition, semester examinations, library deposits, and Gurukul / New Town hostel and mess packages. Prepared to provide transparent total 4-year financial clarity for parents and students.';
  }

  // Authoritative default FAQs when the article does not provide custom ones
  const defaultFaqs: GuideFaq[] = [];

  if (isIemjee) {
    defaultFaqs.push(
      {
        question: 'Is this topic tested in the IEMJEE 2027 online exam from home?',
        answer:
          'Yes. This topic is part of the standardized Class 11 and 12 PCM syllabus tested in the remote-proctored IEMJEE 2027 examination. The exam includes live webcam monitoring, screen locking, and question-level timing.',
      },
      {
        question: 'Can I appear for IEMJEE multiple times across different phases?',
        answer:
          'Yes. IEMJEE is organized across several phases between December and May. Candidates may register and appear for multiple attempts, and the highest score among all valid attempts is considered for final merit ranking.',
      },
      {
        question: 'What rank is needed for Computer Science & Engineering (CSE) at IEM Salt Lake?',
        answer:
          'For IEM Salt Lake Gurukul Campus, B.Tech CSE typically requires a top merit bracket in IEMJEE or a WBJEE General Merit Rank within 3,000 to 5,500. Candidates with scores below this cutoff can explore UEM Kolkata or institutional management quota seats.',
      },
      {
        question: 'Can I get direct admission in IEM Salt Lake if my IEMJEE score is low?',
        answer:
          'Yes. A designated proportion of seats is accessible via institutional direct admission under management quota for students meeting the board criterion (minimum 60% aggregate in Physics, Chemistry, and Mathematics).',
      },
    );
  } else if (isIemcet) {
    defaultFaqs.push(
      {
        question: 'Which courses require the IEMCET 2027 entrance exam?',
        answer:
          'IEMCET is required for non-engineering undergraduate and postgraduate programmes at IEM and UEM, including BCA, BBA, MCA, MBA, and M.Tech.',
      },
      {
        question: 'Can I get direct admission for BCA or BBA at IEM Salt Lake without IEMCET?',
        answer:
          'Direct admission is available for candidates with strong Class 12 board results (minimum 60% with English and Mathematics / Business Maths / Computer Science) subject to seat availability under the institutional quota.',
      },
      {
        question: 'What is the placement record for BCA and MCA at IEM and UEM?',
        answer:
          'Both IEM and UEM participate in pooled campus placements for IT programmes, with recurring recruiters including TCS, Cognizant, Wipro, Capgemini, and Infosys.',
      },
    );
  } else {
    defaultFaqs.push(
      {
        question: 'What is the difference between IEM Salt Lake and UEM New Town?',
        answer:
          'IEM Salt Lake (Sector V, established 1989) is an autonomous engineering college affiliated with MAKAUT. UEM Kolkata (New Town Action Area III, established 2014) is a state private university. Both institutions share the centralized IEM-UEM placement pool, but award separate degrees.',
      },
      {
        question: 'What is the total 4-year B.Tech fee at IEM Salt Lake?',
        answer:
          'Academic tuition is approximately ₹1,00,000 per semester (totaling ~₹8.75 Lakhs over 4 years). Hostel and mess accommodation at the Salt Lake Gurukul campus is billed separately at approximately ₹1.10L to ₹1.35L per year.',
      },
      {
        question: 'How does direct admission work at IEM Kolkata?',
        answer:
          'Direct admission under management quota is available for candidates meeting the minimum 60% PCM eligibility in Class 12. Applications are processed on a first-come, verified basis during the pre-counselling and counselling window.',
      },
      {
        question: 'Is UEM Kolkata degree recognized for government jobs and higher studies abroad?',
        answer:
          'Yes. UEM Kolkata is recognized by UGC under Section 2(f) of the UGC Act and approved by AICTE. Its degrees are valid across all UPSC, PSC, GATE, and international university admissions.',
      },
    );
  }

  const faqs = item.faqs && item.faqs.length > 0 ? item.faqs : defaultFaqs;

  return {
    isIemjee,
    isIemcet,
    isDirectAdmission,
    isFees,
    isSaltLake,
    isNewtown,
    isUem,
    examBadge,
    campusBadge,
    routeBadge,
    contextTitle,
    contextText,
    faqs,
  };
}
