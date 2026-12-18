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

test('errors common in the newer lessons are explained', () => {
  const cases = [
    ['TypeError: 5 is not iterable', '「5」'],
    ['TypeError: {(intermediate value)} is not iterable', 'その値'],
    ["TypeError: Class constructor Counter cannot be invoked without 'new'", 'クラス「Counter」'],
    ["TypeError: class constructors must be invoked with 'new'", 'new'],
    ["TypeError: Cannot set properties of undefined (setting 'y')", 'プロパティ「y」'],
    ['SyntaxError: Expected property name or \'}\' in JSON at position 1 (line 1 column 2)', 'JSON'],
    ['SyntaxError: Unexpected token \'a\', "abc" is not valid JSON', 'JSON'],
    ['SyntaxError: JSON.parse: unexpected character at line 1 column 1 of the JSON data', 'JSON'],
    ['RangeError: Invalid count value: -1', 'repeat'],
    ['RangeError: Invalid array length', '配列の長さ']
  ];
  for (const [message, part] of cases) {
    const text = explain(message);
    assert.ok(text && text.includes(part), message + ' → ' + text);
  }
  // "x.map is not a function" still gets the function explanation, not the iterable one.
  assert.ok(explain('TypeError: s.push is not a function').includes('関数ではない'));
});

test('real V8 errors from the newer lessons are explained', () => {
  const samples = [
    'for (const x of 5) {}',
    'const [a] = 5;',
    'class A {} A();',
    'const o = {}; o.x.y = 1;',
    'JSON.parse("{a:1}");',
    '"a".repeat(-1);',
    'const list = new Array(-1);'
  ];
  for (const code of samples) {
    const r = runCode(code, []);
    assert.ok(r.error, code);
    const text = explain(r.error);
    assert.ok(text && !text.startsWith('文法として正しくない'), `no specific explanation for: ${r.error}`);
  }
});
