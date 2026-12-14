import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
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

test('async tests: await works and results are reported in order', () => {
  const code = 'function wait(ms) { return new Promise((r) => setTimeout(r, ms)); }\nasync function double(x) { await wait(300); return x * 2; }';
  const res = runCode(code, [
    { name: 'await result', code: 'assert.equal(await double(4), 8);' },
    { name: 'sync test still works', code: 'assert.equal(1 + 1, 2);' },
    { name: 'await failure', code: 'assert.equal(await double(1), 3);' }
  ]);
  assert.equal(res.error, null);
  assert.deepEqual(res.results.map((r) => r.passed), [true, true, false]);
  assert.match(res.results[2].message, /期待値: 3/);
});

test('async tests: rejected promises fail the test with the error message', () => {
  const res = runCode('async function boom() { throw new Error("だめ"); }', [
    { name: 'rejects', code: 'await boom();' },
    { name: 'catch works', code: 'let m = null; try { await boom(); } catch (e) { m = e.message; } assert.equal(m, "だめ");' }
  ]);
  assert.equal(res.results[0].passed, false);
  assert.match(res.results[0].message, /だめ/);
  assert.equal(res.results[1].passed, true);
});

test('async tests: a promise that never settles fails after the per-test timeout', () => {
  const res = runCode('function never() { return new Promise(() => {}); }', [
    { name: 'hangs', code: 'await never();' },
    { name: 'next test still runs', code: 'assert.ok(true);' }
  ]);
  assert.equal(res.results[0].passed, false);
  assert.match(res.results[0].message, /時間内（1 秒）に終わりませんでした/);
  assert.equal(res.results[1].passed, true);
  assert.equal(res.passed, false);
});

test('timers: delayed console output is collected in order (virtual clock)', () => {
  const res = runCode('setTimeout(() => console.log("B"), 200);\nsetTimeout(() => console.log("A"), 100);\nconsole.log("start");');
  assert.deepEqual(res.logs, ['start', 'A', 'B']);
  assert.equal(res.error, null);
});

test('timers: an endless setInterval does not hang the runner', () => {
  const res = runCode('let n = 0; setInterval(() => { n++; }, 10);', [{ name: 'ok', code: 'assert.ok(true);' }]);
  assert.equal(res.passed, true);
});

test('timers: errors thrown later are shown in the logs', () => {
  const res = runCode('setTimeout(() => { throw new Error("あとで失敗"); }, 10);');
  assert.ok(res.logs.some((l) => l.includes('あとで失敗')), res.logs.join('|'));
});

test('timers: an infinite loop inside a timer callback is stopped', () => {
  const res = runCode('setTimeout(() => { while (true) {} }, 10);', [], { timeoutMs: 200 });
  assert.match(res.error || '', /実行時間の上限/);
});

test('a forgotten await shows the value as Promise', () => {
  const res = runCode('async function f() { return 8; }', [{ name: 'no await', code: 'assert.equal(f(), 8);' }]);
  assert.match(res.results[0].message, /実際: Promise$/);
});

test('an unhandled rejection in learner code does not crash the process', () => {
  // Run in a child process: node:test reports any unhandled rejection in its own process as a failure.
  const script = `
    import { runCode } from ${JSON.stringify(new URL('../scripts/lib/node-runner.mjs', import.meta.url).href)};
    const res = runCode('async function f() { throw new Error("x"); }\\nf();\\nPromise.reject(new Error("y"));', [{ name: 'ok', code: 'assert.ok(true);' }]);
    setTimeout(() => console.log(res.passed ? 'PASSED' : 'FAILED'), 20);
  `;
  const out = spawnSync(process.execPath, ['--input-type=module', '-e', script], { encoding: 'utf8' });
  assert.equal(out.status, 0, out.stderr);
  assert.equal(out.stdout.trim(), 'PASSED');
});

test('after one test times out, the following hanging tests use a short limit', () => {
  const never = { code: 'await new Promise(() => {});' };
  const env = harness.createEnv([1, 2, 3].map((n) => ({ name: 't' + n, ...never })));
  assert.equal(env.report.testTimeout(), harness.TEST_TIMEOUT_MS);
  env.report.timeoutError();
  assert.ok(env.report.testTimeout() < 300);
  const res = runCode('', [1, 2, 3].map((n) => ({ name: 't' + n, ...never })));
  assert.deepEqual(res.results.map((r) => r.passed), [false, false, false]);
});

test('errors carry the line of the learner code where they happened', async () => {
  const { runCode } = await import('../scripts/lib/node-runner.mjs');
  assert.equal(runCode('const a = 1;\nconst b = 2;\nnope();', []).errorLine, 3);
  assert.equal(runCode('const a = 1;\nconst = 2;', []).errorLine, 2, 'syntax errors too');
  const r = runCode('function f(x) {\n  return x.y.z;\n}', [{ name: 't', code: 'f({});' }]);
  assert.equal(r.results[0].line, 2, 'runtime errors inside tests point at the learner code');
  const a = runCode('const v = 1;', [{ name: 't', code: 'assert.equal(v, 2);' }]);
  assert.equal(a.results[0].line, undefined, 'assertion failures have no learner line');
  const t = runCode('const v = 1;', [{ name: 't', code: 'null.x;' }]);
  assert.equal(t.results[0].line, undefined, 'errors in the test code itself have no learner line');
});

test('errorLine reads Chrome and Firefox stack formats', () => {
  const L = harness.USER_CODE_LINE;
  const chrome = { stack: 'TypeError: x\n    at f (eval at <anonymous> (runner-worker.js:58:5), <anonymous>:' + (L + 2) + ':9)' };
  assert.equal(harness.errorLine(chrome, 5), 3);
  const firefox = { stack: 'f@http://x/js/runner-worker.js line 58 > eval:' + (L + 4) + ':3' };
  assert.equal(harness.errorLine(firefox, 5), 5);
  assert.equal(harness.errorLine({ lineNumber: L }, 5), 1);
  assert.equal(harness.errorLine({ stack: '<anonymous>:' + (L + 10) + ':1' }, 5), null, 'outside the learner code');
  assert.equal(harness.errorLine(null, 5), null);
});

test('syntaxErrorLine finds the line of a syntax error by parsing growing prefixes', () => {
  const at = (code) => {
    let message = null;
    try { Function(code); } catch (e) { message = e.message; }
    return harness.syntaxErrorLine(code, message);
  };
  assert.equal(at('const a = 1;\nconst = 2;\nconst c = 3;'), 2);
  assert.equal(at('function f() {\n  return 1;\n}\nlet x = ;'), 4, 'open braces of earlier lines are not mistaken for the error');
  assert.equal(at('let a = 1;\nlet a = 2;'), 2);
  assert.equal(at('const o = {\n  a: 1\n  b: 2\n};'), 3);
  assert.equal(at('if (a) {\n  b();\n'), null, 'a missing closing brace has no single line: unsure, so nothing');
  assert.equal(harness.syntaxErrorLine('const = 1;', 'a different message'), null, 'only when the message matches');
  assert.equal(harness.syntaxErrorLine('x', 'Unexpected end of input'), null);
});

test('Map and Set are shown and compared by their contents', () => {
  const r = runCode('console.log(new Map([["a", 1], ["b", [2]]])); console.log(new Set([1, "x"]), new Map(), new Set());', []);
  assert.deepEqual(r.logs, ['Map(2) { "a" => 1, "b" => [2] }', 'Set(2) { 1, "x" }  Map(0) {} Set(0) {}'.replace('  ', ' ')]);
  const t = runCode('', [
    { name: 'map equal', code: 'assert.deepEqual(new Map([["a", [1]]]), new Map([["a", [1]]]));' },
    { name: 'map differs', code: 'assert.throws(() => assert.deepEqual(new Map([["a", 1]]), new Map()));' },
    { name: 'map value differs', code: 'assert.throws(() => assert.deepEqual(new Map([["a", 1]]), new Map([["a", 2]])));' },
    { name: 'set differs', code: 'assert.throws(() => assert.deepEqual(new Set([1]), new Set([2])));' },
    { name: 'map is not an object', code: 'assert.throws(() => assert.deepEqual(new Map(), {}));' }
  ]);
  assert.deepEqual(t.results.map((x) => x.name + ':' + x.passed), ['map equal:true', 'map differs:true', 'map value differs:true', 'set differs:true', 'map is not an object:true']);
});
