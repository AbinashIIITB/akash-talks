import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import ts from 'typescript';
const source = readFileSync(new URL('../src/lib/engine/refill-briefs.ts', import.meta.url), 'utf8');
const js = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
const { AUTO_REFILL_BRIEFS, AUTO_REVIEW_MARKER } = await import('data:text/javascript;base64,' + Buffer.from(js).toString('base64'));

test('auto-refill briefs are bounded, distinct, queued, and permanently marked for review', () => {
  assert.equal(AUTO_REFILL_BRIEFS.length, 6);
  assert.equal(new Set(AUTO_REFILL_BRIEFS.map((brief) => brief.topic.toLowerCase())).size, 6);
  for (const brief of AUTO_REFILL_BRIEFS) {
    assert.equal(brief.status, 'queued');
    assert.ok(brief.angle.startsWith(AUTO_REVIEW_MARKER));
    assert.ok(brief.notes.includes(AUTO_REVIEW_MARKER));
  }
});
