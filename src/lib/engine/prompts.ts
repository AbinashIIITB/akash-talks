// Prompts and response schemas for the article writer and the topic planner.
import type { Schema } from './gemini';
import type { ContentEngineSettings } from '@/content/cms/content-engine.defaults';

export interface TopicInput {
  topic: string;
  keyword: string | null;
  cluster: string | null;
  angle: string | null;
}

export const ARTICLE_SCHEMA: Schema = {
  type: 'OBJECT',
  properties: {
    title: { type: 'STRING', description: 'Search title, keyword first, max 60 characters' },
    description: { type: 'STRING', description: 'Meta description, one or two full sentences, max 155 characters' },
    summary: { type: 'STRING', description: 'Quick answer: 2-4 sentences that directly answer the search, shown under the title' },
    sections: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          heading: { type: 'STRING' },
          paragraphs: { type: 'ARRAY', items: { type: 'STRING' } },
          bullets: { type: 'ARRAY', items: { type: 'STRING' } },
        },
        required: ['heading', 'paragraphs'],
      },
    },
    faqs: {
      type: 'ARRAY',
      items: { type: 'OBJECT', properties: { question: { type: 'STRING' }, answer: { type: 'STRING' } }, required: ['question', 'answer'] },
    },
  },
  required: ['title', 'description', 'summary', 'sections', 'faqs'],
};

export const PLAN_SCHEMA: Schema = {
  type: 'OBJECT',
  properties: {
    topics: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          topic: { type: 'STRING', description: 'The specific question or task the article answers' },
          keyword: { type: 'STRING', description: 'The main phrase a student would type into Google' },
          angle: { type: 'STRING', description: 'Who it is for / what makes it different from similar articles' },
        },
        required: ['topic', 'keyword'],
      },
    },
  },
  required: ['topics'],
};

export function factsText(settings: ContentEngineSettings): string {
  return settings.facts.map((f) => `- ${f.label}: ${f.value}${f.note ? ` (${f.note})` : ''}`).join('\n');
}

export function articlePrompt(t: TopicInput, settings: ContentEngineSettings, related: { path: string; title: string }[]): string {
  return `You write admission guides for akashtalks.in.

TOPIC: ${t.topic}
MAIN SEARCH PHRASE: ${t.keyword || t.topic}
${t.angle ? `ANGLE: ${t.angle}\n` : ''}${t.cluster ? `CLUSTER: ${t.cluster}\n` : ''}
WHO WE ARE AND HOW TO WRITE
${settings.instructions}

FACTS YOU MAY USE (the only fees, dates and numbers you may state; copy them exactly):
${factsText(settings)}

STRICT RULES
- Never state any fee, date, cutoff, rank, seat count, package or percentage that is not in the facts above. If the reader needs it and it is not there, say you cannot confirm it and explain which official notice to check. Missing information here does not establish that a notice is unpublished. Never invent a source, quotation, link or date.
- Never claim guaranteed admission, guaranteed seats or placements. Never present Akash Talks as the college or as official.
- Answer the search directly in "summary" (2-4 sentences). Put the decision first. Avoid generic openings about the importance of education.
- Aim for 950-1,300 useful words. Never pad an answer to reach the target. 5-8 sections with specific, useful headings (not "Introduction" / "Conclusion"). Paragraphs of 2-4 sentences. Use bullets for steps and checklists.
- Walk through one clearly hypothetical student decision with two alternatives and a concrete next step for each. Never invent a testimonial, student result or institutional rule.
- Give readers something reusable such as a call checklist, document comparison or study routine. Keep general advice separate from official requirements.
- Include a short section with practical next steps, and one section that is specific to Kolkata / West Bengal students where relevant.
- 4-6 FAQs: the exact questions students type, each answered in 1-3 sentences.
- The title must contain the main search phrase near the start, max 60 characters, no site name.
- Do not copy wording from other sites. Write original, concrete guidance.
- Existing pages on the site (you may refer to these topics; do not repeat them):
${related.map((r) => `  - ${r.title} (${r.path})`).join('\n') || '  - none'}

Return JSON only, matching the schema.`;
}

export function planPrompt(cluster: string, count: number, keywords: string[], existingTitles: string[]): string {
  return `You plan articles for akashtalks.in, an independent admission counsellor in Kolkata helping students get into IEM (Institute of Engineering and Management, Salt Lake / New Town / Jaipur) and UEM (University of Engineering and Management, Kolkata / Jaipur).

Cluster: ${cluster}
Target search phrases: ${keywords.join(', ')}

Propose ${count} DISTINCT article topics for this cluster. Each must answer a different real question a Class 12 student or parent would search on Google (registration steps, documents, eligibility doubts, fee payment, branch choice, campus life, comparisons with other colleges, timelines, mistakes to avoid, rank-based choices explained without inventing cutoffs, etc.).
- No two topics may be variations of the same question. Avoid city-by-city or branch-by-branch templates that only swap one word.
- Prefer specific, high-intent questions ("Can I change branch after first year at IEM?") over generic ones.
- Do not duplicate these existing articles:
${existingTitles.slice(0, 300).map((t) => `  - ${t}`).join('\n')}

Return JSON only, matching the schema.`;
}

/** Starting clusters and the owner's keywords for each. */
export const CLUSTERS: Record<string, { label: string; keywords: string[]; category: string; root: '/guides' | '/blog' }> = {
  iemjee: { label: 'IEMJEE 2027 (B.Tech entrance)', keywords: ['IEMJEE 2027', 'IEMJEE registration', 'IEMJEE syllabus', 'IEMJEE counselling'], category: 'Exams', root: '/guides' },
  iemcet: { label: 'IEMCET 2027 (non-B.Tech courses)', keywords: ['IEMCET 2027', 'IEM CET exam', 'IEM BBA admission', 'IEM MBA admission'], category: 'Exams', root: '/guides' },
  'iem-admission': { label: 'IEM admission, direct admission, management quota', keywords: ['IEM direct admission', 'IEM management quota', 'IEM admission 2027', 'Institute of Engineering and Management admission'], category: 'Admissions', root: '/guides' },
  campuses: { label: 'IEM Salt Lake / New Town campus life', keywords: ['IEM Salt Lake', 'IEM New Town', 'IEM Newtown', 'IEM hostel'], category: 'Campuses', root: '/guides' },
  fees: { label: 'IEM / UEM fees, loans and scholarships', keywords: ['IEM fees', 'IEM fee structure', 'IEM scholarship', 'education loan IEM'], category: 'Fees', root: '/guides' },
  courses: { label: 'Branches and courses at IEM / UEM', keywords: ['IEM CSE', 'IEM AIML', 'IEM BCA', 'IEM BBA'], category: 'Courses', root: '/guides' },
  comparisons: { label: 'IEM / UEM compared with other colleges', keywords: ['IEM vs Heritage', 'IEM vs Techno India', 'IEM vs UEM', 'best private engineering college Kolkata'], category: 'Comparisons', root: '/guides' },
  uem: { label: 'UEM Kolkata (New Town) and UEM Jaipur', keywords: ['UEM', 'UEM Kolkata', 'UEM Newtown', 'UEM Jaipur admission'], category: 'Admissions', root: '/guides' },
  placements: { label: 'Placements and careers after IEM / UEM', keywords: ['IEM placements', 'IEM average package', 'UEM placements'], category: 'Placements', root: '/guides' },
  timeline: { label: '2027 admission season news and month-by-month advice', keywords: ['IEM admission 2027 dates', 'WBJEE 2027', 'admission timeline Kolkata 2027'], category: 'Blog', root: '/blog' },
};
