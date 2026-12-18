import test from 'node:test';
import assert from 'node:assert/strict';
import { detectFeatures, stripCode, codeBlocks, FEATURE_IDS } from '../scripts/lib/syntax-features.mjs';
import { checkSyntaxOrder, prerequisiteFeatures } from '../scripts/lib/validate.mjs';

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

function course(id, prerequisites, introduces) {
  return { course: { id, prerequisites }, lessons: [{ dir: 'l1', meta: { introduces } }] };
}

test('prerequisite courses provide their syntax', () => {
  const courses = [course('a', undefined, ['let']), course('b', ['a'], ['while']), course('c', ['b'], [])];
  const errs = [];
  const pre = prerequisiteFeatures(courses, courses[2], errs);
  assert.deepEqual(errs, []);
  assert.deepEqual([...pre.keys()].sort(), ['let', 'while']);
  const r = checkSyntaxOrder([lesson('c/1', [], 'x', 'let a = 1; while (a) { a--; }')], pre);
  assert.ok(!r['c/1'] || !r['c/1'].some((e) => e.includes('まだ習っていない文法「let」')));
});

test('unknown and circular prerequisites are reported', () => {
  const courses = [course('a', ['b'], []), course('b', ['a'], []), course('c', ['zzz'], [])];
  const e1 = [];
  prerequisiteFeatures(courses, courses[0], e1);
  assert.ok(e1.some((e) => e.includes('循環')));
  const e2 = [];
  prerequisiteFeatures(courses, courses[2], e2);
  assert.ok(e2.some((e) => e.includes('zzz')));
});

test('destructuring is detected in declarations and parameters', () => {
  assert.ok(detectFeatures('const { name, age } = user;').includes('destructuring'));
  assert.ok(detectFeatures('let [a, b] = pair;').includes('destructuring'));
  assert.ok(detectFeatures('for (const [k, v] of list) {}').includes('destructuring'));
  assert.ok(detectFeatures('function show({ name }) {}').includes('destructuring'));
  assert.ok(detectFeatures('const f = ({ x, y }) => x + y;').includes('destructuring'));
  assert.ok(!detectFeatures('const a = [1, 2]; const o = { x: 1 };').includes('destructuring'));
  assert.ok(!detectFeatures('const f = (a, b) => [a, b];').includes('destructuring'));
});

test('sort and Object.keys/values/entries are detected', () => {
  assert.ok(detectFeatures('nums.sort((a, b) => a - b);').includes('array-sort'));
  assert.ok(detectFeatures('for (const k of Object.keys(o)) {}').includes('object-entries'));
  assert.ok(detectFeatures('Object.entries(o).length;').includes('object-entries'));
  assert.ok(!detectFeatures('const sorted = true; o.keys;').includes('array-sort'));
});

test('the conditional (ternary) operator is told apart from ?. and ??', () => {
  assert.ok(detectFeatures('const x = a ? 1 : 2;').includes('ternary'));
  assert.ok(detectFeatures('f(ok?"y":"n");').includes('ternary'));
  assert.ok(!detectFeatures('const n = user?.name ?? "guest";').includes('ternary'));
  assert.ok(!detectFeatures('const s = "a ? b : c";').includes('ternary'));
});

test('DOM APIs are detected as separate features', () => {
  assert.ok(detectFeatures("li.remove();").includes("dom-remove"));
  for (const code of ['p.hidden = true;', 'b.setAttribute("aria-expanded", "true");', 'const t = b.dataset.target;']) assert.ok(detectFeatures(code).includes('dom-attr'), code);
  assert.ok(!detectFeatures("li.classList.remove(\"done\");").includes("dom-remove"));
  assert.ok(detectFeatures("form.addEventListener(\"submit\", (event) => { event.preventDefault(); });").includes("dom-prevent-default"));
  const f = detectFeatures('const b = document.querySelector("#b"); b.addEventListener("click", () => { b.textContent = "x"; b.classList.add("on"); const li = document.createElement("li"); b.appendChild(li); });');
  for (const id of ['dom-query', 'dom-text', 'dom-class', 'dom-event', 'dom-create']) assert.ok(f.includes(id), id);
  assert.deepEqual(detectFeatures('const s = "document.querySelector(x).textContent";'), ['const']);
  assert.ok(!detectFeatures('const n = list.length;').some((id) => id.startsWith('dom-')));
});

test('import and export statements are detected', () => {
  assert.ok(detectFeatures('export function add(a, b) { return a + b; }').includes('module-export'));
  assert.ok(detectFeatures('export default 1;').includes('module-export'));
  assert.ok(detectFeatures('export { a, b };').includes('module-export'));
  for (const code of ['import { a } from "./m.js";', 'import m from "./m.js";', 'import * as m from "./m.js";', 'import m, { a } from "./m.js";']) {
    assert.ok(detectFeatures(code).includes('module-import'), code);
  }
  assert.ok(!detectFeatures('const s = "import { a } from x"; // export default').some((id) => id.startsWith('module-')));
});

test('pop and shift are detected', () => {
  assert.ok(detectFeatures('const top = stack.pop();').includes('array-pop-shift'));
  assert.ok(detectFeatures('const first = queue.shift();').includes('array-pop-shift'));
  assert.ok(!detectFeatures('const s = "a.pop()";').includes('array-pop-shift'));
});

test('extends, finally and instanceof are detected', () => {
  const f = detectFeatures('class A extends Error { constructor(m) { super(m); } }');
  assert.ok(f.includes('class-extends') && f.includes('class'));
  assert.ok(detectFeatures('try { a(); } finally { b(); }').includes('try-finally'));
  assert.ok(detectFeatures('if (e instanceof TypeError) { x(); }').includes('instanceof'));
  assert.ok(!detectFeatures('const s = "class A extends B finally { instanceof }";').some((id) => ['class-extends', 'try-finally', 'instanceof'].includes(id)));
});

test('Map and Set are detected', () => {
  assert.ok(detectFeatures('const m = new Map();').includes('map-set'));
  assert.ok(detectFeatures('const s = new Set([1, 2]);').includes('map-set'));
  assert.ok(!detectFeatures('const m = map.get("a"); const s = "new Map()";').includes('map-set'));
});

test('regular expressions are detected, division is not', () => {
  for (const code of ['const re = /^\\d+$/;', 'if (/abc/i.test(s)) { x(); }', 's.replace(/a/g, "b");', 'return /x/.test(s);', 'const r = new RegExp("a");', 'const m = s.match(/[a-z/]+/g);']) {
    assert.ok(detectFeatures(code).includes('regex'), code);
  }
  for (const code of ['const half = total / 2;', 'const r = (a + b) / 2 / c;', 'x = a / b; y = c / d;', 'const s = "/abc/";', '// a / b / c']) {
    assert.ok(!detectFeatures(code).includes('regex'), code);
  }
});

test('JSON.stringify and JSON.parse are detected', () => {
  assert.ok(detectFeatures('const s = JSON.stringify(obj);').includes('json'));
  assert.ok(detectFeatures('const o = JSON.parse(text);').includes('json'));
  assert.ok(!detectFeatures('const s = "JSON.parse(x)";').includes('json'));
});

test('interval: setInterval / clearInterval', () => {
  assert.ok(detectFeatures('const id = setInterval(tick, 100);').includes('interval'));
  assert.ok(detectFeatures('clearInterval(id);').includes('interval'));
  assert.ok(!detectFeatures('setTimeout(tick, 100); const setIntervalMs = 5;').includes('interval'));
});

test('class-accessor and class-static', () => {
  assert.ok(detectFeatures('class A {\n  get area() {\n    return 1;\n  }\n}').includes('class-accessor'));
  assert.ok(detectFeatures('class A {\n  set width(v) {\n    this.w = v;\n  }\n}').includes('class-accessor'));
  assert.ok(!detectFeatures('const v = map.get(key);\nset.add(1);\nconst get = 1;').includes('class-accessor'));
  assert.ok(detectFeatures('class A {\n  static from(x) {\n    return new A();\n  }\n}').includes('class-static'));
  assert.ok(!detectFeatures('const staticValue = 1;').includes('class-static'));
});

test('generator: function* and yield', () => {
  assert.ok(detectFeatures('function* count() {\n  yield 1;\n}').includes('generator'));
  assert.ok(detectFeatures('const g = function *() { yield 2; };').includes('generator'));
  assert.ok(!detectFeatures('const fieldYield = 3; const s = "yield";').includes('generator'));
});

test('iterator-protocol: Symbol.iterator', () => {
  assert.ok(detectFeatures('class A {\n  [Symbol.iterator]() {\n    return { next() { return { done: true }; } };\n  }\n}').includes('iterator-protocol'));
  assert.ok(!detectFeatures('const s = "Symbol.iterator"; const symbolic = 1;').includes('iterator-protocol'));
});

test('string-pad: padStart / padEnd / repeat', () => {
  assert.ok(detectFeatures('const s = String(n).padStart(2, "0");').includes('string-pad'));
  assert.ok(detectFeatures('name.padEnd(10)').includes('string-pad'));
  assert.ok(detectFeatures('"-".repeat(16)').includes('string-pad'));
  assert.ok(!detectFeatures('const repeat = 3; const padStart = 1;').includes('string-pad'));
});

test('array-create: Array.from / fill / flat', () => {
  assert.ok(detectFeatures('const a = Array.from({ length: 3 }, () => 0);').includes('array-create'));
  assert.ok(detectFeatures('row.fill(0);').includes('array-create'));
  assert.ok(detectFeatures('const all = grid.flat();').includes('array-create'));
  assert.ok(!detectFeatures('const fill = 1; const flatten = 2; arr.flatMap').includes('array-create'));
});

test('bitwise: shifts, & and |, but not && or ||', () => {
  assert.ok(detectFeatures('const all = 1 << n;').includes('bitwise'));
  assert.ok(detectFeatures('if (mask & (1 << i)) {}').includes('bitwise'));
  assert.ok(detectFeatures('const half = x >> 1;').includes('bitwise'));
  assert.ok(detectFeatures('const both = a | b;').includes('bitwise'));
  assert.ok(!detectFeatures('if (a && b || c) {} const s = "x & y | z";').includes('bitwise'));
});

test('async-iteration: for await and async generators', () => {
  assert.ok(detectFeatures('for await (const x of source) {}').includes('async-iteration'));
  assert.ok(detectFeatures('async function* ticks() { yield 1; }').includes('async-iteration'));
  assert.ok(detectFeatures('const o = { async *items() { yield 1; } };').includes('async-iteration'));
  assert.ok(!detectFeatures('async function f() { await g(); for (const x of xs) {} }').includes('async-iteration'));
});
