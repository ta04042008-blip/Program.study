import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const E = require('../src/js/editing.js');

// Helper: "|" marks the caret in the input; returns the result with "|" at the new caret.
function run(fn, withCaret, ...extra) {
  const pos = withCaret.indexOf('|');
  const value = withCaret.replace('|', '');
  const edit = fn(value, pos, pos, ...extra);
  if (!edit) return null;
  const out = E.apply(value, edit);
  return out.slice(0, edit.caret) + '|' + out.slice(edit.caret);
}

test('Enter keeps the indentation of the current line', () => {
  assert.equal(run(E.newline, '  let a = 1;|'), '  let a = 1;\n  |');
  assert.equal(run(E.newline, 'x|'), 'x\n|');
});

test('Enter after an opening bracket indents one level', () => {
  assert.equal(run(E.newline, 'function f() {|'), 'function f() {\n  |');
  assert.equal(run(E.newline, '  if (a) {  |'), '  if (a) {  \n    |');
  assert.equal(run(E.newline, 'const a = [|'), 'const a = [\n  |');
});

test('Enter between a bracket pair opens a block', () => {
  assert.equal(run(E.newline, 'function f() {|}'), 'function f() {\n  |\n}');
  assert.equal(run(E.newline, '  for (;;) {|}'), '  for (;;) {\n    |\n  }');
  assert.equal(run(E.newline, 'f(|)'), 'f(\n  |\n)');
});

test('closing bracket on a blank indented line dedents', () => {
  assert.equal(run(E.closeBracket, 'if (a) {\n  x();\n  |', '}'), 'if (a) {\n  x();\n}|');
  assert.equal(run(E.closeBracket, '    |', ']'), '  ]|');
});

test('closing bracket elsewhere uses the default behaviour', () => {
  assert.equal(run(E.closeBracket, 'f(a|', ')'), null);
  assert.equal(run(E.closeBracket, '|', '}'), null);
  assert.equal(run(E.closeBracket, '  |', 'x'), null);
});

test('Tab inserts two spaces and replaces a selection', () => {
  assert.equal(run(E.indent, 'a|b'), 'a  |b');
  const edit = E.indent('abcd', 1, 3);
  assert.equal(E.apply('abcd', edit), 'a  d');
  assert.equal(edit.caret, 3);
});

test('appendCode adds code after a blank line and puts the caret at the end', () => {
  assert.deepEqual(E.appendCode('let a = 1;\n\n\n', 'console.log(a);\n'), { text: 'let a = 1;\n\nconsole.log(a);\n', caret: 'let a = 1;\n\nconsole.log(a);\n'.length });
  assert.deepEqual(E.appendCode('', 'x();'), { text: 'x();\n', caret: 5 });
  assert.deepEqual(E.appendCode('   \n', 'x();'), { text: 'x();\n', caret: 5 });
});
