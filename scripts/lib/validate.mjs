// Semantic validation of course content. Pure function: returns a report, never exits.
import { createRequire } from 'node:module';
import { runCode } from './node-runner.mjs';
import { loadContent } from './content.mjs';

const require = createRequire(import.meta.url);
const markdown = require('../../src/js/markdown.js');

export const STATUSES = ['draft', 'review', 'published'];
const ID_RE = /^[a-z0-9][a-z0-9-]*$/;
const MIN_BODY_CHARS = 200;
const MIN_TESTS = 2;

function isNonEmptyString(v) {
  return typeof v === 'string' && v.trim().length > 0;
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
}

export function validateLesson(courseId, lesson) {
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
  checkMarkdown('exercise.md', lesson.instructions, errors);

  const ex = meta.exercise;
  if (!ex || typeof ex !== 'object') {
    errors.push('exercise がありません');
    return { label, errors, warnings, status: meta.status };
  }
  if (!Array.isArray(ex.hints) || !ex.hints.every(isNonEmptyString)) errors.push('exercise.hints は文字列の配列にしてください');
  else if (ex.hints.length === 0) warnings.push('ヒントがありません');

  const tests = ex.tests;
  if (!Array.isArray(tests) || tests.length < MIN_TESTS) {
    errors.push(`exercise.tests は ${MIN_TESTS} 件以上必要です`);
    return { label, errors, warnings, status: meta.status };
  }
  const names = new Set();
  tests.forEach((t, i) => {
    if (!t || !isNonEmptyString(t.name) || !isNonEmptyString(t.code)) errors.push(`tests[${i}] に name と code が必要です`);
    else if (names.has(t.name)) errors.push(`テスト名が重複しています: ${t.name}`);
    else names.add(t.name);
  });

  if (typeof lesson.starter !== 'string') errors.push('starter.js がありません');
  if (!isNonEmptyString(lesson.solution)) errors.push('solution.js がありません');
  if (errors.length) return { label, errors, warnings, status: meta.status };

  // The reference solution must pass every test, twice (determinism).
  for (let round = 1; round <= 2; round++) {
    const res = runCode(lesson.solution, tests);
    if (!res.passed) {
      const failed = res.results.filter((r) => !r.passed).map((r) => `「${r.name}」: ${r.message}`);
      errors.push(`模範解答がテストに合格しません（${round}回目）${res.error ? ' ' + res.error : ''} ${failed.join(' / ')}`.trim());
      break;
    }
  }
  // The starter code must run without a syntax error and must NOT pass (otherwise the exercise is trivial).
  const starterRes = runCode(lesson.starter, tests);
  if (starterRes.error && starterRes.error.startsWith('構文エラー')) errors.push(`starter.js に構文エラーがあります: ${starterRes.error}`);
  if (starterRes.passed) errors.push('初期コード（starter.js）のままでテストに合格してしまいます');
  // Every test must be able to fail: each must fail on the starter OR on an empty program.
  const emptyRes = runCode('', tests);
  tests.forEach((t, i) => {
    if (starterRes.results[i] && starterRes.results[i].passed && emptyRes.results[i] && emptyRes.results[i].passed) {
      errors.push(`テスト「${t.name}」は何も書かなくても合格してしまいます`);
    }
  });
  if (lesson.solution.trim() === String(lesson.starter).trim()) errors.push('starter.js と solution.js が同一です');

  return { label, errors, warnings, status: meta.status };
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
    if (!Array.isArray(course.lessons) || course.lessons.length === 0) cerr.push('course.json の lessons が空です');
    else if (new Set(course.lessons).size !== course.lessons.length) cerr.push('course.json の lessons に重複があります');
    for (const o of c.orphans) cerr.push(`course.json に記載されていないレッスンディレクトリがあります: ${o}`);
    cerr.forEach((e) => globalErrors.push(`${c.dir}: ${e}`));
    for (const lesson of c.lessons) results.push({ course: c.dir, dir: lesson.dir, ...validateLesson(c.dir, lesson) });
  }
  const errorCount = globalErrors.length + results.reduce((n, r) => n + r.errors.length, 0);
  return { ok: errorCount === 0, errorCount, globalErrors, lessons: results };
}
