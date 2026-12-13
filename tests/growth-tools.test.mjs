import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
function loadTs(relPath) {
  const content = fs.readFileSync(path.resolve(root, relPath), 'utf8');
  const { outputText } = ts.transpileModule(content, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } });
  const module = { exports: {} };
  new Function('module', 'exports', outputText)(module, module.exports);
  return module.exports;
}
const { branchProfiles, compareBranches, recommendBranches, readinessChecklist } = loadTs('src/lib/iem-course-fit.ts');

test('course fit suggests branches from stated interests without implying eligibility', () => {
  const matches = recommendBranches({ interests: ['programming', 'computing'], preferredCampus: 'unsure', priorities: [], stage: 'exploring' });
  assert.deepEqual(matches.slice(0, 2), ['cse', 'it']);
  assert.equal(matches.length, 3);
  assert.ok(matches.every((key) => key in branchProfiles));
});

test('branch comparison returns distinct, actionable questions and themes', () => {
  const [cse, ece] = compareBranches('cse', 'ece');
  assert.notEqual(cse.key, ece.key);
  assert.ok(cse.themes.includes('programming'));
  assert.ok(ece.questions.some((question) => question.toLowerCase().includes('lab')));
  assert.ok(cse.questions.some((question) => question.toLowerCase().includes('fee')));
});

test('readiness checklist adapts to offer stage and avoids eligibility claims', () => {
  const exploring = readinessChecklist({ interests: [], preferredCampus: 'unsure', priorities: [], stage: 'exploring' });
  const offer = readinessChecklist({ interests: [], preferredCampus: 'salt-lake', priorities: [], stage: 'offer' });
  assert.equal(offer.length, exploring.length + 1);
  assert.match(offer[0], /verify the offer/i);
  assert.ok(offer.some((item) => /campus|institution/i.test(item)));
  assert.ok(offer.some((item) => /fee|refund/i.test(item)));
});

test('course fit route is linked from planner and included in sitemap source', () => {
  const planner = fs.readFileSync(path.resolve(root, 'src/app/tools/iemjee-study-planner/Planner.tsx'), 'utf8');
  const sitemap = fs.readFileSync(path.resolve(root, 'src/lib/sitemap-data.ts'), 'utf8');
  assert.match(planner, /href="\/tools\/iem-course-fit"/);
  assert.match(sitemap, /entry\("\/tools\/iem-course-fit"/);
});
