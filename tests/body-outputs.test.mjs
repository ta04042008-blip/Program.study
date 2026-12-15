import test from 'node:test';
import assert from 'node:assert/strict';
import { checkBodyOutputs, expectedOutput, jsBlocks } from '../scripts/lib/body-outputs.mjs';
import { validateLesson } from '../scripts/lib/validate.mjs';

const md = (code) => '本文\n\n```js\n' + code + '\n```\n';

test('jsBlocks takes only js code blocks', () => {
  assert.deepEqual(jsBlocks('```js\na\n```\n```\nb\n```\n```javascript\nc\n```'), ['a\n', 'c\n']);
});

test('matching comments pass, wrong ones are reported with block and line', () => {
  assert.deepEqual(checkBodyOutputs(md('console.log(1 + 1); // 2\nconsole.log([1, "a"]); // [1, "a"]\nconsole.log("x", 3); // x 3')), []);
  assert.deepEqual(checkBodyOutputs(md('const a = 1;\nconsole.log(a + 1); // 3')), [{ block: 1, line: 2, expected: '3', actual: '2' }]);
});

test('strings are shown without quotes, as on the site', () => {
  assert.deepEqual(checkBodyOutputs(md('console.log((0.3).toFixed(2)); // "0.30"')), [{ block: 1, line: 1, expected: '"0.30"', actual: '0.30' }]);
  assert.deepEqual(checkBodyOutputs(md('console.log((0.3).toFixed(2)); // 0.30（文字列）')), []);
});

test('trailing notes, loops, lines that never run and comments in strings are handled', () => {
  assert.equal(expectedOutput('[3, 1]（最初に出てきた順）'), '[3, 1]');
  assert.deepEqual(checkBodyOutputs(md('console.log("A（1）"); // A（1）')), [], 'a note that is part of the output still matches');
  assert.deepEqual(checkBodyOutputs(md('for (let i = 0; i < 3; i++) { console.log(i); } // 0, 1, 2')), [], 'lines run several times are skipped');
  assert.deepEqual(checkBodyOutputs(md('if (false) { console.log(1); } // 2')), [], 'lines that never run are skipped');
  assert.deepEqual(checkBodyOutputs(md('console.log("http://example.com");')), []);
  assert.deepEqual(checkBodyOutputs(md('throw new Error("x");\nconsole.log(1); // 2')), []);
});

test('blocks can use what earlier blocks defined', () => {
  const body = md('function twice(n) {\n  return n * 2;\n}') + md('try {\n  console.log(twice(4)); // 8\n} catch (e) {\n  console.log(e.message);\n}');
  assert.deepEqual(checkBodyOutputs(body), []);
  assert.deepEqual(checkBodyOutputs(body.replace('// 8', '// 9')), [{ block: 2, line: 2, expected: '9', actual: '8' }]);
});

test('validate warns about wrong output comments', () => {
  const lesson = {
    dir: 'x', meta: { id: 'x', title: 'X', status: 'draft', objectives: ['o'], exercise: { hints: ['h'], tests: [{ name: 't', code: 'assert.equal(f(), 1);' }] } },
    body: md('console.log(2 * 3); // 5') + 'あ'.repeat(200),
    instructions: 'f を作る', starter: 'function f() {}', solution: 'function f() { return 1; }'
  };
  const r = validateLesson('c', lesson);
  assert.ok(r.warnings.some((w) => w.includes('出力コメント「5」が実際の表示「6」と違います')), JSON.stringify(r));
});

test('earlier blocks that throw on purpose do not hide later blocks', () => {
  const body = md('function divide(a, b) {\n  if (b === 0) {\n    throw new Error("0 では割れません");\n  }\n  return a / b;\n}\ndivide(1, 0);') +
    md('try {\n  divide(1, 0);\n} catch (e) {\n  console.log("エラー：" + e.message); // エラー：0 では割れません\n}');
  assert.deepEqual(checkBodyOutputs(body), []);
  assert.equal(checkBodyOutputs(body.replace('// エラー：0', '// エラー：1')).length, 1);
});

test('async blocks that use an earlier block do not leave unhandled rejections', async () => {
  const seen = [];
  const onRejection = (e) => seen.push(String(e && e.message));
  process.on('unhandledRejection', onRejection);
  try {
    const body = md('function delay(ms, value) {\n  return new Promise((resolve) => setTimeout(() => resolve(value), ms));\n}') +
      md('async function main() {\n  const v = await delay(10, "A");\n  console.log(v); // A\n}\nmain();');
    assert.deepEqual(checkBodyOutputs(body), []);
    await new Promise((r) => setTimeout(r, 20));
    assert.deepEqual(seen, []);
  } finally {
    process.off('unhandledRejection', onRejection);
  }
});
