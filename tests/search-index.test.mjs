import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { plainText, codeNames, lessonSearchText } from '../scripts/lib/search-index.mjs';
import { loadContent } from '../scripts/lib/content.mjs';

const require = createRequire(import.meta.url);
const S = require('../src/js/search.js');

const md = [
  '## 長さをそろえる',
  '',
  '`padStart` を使います。',
  '',
  '```js',
  'const minutes = 5; // 分を "2 桁" に',
  'console.log(String(minutes).padStart(2, "0")); // 05',
  'const label = "見出しの文字";',
  '```',
  '',
  '終わり。'
].join('\n');

test('plainText leaves code blocks out', () => {
  const text = plainText(md);
  assert.ok(text.includes('長さをそろえる') && text.includes('padStart を使います。') && text.includes('終わり。'));
  assert.ok(!text.includes('console') && !text.includes('```') && !text.includes('minutes'));
});

test('codeNames keeps names (with dots), not keywords, strings or comments', () => {
  assert.deepEqual(codeNames(md), ['minutes', 'console.log', 'String', 'padStart', 'label']);
});

test('lessonSearchText keeps only names the prose does not already contain', () => {
  assert.deepEqual(lessonSearchText(md), { text: plainText(md), keywords: 'minutes console.log String label' });
  assert.deepEqual(lessonSearchText('文だけ'), { text: '文だけ', keywords: '' });
});

test('every name used in a lesson code block still finds that lesson', () => {
  const content = loadContent();
  let checked = 0;
  for (const c of content.courses) {
    for (const l of c.lessons) {
      const source = [l.body, ...l.exercises.map((ex) => ex.instructions)].join('\n');
      const entry = Object.assign({ type: 'lesson', title: l.meta.title, url: l.dir }, lessonSearchText(source));
      assert.ok(!entry.text.includes('```'), l.dir + ': code fence left in the search text');
      for (const name of codeNames(source)) {
        assert.equal(S.search([entry], name).length, 1, c.dir + '/' + l.dir + ': "' + name + '" is not found');
        checked++;
      }
    }
  }
  assert.ok(checked > 500, 'checked ' + checked + ' names');
});
