// Semantic validation of course content. Pure function: returns a report, never exits.
import { checkBodyOutputs } from './body-outputs.mjs';
import { createRequire } from 'node:module';
import { runCode } from './node-runner.mjs';
import { loadContent, exerciseFiles, exerciseMetas } from './content.mjs';
import { FEATURE_IDS, detectFeatures, codeBlocks, featureLabel, stripCode } from './syntax-features.mjs';

const require = createRequire(import.meta.url);
const PSModules = require('../../src/js/modules.js');
const ASSERT_METHODS = new Set(Object.keys(require('../../src/js/harness.js').assert));

/**
 * The program that actually runs for an exercise: the code itself, or, for a multi-file exercise,
 * its files bundled by PSModules (the same transform the browser uses). kind: 'starter' | 'solution'.
 * Returns { code } or { error }.
 */
export function exerciseProgram(ex, kind) {
  if (!ex.sources) return { code: ex[kind] };
  const r = PSModules.bundle(ex.sources.map((f) => ({ name: f.name, code: f[kind] })), ex.entry);
  return r.ok ? { code: r.code } : { error: r.error };
}

const SOURCE_NAME_RE = /^[a-z0-9][a-z0-9-]*\.js$/;

function checkSources(ex, prefix, errors, execute) {
  if (!ex.sources) return;
  if (!execute) errors.push(`${prefix}DOM 演習では複数ファイル（files）は使えません`);
  if (ex.sources.length < 2) errors.push(`${prefix}files には 2 つ以上のファイルを書きます`);
  const seen = new Set();
  const suffix = ex.index === 0 ? '' : `-${ex.index + 1}`;
  for (const f of ex.sources) {
    if (typeof f.name !== 'string' || !SOURCE_NAME_RE.test(f.name)) { errors.push(`${prefix}files のファイル名「${f.name}」は英小文字・数字・ハイフンと .js で書きます`); continue; }
    if (seen.has(f.name)) errors.push(`${prefix}files に ${f.name} が 2 回あります`);
    seen.add(f.name);
    if (typeof f.starter !== 'string') errors.push(`${prefix}starter${suffix}.${f.name} がありません`);
    if (!f.readonly && typeof f.solution !== 'string') errors.push(`${prefix}solution${suffix}.${f.name} がありません`);
  }
  if (ex.sources.length && ex.sources[ex.sources.length - 1].readonly) errors.push(`${prefix}最後のファイル（入口）は readonly にできません`);
}
const markdown = require('../../src/js/markdown.js');

export const STATUSES = ['draft', 'review', 'published'];
const ID_RE = /^[a-z0-9][a-z0-9-]*$/;
const MIN_BODY_CHARS = 200;
const MIN_TESTS = 2;

function isNonEmptyString(v) {
  return typeof v === 'string' && v.trim().length > 0;
}

/**
 * HTML tags written in the prose of a Markdown text (code blocks and inline code are skipped).
 * PSMarkdown escapes raw HTML, so a tag such as <sup> would show up as text (T-161).
 */
export function rawHtmlTags(src) {
  const prose = String(src || '')
    .replace(/^```[^\n]*\n[\s\S]*?^```[ \t]*$/gm, ' ')
    .replace(/`[^`\n]*`/g, ' ');
  return (prose.match(/<\/?[A-Za-z][A-Za-z0-9-]*(\s[^<>\n]*)?\/?>/g) || []);
}

function checkMarkdown(label, src, errors) {
  if (!isNonEmptyString(src)) {
    errors.push(`${label} が空です`);
    return;
  }
  const fences = (src.match(/^```/gm) || []).length;
  if (fences % 2 !== 0) errors.push(`${label}: コードブロック（\`\`\`）が閉じられていません`);
  if (/<\s*script/i.test(markdown.render(src))) errors.push(`${label}: 描画結果に <script> が含まれています`);
  if (/\b(TODO|FIXME|TBD)\b/.test(src)) errors.push(`${label}: TODO/FIXME などの未完成マーカーが残っています`);
  const tags = rawHtmlTags(src);
  if (tags.length) errors.push(`${label}: HTML のタグ ${tags.slice(0, 3).join(' ')} は使えません（文字のまま表示されます。インラインコードにするか、言葉で書いてください）`);
}

/** Lessons from loadContent() carry `exercises`; hand-built fixtures may use the legacy flat shape. */
function lessonExercises(lesson) {
  if (Array.isArray(lesson.exercises)) return lesson.exercises;
  return exerciseMetas(lesson.meta).map((m, i) => ({
    index: i,
    meta: m,
    files: exerciseFiles(i),
    instructions: i === 0 ? lesson.instructions : null,
    starter: i === 0 ? lesson.starter : null,
    solution: i === 0 ? lesson.solution : null
  }));
}

const hasWord = (text, name) => new RegExp('(^|[^\\w$])' + name.replace(/\$/g, '\\$') + '(?![\\w$])').test(text);

/**
 * Consistency between the instructions and the code (warnings only):
 * - every top-level function / class / variable of the solution that the tests use must be named in
 *   the instructions (names the tests declare themselves are ignored), so learners know what to write;
 * - every `name(` written in inline code in the instructions must appear in the solution's code,
 *   which catches functions renamed in one place but not the other.
 */
export function checkConsistency(instructions, solution, tests) {
  const out = [];
  const text = String(instructions || '');
  const sol = stripCode(String(solution || ''));
  const testCode = stripCode((tests || []).map((t) => t.code).join('\n'));
  const defined = new Set();
  for (const m of sol.matchAll(/^(?:async\s+)?function\s+([\w$]+)|^class\s+([\w$]+)|^(?:const|let)\s+([\w$]+)\s*=/gm)) defined.add(m[1] || m[2] || m[3]);
  const declaredInTests = new Set([...testCode.matchAll(/\b(?:const|let|var|function|class)\s+([\w$]+)/g)].map((m) => m[1]));
  for (const name of defined) {
    if (declaredInTests.has(name) || !hasWord(testCode, name)) continue;
    if (!hasWord(text, name)) out.push(`テストで使う「${name}」が問題文に書かれていません。作るものの名前を問題文に明記してください`);
  }
  const mentioned = new Set([...text.matchAll(/`(?:new\s+)?([A-Za-z_$][\w$]*)\(/g)].map((m) => m[1]));
  for (const name of mentioned) {
    if (!hasWord(sol, name)) out.push(`問題文の「${name}(…)」が模範解答に出てきません。名前の食い違いがないか確認してください`);
  }
  return out;
}

const HINT_NON_NAMES = new Set(['if', 'for', 'while', 'switch', 'catch', 'function', 'return', 'typeof', 'await', 'async', 'of', 'in']);

/**
 * Hints and solution must agree (warnings only): every `name(` / `.name(` called in a hint must appear in the
 * solution or the starter, which catches hints left behind when the solution was rewritten.
 */
export function checkHints(hints, solution, starter) {
  const out = [];
  if (!Array.isArray(hints)) return out;
  const code = String(solution || '') + '\n' + String(starter || '');
  const reported = new Set();
  hints.forEach((h, i) => {
    for (const m of String(h).matchAll(/([A-Za-z_$][\w$]*)\s*\(/g)) {
      const name = m[1];
      if (HINT_NON_NAMES.has(name) || reported.has(name) || hasWord(code, name)) continue;
      reported.add(name);
      out.push(`ヒント ${i + 1} の「${name}(…)」が模範解答に出てきません。ヒントと模範解答の食い違いがないか確認してください`);
    }
  });
  return out;
}

function validateExercise(ex, files, prefix, errors, warnings, execute = true) {
  const start = errors.length;
  const meta = ex.meta;
  if (!meta || typeof meta !== 'object') {
    errors.push(prefix + '演習の定義がオブジェクトではありません');
    return;
  }
  if (meta.title !== undefined && !isNonEmptyString(meta.title)) errors.push(prefix + 'title は空でない文字列にしてください');
  const mdErrors = [];
  checkMarkdown(files.instructions, ex.instructions, mdErrors);
  mdErrors.forEach((e) => errors.push(prefix + e));
  if (!Array.isArray(meta.hints) || !meta.hints.every(isNonEmptyString)) errors.push(prefix + 'hints は文字列の配列にしてください');
  else if (meta.hints.length === 0) warnings.push(prefix + 'ヒントがありません');

  const tests = meta.tests;
  if (!Array.isArray(tests) || tests.length < MIN_TESTS) {
    errors.push(`${prefix}tests は ${MIN_TESTS} 件以上必要です`);
    return;
  }
  const names = new Set();
  tests.forEach((t, i) => {
    if (!t || !isNonEmptyString(t.name) || !isNonEmptyString(t.code)) errors.push(`${prefix}tests[${i}] に name と code が必要です`);
    else if (names.has(t.name)) errors.push(`${prefix}テスト名が重複しています: ${t.name}`);
    else names.add(t.name);
    if (t && typeof t.code === 'string') {
      // Tests run with the harness's own assert (not Node's): catch methods it does not have, also for DOM lessons.
      for (const m of t.code.matchAll(/\bassert\.(\w+)/g)) {
        if (!ASSERT_METHODS.has(m[1])) errors.push(`${prefix}テスト「${t.name}」の assert.${m[1]} は使えません（使えるのは ${[...ASSERT_METHODS].join(' / ')}）`);
      }
    }
  });
  checkSources(ex, prefix, errors, execute);
  if (!ex.sources) {
    if (typeof ex.starter !== 'string') errors.push(`${prefix}${files.starter} がありません`);
    if (!isNonEmptyString(ex.solution)) errors.push(`${prefix}${files.solution} がありません`);
  }
  if (errors.length > start) return;
  if (!execute) {
    // DOM exercises cannot run in Node: scripts/validate-dom.mjs applies the execution rules in a real browser.
    if (ex.solution.trim() === String(ex.starter).trim()) errors.push(`${prefix}${files.starter} と ${files.solution} が同一です`);
    checkConsistency(ex.instructions, ex.solution, tests).forEach((w) => warnings.push(prefix + w));
    checkHints(meta.hints, ex.solution, ex.starter).forEach((w) => warnings.push(prefix + w));
    return;
  }

  // The reference solution must pass every test, twice (determinism).
  const solutionProgram = exerciseProgram(ex, 'solution');
  const starterProgram = exerciseProgram(ex, 'starter');
  if (solutionProgram.error) errors.push(`${prefix}模範解答のファイルをまとめられません: ${solutionProgram.error}`);
  if (starterProgram.error) errors.push(`${prefix}初期コードのファイルをまとめられません: ${starterProgram.error}`);
  if (solutionProgram.error || starterProgram.error) return;
  for (let round = 1; round <= 2; round++) {
    const res = runCode(solutionProgram.code, tests);
    if (!res.passed) {
      const failed = res.results.filter((r) => !r.passed).map((r) => `「${r.name}」: ${r.message}`);
      errors.push(`${prefix}模範解答がテストに合格しません（${round}回目）${res.error ? ' ' + res.error : ''} ${failed.join(' / ')}`.trim());
      break;
    }
  }
  // The starter code must run without a syntax error and must NOT pass (otherwise the exercise is trivial).
  const starterRes = runCode(starterProgram.code, tests);
  if (starterRes.error && starterRes.error.startsWith('構文エラー')) errors.push(`${prefix}${files.starter} に構文エラーがあります: ${starterRes.error}`);
  if (starterRes.passed) errors.push(`${prefix}初期コード（${files.starter}）のままでテストに合格してしまいます`);
  // A starter that runs into the time limit (e.g. an exponential recursion) is cut off by vm's timeout, which can
  // corrupt the Node test runner's async hooks. Starters should fail fast instead.
  if (starterRes.error && starterRes.error.includes('実行時間の上限')) warnings.push(`${prefix}初期コード（${files.starter}）のままだと実行時間の上限を超えます。すぐに終わる初期コードにしてください（例：return 0;）`);
  // Every test must be able to fail: each must fail on the starter OR on an empty program.
  const emptyRes = runCode('', tests);
  tests.forEach((t, i) => {
    if (starterRes.results[i] && starterRes.results[i].passed && emptyRes.results[i] && emptyRes.results[i].passed) {
      errors.push(`${prefix}テスト「${t.name}」は何も書かなくても合格してしまいます`);
    }
  });
  if (ex.solution.trim() === String(ex.starter).trim()) errors.push(`${prefix}${files.starter} と ${files.solution} が同一です`);
  checkConsistency(ex.instructions, ex.solution, tests).forEach((w) => warnings.push(prefix + w));
  checkHints(meta.hints, ex.solution, ex.starter).forEach((w) => warnings.push(prefix + w));
}

// Choices are shown in a mixed order (src/js/quiz.js), so a choice cannot point at the others by position.
const POSITIONAL_CHOICE = /上の\s*[0-9０-９一二三四]+\s*つ|上記|以上の(すべて|全て|どれ|いずれ)|(上|下)の選択肢|[A-DＡ-Ｄア-エ]\s*と\s*[A-DＡ-Ｄア-エ]\s*の(両方|どちらも)/;

export function validateQuiz(quiz, errors) {
  if (quiz === undefined) return;
  if (!Array.isArray(quiz) || quiz.length === 0) {
    errors.push('quiz は 1 問以上の配列にしてください');
    return;
  }
  const questions = new Map();
  quiz.forEach((q, i) => {
    const p = `quiz[${i}]: `;
    if (!q || typeof q !== 'object') return errors.push(p + 'オブジェクトではありません');
    if (!isNonEmptyString(q.question)) errors.push(p + 'question がありません');
    else if (questions.has(q.question.trim())) errors.push(p + `quiz[${questions.get(q.question.trim())}] と同じ問題文です`);
    else questions.set(q.question.trim(), i);
    if (!Array.isArray(q.choices) || q.choices.length < 2 || !q.choices.every(isNonEmptyString)) {
      errors.push(p + 'choices は 2 つ以上の文字列にしてください');
    } else {
      if (new Set(q.choices.map((c) => c.trim())).size !== q.choices.length) errors.push(p + '同じ選択肢があります');
      q.choices.forEach((c, j) => {
        if (POSITIONAL_CHOICE.test(c)) errors.push(p + `choices[${j}]「${c}」はほかの選択肢の位置に頼っています（選択肢は混ぜて表示されます）`);
      });
      if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= q.choices.length) {
        errors.push(p + `answer は正解の選択肢の番号（0〜${q.choices.length - 1}）にしてください`);
      }
    }
    if (!isNonEmptyString(q.explanation)) errors.push(p + 'explanation（解説）がありません');
  });
}

export const RUNTIMES = ['js', 'dom'];

export function validateLesson(courseId, lesson, runtime = 'js') {
  const errors = [];
  const warnings = [];
  const label = `${courseId}/${lesson.dir}`;
  const meta = lesson.meta;
  if (!meta) return { label, errors: ['meta.json を読み込めません'], warnings, status: null };

  if (meta.id !== lesson.dir) errors.push(`meta.id (${meta.id}) がディレクトリ名と一致しません`);
  if (!ID_RE.test(lesson.dir)) errors.push('レッスン ID は英小文字・数字・ハイフンのみ使用できます');
  if (!isNonEmptyString(meta.title)) errors.push('title がありません');
  if (!STATUSES.includes(meta.status)) errors.push(`status は ${STATUSES.join(' / ')} のいずれかです`);
  if (!Array.isArray(meta.objectives) || meta.objectives.length === 0 || !meta.objectives.every(isNonEmptyString)) {
    errors.push('objectives（学習目標）を1つ以上指定してください');
  }

  checkMarkdown('body.md', lesson.body, errors);
  if (isNonEmptyString(lesson.body) && lesson.body.trim().length < MIN_BODY_CHARS) {
    errors.push(`body.md が短すぎます（${MIN_BODY_CHARS}文字以上）`);
  }
  validateQuiz(meta.quiz, errors);
  if (runtime !== 'dom' && isNonEmptyString(lesson.body)) {
    for (const p of checkBodyOutputs(lesson.body)) {
      warnings.push(`body.md のコード例 ${p.block} の ${p.line} 行目：出力コメント「${p.expected}」が実際の表示「${p.actual}」と違います`);
    }
  }
  if (meta.exercise !== undefined && meta.exercises !== undefined) errors.push('exercise と exercises は同時に指定できません');
  const exercises = lessonExercises(lesson);
  if (exercises.length === 0) {
    errors.push('exercise（または exercises）がありません');
    return { label, errors, warnings, status: meta.status };
  }
  const expected = new Set();
  exercises.forEach((ex) => {
    const prefix = exercises.length > 1 ? `演習${ex.index + 1}: ` : '';
    const files = ex.files || exerciseFiles(ex.index);
    Object.values(files).forEach((f) => expected.add(f));
    validateExercise(ex, files, prefix, errors, warnings, runtime !== 'dom');
  });
  if (runtime === 'dom') {
    // The fixed page the learner's code works on. Authored content: no scripts or inline handlers.
    if (!isNonEmptyString(lesson.page)) errors.push('page.html がありません（DOM 演習の画面）');
    else if (/<script|\son\w+\s*=|javascript:/i.test(lesson.page)) errors.push('page.html に script・on〜 属性・javascript: は書けません');
  }
  for (const f of lesson.extraFiles || []) {
    if (!expected.has(f)) errors.push(`${f} に対応する演習が meta.json にありません`);
  }
  return { label, errors, warnings, status: meta.status, runtime };
}

export function validateGlossary(glossary, lessonLabels) {
  const errors = [];
  if (glossary === null) return errors; // optional
  if (!glossary || !Array.isArray(glossary.terms)) return ['glossary.json: terms 配列がありません'];
  const ids = new Set();
  const terms = new Set();
  glossary.terms.forEach((t, i) => {
    const p = `glossary.json terms[${i}]${t && t.id ? ' (' + t.id + ')' : ''}: `;
    if (!t || typeof t !== 'object') return errors.push(p + 'オブジェクトではありません');
    if (!ID_RE.test(String(t.id))) errors.push(p + 'id は英小文字・数字・ハイフンのみ使用できます');
    else if (ids.has(t.id)) errors.push(p + 'id が重複しています');
    ids.add(t.id);
    if (!isNonEmptyString(t.term)) errors.push(p + 'term がありません');
    else if (terms.has(t.term)) errors.push(p + '同じ用語が重複しています');
    terms.add(t.term);
    if (!isNonEmptyString(t.reading) || !/^[\u3041-\u309f\u30fcー]+$/.test(t.reading)) errors.push(p + 'reading はひらがなで指定してください');
    if (!isNonEmptyString(t.description)) errors.push(p + 'description がありません');
    if (!Array.isArray(t.lessons)) errors.push(p + 'lessons は配列にしてください');
    else t.lessons.forEach((l) => { if (!lessonLabels.has(l)) errors.push(p + `存在しないレッスン ${l} を参照しています`); });
    if (t.related !== undefined && !Array.isArray(t.related)) errors.push(p + 'related は用語 ID の配列にしてください');
  });
  // related: other term IDs (checked after all IDs are known).
  glossary.terms.forEach((t, i) => {
    if (!t || !Array.isArray(t.related)) return;
    const p = `glossary.json terms[${i}] (${t.id}): `;
    const seen = new Set();
    t.related.forEach((r) => {
      if (r === t.id) errors.push(p + 'related に自分自身は書けません');
      else if (!ids.has(r)) errors.push(p + `related に存在しない用語 ${r} があります`);
      else if (seen.has(r)) errors.push(p + `related の ${r} が重複しています`);
      seen.add(r);
    });
  });
  return errors;
}

function inlineCode(md) {
  return (String(md || '').match(/`[^`\n]+`/g) || []).map((c) => c.slice(1, -1));
}

/**
 * Lessons may only use syntax introduced by themselves or an earlier lesson of the same course.
 * Checks reference solutions, starter code and ```js blocks of the body. Returns { label: [errors] }.
 */
export function checkSyntaxOrder(lessons, inherited = new Map()) {
  const errors = {};
  const introducedIn = new Map(inherited);
  const add = (label, msg) => { (errors[label] = errors[label] || []).push(msg); };
  for (const l of lessons) {
    const label = l.label;
    const intro = l.meta && l.meta.introduces !== undefined ? l.meta.introduces : [];
    if (!Array.isArray(intro)) { add(label, 'introduces は文法 ID の配列にしてください'); continue; }
    for (const id of intro) {
      if (!FEATURE_IDS.has(id)) add(label, `introduces に未知の文法 ID があります: ${id}`);
      else if (introducedIn.has(id)) add(label, `「${featureLabel(id)}」は ${introducedIn.get(id)} ですでに導入されています`);
    }
    // A lesson that introduces something must actually show it in the body.
    const bodyCode = codeBlocks(l.body);
    const shown = new Set([...bodyCode, ...inlineCode(l.body)].flatMap(detectFeatures));
    for (const id of intro) {
      if (FEATURE_IDS.has(id) && !shown.has(id)) add(label, `導入する文法「${featureLabel(id)}」が body.md のコード例に出てきません`);
    }
    intro.forEach((id) => { if (!introducedIn.has(id)) introducedIn.set(id, label); });
    const sources = [['body.md のコード例', bodyCode.join('\n')]];
    for (const ex of l.exercises || []) {
      const f = ex.files || exerciseFiles(ex.index);
      sources.push([f.solution, ex.solution || ''], [f.starter, ex.starter || '']);
    }
    for (const [where, code] of sources) {
      for (const id of detectFeatures(code)) {
        if (!introducedIn.has(id)) {
          add(label, `${where} で、まだ習っていない文法「${featureLabel(id)}」を使っています`);
        }
      }
    }
  }
  return errors;
}

/**
 * Syntax introduced by every prerequisite course (transitively), as a Map id -> "course/lesson".
 * Reports unknown prerequisites and cycles into `errors`.
 */
export function prerequisiteFeatures(courses, course, errors) {
  const byId = new Map(courses.map((c) => [c.course.id, c]));
  const out = new Map();
  const visiting = new Set();
  function visit(c, path) {
    const pre = c.course.prerequisites === undefined ? [] : c.course.prerequisites;
    if (!Array.isArray(pre)) { errors.push('prerequisites はコース ID の配列にしてください'); return; }
    for (const id of pre) {
      const dep = byId.get(id);
      if (!dep) { errors.push(`前提コース ${id} が存在しません`); continue; }
      if (visiting.has(id) || id === course.course.id) { errors.push(`前提コースが循環しています: ${[...path, id].join(' → ')}`); continue; }
      visiting.add(id);
      visit(dep, [...path, id]);
      for (const l of dep.lessons) {
        for (const f of (l.meta && Array.isArray(l.meta.introduces) ? l.meta.introduces : [])) {
          if (!out.has(f)) out.set(f, `${id}/${l.dir}`);
        }
      }
      visiting.delete(id);
    }
  }
  visit(course, [course.course.id]);
  return out;
}

/** Lines of code that matter for difficulty: non-empty, not comment-only. */
export function codeLines(code) {
  return String(code || '').split('\n').filter((l) => l.trim() && !l.trim().startsWith('//')).length;
}

/** Lines the learner has to write: code lines of the solution that are not already in the starter. */
export function writtenLines(solution, starter) {
  const given = new Map();
  for (const l of String(starter || '').split('\n')) {
    const t = l.trim();
    if (t) given.set(t, (given.get(t) || 0) + 1);
  }
  let n = 0;
  for (const l of String(solution || '').split('\n')) {
    const t = l.trim();
    if (!t || t.startsWith('//')) continue;
    if (given.get(t)) given.set(t, given.get(t) - 1);
    else n++;
  }
  return n;
}

export const DIFFICULTY = { ratio: 2, minIncrease: 8, minIncreaseWithin: 10, maxIntroduces: 4 };

/**
 * Warn about steep steps in difficulty, in course order (warnings only, never errors):
 * (size = lines the learner writes, i.e. solution lines that are not already in the starter)
 * - the first exercise of a lesson needs a much longer solution than anything solved earlier in the course
 * - an exercise needs a much longer solution than the previous exercise of the same lesson
 * - a lesson introduces too many new syntax features at once
 * initialMax: the largest size in the prerequisite courses (the learner has already done those).
 * A lesson can acknowledge an intended step (e.g. a capstone) with "allowDifficultyStep": true.
 * Returns { [label]: string[] }.
 */
export function checkDifficultySteps(lessons, limits = DIFFICULTY, initialMax = null) {
  const out = {};
  let prevMax = initialMax;
  for (const l of lessons) {
    const warn = (w) => { (out[l.label] = out[l.label] || []).push(w); };
    const sizes = (l.exercises || []).map((e) => writtenLines(e.solution, e.starter));
    const allowed = l.meta && l.meta.allowDifficultyStep === true;
    if (!allowed && sizes.length) {
      if (prevMax !== null && sizes[0] > prevMax * limits.ratio && sizes[0] - prevMax >= limits.minIncrease) {
        warn(`難易度の段差：最初の演習で書く行数（模範解答のうち初期コードにない行）が ${sizes[0]} 行あり、これまでのレッスン（最大 ${prevMax} 行）より大幅に長くなっています。小さな演習を前に挟むことを検討してください`);
      }
      for (let i = 1; i < sizes.length; i++) {
        if (sizes[i] > sizes[i - 1] * limits.ratio && sizes[i] - sizes[i - 1] >= limits.minIncreaseWithin) {
          warn(`難易度の段差：演習 ${i + 1} で書く行数（${sizes[i]} 行）が演習 ${i}（${sizes[i - 1]} 行）より大幅に多くなっています`);
        }
      }
    }
    const intro = (l.meta && Array.isArray(l.meta.introduces)) ? l.meta.introduces.length : 0;
    if (intro > limits.maxIntroduces) warn(`新しい文法が ${intro} 個あります（目安は ${limits.maxIntroduces} 個まで）。レッスンを分けることを検討してください`);
    if (sizes.length) prevMax = Math.max(prevMax || 0, ...sizes);
  }
  return out;
}

/** Largest number of written lines over all exercises of a course. */
function courseMaxWritten(c) {
  let max = 0;
  for (const l of c.lessons) for (const e of l.exercises || []) max = Math.max(max, writtenLines(e.solution, e.starter));
  return max;
}

export function validateAll(content = loadContent()) {
  const results = [];
  const globalErrors = [...content.problems];
  const courseIds = new Set();
  for (const c of content.courses) {
    const course = c.course;
    const cerr = [];
    if (course.id !== c.dir) cerr.push(`course.id (${course.id}) がディレクトリ名 (${c.dir}) と一致しません`);
    if (courseIds.has(course.id)) cerr.push(`コース ID が重複しています: ${course.id}`);
    courseIds.add(course.id);
    for (const f of ['title', 'description', 'level', 'language']) if (!isNonEmptyString(course[f])) cerr.push(`course.json に ${f} がありません`);
    if (course.runtime !== undefined && !RUNTIMES.includes(course.runtime)) cerr.push(`course.json の runtime は ${RUNTIMES.join(' / ')} のどれかにしてください`);
    if (!Array.isArray(course.lessons) || course.lessons.length === 0) cerr.push('course.json の lessons が空です');
    else if (new Set(course.lessons).size !== course.lessons.length) cerr.push('course.json の lessons に重複があります');
    for (const o of c.orphans) cerr.push(`course.json に記載されていないレッスンディレクトリがあります: ${o}`);
    cerr.forEach((e) => globalErrors.push(`${c.dir}: ${e}`));
    const preErrors = [];
    const pre = prerequisiteFeatures(content.courses, c, preErrors);
    preErrors.forEach((e) => globalErrors.push(`${c.dir}: ${e}`));
    const labeled = c.lessons.map((l) => ({ ...l, label: `${c.dir}/${l.dir}` }));
    const syntax = checkSyntaxOrder(labeled, pre);
    const preMax = (course.prerequisites || [])
      .map((id) => content.courses.find((x) => x.course.id === id))
      .filter(Boolean)
      .reduce((m, dep) => Math.max(m, courseMaxWritten(dep)), 0);
    const steps = checkDifficultySteps(labeled, DIFFICULTY, preMax || null);
    for (const lesson of c.lessons) {
      const r = validateLesson(c.dir, lesson, course.runtime || 'js');
      r.errors.push(...(syntax[r.label] || []));
      r.warnings.push(...(steps[r.label] || []));
      results.push({ course: c.dir, dir: lesson.dir, ...r });
    }
  }
  const labels = new Set(content.courses.flatMap((c) => c.lessons.map((l) => `${c.dir}/${l.dir}`)));
  validateGlossary(content.glossary === undefined ? null : content.glossary, labels).forEach((e) => globalErrors.push(e));
  const errorCount = globalErrors.length + results.reduce((n, r) => n + r.errors.length, 0);
  return { ok: errorCount === 0, errorCount, globalErrors, lessons: results };
}
