import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { runCode } from '../scripts/lib/node-runner.mjs';

const require = createRequire(import.meta.url);
const { explain } = require('../src/js/explain.js');

const cases = [
  // [message, expected fragment]
  ['ReferenceError: totl is not defined', '「totl」'],
  ["ReferenceError: Can't find variable: totl", '「totl」'],
  ["ReferenceError: Cannot access 'x' before initialization", '宣言するより前'],
  ['TypeError: Assignment to constant variable.', 'const'],
  ['TypeError: invalid assignment to const \'x\'', 'const'],
  ["SyntaxError: Identifier 'a' has already been declared", '「a」を2回'],
  ['TypeError: text.tolowercase is not a function', '関数ではない'],
  ["TypeError: Cannot read properties of undefined (reading 'name')", 'プロパティ「name」'],
  ['TypeError: can\'t access property "name", s is undefined', 'プロパティ「name」'],
  ["TypeError: undefined is not an object (evaluating 's.name')", 'undefined の'],
  ['SyntaxError: Unexpected end of input', '閉じ忘れ'],
  ['SyntaxError: missing ) after argument list', '括弧 ( )'],
  ['SyntaxError: Invalid or unexpected token', '全角'],
  ["SyntaxError: Unexpected identifier 'b'", '文法'],
  ['RangeError: Maximum call stack size exceeded', '再帰'],
  ['期待値: 8 / 実際: undefined', 'return'],
  ['SyntaxError: await is only valid in async functions and the top level bodies of modules', 'async を付けた関数'],
  ['期待値: 8 / 実際: Promise', 'await を付けて'],
  ['SyntaxError: Invalid regular expression: /a(/: Unterminated group', '正規表現'],
  ['SyntaxError: invalid regexp group', '正規表現'],
  ['SyntaxError: Invalid regular expression: missing )', '正規表現']
];

for (const [msg, frag] of cases) {
  test(`explains: ${msg}`, () => {
    const out = explain(msg);
    assert.ok(out, 'no explanation');
    assert.ok(out.includes(frag), out);
  });
}

test('returns null for unknown or empty messages', () => {
  assert.equal(explain('期待値: 3 / 実際: 4'), null);
  assert.equal(explain(''), null);
  assert.equal(explain(null), null);
});

test('real V8 errors from the runner are explained', () => {
  const samples = [
    'consol.log(1)',
    'const a = 1; a = 2;',
    'console.log("x"',
    'const s = undefined; s.name;',
    'console.log（1）',
    'function f() { await g(); }'
  ];
  for (const code of samples) {
    const r = runCode(code, []);
    assert.ok(r.error, code);
    assert.ok(explain(r.error), `no explanation for: ${r.error}`);
  }
});
