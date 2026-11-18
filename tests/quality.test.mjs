import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');

function loadTs(relPath) {
  const filePath = path.resolve(root, relPath);
  const content = fs.readFileSync(filePath, 'utf8');
  const { outputText } = ts.transpileModule(content, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const module = { exports: {} };
  new Function('module', 'exports', outputText)(module, module.exports);
  return module.exports;
}

const {
  rupeeAmounts,
  calendarDates,
  rankClaims,
  packageClaims,
  similarity,
  shingleSet,
  checkArticle,
  MIN_WORDS,
} = loadTs('src/lib/engine/quality.ts');

test('rupeeAmounts normalises Indian currency amounts to whole rupees', () => {
  const text = 'Fees are Rs 10,05,000 for B.Tech and ₹9.45 lakh at another campus. Hostel is 4.5 lakhs while deposit is ₹5000.';
  const amounts = rupeeAmounts(text);
  assert.ok(amounts.includes(1005000));
  assert.ok(amounts.includes(945000));
  assert.ok(amounts.includes(450000));
  assert.ok(amounts.includes(5000));
});

test('calendarDates parses standard dates with years', () => {
  const text = 'Exam starts on 8 December 2025 and ends on May 30, 2026.';
  const dates = calendarDates(text);
  assert.ok(dates.includes('2025-12-8'));
  assert.ok(dates.includes('2026-5-30'));
});

test('rankClaims and packageClaims identify unverified statements', () => {
  const text = 'Candidates with rank 12,000 or closing rank of 45,000 get average package 12 LPA.';
  const ranks = rankClaims(text);
  const lpas = packageClaims(text);
  assert.equal(ranks.length >= 2, true);
  assert.ok(lpas.includes('12'));
});

test('similarity measures Jaccard shingle overlap accurately', () => {
  const text1 = 'IEM Kolkata computer science engineering admission cutoff fees';
  const text2 = 'IEM Kolkata computer science engineering campus hostel facilities';
  const text3 = 'Completely different medical dental nursing college ranking';

  const s1 = shingleSet(text1, 2);
  const s2 = shingleSet(text2, 2);
  const s3 = shingleSet(text3, 2);

  const overlap = similarity(s1, s2);
  const disjoint = similarity(s1, s3);

  assert.ok(overlap > 0 && overlap < 1);
  assert.equal(disjoint, 0);
  assert.equal(similarity(s1, s1), 1);
});

test('checkArticle gate holds short articles or unverified claims', () => {
  const shortArticle = {
    title: 'Short title',
    description: 'Short description',
    summary: 'Brief summary',
    sections: [{ heading: 'Heading', paragraphs: ['Only a few words.'] }],
    faqs: [{ question: 'Q?', answer: 'A.' }],
  };

  const factsText = 'IEM B.Tech fee is Rs 10,05,000. Exam window 8 December 2025 to May 30, 2026.';
  const resShort = checkArticle(shortArticle, { factsText, bannedPhrases: ['100% placement'], existing: [] });
  assert.equal(resShort.ok, false);
  assert.ok(resShort.problems.some((p) => p.toLowerCase().includes('short')));

  // Long article with fabricated rank and banned phrase
  const dummyWords = new Array(300).fill('verified university college curriculum analysis guide reference document').join(' ');
  const badArticle = {
    title: 'Comprehensive Guide to IEM Admissions and Cutoffs 2027',
    description: 'Detailed analysis of admission processes and eligibility requirements for students.',
    summary: 'Here is an extensive overview of all admission procedures for engineering candidates.',
    sections: [
      { heading: 'Overview', paragraphs: [dummyWords, 'We offer 100% placement for students.'] },
      { heading: 'Eligibility', paragraphs: [dummyWords, 'Expected cutoff is rank 15,000.'] },
      { heading: 'Procedures', paragraphs: [dummyWords] },
      { heading: 'Details', paragraphs: [dummyWords] },
    ],
    faqs: [
      { question: 'What is the fee?', answer: 'The fee is Rs 10,05,000.' },
      { question: 'What are dates?', answer: '8 December 2025.' },
      { question: 'How to apply?', answer: 'Visit the official portal.' },
    ],
  };

  const resBad = checkArticle(badArticle, { factsText, bannedPhrases: ['100% placement'], existing: [] });
  assert.equal(resBad.ok, false);
  assert.ok(resBad.problems.some((p) => p.includes('100% placement')));
  assert.ok(resBad.problems.some((p) => p.includes('rank') || p.includes('cutoff')));
});
