// Settings for the automatic article writer (src/lib/engine). Edited in the admin under Website content → Content engine.
export interface EngineFact {
  label: string;
  value: string;
  note?: string;
}

export const contentEngineDefaults = {
  enabled: false,
  perDay: 30,
  perRun: 1,
  author: 'Akash Talks Editorial Team',
  /** Extra guidance added to every prompt (tone, things to always mention). */
  instructions:
    'Write for Class 12 students and parents in West Bengal deciding on IEM / UEM admission. Plain English, short paragraphs, concrete steps. ' +
    'Akash Talks is an independent admission counsellor in Sector V, Salt Lake, Kolkata, not the college. End with how a free counselling call helps, without pressure.',
  /** The ONLY numbers (fees, dates, cutoffs) an article may state. Anything else is held for review. */
  facts: [
    { label: 'IEM B.Tech tuition listed on the admissions page', value: 'Rs 9,45,000 total from the listed semester amounts: Rs 1,40,000 for semester 1 and Rs 1,15,000 each for semesters 2–8', note: 'Official IEM admissions page checked 26 Nov 2026; page does not state the fee applicability year. Confirm the current written schedule and additional charges with IEM before advising.' },
    { label: 'IEM BBA / BCA fee (admissions table)', value: 'Rs 4,90,000', note: '2026 table, confirm 2027 invoice' },
    { label: 'IEM BBA LLB fee (admissions table)', value: 'Rs 5,10,000 for the 5-year programme', note: '2026 table' },
    { label: 'IEM BHM fee (admissions table)', value: 'Rs 4,10,000', note: '2026 table' },
    { label: 'IEM MCA fee (admissions table)', value: 'Rs 3,00,000 over four semesters', note: '2026 table' },
    { label: 'IEM MBA fee (admissions table)', value: 'Rs 7,00,000; CAT or MAT accepted', note: '2026 table' },
    { label: 'IEM M.Tech fee (admissions table)', value: 'Rs 3,02,000', note: '2026 table' },
    { label: 'IEMJEE 2027 schedule', value: 'IEM currently lists an offline exam on 3 April 2027 from 11 am to 2 pm and also describes online slots, but its published online date range is internally inconsistent. Do not state an online application or exam deadline; direct applicants to confirm dates, mode, slot and venue on the official portal.', note: 'Official IEM IEMJEE 2027 page checked 26 Nov 2026; recheck before publication.' },
    { label: 'Which exam for which course', value: 'IEM identifies IEMJEE for B.Tech and IEMCET for non-B.Tech courses, while its admissions table lists CAT/MAT for MBA. Follow the current official criteria for the specific programme and do not generalize the exam route.' },
    { label: 'Campuses', value: 'IEM Salt Lake (MAKAUT-affiliated); New Town sits under UEM Kolkata; Jaipur sits under UEM Jaipur' },
    { label: 'Akash Talks contact', value: 'Sector V, Salt Lake, Kolkata; phone/WhatsApp +91 98748 78782' },
  ] as EngineFact[],
  /** Phrases that make an article fail the checks. */
  bannedPhrases: ['guaranteed admission', 'guaranteed seat', '100% placement', '100% admission', 'official website of IEM', 'we are IEM'],
};

export type ContentEngineSettings = typeof contentEngineDefaults;
