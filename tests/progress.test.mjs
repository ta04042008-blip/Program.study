import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const P = require('../src/js/progress.js');

const sample = {
  'js-basics/01-hello': { completed: true, completedAt: '2026-12-01T00:00:00.000Z', code: 'console.log(1)' },
  'js-basics/05-loops#2': { code: 'x' }
};

test('export → import round trip keeps progress', () => {
  const file = JSON.stringify(P.exportData(sample, new Date('2026-12-12T00:00:00Z')));
  const { progress, skipped } = P.parseImport(file);
  assert.deepEqual(progress, sample);
  assert.equal(skipped, 0);
});

test('sanitize drops malformed keys and fields', () => {
  const { progress, skipped } = P.sanitize({
    'js-basics/01-hello': { completed: 'yes', code: 1, extra: '<script>' },
    '__proto__': { completed: true },
    'bad key': { completed: true },
    'js-basics/02-variables#1': { completed: true },
    'js-basics/03-functions': { completed: true, completedAt: 'not a date' }
  });
  assert.deepEqual(progress, { 'js-basics/03-functions': { completed: true } });
  assert.equal(skipped, 3);
  assert.equal(Object.getPrototypeOf(progress), Object.prototype);
});

test('parseImport rejects other files with Japanese messages', () => {
  assert.throws(() => P.parseImport('not json'), /JSON/);
  assert.throws(() => P.parseImport('{"progress":{}}'), /進捗ファイルではありません/);
  assert.throws(() => P.parseImport('{"app":"program.study","version":99,"progress":{}}'), /バージョン/);
});

test('merge never loses completion and keeps the earliest date', () => {
  const current = { 'c/a': { completed: true, completedAt: '2026-12-05T00:00:00.000Z', code: 'old' }, 'c/b': { code: 'keep' } };
  const incoming = { 'c/a': { completedAt: '2026-12-01T00:00:00.000Z', code: 'new' }, 'c/c': { completed: true } };
  assert.deepEqual(P.merge(current, incoming), {
    'c/a': { completed: true, completedAt: '2026-12-01T00:00:00.000Z', code: 'new' },
    'c/b': { code: 'keep' },
    'c/c': { completed: true }
  });
  assert.equal(current['c/a'].code, 'old', 'inputs are not mutated');
});

test('learning records (attempts / hints) are sanitized and merged by max', () => {
  const { progress } = P.sanitize({
    'c/a': { attempts: 3, hints: 2 },
    'c/b': { attempts: -1, hints: 1.5 },
    'c/c': { attempts: '4', hints: 0 },
    'c/d': { attempts: 1e9 }
  });
  assert.deepEqual(progress, { 'c/a': { attempts: 3, hints: 2 } });
  assert.deepEqual(P.merge({ 'c/a': { attempts: 3, hints: 2 } }, { 'c/a': { attempts: 5, hints: 1 }, 'c/b': { hints: 1 } }), {
    'c/a': { attempts: 5, hints: 2 },
    'c/b': { hints: 1 }
  });
});

test('lessonStats sums every exercise of a lesson', () => {
  const progress = { 'c/l': { attempts: 2, hints: 1 }, 'c/l#2': { attempts: 4 }, 'c/l#3': { hints: 2 }, 'c/other': { attempts: 9 } };
  assert.deepEqual(P.lessonStats(progress, 'c', 'l', 3), { attempts: 6, hints: 3 });
  assert.deepEqual(P.lessonStats(progress, 'c', 'l', 1), { attempts: 2, hints: 1 });
  assert.deepEqual(P.lessonStats({}, 'c', 'l', 2), { attempts: 0, hints: 0 });
});

test('reviewCandidates picks completed lessons that needed many runs or hints', () => {
  const catalog = { courses: [
    { id: 'a', title: 'A', lessons: [{ id: 'l1', title: 'L1', exercises: 1 }, { id: 'l2', title: 'L2', exercises: 2 }, { id: 'l3', title: 'L3', exercises: 1 }] },
    { id: 'b', title: 'B', lessons: [{ id: 'm1', title: 'M1', exercises: 1 }, { id: 'm2', title: 'M2', exercises: 1 }, { id: 'm3', title: 'M3' }] }
  ] };
  const progress = {
    'a/l1': { completed: true, attempts: 1 },                // first try: score 0
    'a/l2': { completed: true, attempts: 2 }, 'a/l2#2': { completed: true, attempts: 3, hints: 1 }, // 5 - 2 + 2 = 5
    'a/l3': { attempts: 9, hints: 3 },                       // not completed
    'b/m1': { completed: true, attempts: 3 },                // 2
    'b/m2': { completed: true, attempts: 1, hints: 1 },      // 2 (tie with m1, later in catalog)
    'b/m3': { completed: true, attempts: 8 }                 // 7
  };
  const r = P.reviewCandidates(progress, catalog, 3);
  assert.deepEqual(r.map((c) => c.lessonId), ['m3', 'l2', 'm1']);
  assert.deepEqual(r[1], { courseId: 'a', courseTitle: 'A', lessonId: 'l2', lessonTitle: 'L2', attempts: 5, hints: 1, score: 5 });
  assert.equal(P.reviewCandidates(progress, catalog, 10).length, 4);
  assert.deepEqual(P.reviewCandidates({ 'a/l2': { completed: true, attempts: 9 } }, catalog), [], 'every exercise must be completed');
  assert.deepEqual(P.reviewCandidates({}, catalog), []);
  assert.deepEqual(P.reviewCandidates({ 'a/l1': { completed: true, attempts: 2 } }, catalog), [], 'one extra run is not enough');
});

test('activity counts the study streak and the last 7 days in local time', () => {
  const at = (y, m, d, h = 12) => new Date(y, m - 1, d, h).toISOString();
  const now = new Date(2026, 11, 15, 9);
  const progress = {
    'c/a': { completed: true, completedAt: at(2026, 12, 15, 0) },
    'c/b': { completed: true, completedAt: at(2026, 12, 14, 23) },
    'c/b#2': { completed: true, completedAt: at(2026, 12, 14, 8) },
    'c/c': { completed: true, completedAt: at(2026, 12, 13) },
    'c/d': { completed: true, completedAt: at(2026, 12, 10) },
    'c/e': { attempts: 3 },                          // not completed: no study day
    'c/f': { completed: true, completedAt: 'broken' }
  };
  const r = P.activity(progress, now);
  assert.equal(r.streak, 3);
  assert.equal(r.total, 4);
  assert.deepEqual(r.days.map((d) => d.studied), [false, true, false, false, true, true, true]);
  assert.equal(r.days[6].date.getDate(), 15);
  assert.equal(r.days[0].date.getDate(), 9);
  // No study yet today: the streak up to yesterday still counts.
  assert.equal(P.activity(progress, new Date(2026, 11, 16, 9)).streak, 3);
  // Two days without study: the streak is broken.
  assert.equal(P.activity(progress, new Date(2026, 11, 17, 9)).streak, 0);
  // Across a month boundary.
  assert.equal(P.activity({ 'c/a': { completed: true, completedAt: at(2026, 11, 30) }, 'c/b': { completed: true, completedAt: at(2026, 12, 1) } }, new Date(2026, 11, 1, 20)).streak, 2);
  assert.deepEqual(P.activity({}, now), { streak: 0, days: r.days.map((d) => ({ date: d.date, studied: false })), total: 0 });
});

test('sanitize drops future, too old or broken completion times and normalizes the rest', () => {
  const now = new Date('2026-12-15T12:00:00Z');
  const { progress } = P.sanitize({
    'c/future': { completed: true, completedAt: '2027-03-01T00:00:00Z' },
    'c/skew': { completed: true, completedAt: '2026-12-16T06:00:00Z' },   // within one day: clock difference
    'c/old': { completed: true, completedAt: '1970-01-01T00:00:00Z' },
    'c/broken': { completed: true, completedAt: '2026-13-45' },
    'c/local': { completed: true, completedAt: '2026-12-14T09:00:00+09:00' }
  }, now);
  assert.deepEqual(progress, {
    'c/future': { completed: true },
    'c/skew': { completed: true, completedAt: '2026-12-16T06:00:00.000Z' },
    'c/old': { completed: true },
    'c/broken': { completed: true },
    'c/local': { completed: true, completedAt: '2026-12-14T00:00:00.000Z' }
  });
  // The same rules apply to imported files.
  const text = JSON.stringify({ app: 'program.study', version: P.VERSION, progress: { 'c/a': { completed: true, completedAt: '2099-01-01T00:00:00Z' } } });
  assert.deepEqual(P.parseImport(text, now).progress, { 'c/a': { completed: true } });
});

test('resumeTarget points at the last opened lesson unless it is finished or gone', () => {
  const catalog = { courses: [
    { id: 'c1', title: 'コース1', lessons: [{ id: 'a', title: 'A', exercises: 1 }, { id: 'b', title: 'B', exercises: 2 }] },
    { id: 'c2', title: 'コース2', lessons: [{ id: 'x', title: 'X' }] }
  ] };
  const last = { course: 'c1', lesson: 'b' };
  assert.deepEqual(P.resumeTarget(last, {}, catalog), { courseId: 'c1', courseTitle: 'コース1', lessonId: 'b', lessonTitle: 'B', index: 1 });
  // One of two exercises done: still to continue.
  assert.equal(P.resumeTarget(last, { 'c1/b': { completed: true } }, catalog).lessonId, 'b');
  // Both done: nothing to continue.
  assert.equal(P.resumeTarget(last, { 'c1/b': { completed: true }, 'c1/b#2': { completed: true } }, catalog), null);
  // Only for its own course page.
  assert.equal(P.resumeTarget(last, {}, catalog, 'c2'), null);
  assert.equal(P.resumeTarget(last, {}, catalog, 'c1').lessonTitle, 'B');
  // Removed lessons, unknown courses and broken values.
  assert.equal(P.resumeTarget({ course: 'c1', lesson: 'gone' }, {}, catalog), null);
  assert.equal(P.resumeTarget({ course: 'zz', lesson: 'a' }, {}, catalog), null);
  assert.equal(P.resumeTarget(null, {}, catalog), null);
  assert.equal(P.resumeTarget({ course: 1, lesson: [] }, {}, catalog), null);
});

test('removeCourse drops only the given course (all exercises), without changing the input', () => {
  const progress = {
    'js-basics/01-hello': { completed: true },
    'js-basics/02-variables#2': { completed: true },
    'js-basics-extra/01-a': { completed: true },
    'algorithms/01-linear-search': { completed: true }
  };
  const copy = JSON.parse(JSON.stringify(progress));
  const r = P.removeCourse(progress, 'js-basics');
  assert.equal(r.removed, 2);
  assert.deepEqual(Object.keys(r.progress).sort(), ['algorithms/01-linear-search', 'js-basics-extra/01-a']);
  assert.deepEqual(progress, copy);
});

test('removeCourse with an unknown or empty course removes nothing', () => {
  const progress = { 'js-basics/01-hello': { completed: true } };
  assert.equal(P.removeCourse(progress, 'nope').removed, 0);
  assert.equal(P.removeCourse(progress, '').removed, 0);
  assert.deepEqual(P.removeCourse(null, 'js-basics'), { progress: {}, removed: 0 });
});

test('lastResultText shows the last grading result', () => {
  assert.equal(P.lastResultText({ last: { passed: 3, total: 4 } }), '前回の採点：3 / 4 合格');
  assert.equal(P.lastResultText({ last: { passed: 0, total: 2 } }), '前回の採点：0 / 2 合格');
  assert.equal(P.lastResultText({}), null);
  assert.equal(P.lastResultText(undefined), null);
  assert.equal(P.lastResultText({ last: { passed: 5, total: 4 } }), null);
  assert.equal(P.lastResultText({ last: { passed: 1, total: 0 } }), null);
});

test('sanitize keeps a well-formed last result and drops a broken one', () => {
  const r = P.sanitize({
    'js-basics/01-hello': { last: { passed: 2, total: 3, extra: 'x' } },
    'js-basics/02-variables': { completed: true, last: { passed: '2', total: 3 } },
    'js-basics/03-functions': { last: { passed: -1, total: 3 } }
  });
  assert.deepEqual(r.progress['js-basics/01-hello'], { last: { passed: 2, total: 3 } });
  assert.deepEqual(r.progress['js-basics/02-variables'], { completed: true });
  assert.equal(r.progress['js-basics/03-functions'], undefined);
});

test('merge takes the incoming last result', () => {
  const m = P.merge({ 'a/b': { last: { passed: 1, total: 3 } }, 'a/c': { last: { passed: 2, total: 2 } } }, { 'a/b': { last: { passed: 3, total: 3 } }, 'a/c': { completed: true } });
  assert.deepEqual(m['a/b'].last, { passed: 3, total: 3 });
  assert.deepEqual(m['a/c'].last, { passed: 2, total: 2 });
});

test('remainingMinutes sums the minutes of incomplete lessons', () => {
  const course = { id: 'c', lessons: [
    { id: 'a', minutes: 10, exercises: 1 },
    { id: 'b', minutes: 20, exercises: 2 },
    { id: 'd', minutes: 5 },
    { id: 'e' }
  ] };
  assert.equal(P.remainingMinutes({}, course), 35);
  assert.equal(P.remainingMinutes({ 'c/a': { completed: true } }, course), 25);
  // half of a two-exercise lesson still counts the whole lesson
  assert.equal(P.remainingMinutes({ 'c/a': { completed: true }, 'c/b': { completed: true } }, course), 25);
  const all = { 'c/a': { completed: true }, 'c/b': { completed: true }, 'c/b#2': { completed: true }, 'c/d': { completed: true }, 'c/e': { completed: true } };
  assert.equal(P.remainingMinutes(all, course), 0);
  // other courses and failed attempts do not count as complete
  assert.equal(P.remainingMinutes({ 'x/a': { completed: true }, 'c/d': { completed: false } }, course), 35);
});

test('remainingMinutes ignores broken input', () => {
  assert.equal(P.remainingMinutes(null, null), 0);
  assert.equal(P.remainingMinutes({}, { id: 'c' }), 0);
  assert.equal(P.remainingMinutes(null, { id: 'c', lessons: [{ id: 'a', minutes: -3 }, { id: 'b', minutes: '7' }, { id: 'd', minutes: 4 }] }), 4);
});
