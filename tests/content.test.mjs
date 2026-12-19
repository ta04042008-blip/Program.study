import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { validateAll, validateLesson, checkHints, validateQuiz } from '../scripts/lib/validate.mjs';

test('all repository content is valid', () => {
  const report = validateAll();
  const msgs = [...report.globalErrors, ...report.lessons.flatMap((l) => l.errors.map((e) => `${l.label}: ${e}`))];
  assert.deepEqual(msgs, []);
  assert.ok(report.lessons.length > 0);
});

function lesson(overrides = {}) {
  return {
    dir: 'x-lesson',
    meta: {
      id: 'x-lesson', title: 'T', status: 'draft', objectives: ['o'],
      exercise: { hints: ['h'], tests: [
        { name: 'a', code: 'assert.equal(f(), 1);' },
        { name: 'b', code: 'assert.equal(f() + 1, 2);' }
      ] }
    },
    body: 'x'.repeat(250),
    instructions: '関数 f を作る',
    starter: 'function f() {}',
    solution: 'function f() { return 1; }',
    ...overrides
  };
}

test('validator accepts a well-formed lesson', () => {
  assert.deepEqual(validateLesson('c', lesson()).errors, []);
});

test('validator rejects a solution that fails', () => {
  const r = validateLesson('c', lesson({ solution: 'function f() { return 2; }' }));
  assert.ok(r.errors.some((e) => e.includes('模範解答')));
});

test('validator rejects a starter that already passes', () => {
  const r = validateLesson('c', lesson({ starter: 'function f() { return 1; }' }));
  assert.ok(r.errors.some((e) => e.includes('starter')));
});

test('validator rejects tests that always pass', () => {
  const l = lesson();
  l.meta.exercise.tests.push({ name: 'always', code: 'assert.ok(true);' });
  const r = validateLesson('c', l);
  assert.ok(r.errors.some((e) => e.includes('always')));
});

test('validator rejects unclosed code fences, TODO markers and short bodies', () => {
  assert.ok(validateLesson('c', lesson({ body: '```js\n' + 'x'.repeat(250) })).errors.some((e) => e.includes('閉じられて')));
  assert.ok(validateLesson('c', lesson({ body: 'TODO ' + 'x'.repeat(250) })).errors.some((e) => e.includes('TODO')));
  assert.ok(validateLesson('c', lesson({ body: 'short' })).errors.some((e) => e.includes('短すぎ')));
});

test('validator rejects bad metadata', () => {
  const l = lesson();
  l.meta.status = 'live';
  l.meta.id = 'other';
  const errs = validateLesson('c', l).errors;
  assert.ok(errs.some((e) => e.includes('status')));
  assert.ok(errs.some((e) => e.includes('meta.id')));
});

function multiLesson() {
  const ex = (i, solution) => ({
    index: i,
    meta: { hints: ['h'], tests: [{ name: 'a', code: 'assert.equal(f(), 1);' }, { name: 'b', code: 'assert.equal(f() * 2, 2);' }] },
    instructions: '関数 f を作る',
    starter: 'function f() {}',
    solution
  });
  const l = lesson();
  delete l.meta.exercise;
  l.meta.exercises = [{}, {}];
  l.exercises = [ex(0, 'function f() { return 1; }'), ex(1, 'function f() { return 1; }')];
  l.extraFiles = ['exercise-2.md', 'solution-2.js', 'starter-2.js'];
  return l;
}

test('validator accepts a lesson with several exercises', () => {
  assert.deepEqual(validateLesson('c', multiLesson()).errors, []);
});

test('validator reports which exercise is broken', () => {
  const l = multiLesson();
  l.exercises[1].solution = 'function f() { return 3; }';
  const errs = validateLesson('c', l).errors;
  assert.ok(errs.some((e) => e.startsWith('演習2: 模範解答')), errs.join('\n'));
  assert.ok(!errs.some((e) => e.startsWith('演習1')));
});

test('validator rejects exercise files without a matching exercise', () => {
  const l = multiLesson();
  l.extraFiles.push('starter-3.js');
  assert.ok(validateLesson('c', l).errors.some((e) => e.includes('starter-3.js')));
});

test('validator rejects exercise and exercises together', () => {
  const l = multiLesson();
  l.meta.exercise = {};
  assert.ok(validateLesson('c', l).errors.some((e) => e.includes('同時に指定できません')));
});

test('quiz validation', () => {
  const ok = { question: 'Q', choices: ['a', 'b'], answer: 1, explanation: 'E' };
  const run = (quiz) => { const l = lesson(); l.meta.quiz = quiz; return validateLesson('c', l).errors; };
  assert.deepEqual(run([ok]), []);
  assert.ok(run([]).some((e) => e.includes('1 問以上')));
  assert.ok(run([{ ...ok, answer: 2 }]).some((e) => e.includes('answer')));
  assert.ok(run([{ ...ok, answer: '1' }]).some((e) => e.includes('answer')));
  assert.ok(run([{ ...ok, choices: ['a'] }]).some((e) => e.includes('choices')));
  assert.ok(run([{ ...ok, choices: ['a', 'a '] }]).some((e) => e.includes('同じ選択肢')));
  assert.ok(run([{ ...ok, explanation: '' }]).some((e) => e.includes('explanation')));
  assert.ok(run([{ ...ok, question: ' ' }]).some((e) => e.includes('question')));
});

test('glossary validation', async () => {
  const { validateGlossary } = await import('../scripts/lib/validate.mjs');
  const labels = new Set(['c/l1']);
  const ok = { id: 'term-a', term: '用語', reading: 'ようご', description: '説明', lessons: ['c/l1'] };
  assert.deepEqual(validateGlossary({ terms: [ok] }, labels), []);
  assert.deepEqual(validateGlossary(null, labels), []);
  const errs = validateGlossary({ terms: [ok, { ...ok }, { ...ok, id: 'b', term: 'x', reading: 'Yougo', lessons: ['c/missing'] }] }, labels);
  assert.ok(errs.some((e) => e.includes('id が重複')));
  assert.ok(errs.some((e) => e.includes('同じ用語')));
  assert.ok(errs.some((e) => e.includes('ひらがな')));
  assert.ok(errs.some((e) => e.includes('c/missing')));
  const b = { ...ok, id: 'term-b', term: '用語 B' };
  assert.deepEqual(validateGlossary({ terms: [{ ...ok, related: ['term-b'] }, b] }, labels), []);
  const rel = validateGlossary({ terms: [{ ...ok, related: ['term-a', 'nope', 'term-b', 'term-b'] }, b, { ...ok, id: 'c', term: 'C', related: 'term-a' }] }, labels);
  assert.ok(rel.some((e) => e.includes('自分自身')));
  assert.ok(rel.some((e) => e.includes('存在しない用語 nope')));
  assert.ok(rel.some((e) => e.includes('term-b が重複')));
  assert.ok(rel.some((e) => e.includes('related は用語 ID の配列')));
});

test('difficulty steps: warns on steep jumps, honors allowDifficultyStep', async () => {
  const { checkDifficultySteps, codeLines } = await import('../scripts/lib/validate.mjs');
  const code = (n) => Array.from({ length: n }, (_, i) => 'x' + i + '();').join('\n');
  const lesson = (label, sizes, meta = {}) => ({ label, meta, exercises: sizes.map((n) => ({ solution: code(n) })) });
  assert.equal(codeLines('a();\n\n  // comment\nb();'), 2);
  const { writtenLines } = await import('../scripts/lib/validate.mjs');
  assert.equal(writtenLines('function f() {\n  return 1;\n}\nf();', 'function f() {\n  // ここに書く\n}\nf();'), 1);
  const w = checkDifficultySteps([
    lesson('c/1', [4]),
    lesson('c/2', [6]),
    lesson('c/3', [20]), // 20 > 6 * 2 and +14 → warn
    lesson('c/4', [5, 18]), // 18 within lesson: > 5 * 2 and +13 → warn; first exercise fine
    lesson('c/5', [5, 18], { allowDifficultyStep: true }),
    lesson('c/6', [21]), // compared with the longest so far (20) → fine
    lesson('c/7', [3], { introduces: ['a', 'b', 'c', 'd', 'e'] })
  ]);
  assert.deepEqual(Object.keys(w).sort(), ['c/3', 'c/4', 'c/7']);
  assert.match(w['c/3'][0], /20 行/);
  assert.match(w['c/4'][0], /演習 2/);
  assert.match(w['c/3'][0], /書く行数/);
  assert.match(w['c/7'][0], /新しい文法が 5 個/);
  // A course with prerequisites starts from what the learner already did there.
  assert.deepEqual(checkDifficultySteps([lesson('d/1', [12])], undefined, 10), {});
  assert.equal(Object.keys(checkDifficultySteps([lesson('d/1', [30])], undefined, 10)).length, 1);
});

test('consistency: instructions name what the tests use, and match the solution', async () => {
  const { checkConsistency } = await import('../scripts/lib/validate.mjs');
  const sol = 'function findMax(nums) {\n  return nums[0];\n}\nconst nums = [1];\nconsole.log(findMax(nums));';
  const tests = [{ code: 'assert.equal(findMax([3]), 3);' }, { code: 'const nums = [2]; assert.equal(findMax(nums), 2);' }];
  assert.deepEqual(checkConsistency('関数 `findMax(nums)` を作りましょう。', sol, tests), []);
  // The tests call findMax but the instructions never say so.
  const w1 = checkConsistency('最大値を返す関数を作りましょう。', sol, tests);
  assert.equal(w1.length, 1);
  assert.match(w1[0], /「findMax」が問題文に書かれていません/);
  // The instructions use another name than the solution.
  const w2 = checkConsistency('関数 `getMax(nums)` を作りましょう（findMax）。', sol, tests);
  assert.equal(w2.length, 1);
  assert.match(w2[0], /「getMax\(…\)」が模範解答に出てきません/);
  // Class methods, parameters and built-ins the solution uses are fine.
  assert.deepEqual(checkConsistency('`new Box(w)` の `area()` と `split(" ")`', 'class Box {\n  area() { return "a b".split(" ").length; }\n}', [{ code: 'new Box(1).area();' }]), []);
});

test('DOM lessons: structure is checked in Node, execution is left to validate:dom', async () => {
  const { validateLesson } = await import('../scripts/lib/validate.mjs');
  const { loadContent } = await import('../scripts/lib/content.mjs');
  const dir = new URL('./fixtures/dom-content/courses', import.meta.url).pathname;
  const report = validateAll(loadContent(dir));
  assert.deepEqual(report.lessons.map((l) => [l.label, l.errors.length, l.runtime]), [['dom-sample/01-good', 0, 'dom'], ['dom-sample/02-bad', 0, 'dom']]);
  const lesson = loadContent(dir).courses[0].lessons[0];
  assert.match(validateLesson('dom-sample', { ...lesson, page: null }, 'dom').errors.join(), /page\.html がありません/);
  assert.match(validateLesson('dom-sample', { ...lesson, page: '<button onclick="x()">a</button>' }, 'dom').errors.join(), /on〜 属性/);
  assert.match(validateLesson('dom-sample', { ...lesson, page: '<script src="a.js"></script>' }, 'dom').errors.join(), /script/);
});

test('course runtime must be js or dom', async () => {
  const { loadContent } = await import('../scripts/lib/content.mjs');
  const content = loadContent(new URL('./fixtures/dom-content/courses', import.meta.url).pathname);
  content.courses[0].course = { ...content.courses[0].course, runtime: 'python' };
  assert.match(validateAll(content).globalErrors.join(), /runtime は js \/ dom/);
});

test('multi-file exercises: files are bundled with PSModules and checked like single-file ones', async () => {
  const { loadContent } = await import('../scripts/lib/content.mjs');
  const { validateLesson, exerciseProgram } = await import('../scripts/lib/validate.mjs');
  const dir = new URL('./fixtures/module-content/courses', import.meta.url).pathname;
  const content = loadContent(dir);
  const report = validateAll(content);
  assert.deepEqual(report.lessons.map((l) => [l.label, l.errors]), [['mod-sample/01-files', []]]);
  const lesson = content.courses[0].lessons[0];
  const ex = lesson.exercises[0];
  assert.deepEqual(ex.sources.map((f) => [f.name, f.readonly]), [['data.js', true], ['math.js', false], ['main.js', false]]);
  assert.equal(ex.entry, 'main.js');
  assert.equal(ex.sources[0].solution, ex.sources[0].starter, 'a read-only file has no solution file');
  assert.ok(exerciseProgram(ex, 'solution').code.includes('__modules["math.js"]'));
  const withSources = (sources) => ({ ...lesson, exercises: [{ ...ex, sources }] });
  // A solution that imports a name the file does not export is reported with the module error.
  const broken = ex.sources.map((f) => (f.name === 'main.js' ? { ...f, solution: 'import { triple } from "./math.js";\nconst result = 20;' } : f));
  assert.match(validateLesson('mod-sample', withSources(broken)).errors.join(), /math\.js に triple という export はありません/);
  // Missing per-file starter / solution files are named.
  const missing = ex.sources.map((f) => (f.name === 'math.js' ? { ...f, solution: null } : f));
  assert.match(validateLesson('mod-sample', withSources(missing)).errors.join(), /solution\.math\.js がありません/);
  assert.match(validateLesson('mod-sample', lesson, 'dom').errors.join(), /DOM 演習では複数ファイル/);
});

test('tests may only use the assert methods the harness provides', async () => {
  const { validateLesson } = await import('../scripts/lib/validate.mjs');
  const { loadContent } = await import('../scripts/lib/content.mjs');
  const lesson = loadContent(new URL('./fixtures/dom-content/courses', import.meta.url).pathname).courses[0].lessons[0];
  const ex = lesson.exercises[0];
  const tests = [...ex.meta.tests, { name: 'x', code: 'assert.notEqual(1, 2);' }];
  const bad = { ...lesson, exercises: [{ ...ex, meta: { ...ex.meta, tests } }] };
  assert.match(validateLesson('dom-sample', bad, 'dom').errors.join(), /assert\.notEqual は使えません/);
  assert.deepEqual(validateLesson('dom-sample', lesson, 'dom').errors, []);
});

test('a starter that runs into the time limit is reported', () => {
  // Run in a child process: vm's timeout interrupting a long run can upset the test runner itself.
  const script = `
    import { validateLesson } from './scripts/lib/validate.mjs';
    const lesson = { dir: 'x-lesson', meta: { id: 'x-lesson', title: 'T', status: 'draft', objectives: ['o'],
      exercise: { hints: ['h'], tests: [{ name: 'a', code: 'assert.equal(f(), 1);' }, { name: 'b', code: 'assert.equal(f() + 1, 2);' }] } },
      body: 'x'.repeat(250), instructions: '関数 f を作る',
      starter: 'function f() { while (true) {} }', solution: 'function f() { return 1; }' };
    console.log(JSON.stringify(validateLesson('c', lesson).warnings));`;
  const r = spawnSync(process.execPath, ['--input-type=module', '-e', script], { cwd: new URL('..', import.meta.url), encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  assert.ok(JSON.parse(r.stdout).some((w) => w.includes('実行時間の上限を超えます')), r.stdout);
});

test('checkHints warns about functions in hints that the solution does not use', () => {
  const solution = 'function total(items) {\n  return items.reduce((s, x) => s + x.price, 0);\n}';
  const starter = 'const tax = (n) => Math.floor(n * 1.1);\nfunction total(items) {\n  return 0;\n}';
  assert.deepEqual(checkHints(['items.reduce((s, x) => s + x.price, 0) を使います。', 'if (items.length === 0) は不要です。Math.floor( は用意済み。'], solution, starter), []);
  const w = checkHints(['for (const x of items) の中で sum += x.price; とし、最後に Math.round(sum) を返します。', 'Math.round( と sumPrices(items) を使います。'], solution, starter);
  assert.equal(w.length, 2, w.join('\n'));
  assert.match(w[0], /ヒント 1 の「round\(…\)」/);
  assert.match(w[1], /ヒント 2 の「sumPrices\(…\)」/);
  assert.deepEqual(checkHints(undefined, solution, starter), []);
});

test('content gives the same results in time zones with and without daylight saving time', () => {
  const run = (tz) => {
    const r = spawnSync(process.execPath, ['scripts/validate-content.mjs', '--json'], { env: { ...process.env, TZ: tz }, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
    const report = JSON.parse(r.stdout);
    return { ok: report.ok, lessons: report.lessons.map((l) => [l.label, l.errors, l.warnings]) };
  };
  const base = run('UTC');
  assert.equal(base.ok, true);
  for (const tz of ['America/New_York', 'Asia/Tokyo', 'Australia/Sydney']) {
    assert.deepEqual(run(tz), base, tz + ' で検査の結果が変わりました（日付や時刻に依存する教材がないか確認してください）');
  }
});

test('validateQuiz rejects repeated questions and choices that rely on their position', () => {
  const q = (question, choices) => ({ question, choices, answer: 0, explanation: '解説' });
  const run = (quiz) => { const errors = []; validateQuiz(quiz, errors); return errors; };
  assert.deepEqual(run([q('1 + 1 は？', ['2', '3']), q('2 + 2 は？', ['4', '5'])]), []);
  assert.match(run([q('1 + 1 は？', ['2', '3']), q('1 + 1 は？ ', ['2', '4'])]).join(), /quiz\[1\]: quiz\[0\] と同じ問題文です/);
  for (const bad of ['上の 2 つ', '上記のすべて', '以上のすべて', 'A と B の両方']) {
    assert.match(run([q('正しいのは？', ['x', bad])]).join(), /位置に頼っています/, bad);
  }
  // Ordinary wording that only looks similar is fine.
  assert.deepEqual(run([q('どうする？', ['コードを全部消して最初から書き直す', 'まだどれも決まっていない', '上の行から順に読む'])]), []);
  assert.match(run([q('正しいのは？', ['同じ', '同じ '])]).join(), /同じ選択肢があります/);
});

test('raw HTML in lesson Markdown is reported (it would show as text)', async () => {
  const { rawHtmlTags } = await import('../scripts/lib/validate.mjs');
  assert.deepEqual(rawHtmlTags('p<sup>a</sup> × q'), ['<sup>', '</sup>']);
  assert.deepEqual(rawHtmlTags('改行<br>と <img src="x.png" /> と <div class="a">'), ['<br>', '<img src="x.png" />', '<div class="a">']);
  // code, comparisons and arrows are fine
  assert.deepEqual(rawHtmlTags('`<sup>` と a < b と x <= y と <-- と 1<2'), []);
  assert.deepEqual(rawHtmlTags('```js\nel.innerHTML = "<b>x</b>";\n```\n本文'), []);
  assert.deepEqual(rawHtmlTags(''), []);
});
