import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const S = require('../src/js/search.js');

const index = [
  { type: 'lesson', title: '繰り返し：for 文', text: 'ループを使うと同じ処理を何度も実行できます。for 文は回数が決まっているときに使います。', url: 'a' },
  { type: 'lesson', title: '配列', text: '複数の値をまとめます。for...of でループできます。', url: 'b' },
  { type: 'term', title: '無限ループ', text: '終わらない繰り返し。', url: 'c' }
];

test('normalize: width, case and kana', () => {
  assert.equal(S.normalize('ＡＢＣ ｶﾀｶﾅ'), 'abc かたかな');
  assert.equal(S.normalize('ループ'), 'るーぷ');
});

test('katakana query matches hiragana and vice versa', () => {
  assert.equal(S.search(index, 'るーぷ').length, 3);
  assert.equal(S.search(index, 'ループ').length, 3);
});

test('title matches rank first', () => {
  const r = S.search(index, 'ループ');
  assert.equal(r[0].entry.url, 'c');
});

test('all terms must match (AND)', () => {
  const r = S.search(index, 'ループ 回数');
  assert.deepEqual(r.map((x) => x.entry.url), ['a']);
});

test('snippet points at the original text around the match', () => {
  const r = S.search(index, 'ＦＯＲ');
  const s = r.find((x) => x.entry.url === 'b').snippet;
  assert.equal(s.match, 'for');
  assert.ok(s.before.endsWith('。'));
});

test('snippet survives characters whose normalisation changes length', () => {
  const r = S.search([{ title: 'x', text: 'ｶﾞｲﾄﾞ と ガイド', url: 'z' }], 'がいど');
  assert.equal(r.length, 1);
  assert.equal(r[0].snippet.match.length > 0, true);
});

test('empty query returns nothing', () => {
  assert.deepEqual(S.search(index, '   '), []);
});

test('exact title match ranks first', () => {
  const idx = [
    { title: '配列：たくさんの値', text: '配列とは…', url: 'lesson' },
    { title: '配列', text: '値を並べたもの', url: 'term' }
  ];
  assert.equal(S.search(idx, '配列')[0].entry.url, 'term');
});

test('keywords are searchable but not used for snippets', () => {
  const r = S.search([{ title: '配列', text: '値を並べたもの', keywords: 'はいれつ', url: 'x' }], 'はいれつ');
  assert.equal(r.length, 1);
  assert.ok(!JSON.stringify(r[0].snippet).includes('はいれつ'));
});

test('kanaRow groups readings by the row of their first kana', () => {
  assert.deepEqual(S.kanaRow('はいれつ'), { id: 'ha', label: 'は' });
  assert.equal(S.kanaRow('ばぐ').id, 'ha');
  assert.equal(S.kanaRow('ぷろぐらむ').id, 'ha');
  assert.equal(S.kanaRow('ゆにおんふぁいんど').id, 'ya');
  assert.equal(S.kanaRow('アルゴリズム').id, 'a');
  assert.equal(S.kanaRow('じぇねれーた').id, 'sa');
  assert.equal(S.kanaRow('わ').id, 'wa');
  assert.deepEqual(S.kanaRow('json'), { id: 'other', label: 'その他' });
  assert.equal(S.kanaRow('').id, 'other');
});

test('every glossary reading falls in a kana row', async () => {
  const fs = await import('node:fs');
  const g = JSON.parse(fs.readFileSync(new URL('../content/glossary.json', import.meta.url), 'utf8'));
  for (const t of g.terms) assert.notEqual(S.kanaRow(t.reading).id, 'other', t.id + ' (' + t.reading + ')');
});

test('groups counts results per course in index order, and inGroup filters them', () => {
  const idx = [
    { type: 'lesson', group: 'js-basics', context: 'JS 入門', title: 'ループ', text: 'ループ', url: '1' },
    { type: 'lesson', group: 'algorithms', context: 'アルゴリズム', title: '探索', text: 'ループで探す', url: '2' },
    { type: 'lesson', group: 'js-basics', context: 'JS 入門', title: '配列', text: '配列をループ', url: '3' },
    { type: 'term', group: 'glossary', context: '用語集', title: '無限ループ', text: '', url: '4' },
    { type: 'term', group: 'glossary', context: '用語集', title: '変数', text: '', url: '5' }
  ];
  const results = S.search(idx, 'ループ', 50);
  assert.deepEqual(S.groups(idx, results), [
    { id: 'js-basics', label: 'JS 入門', count: 2 },
    { id: 'algorithms', label: 'アルゴリズム', count: 1 },
    { id: 'glossary', label: '用語集', count: 1 }
  ]);
  assert.deepEqual(S.inGroup(results, 'js-basics').map((r) => r.entry.url).sort(), ['1', '3']);
  assert.equal(S.inGroup(results, '').length, 4);
  assert.deepEqual(S.groups(idx, []), []);
});

test('highlight marks every term, ignoring kana, width and case', () => {
  const show = (parts) => parts.map((p) => (p.match ? '[' + p.text + ']' : p.text)).join('');
  assert.equal(show(S.highlight('配列の forEach と配列', '配列')), '[配列]の forEach と[配列]');
  assert.equal(show(S.highlight('ＦｏｒＥａｃｈ で回す', 'foreach')), '[ＦｏｒＥａｃｈ] で回す');
  assert.equal(show(S.highlight('クラスとくらす', 'くらす')), '[クラス]と[くらす]');
  assert.equal(show(S.highlight('Map と Set', 'set map')), '[Map] と [Set]');
  // overlapping and adjacent hits merge into one mark
  assert.equal(show(S.highlight('abcd', 'abc bcd')), '[abcd]');
  assert.equal(show(S.highlight('aaa', 'a')), '[aaa]');
});

test('highlight keeps the text when nothing matches', () => {
  assert.deepEqual(S.highlight('配列', ''), [{ text: '配列', match: false }]);
  assert.deepEqual(S.highlight('配列', 'xyz'), [{ text: '配列', match: false }]);
  assert.deepEqual(S.highlight('', 'a'), []);
  assert.deepEqual(S.highlight(null, 'a'), []);
  // the original characters are returned, never the normalized ones
  const parts = S.highlight('<b>ｶﾀｶﾅ</b>', 'かたかな');
  assert.equal(parts.map((p) => p.text).join(''), '<b>ｶﾀｶﾅ</b>');
  assert.equal(parts.filter((p) => p.match)[0].text, 'ｶﾀｶﾅ');
});

test('addRecent keeps the newest five, without duplicates', () => {
  let list = [];
  for (const q of ['配列', 'ループ', 'map', '関数', 'クラス', '再帰']) list = S.addRecent(list, q);
  assert.deepEqual(list, ['再帰', 'クラス', '関数', 'map', 'ループ']);
  // the same words in another kana / width / case move to the front instead of being added twice
  assert.deepEqual(S.addRecent(list, ' MAP '), ['MAP', '再帰', 'クラス', '関数', 'ループ']);
  assert.deepEqual(S.addRecent(list, 'るーぷ'), ['るーぷ', '再帰', 'クラス', '関数', 'map']);
  assert.deepEqual(S.addRecent(['a'], '配列   ループ'), ['配列 ループ', 'a']);
  // empty or very long queries are not saved
  assert.deepEqual(S.addRecent(['a'], '   '), ['a']);
  assert.deepEqual(S.addRecent(['a'], 'x'.repeat(101)), ['a']);
});

test('cleanRecent drops broken saved values', () => {
  assert.deepEqual(S.cleanRecent(null), []);
  assert.deepEqual(S.cleanRecent('配列'), []);
  assert.deepEqual(S.cleanRecent([1, '', ' 配列 ', null, '配列', 'x'.repeat(101), 'b', 'c', 'd', 'e', 'f']), ['配列', 'b', 'c', 'd', 'e']);
});
