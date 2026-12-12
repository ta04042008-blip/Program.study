import test from 'node:test';
import assert from 'node:assert/strict';
import { runCode, harness } from '../scripts/lib/node-runner.mjs';

const addTests = [
  { name: 'add(1,2)', code: 'assert.equal(add(1, 2), 3);' },
  { name: 'add(-1,1)', code: 'assert.equal(add(-1, 1), 0);' }
];

test('correct code passes all tests', () => {
  const r = runCode('function add(a, b) { return a + b; }', addTests);
  assert.equal(r.passed, true);
  assert.equal(r.error, null);
  assert.deepEqual(r.results.map((x) => x.passed), [true, true]);
});

test('wrong code fails with a readable message', () => {
  const r = runCode('function add(a, b) { return a - b; }', addTests);
  assert.equal(r.passed, false);
  assert.match(r.results[0].message, /期待値: 3/);
});

test('missing function reports ReferenceError per test', () => {
  const r = runCode('', addTests);
  assert.equal(r.passed, false);
  assert.match(r.results[0].message, /ReferenceError/);
});

test('syntax errors are reported as 構文エラー', () => {
  const r = runCode('function add(a, b) { return a + ; }', addTests);
  assert.equal(r.passed, false);
  assert.match(r.error, /^構文エラー/);
});

test('runtime errors in user code are reported', () => {
  const r = runCode('null.x;', addTests);
  assert.equal(r.passed, false);
  assert.match(r.error, /^実行時エラー/);
});

test('infinite loops are stopped by the timeout', () => {
  const r = runCode('while (true) {}', addTests, { timeoutMs: 200 });
  assert.equal(r.passed, false);
  assert.match(r.error, /実行時間の上限/);
});

test('console.log output is captured and formatted', () => {
  const r = runCode('console.log("a", 1, [1, "b"], { x: 1 }); console.log(null, undefined);', []);
  assert.deepEqual(r.logs, ['a 1 [1, "b"] { x: 1 }', 'null undefined']);
  assert.equal(r.passed, false, 'no tests means not passed');
});

test('tests can inspect __logs', () => {
  const r = runCode('console.log("hi")', [{ name: 'log', code: "assert.includes(__logs, 'hi');" }]);
  assert.equal(r.passed, true);
});

test('user code cannot reach Node globals', () => {
  const r = runCode('console.log(typeof process, typeof require);', []);
  assert.deepEqual(r.logs, ['undefined undefined']);
});

test('assert helpers', () => {
  const a = harness.assert;
  assert.doesNotThrow(() => a.deepEqual([1, { b: [2] }], [1, { b: [2] }]));
  assert.throws(() => a.deepEqual([1, 2], [1, 2, 3]));
  assert.doesNotThrow(() => a.equal(NaN, NaN));
  assert.throws(() => a.equal(1, '1'));
  assert.throws(() => a.includes(['a'], 'b'));
  assert.doesNotThrow(() => a.throws(() => { throw new Error('x'); }));
  assert.throws(() => a.throws(() => {}));
  assert.throws(() => a.ok(false));
  assert.throws(() => a.isFunction(undefined, 'f'), /関数 f/);
});
