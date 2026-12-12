import test from 'node:test';
import assert from 'node:assert/strict';
import { validateAll, validateLesson } from '../scripts/lib/validate.mjs';

test('all repository content is valid', () => {
  const report = validateAll();
  const msgs = [...report.globalErrors, ...report.lessons.flatMap((l) => l.errors.map((e) => `${l.label}: ${e}`))];
  assert.deepEqual(msgs, []);
  assert.ok(report.lessons.length > 0);
});

function lesson(overrides = {}) {
  return {
    dir: 'x-lesson',
    meta: {
      id: 'x-lesson', title: 'T', status: 'draft', objectives: ['o'],
      exercise: { hints: ['h'], tests: [
        { name: 'a', code: 'assert.equal(f(), 1);' },
        { name: 'b', code: 'assert.equal(f() + 1, 2);' }
      ] }
    },
    body: 'x'.repeat(250),
    instructions: '関数 f を作る',
    starter: 'function f() {}',
    solution: 'function f() { return 1; }',
    ...overrides
  };
}

test('validator accepts a well-formed lesson', () => {
  assert.deepEqual(validateLesson('c', lesson()).errors, []);
});

test('validator rejects a solution that fails', () => {
  const r = validateLesson('c', lesson({ solution: 'function f() { return 2; }' }));
  assert.ok(r.errors.some((e) => e.includes('模範解答')));
});

test('validator rejects a starter that already passes', () => {
  const r = validateLesson('c', lesson({ starter: 'function f() { return 1; }' }));
  assert.ok(r.errors.some((e) => e.includes('starter')));
});

test('validator rejects tests that always pass', () => {
  const l = lesson();
  l.meta.exercise.tests.push({ name: 'always', code: 'assert.ok(true);' });
  const r = validateLesson('c', l);
  assert.ok(r.errors.some((e) => e.includes('always')));
});

test('validator rejects unclosed code fences, TODO markers and short bodies', () => {
  assert.ok(validateLesson('c', lesson({ body: '```js\n' + 'x'.repeat(250) })).errors.some((e) => e.includes('閉じられて')));
  assert.ok(validateLesson('c', lesson({ body: 'TODO ' + 'x'.repeat(250) })).errors.some((e) => e.includes('TODO')));
  assert.ok(validateLesson('c', lesson({ body: 'short' })).errors.some((e) => e.includes('短すぎ')));
});

test('validator rejects bad metadata', () => {
  const l = lesson();
  l.meta.status = 'live';
  l.meta.id = 'other';
  const errs = validateLesson('c', l).errors;
  assert.ok(errs.some((e) => e.includes('status')));
  assert.ok(errs.some((e) => e.includes('meta.id')));
});
