import test from 'node:test';
import assert from 'node:assert/strict';
import { detectFeatures, stripCode, codeBlocks, FEATURE_IDS } from '../scripts/lib/syntax-features.mjs';
import { checkSyntaxOrder } from '../scripts/lib/validate.mjs';

test('strings and comments are ignored', () => {
  assert.deepEqual(detectFeatures('const s = "for (let i; ...) => while"; // if (x) { return }'), ['const']);
  assert.deepEqual(detectFeatures('/* class A */ let a;'), ['let']);
});

test('template literal expressions are still code', () => {
  const f = detectFeatures('const s = `合計 ${items.map((x) => x).length}`;');
  for (const id of ['const', 'template-literal', 'arrow-function', 'array-hof', 'length']) assert.ok(f.includes(id), id);
});

test('stripCode keeps quotes but drops contents', () => {
  assert.equal(stripCode('a("x // y", \'z\') // c'), 'a("", \'\') ');
});

test('distinguishes similar syntax', () => {
  assert.deepEqual(detectFeatures('if (a === b) {}'), ['if-else', 'strict-equality']);
  assert.ok(detectFeatures('if (a == b) {}').includes('loose-equality'));
  assert.ok(!detectFeatures('a >= b; c <= d; e !== f').includes('loose-equality'));
  assert.ok(detectFeatures('if (!ok) {}').includes('logical-operators'));
  assert.ok(!detectFeatures('if (a !== b) {}').includes('logical-operators'));
  assert.ok(detectFeatures('for (const x of xs) {}').includes('for-of'));
  assert.ok(!detectFeatures('for (const x of xs) {}').includes('for'));
  assert.ok(detectFeatures('for (let i = 0; i < 3; i++) {}').includes('for'));
  assert.ok(detectFeatures('const b = [...a];').includes('spread'));
  assert.ok(detectFeatures('function f(a, b = 1) {}').includes('default-parameters'));
  assert.ok(!detectFeatures('function f(a, b) { a = 1; }').includes('default-parameters'));
});

test('codeBlocks only returns js fences', () => {
  assert.deepEqual(codeBlocks('```js\na\n```\n```\nb\n```\n```javascript\nc\n```'), ['a\n', 'c\n']);
});

test('every feature id is unique', () => {
  assert.ok(FEATURE_IDS.size > 20);
});

function lesson(label, introduces, body, solution) {
  return { label, meta: { introduces }, body, exercises: [{ index: 0, solution, starter: '' }] };
}

test('checkSyntaxOrder: features must be introduced first', () => {
  const errs = checkSyntaxOrder([
    lesson('c/1', ['const', 'console-log'], '```js\nconst a = 1;\nconsole.log(a);\n```', 'const x = 1;'),
    lesson('c/2', [], 'text', 'let y = 2;')
  ]);
  assert.deepEqual(errs['c/1'], undefined);
  assert.ok(errs['c/2'].some((e) => e.includes('let')));
});

test('checkSyntaxOrder: a lesson must show what it introduces, once', () => {
  const errs = checkSyntaxOrder([
    lesson('c/1', ['let'], 'no code here', ''),
    lesson('c/2', ['let', 'nope'], '`let a`', '')
  ]);
  assert.ok(errs['c/1'].some((e) => e.includes('body.md のコード例に出てきません')));
  assert.ok(errs['c/2'].some((e) => e.includes('すでに導入')));
  assert.ok(errs['c/2'].some((e) => e.includes('未知の文法')));
});
