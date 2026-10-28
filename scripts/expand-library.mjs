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
 Maths: { label: 'IEMJEE Maths preparation', sources: ['jee','nta-syllabus','ncert'], model: 'Write the domain, any nonzero-denominator conditions and the exact quantity requested. A correct algebraic manipulation must still respect those restrictions. Exact fractions and symbols are preferable until a decimal approximation is specifically useful.', check: 'Substitute a candidate result into the original statement where possible. Inspect sign, endpoint inclusion and whether a real or complex answer is requested. The simplified expression and the original expression can have different domains even when their nearby values agree.' },
 Physics: { label: 'IEMJEE Physics preparation', sources: ['jee','nta-syllabus','ncert'], model: 'Draw or describe the physical system first. Choose axes, record what remains constant and convert inputs into compatible units. An ideal-model result is only as applicable as its assumptions; frictionless, constant-acceleration and point-source conditions are substantive restrictions.', check: 'Check dimensions, direction and limiting behaviour. Ask whether the answer should increase or decrease when an input changes. A dimensional check is necessary in many calculations but cannot certify an omitted dimensionless coefficient or an inappropriate physical model.' },
 Chemistry: { label: 'IEMJEE Chemistry preparation', sources: ['jee','nta-syllabus','ncert'], model: 'Identify the species, reaction conditions and model before manipulating numbers. Balance atoms and charges where relevant. Keep amount, mass, concentration and activity conventions separate; specify when an ideal concentration approximation replaces a more exact thermodynamic description.', check: 'Check atom and charge bookkeeping, units, signs and the identity of the species to which a statement applies. For an organic transformation, retain the substrate and conditions. A familiar reagent or periodic trend is not enough to prove every proposed product or comparison.' },
 Computing: { label: 'IEMCET computing preparation', sources: ['cet','jeca','gate-cs-2027'], model: 'State the representation and computational model: indexing convention, bit width, data-structure operations, graph assumptions, language rules or protocol service. Follow the operation sequence explicitly. A result under one model is not automatically valid under a different representation.', check: 'Trace a small example and a boundary case. Distinguish correctness from complexity, a necessary condition from a sufficient one, and declared constraints from coincidences in sample data. Check whether the question asks for an exact count, a bound or a qualitative property.' },
 Aptitude: { label: 'IEMCET BBA/BCA aptitude preparation', sources: ['cet','gate-ga'], model: 'Translate the wording into a clearly defined task before calculating or selecting an option. In arithmetic, identify the reference base and time period. In English, use the complete sentence or passage and preserve its intended meaning rather than relying on a single keyword.', check: 'Return to the wording and test the proposed answer. Check the base of a percentage, the weights in an average and the units in a rate. For language tasks, verify agreement and context without adding facts the passage never supplies.' },
};
catalogue.sources['nta-syllabus'] = { title: 'NTA — explicitly labelled JEE Main 2026 syllabus', url: 'https://cdnbbsr.s3waas.gov.in/s3f8e59f4b2fe7c5705bf878bbd494ccdf/uploads/2025/10/202510311323551056.pdf', scope: 'Historical PCM syllabus reference. Lessons and exercises are independently authored, not official IEMJEE papers or verified 2027 paper predictions.' };
catalogue.sources.ncert = { title: 'NCERT — official textbook catalogue', url: 'https://ncert.nic.in/textbook.php', scope: 'Primary textbook reference for checking school-level concepts. This directory does not certify the independent lesson or establish IEM examination weightage.' };
catalogue.sources['gate-cs-2027'] = { title: 'IIT Madras — GATE 2027 Computer Science syllabus', url: 'https://gate2027.iitm.ac.in/static/doc/GATE2027_Syllabus/CS_GATE2027_Syllabus.pdf', scope: 'Current GATE CS topic reference; IEMCET adoption of every 2027 revision is not asserted. MCA eligibility and programme paper instructions remain separate.' };
catalogue.sources['gate-ga'] = { title: 'IIT Guwahati — GATE 2026 General Aptitude syllabus', url: 'https://gate2026.iitg.ac.in/doc/GATE2026_Syllabus/GA_2026_Syllabus.pdf', scope: 'General transferable aptitude topic reference, not an official detailed IEMCET BBA/BCA blueprint.' };
const s = (heading, ...paragraphs) => ({ heading, paragraphs });
const titleFor = { concepts: 'concept guide', 'worked-example': 'worked example and reasoning', practice: 'practice worksheet with answers', mistakes: 'error clinic and diagnostic check' };
const expanded = [];
for (const [index, u] of rows.entries()) {
 const subject = subjects[u.subject];
 const peers = rows.filter(other => other.subject === u.subject && other.slug !== u.slug);
 const peer = peers[index % peers.length];
 for (const mode of modes) {
  const title = `${subject.label}: ${u.title} — ${titleFor[mode]}`;
  const sections = mode === 'concepts' ? [
   s(`What ${u.title.toLowerCase()} means`, u.concept),
   s('The working rule', u.rule, 'Read each symbol or named operation in its stated context. Before using this rule, identify the input information and the output the question actually requests. A rule recalled from memory still needs its domain and assumptions.'),
   s('Set up a valid model', subject.model),
   s('Distinction to understand', u.error, 'Explain the distinction in your own words before moving to calculation. A useful explanation identifies which assumption or reference convention would have to change for a different answer to become appropriate.'),
   s('Check your understanding', `Without computing a new numerical case, explain why this statement is relevant: ${u.rule}`, subject.check),
   s('Continue with a deliberate learning sequence', 'The worked example shows one complete application. The worksheet provides a different question and a related-skill transfer task. The error clinic then asks you to diagnose a plausible wrong approach. These are separate learning activities; completion is not a prediction of an examination score.'),
  ] : mode === 'worked-example' ? [
   s('Problem to solve', u.question, 'Try the problem before reading the answer. Record the requested quantity, relevant information and any interpretation choices. Keep this original practice example separate from official examination questions or previous-year papers.'),
   s('Choose the governing principle', u.rule, u.concept),
   s('Worked answer', u.answer, 'The answer follows the stated model and the values in this question. Preserve exact expressions when given; if you use a numerical approximation, label it and keep sufficient precision until the final step.'),
   s('Audit the reasoning', subject.check, `A specific error to avoid here: ${u.error}`),
   s('Explain before repeating', 'Write a short explanation linking the governing principle to the answer rather than copying the final line. Identify one assumption and explain how violating it would make this method unreliable. Use the linked worksheet for a new task, then return to this example after a delay and solve it without the answer visible.'),
  ] : mode === 'practice' ? [
   s('How to use this worksheet', `This independent worksheet checks ${u.title.toLowerCase()} with a new problem, an explanation task and an interleaved related skill. It is not an official IEM question paper, a difficulty forecast or a prescribed timed examination.`, 'Write an attempt first, then compare your method with the visible answers. Record whether a miss came from interpretation, a missing concept, execution or a condition you overlooked.'),
   s('Question 1: apply the topic', u.practiceQuestion),
   s('Answer and checking point', u.practiceAnswer, subject.check),
   s('Question 2: diagnose an approach', `Explain why the following warning matters and identify the correction it calls for: ${u.error}`, `Model checkpoint: ${u.concept} Governing rule: ${u.rule}`),
   s(`Question 3: transfer to ${peer.title.toLowerCase()}`, peer.practiceQuestion, `Answer: ${peer.practiceAnswer}`, 'This is an interleaved related-skill task, not a claim that the two topics have identical methods. Explain which idea changes when switching from the main topic to this one.'),
   s('Review the attempt', 'Separate correct answers reached with a justified method from lucky guesses. Rework missed steps without looking at the answer, then use a fresh problem from an appropriate primary textbook or official paper. Do not use a small worksheet result as an admission cutoff, rank or readiness guarantee.'),
  ] : [
   s('The error pattern', u.error, 'An error clinic starts with the reason an approach fails, rather than memorising an exception in isolation. State the hidden assumption or changed definition that makes the mistaken approach tempting.'),
   s('Rebuild the correct model', u.concept, u.rule, subject.model),
   s('Diagnostic question', u.practiceQuestion, 'Before solving, write one sentence explaining how the error pattern above could affect this question. Then choose a method that keeps the correct definition, convention or model visible.'),
   s('Diagnostic answer', u.practiceAnswer, 'Compare the actual reasoning steps, not only the final value or chosen word. A correct final result obtained from inconsistent assumptions is not a dependable method for a different problem.'),
   s('Verification checklist', subject.check, 'Keep an error-log entry with the topic, the failed step, the corrected principle and a later reattempt. Track whether the same failure recurs. The purpose is to improve reasoning on this topic; the log is not a certificate of examination performance.'),
  ];
  expanded.push({ path: pathFor(u, mode), title, description: `Study ${u.title.toLowerCase()} through a ${titleFor[mode]} for ${u.subject === 'Computing' || u.subject === 'Aptitude' ? 'IEMCET-related' : 'IEMJEE'} preparation. Independent teaching material with source scope and related lessons.`, summary: `${u.concept} This ${titleFor[mode]} develops that specific skill using independently written teaching material.`, category: `${u.subject} preparation`, published: '2026-10-26', updated: '2026-10-26', author: 'Akash Talks Editorial Team', sections, sources: subject.sources, faqs: [], related: [...modes.filter(m => m !== mode).map(m => pathFor(u,m)), pathFor(peer,'concepts'), '/guides/official-practice-resources', u.subject === 'Computing' || u.subject === 'Aptitude' ? '/iem/exams/iemcet' : '/iem/exams/iemjee'] });
 }
}
const preserved = catalogue.articles.filter(a => !a.category.endsWith(' preparation') && !a.path.match(/\/guides\/(?:.+)-(?:qualification|fee-plan|campus-check|curriculum-check|career-evidence|pathway)-iem-uem$/) && !courseArticles.some(c => c.path === a.path));
const all = [...preserved, ...courseArticles, ...expanded];
assert.equal(preserved.length, 85, 'Preserve the original reviewed 85 records exactly once');
assert.equal(expanded.length, 732);
assert.equal(all.length, 1015);
assert.equal(new Set(all.map(a => a.path)).size, all.length);
const paths = new Set(all.map(a => a.path));
for (const a of all) {
 assert(a.sections.length >= 3, a.path);
 assert(a.sources.every(key => catalogue.sources[key]), a.path);
 assert(a.related.every(p => paths.has(p)), a.path);
}
catalogue.articles = all;
writeFileSync(new URL('../src/content/admissions.json',import.meta.url), `${JSON.stringify(catalogue,null,2)}\n`);
writeFileSync(new URL('../output/expansion/inventory.json',import.meta.url), `${JSON.stringify({ total: all.length, previous: preserved.length, courseDecisions: 120, engineeringComparisons: 78, preparationPages: expanded.length, teachingUnits: rows.length, subjects: Object.fromEntries(Object.keys(subjects).map(key=>[key,rows.filter(u=>u.subject===key).length])) },null,2)}\n`);
console.log(`Expanded library: ${all.length} pages (${expanded.length} preparation + ${courseArticles.length} course decisions/comparisons + ${preserved.length} existing).`);
