import test from 'node:test';
import assert from 'node:assert/strict';
import { estimateMinutes, lessonMinutes, formatMinutes } from '../scripts/lib/estimate.mjs';
import { loadContent } from '../scripts/lib/content.mjs';

test('estimateMinutes adds reading, exercises and quiz, rounded up to 5 minutes', () => {
  assert.equal(estimateMinutes({}), 5, 'at least 5 minutes');
  assert.equal(estimateMinutes({ bodyChars: 1200, exercises: [{}], questions: 2 }), 15); // 4 + 7 + 2 = 13
  assert.equal(estimateMinutes({ bodyChars: 1200, exercises: [{}, {}], questions: 3 }), 25); // 4 + 14 + 3 = 21
  assert.equal(estimateMinutes({ exercises: [{ files: 3 }] }), 15); // 7 + 4 = 11
});

test('every real lesson gets a plausible estimate', () => {
  for (const c of loadContent().courses) {
    for (const l of c.lessons) {
      const m = lessonMinutes(l);
      assert.ok(m >= 5 && m <= 60 && m % 5 === 0, `${c.dir}/${l.dir}: ${m}`);
    }
  }
});

test('formatMinutes reads naturally', () => {
  assert.equal(formatMinutes(25), '約 25 分');
  assert.equal(formatMinutes(60), '約 1 時間');
  assert.equal(formatMinutes(280), '約 4 時間 40 分');
});
