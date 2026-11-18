import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const read = (file) => JSON.parse(readFileSync(new URL(`../${file}`, import.meta.url), 'utf8'));
const catalogue = read('src/content/admissions.json');
const courseRecords = read('docs/course-expansion.json');
const courseArticles = Array.isArray(courseRecords) ? courseRecords : courseRecords.articles;
assert.equal(courseArticles.length, 198);
const slugify = (value) => value.normalize('NFKD').replace(/[’']/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const rows = readFileSync(new URL('./content/study-units.txt', import.meta.url), 'utf8').split('\n').filter(line => line && !line.startsWith('#')).map(line => {
 const [subject, title, concept, rule, question, answer, practiceQuestion, practiceAnswer, error] = line.split('~');
 assert(error, title);
 return { subject, title, concept, rule, question, answer, practiceQuestion, practiceAnswer, error, slug: slugify(title) };
});
assert.equal(rows.length, 183);
const prefix = (u) => u.subject === 'Computing' ? 'iemcet-computing' : u.subject === 'Aptitude' ? 'iemcet-aptitude' : `iemjee-${u.subject.toLowerCase()}`;
const pathFor = (u, mode) => `/guides/${prefix(u)}-${u.slug}-${mode}`;
const modes = ['concepts', 'worked-example', 'practice', 'mistakes'];
const subjects = {
 Maths: { label: 'IEMJEE Maths preparation', sources: ['jee','nta-syllabus','ncert'], model: 'Write the domain, any nonzero-denominator conditions and the exact quantity requested. A correct algebraic manipulation must still respect those restrictions. Exact fractions and symbols are preferable until a decimal approximation is specifically useful.', check: 'Substitute a candidate result into the original statement where possible. Inspect sign, endpoint inclusion and whether a real or complex answer is requested. The simplified expression and the original expression can have different domains even when their nearby values agree.', practice: 'Attempt each question on paper before reading its answer. Keep exact fractions and surds, note any restriction beside the step that needs it, and mark a question correct only when both the method and the final form match.', fix: 'Most algebra and calculus slips come from a step that silently changes the domain, drops a sign or divides by an expression that can be zero. Rewrite the failing line, state the restriction it needs and recheck the result by substitution.' },
 Physics: { label: 'IEMJEE Physics preparation', sources: ['jee','nta-syllabus','ncert'], model: 'Draw or describe the physical system first. Choose axes, record what remains constant and convert inputs into compatible units. An ideal-model result is only as applicable as its assumptions; frictionless, constant-acceleration and point-source conditions are substantive restrictions.', check: 'Check dimensions, direction and limiting behaviour. Ask whether the answer should increase or decrease when an input changes. A dimensional check is necessary in many calculations but cannot certify an omitted dimensionless coefficient or an inappropriate physical model.', practice: 'Write the known quantities with units and a sign convention before solving. Count an answer as correct only when its magnitude, unit and direction are all right; a correct number with the wrong unit or sign still needs rework.', fix: 'Physics errors usually start in the model rather than the arithmetic: an unstated sign convention, a quantity treated as constant when it varies, or mixed units. Redraw the system, list the assumptions and repeat the calculation from the corrected model.' },
 Chemistry: { label: 'IEMJEE Chemistry preparation', sources: ['jee','nta-syllabus','ncert'], model: 'Identify the species, reaction conditions and model before manipulating numbers. Balance atoms and charges where relevant. Keep amount, mass, concentration and activity conventions separate; specify when an ideal concentration approximation replaces a more exact thermodynamic description.', check: 'Check atom and charge bookkeeping, units, signs and the identity of the species to which a statement applies. For an organic transformation, retain the substrate and conditions. A familiar reagent or periodic trend is not enough to prove every proposed product or comparison.', practice: 'Balance atoms and charges before calculating, and keep moles, mass and concentration on separate labelled lines. Count an answer as correct only when the species, the units and the stated conditions all match.', fix: 'Chemistry mistakes often come from applying a trend or reagent rule outside its conditions, or from losing track of charge, stoichiometry or units. Name the species and conditions again, rebalance and redo the calculation one quantity at a time.' },
 Computing: { label: 'IEMCET computing preparation', sources: ['cet','jeca','gate-cs-2027'], model: 'State the representation and computational model: indexing convention, bit width, data-structure operations, graph assumptions, language rules or protocol service. Follow the operation sequence explicitly. A result under one model is not automatically valid under a different representation.', check: 'Trace a small example and a boundary case. Distinguish correctness from complexity, a necessary condition from a sufficient one, and declared constraints from coincidences in sample data. Check whether the question asks for an exact count, a bound or a qualitative property.', practice: 'Trace each question by hand on a small input before checking the answer. Note the indexing convention, bit width or data-structure rule you assumed, and count an answer as correct only when the trace and the final value agree.', fix: 'Computing errors usually come from an off-by-one boundary, a mismatched representation or a rule borrowed from a different model. Re-trace the smallest failing input, write the convention down explicitly and test one boundary case.' },
 Aptitude: { label: 'IEMCET BBA/BCA aptitude preparation', sources: ['cet','gate-ga'], model: 'Translate the wording into a clearly defined task before calculating or selecting an option. In arithmetic, identify the reference base and time period. In English, use the complete sentence or passage and preserve its intended meaning rather than relying on a single keyword.', check: 'Return to the wording and test the proposed answer. Check the base of a percentage, the weights in an average and the units in a rate. For language tasks, verify agreement and context without adding facts the passage never supplies.', practice: 'Translate each question into a clearly defined task before calculating. Write down the reference base for any percentage or ratio, and treat an answer as correct only when you can justify it from the wording itself.', fix: 'Aptitude slips usually come from the wrong base for a percentage, an unweighted average or a word read out of context. Reread the full question, restate what is being asked and test your answer against the original wording.' },
};
catalogue.sources['nta-syllabus'] = { title: 'NTA — explicitly labelled JEE Main 2026 syllabus', url: 'https://cdnbbsr.s3waas.gov.in/s3f8e59f4b2fe7c5705bf878bbd494ccdf/uploads/2025/10/202510311323551056.pdf', scope: 'Historical PCM syllabus reference. Lessons and exercises are independently authored, not official IEMJEE papers or verified 2027 paper predictions.' };
catalogue.sources.ncert = { title: 'NCERT — official textbook catalogue', url: 'https://ncert.nic.in/textbook.php', scope: 'Primary textbook reference for checking school-level concepts. This directory does not certify the independent lesson or establish IEM examination weightage.' };
catalogue.sources['gate-cs-2027'] = { title: 'IIT Madras — GATE 2027 Computer Science syllabus', url: 'https://gate2027.iitm.ac.in/static/doc/GATE2027_Syllabus/CS_GATE2027_Syllabus.pdf', scope: 'Current GATE CS topic reference; IEMCET adoption of every 2027 revision is not asserted. MCA eligibility and programme paper instructions remain separate.' };
catalogue.sources['gate-ga'] = { title: 'IIT Guwahati — GATE 2026 General Aptitude syllabus', url: 'https://gate2026.iitg.ac.in/doc/GATE2026_Syllabus/GA_2026_Syllabus.pdf', scope: 'General transferable aptitude topic reference, not an official detailed IEMCET BBA/BCA blueprint.' };
const s = (heading, ...paragraphs) => ({ heading, paragraphs });
const properNouns = new Set(['Kirchhoff', 'Newton', 'Faraday', 'Coulomb', 'Bernoulli', 'Bayes', 'Boolean', 'Gibbs', 'Karnaugh-map', 'Le', 'De']);
const inSentence = (title) => { const first = title.split(' ')[0]; return properNouns.has(first) || /[A-Z]/.test(first.slice(1)) ? title : title[0].toLowerCase() + title.slice(1); };
const lead = (text, n = 1) => text.match(/[^.]+\./g).slice(0, n).join('').trim();
const fit = (limit, ...options) => options.find(o => o.length <= limit) ?? options.at(-1);
const examFor = (u) => u.subject === 'Computing' || u.subject === 'Aptitude' ? 'IEMCET' : 'IEMJEE';
// Each variant does one job and draws on a different slice of the unit, so siblings share little text.
// A neighbouring unit (prev/next in the same subject) supplies the second problem, mixed-review question or related trap.
const variants = {
 concepts: (u, { prev }, subject) => ({
  title: fit(60, `${u.title}: Concepts for ${examFor(u)}`, `${u.title}: ${examFor(u)} Concepts`, `${u.title}: Concepts`),
  description: fit(155, `${u.title} explained for ${examFor(u)} preparation: ${u.concept}`, `${u.title} explained for ${examFor(u)} preparation: the core idea, the rule to remember and how to set up a problem.`, `${u.title} explained: the core idea and the rule to remember.`),
  summary: `The idea behind ${inSentence(u.title)}, the rule to remember and how to set up a problem before calculating.`,
  sections: [
   s(`What ${inSentence(u.title)} means`, u.concept),
   s('The rule to remember', u.rule),
   s('Setting up a problem', lead(subject.model, 2)),
   s(`Related topic: ${inSentence(prev.title)}`, prev.concept),
  ],
  link: pathFor(prev, 'concepts'),
 }),
 'worked-example': (u, neighbours, subject) => ({
  title: fit(60, `${u.title}: Worked Examples for ${examFor(u)}`, `${u.title}: Worked Examples`, `${u.title}: Examples`),
  description: fit(155, `Step-by-step worked examples on ${inSentence(u.title)} for ${examFor(u)} preparation, with the rule used, full solutions and a final check.`, `Step-by-step worked examples on ${inSentence(u.title)}, with full solutions.`, `Worked examples on ${inSentence(u.title)}.`),
  summary: `Two fully solved problems on ${inSentence(u.title)}: a direct application of the rule and a follow-up on the same setup.`,
  sections: [
   s('Problem 1', u.question),
   s('Solution to problem 1', `Rule used: ${u.rule}`, u.answer),
   s('Problem 2: follow-up on the same setup', u.practiceQuestion),
   s('Solution to problem 2', u.practiceAnswer),
   s('Check the answers', lead(subject.check, 2)),
  ],
  link: pathFor(neighbours.next, 'worked-example'),
 }),
 practice: (u, { prev, next }, subject) => ({
  title: fit(60, `${u.title}: ${examFor(u)} Practice Questions`, `${u.title}: Practice Questions`, `${u.title}: Practice Q&A`),
  description: fit(155, `${u.title} practice questions with answers for ${examFor(u)} preparation, graded from recall to mixed review with related topics.`, `${u.title} practice questions with answers, graded from recall to mixed review.`, `${u.title} practice questions with answers.`),
  summary: `A graded question set with answers: recall and meaning of ${inSentence(u.title)}, then mixed review with ${inSentence(prev.title)} and ${inSentence(next.title)}.`,
  sections: [
   s('How to work through this set', lead(subject.practice)),
   s('Level 1: recall', `Q1. State the rule for ${inSentence(u.title)}.`, `Answer: ${u.rule}`),
   s('Level 2: meaning', `Q2. In one sentence, what does ${inSentence(u.title)} describe?`, `Answer: ${u.concept}`),
   s(`Level 3: mixed review with ${inSentence(prev.title)}`, `Q3. ${prev.question}`, `Answer: ${prev.answer}`),
   s(`Level 4: mixed review with ${inSentence(next.title)}`, `Q4. ${next.question}`, `Answer: ${next.answer}`),
  ],
  link: pathFor(next, 'practice'),
 }),
 mistakes: (u, { next }, subject) => ({
  title: fit(60, `${u.title}: Common Mistakes & Fixes`, `${u.title}: Common Mistakes`, `${u.title}: Mistakes`),
  description: fit(155, `Common ${inSentence(u.title)} mistake in ${examFor(u)} preparation: ${u.error}`, `Common ${inSentence(u.title)} mistakes in ${examFor(u)} preparation, why they happen and how to fix them.`, `Common ${inSentence(u.title)} mistakes and how to fix them.`),
  summary: `The ${inSentence(u.title)} mistake to watch for, the rule to check it against and how to correct it.`,
  sections: [
   s('The mistake', u.error),
   s('The rule to check against', u.rule),
   s('How to fix it', subject.fix.match(/[^.]+\./g)[1].trim()),
   s(`A related trap: ${inSentence(next.title)}`, next.error),
  ],
  link: pathFor(next, 'mistakes'),
 }),
};
const generated = new Map();
for (const u of rows) {
 const subject = subjects[u.subject];
 const peers = rows.filter(other => other.subject === u.subject);
 const at = peers.indexOf(u);
 const neighbours = { prev: peers[(at - 1 + peers.length) % peers.length], next: peers[(at + 1) % peers.length] };
 const hubs = examFor(u) === 'IEMCET' ? ['/iem/exams/iemcet', '/iem/exams/iemjee'] : ['/iem/exams/iemjee'];
 for (const mode of modes) {
  const { link, ...page } = variants[mode](u, neighbours, subject);
  assert(page.title.length <= 60, page.title);
  assert(page.description.length <= 155 && page.description.endsWith('.'), page.description);
  generated.set(pathFor(u, mode), { path: pathFor(u, mode), ...page, category: `${u.subject} preparation`, published: '2026-10-26', updated: '2026-11-18', author: 'Akash Talks Editorial Team', sources: subject.sources, faqs: [], related: [...modes.filter(m => m !== mode).map(m => pathFor(u, m)), link, '/guides/official-practice-resources', ...hubs] });
 }
}
assert.equal(generated.size, 732);
// Replace records in place: catalogue order, every other record and every path stay exactly as they were.
const courseByPath = new Map(courseArticles.map(c => [c.path, c]));
const isPreparation = (a) => a.category.endsWith(' preparation');
assert.deepEqual(new Set(catalogue.articles.filter(isPreparation).map(a => a.path)), new Set(generated.keys()), 'Preparation paths must not change');
const all = catalogue.articles.map(a => isPreparation(a) ? generated.get(a.path) : courseByPath.get(a.path) ?? a);
assert.equal(new Set(all.map(a => a.path)).size, all.length);
assert.equal(new Set(all.map(a => a.title)).size, all.length, 'Titles must be unique');
const paths = new Set(all.map(a => a.path));
for (const a of all) {
 assert(a.sections.length >= 3, a.path);
 assert(a.sources.every(key => catalogue.sources[key]), a.path);
 assert(a.related.every(p => paths.has(p)), a.path);
}
catalogue.articles = all;
writeFileSync(new URL('../src/content/admissions.json',import.meta.url), `${JSON.stringify(catalogue,null,2)}\n`);
writeFileSync(new URL('../output/expansion/inventory.json',import.meta.url), `${JSON.stringify({ total: all.length, preparationPages: generated.size, teachingUnits: rows.length, courseDecisionsAndComparisons: courseArticles.length, subjects: Object.fromEntries(Object.keys(subjects).map(key=>[key,rows.filter(u=>u.subject===key).length])) },null,2)}\n`);
console.log(`Expanded library: ${all.length} pages (${generated.size} preparation + ${courseArticles.length} course decisions/comparisons + ${all.length - generated.size - courseArticles.length} other).`);
