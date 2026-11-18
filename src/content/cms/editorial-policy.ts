import type { ContentDefinition, SeoFields } from '@/lib/cms/types';
import { LISTING_META, listingSeo } from './page-seo';

export interface EditorialPolicyContent {
  title: string;
  deck: string;
  /** Each section: heading plus paragraphs. Paragraphs support [label](/path) links. */
  sections: { heading: string; paragraphs: string[] }[];
  seo: SeoFields;
}

const defaults: EditorialPolicyContent = {
  title: 'Our information should help you check the offer.',
  deck: 'Akash Talks is an independent information and counselling publisher. We are not IEM, UEM or their official examination authority.',
  sections: [
    { heading: 'Sources before claims', paragraphs: ['Our admission guides link to the institution, exam authority, regulator or institutional report that owns the information. We label historical cycles, undated sources and facts requiring confirmation. Review dates describe our editorial check, not the date a university issued a notice.'] },
    { heading: 'Authorship and review', paragraphs: ['The Akash Talks Editorial Team is the collective publishing byline. It does not imply an individual academic credential, university employment or independent accreditation. These guides were researched and assembled with software assistance and checked against linked primary sources. No named expert review or first-hand campus interview is claimed.'] },
    { heading: 'When sources disagree', paragraphs: ['We identify the conflict and preserve the source’s programme, year and campus scope. We do not resolve an eligibility or fee discrepancy by guessing. Ask the institution for a dated written clarification before an admission decision.'] },
    { heading: 'What we do not guarantee', paragraphs: ['An independent enquiry does not guarantee a seat, scholarship, result, salary or visa. Applications, eligibility, offers, payments and refunds follow the official institution’s process. Verify any claimed admission-office authority through the official examination portal.'] },
    { heading: 'Commercial context', paragraphs: ['This website offers independent admission counselling and contains counselling enquiry links. Those links are service calls to action. The guides do not establish a formal partnership or authorisation from a college. Confirm any service scope and charges separately from institutional fees.'] },
    { heading: 'Corrections and updates', paragraphs: ['[Send the affected page URL and the original official notice](/contact) when a statement is outdated or incorrect. Material changes should update the article’s review date, structured data and sitemap entry together. We avoid changing dates merely to make old information look fresh.'] },
    { heading: 'Publishing standards', paragraphs: ['We publish pages for distinct student decisions. Spelling variants, cities without original local information and arbitrary rank bands do not merit separate indexed pages. New material needs a useful outcome, checked sources and clear limits.', '[Browse our source register](/sources) or [explore the guide library](/guides).'] },
  ],
  seo: listingSeo(LISTING_META.editorialPolicy),
};

export const definition: ContentDefinition<EditorialPolicyContent> = {
  key: 'editorial-policy',
  title: 'Editorial policy',
  group: 'Pages',
  previewPath: '/editorial-policy',
  sections: [
    { id: 'hero', title: 'Heading', fields: [
      { key: 'title', label: 'Page title (H1)', type: 'text' },
      { key: 'deck', label: 'Intro line', type: 'textarea' },
    ] },
    { id: 'sections', title: 'Sections', description: 'Paragraphs may contain links written as [label](/path) or [label](https://…).', fields: [
      { key: 'sections', label: 'Sections', type: 'list', itemLabel: 'section', titleKey: 'heading', fields: [
        { key: 'heading', label: 'Heading', type: 'text' },
        { key: 'paragraphs', label: 'Paragraphs', type: 'stringList' },
      ] },
    ] },
    { id: 'seo', title: 'SEO', fields: [{ key: 'seo', label: 'SEO', type: 'seo' }] },
  ],
  defaults,
};
