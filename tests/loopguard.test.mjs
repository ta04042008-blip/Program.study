// Loop guard: rewrites loops so infinite loops can be stopped where code cannot be terminated.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { runCode } from '../scripts/lib/node-runner.mjs';
import { loadContent } from '../scripts/lib/content.mjs';

const require = createRequire(import.meta.url);
const { transform, createGuard, MESSAGE } = require('../src/js/loopguard.js');

test('rewrites loop headers', () => {
  assert.equal(transform('while (x < 3) x++;').code, 'while (__guard(), x < 3) x++;');
  assert.equal(transform('for (let i = 0; i < n; i++) {}').code, 'for (let i = 0; __guard(), i < n; i++) {}');
  assert.equal(transform('for (;;) {}').code, 'for (; __guard(), true;) {}');
  assert.equal(transform('do { x++; } while (x < 3);').code, 'do { x++; } while (__guard(), x < 3);');
  assert.equal(transform('for (const x of xs) { f(x); }').code, 'for (const x of xs) { __guard(); f(x); }');
  assert.equal(transform('for (const k in o) {\n}').code, 'for (const k in o) { __guard();\n}');
});

test('leaves strings, comments, templates and property names alone', () => {
  const src = 'const s = "while (true) {}"; // for (;;)\n/* while (1) */ const t = `for (;;) ${a}`; obj.for(1); o.while = 2; const p = { for: 1 };';
  const r = transform(src);
  assert.equal(r.code, src);
  assert.equal(r.loops, 0);
  assert.equal(r.ok, true);
});

test('handles nested loops, functions in headers and labels', () => {
  const src = 'outer: for (let i = 0; i < 2; i++) { while (f(() => { return 1; })) { break outer; } }';
  const r = transform(src);
  assert.equal(r.loops, 2);
  assert.equal(r.code, 'outer: for (let i = 0; __guard(), i < 2; i++) { while (__guard(), f(() => { return 1; })) { break outer; } }');
  assert.equal(transform('for (let i = 0, j = [1;') .ok, false);
});

function runGuarded(code, options) {
  const guard = createGuard(options);
  const logs = [];
  const context = vm.createContext({ __guard: guard, console: { log: (v) => logs.push(v) } });
  try {
    vm.runInContext(transform(code).code, context, { timeout: 5000 });
    return { logs, error: null };
  } catch (e) {
    return { logs, error: e.message };
  }
}

test('stops infinite loops of every kind (including try/catch inside the body)', () => {
  const loops = [
    'while (true) {}',
    'for (;;) {}',
    'do {} while (true);',
    'for (let i = 0; i >= 0; i++) {}',
    'let n = 0; while (n < 10) { n--; }',
    'while (true) { try { throw new Error("x"); } catch (e) {} }',
    'for (let i = 0; i < 1e9; i++) { for (let j = 0; j < 1e9; j++) {} }',
    'while (true) x = 1'
  ];
  for (const code of loops) {
    const r = runGuarded('var x; ' + code, { maxIterations: 10000 });
    assert.equal(r.error, MESSAGE, code);
  }
});

test('the guard stops on time as well as on count, and stays tripped', () => {
  let t = 0;
  const guard = createGuard({ maxIterations: 1e12, maxMs: 1000, now: () => t });
  for (let i = 0; i < 999; i++) guard();
  t = 5000;
  assert.throws(() => { for (let i = 0; i < 1000; i++) guard(); }, RangeError);
  assert.throws(() => guard(), RangeError, 'once tripped it keeps throwing');
});

test('normal loops still give the same results', () => {
  const code = 'let s = 0; for (let i = 1; i <= 100; i++) { s += i; } let w = 0; while (w < 5) w++; let d = 0; do { d += 2; } while (d < 7); const out = []; for (const c of "ab") { out.push(c); } console.log(s + "," + w + "," + d + "," + out.join(""));';
  assert.deepEqual(runGuarded(code).logs, ['5050,5,8,ab']);
});

test('every reference solution behaves the same after the transform', () => {
  const noop = 'function __guard() {}\n';
  let checked = 0;
  for (const c of loadContent().courses) for (const l of c.lessons) for (const ex of l.exercises) {
    const r = transform(ex.solution);
    assert.ok(r.ok, `${c.dir}/${l.dir}: transform failed`);
    const before = runCode(ex.solution, ex.meta.tests);
    const after = runCode(noop + r.code, ex.meta.tests);
    // Console output of solutions that use Math.random differs between any two runs.
    if (!/Math\.random/.test(ex.solution)) assert.deepEqual(after.logs, before.logs, `${c.dir}/${l.dir}`);
    assert.deepEqual(after.results.map((x) => x.passed), before.results.map((x) => x.passed), `${c.dir}/${l.dir}`);
    checked++;
  }
  assert.ok(checked > 40);
});
