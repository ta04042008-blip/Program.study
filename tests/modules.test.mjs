import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const PSModules = require('../src/js/modules.js');

/** Output of the files run as real ES modules (node, "type": "module"). */
function realOutput(files, entry) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ps-esm-'));
  try {
    fs.writeFileSync(path.join(dir, 'package.json'), '{"type":"module"}');
    for (const f of files) fs.writeFileSync(path.join(dir, f.name), f.code);
    return execFileSync(process.execPath, [path.join(dir, entry)], { encoding: 'utf8' }).trim().split('\n');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

/** Output of the bundled script (one plain script, as the exercise runner sees it). */
function bundledOutput(files, entry) {
  const r = PSModules.bundle(files, entry);
  assert.ok(r.ok, r.error);
  const logs = [];
  vm.runInNewContext(r.code, { console: { log: (...a) => logs.push(a.map(String).join(' ')) } });
  return logs;
}

const CASES = {
  'named exports, renamed import, const list': [
    { name: 'math.js', code: 'export function add(a, b) {\n  return a + b;\n}\nexport const PI = 3, E = 2;\nconst secret = 42;\n' },
    { name: 'main.js', code: 'import { add, PI as pi, E } from "./math.js";\nconsole.log(add(1, 2), pi, E);\nconsole.log(typeof secret);\n' }
  ],
  'export list, default expression and namespace import': [
    { name: 'util.js', code: 'const double = (n) => n * 2;\nfunction triple(n) { return n * 3; }\nexport { double, triple as times3 };\nexport default { name: "util" };\n' },
    { name: 'main.js', code: 'import u, { double } from "./util.js";\nimport * as all from "./util.js";\nconsole.log(u.name, double(4), all.times3(2), Object.keys(all).sort().join(","));\n' }
  ],
  'default class and chains of files, each file runs once': [
    { name: 'counter.js', code: 'console.log("counter loaded");\nexport default class Counter {\n  constructor() { this.n = 0; }\n  up() { this.n++; return this.n; }\n}\n' },
    { name: 'app.js', code: 'import Counter from "./counter.js";\nexport function make() { return new Counter(); }\n' },
    { name: 'main.js', code: 'import { make } from "./app.js";\nimport Counter from "./counter.js";\nconst c = make();\nc.up();\nconsole.log(c.up(), c instanceof Counter);\n' }
  ],
  'strings and comments that look like import / export are left alone': [
    { name: 'text.js', code: '// export function fake() {}\nexport const s = "import { x } from \'./y.js\'";\nexport let t = `export default ${1 + 1}`;\n' },
    { name: 'main.js', code: '/* import nothing */\nimport { s, t } from "./text.js";\nconsole.log(s);\nconsole.log(t);\n' }
  ],
  'statements without semicolons': [
    { name: 'a.js', code: 'export const x = 1\nexport const y = [\n  2,\n  3\n]\nexport default function greet(name) {\n  return "hi " + name\n}\n' },
    { name: 'main.js', code: 'import greet, { x, y } from "./a.js"\nconsole.log(greet("A"), x, y.length)\n' }
  ]
};

for (const [title, files] of Object.entries(CASES)) {
  test(`bundle matches real ES modules: ${title}`, () => {
    assert.deepEqual(bundledOutput(files, 'main.js'), realOutput(files, 'main.js'));
  });
}

test('the entry file stays at the top level, so tests can see its names', () => {
  const r = PSModules.bundle([
    { name: 'm.js', code: 'export const k = 5;' },
    { name: 'main.js', code: 'import { k } from "./m.js";\nfunction twice() { return k * 2; }' }
  ], 'main.js');
  assert.ok(r.ok);
  assert.equal(vm.runInNewContext(r.code + '\ntwice();'), 10);
});

test('exports are read-only from outside', () => {
  const r = PSModules.bundle([
    { name: 'm.js', code: 'export const k = 5;' },
    { name: 'main.js', code: 'import * as m from "./m.js";\n"use strict";\nlet failed = false;\ntry { m.k = 6; } catch (e) { failed = true; }\nm.k;' }
  ], 'main.js');
  assert.equal(vm.runInNewContext(r.code), 5);
});

test('mistakes are explained in Japanese', () => {
  const err = (files, entry = 'main.js') => PSModules.bundle(files, entry).error;
  assert.match(err([{ name: 'm.js', code: 'export const a = 1;' }, { name: 'main.js', code: 'import { b } from "./m.js";' }]), /m\.js に b という export はありません/);
  assert.match(err([{ name: 'm.js', code: 'export const a = 1;' }, { name: 'main.js', code: 'import x from "./m.js";' }]), /export default がありません/);
  assert.match(err([{ name: 'main.js', code: 'import { a } from "./nope.js";' }]), /ファイル nope\.js がありません/);
  assert.match(err([{ name: 'main.js', code: 'import fs from "fs";' }]), /同じ演習のファイルだけ/);
  assert.match(err([{ name: 'a.js', code: 'import { b } from "./b.js"; export const a = 1;' }, { name: 'b.js', code: 'import { a } from "./a.js"; export const b = 1;' }, { name: 'main.js', code: 'import { a } from "./a.js";' }]), /循環参照/);
  assert.match(err([{ name: 'main.js', code: 'function f() { import { a } from "./m.js"; }' }]), /いちばん外側/);
  assert.match(err([{ name: 'm.js', code: 'export const a = 1;\nexport { a };' }, { name: 'main.js', code: 'import { a } from "./m.js";' }]), /2 回 export/);
  assert.match(err([{ name: 'm.js', code: 'export const { a, b } = obj;' }, { name: 'main.js', code: '' }], 'm.js'), /分割代入/);
  assert.match(err([{ name: 'm.js', code: 'export { a } from "./x.js";' }], 'm.js'), /対応していません/);
});

test('line numbers of the bundle map back to each file and line', () => {
  const files = [
    { name: 'math.js', code: 'export function add(a, b) {\n  return a + b;\n}\nexport function bad() {\n  return missing;\n}\n' },
    { name: 'main.js', code: 'import {\n  add,\n  bad\n} from "./math.js";\nconst x = add(1, 2);\nundefinedThing();\n' }
  ];
  const r = PSModules.bundle(files, 'main.js');
  const bundleLines = r.code.split('\n');
  for (const f of files) {
    f.code.split('\n').forEach((text, i) => {
      if (/import|export|^\s*(add|bad),?$|^\}/.test(text) || !text.trim()) return; // rewritten lines
      const n = bundleLines.indexOf(text) + 1;
      assert.ok(n > 0, `${f.name}:${i + 1} "${text}" not found in the bundle`);
      assert.deepEqual(PSModules.locate(r.lines, n), { name: f.name, line: i + 1 }, `${f.name}:${i + 1}`);
    });
  }
  assert.equal(PSModules.locate(r.lines, 1), null, 'glue code has no location');
});
