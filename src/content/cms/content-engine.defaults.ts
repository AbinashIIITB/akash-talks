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
    { label: 'IEM B.Tech fee 2027 (Akash Talks quote)', value: 'Rs 10,05,000 for 4 years; hostel and mess extra', note: 'Owner ops note, Oct 2026' },
    { label: 'IEM B.Tech fee on college admissions page', value: 'Rs 9,45,000', note: 'Older figure still shown by the college; show both' },
    { label: 'IEM BBA / BCA fee (admissions table)', value: 'Rs 4,90,000', note: '2026 table, confirm 2027 invoice' },
    { label: 'IEM BBA LLB fee (admissions table)', value: 'Rs 5,10,000 for the 5-year programme', note: '2026 table' },
    { label: 'IEM BHM fee (admissions table)', value: 'Rs 4,10,000', note: '2026 table' },
    { label: 'IEM MCA fee (admissions table)', value: 'Rs 3,00,000 over four semesters', note: '2026 table' },
    { label: 'IEM MBA fee (admissions table)', value: 'Rs 7,00,000; CAT or MAT accepted', note: '2026 table' },
    { label: 'IEM M.Tech fee (admissions table)', value: 'Rs 3,02,000', note: '2026 table' },
    { label: 'IEMJEE / IEMCET 2027 calendar', value: 'Not published yet. Last known application window: 8 December 2025 to 30 May 2026', note: 'Say dates are not out yet' },
    { label: 'Which exam for which course', value: 'IEMJEE is the B.Tech exam for Salt Lake, New Town and Jaipur. IEMCET is for the other courses.' },
    { label: 'Campuses', value: 'IEM Salt Lake (MAKAUT-affiliated); New Town sits under UEM Kolkata; Jaipur sits under UEM Jaipur' },
    { label: 'Akash Talks contact', value: 'Sector V, Salt Lake, Kolkata; phone/WhatsApp +91 98748 78782' },
  ] as EngineFact[],
  /** Phrases that make an article fail the checks. */
  bannedPhrases: ['guaranteed admission', 'guaranteed seat', '100% placement', '100% admission', 'official website of IEM', 'we are IEM'],
};

export type ContentEngineSettings = typeof contentEngineDefaults;
