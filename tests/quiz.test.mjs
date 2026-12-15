import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { loadContent } from '../scripts/lib/content.mjs';

const require = createRequire(import.meta.url);
const { order } = require('../src/js/quiz.js');

test('order is a permutation and the same every time', () => {
  for (const n of [1, 2, 3, 4, 7]) {
    const o = order('問題 ' + n, n);
    assert.deepEqual([...o].sort((a, b) => a - b), [...Array(n).keys()]);
    assert.deepEqual(order('問題 ' + n, n), o);
  }
  assert.deepEqual(order('x', 0), []);
});

test('different questions get different orders', () => {
  const seen = new Set();
  for (let i = 0; i < 30; i++) seen.add(order('質問 ' + i, 4).join(','));
  assert.ok(seen.size > 10, `only ${seen.size} distinct orders`);
});

test('the right answer is not shown in the same place most of the time', () => {
  const at = {};
  let n = 0;
  for (const c of loadContent().courses) {
    for (const l of c.lessons) {
      for (const q of (l.meta && l.meta.quiz) || []) {
        const pos = order(q.question, q.choices.length).indexOf(q.answer);
        at[pos] = (at[pos] || 0) + 1;
        n++;
      }
    }
  }
  for (const [pos, count] of Object.entries(at)) assert.ok(count / n < 0.5, `answer shown at position ${pos} in ${count} of ${n} questions`);
});
