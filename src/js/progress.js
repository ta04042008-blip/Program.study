/*
 * Progress export/import helpers (pure functions, shared by the browser and unit tests).
 * Export format: { app: "program.study", version: 1, exportedAt, progress: { "<course>/<lesson>[#n]": entry } }
 * entry: { completed?: boolean, completedAt?: string, code?: string, attempts?: number, hints?: number }
 *   attempts = grading runs until the first pass, hints = most hints revealed
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.PSProgress = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var APP = 'program.study';
  var VERSION = 1;
  var KEY_RE = /^[a-z0-9][a-z0-9-]*\/[a-z0-9][a-z0-9-]*(#[2-9]|#[1-9][0-9]+)?$/;
  var MAX_CODE = 100000;
  var MAX_ENTRIES = 5000;
  var MAX_COUNT = 1000000;

  function isCount(n) {
    return typeof n === 'number' && n % 1 === 0 && n >= 0 && n <= MAX_COUNT;
  }

  var MIN_DATE = Date.UTC(2020, 0, 1);
  var DAY_MS = 24 * 60 * 60 * 1000;

  // A completion time as an ISO string, or null when it is broken, too old or in the future
  // (one day of clock difference between devices is allowed). Normalizing keeps merge's string sort correct.
  function cleanDate(value, nowMs) {
    if (typeof value !== 'string' || value.length > 40) return null;
    var t = Date.parse(value);
    if (isNaN(t) || t < MIN_DATE || t > nowMs + DAY_MS) return null;
    return new Date(t).toISOString();
  }

  // The last grading result of an exercise: { passed, total } with 0 <= passed <= total <= 1000.
  function cleanLast(last) {
    if (!last || typeof last !== 'object') return null;
    var passed = last.passed;
    var total = last.total;
    if (!isCount(passed) || !isCount(total) || total < 1 || total > 1000 || passed > total) return null;
    return { passed: passed, total: total };
  }

  /** Text for the last grading result of an entry, e.g. "前回の採点：3 / 4 合格", or null. */
  function lastResultText(entry) {
    var last = entry && cleanLast(entry.last);
    if (!last) return null;
    return '前回の採点：' + last.passed + ' / ' + last.total + ' 合格';
  }

  function sanitizeEntry(e, nowMs) {
    if (!e || typeof e !== 'object' || Array.isArray(e)) return null;
    var out = {};
    if (e.completed === true) out.completed = true;
    var at = cleanDate(e.completedAt, nowMs);
    if (at) out.completedAt = at;
    if (typeof e.code === 'string' && e.code.length <= MAX_CODE) out.code = e.code;
    if (isCount(e.attempts) && e.attempts > 0) out.attempts = e.attempts;
    if (isCount(e.hints) && e.hints > 0) out.hints = e.hints;
    var last = cleanLast(e.last);
    if (last) out.last = last;
    return Object.keys(out).length ? out : null;
  }

  /** Keep only well-formed keys and fields. Returns { progress, skipped }. */
  function sanitize(progress, now) {
    var nowMs = (now || new Date()).getTime();
    var clean = {};
    var skipped = 0;
    if (!progress || typeof progress !== 'object' || Array.isArray(progress)) return { progress: clean, skipped: 0 };
    var keys = Object.keys(progress);
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      var entry = KEY_RE.test(k) && i < MAX_ENTRIES ? sanitizeEntry(progress[k], nowMs) : null;
      if (entry) clean[k] = entry;
      else skipped++;
    }
    return { progress: clean, skipped: skipped };
  }

  function exportData(progress, now) {
    return {
      app: APP,
      version: VERSION,
      exportedAt: (now || new Date()).toISOString(),
      progress: sanitize(progress, now).progress
    };
  }

  /** Parse an exported file's text. Throws an Error with a Japanese message when it is not usable. */
  function parseImport(text, now) {
    var data;
    try {
      data = JSON.parse(text);
    } catch (e) {
      throw new Error('JSON として読み込めませんでした。エクスポートしたファイルを選んでください。');
    }
    if (!data || data.app !== APP || typeof data.progress !== 'object') {
      throw new Error('Program.study の進捗ファイルではありません。');
    }
    if (data.version !== VERSION) throw new Error('対応していないバージョンの進捗ファイルです（version ' + data.version + '）。');
    return sanitize(data.progress, now);
  }

  /**
   * Merge imported progress into the current one. Completion is never lost (OR),
   * the imported code wins when present, the earliest completion date is kept,
   * and learning records (attempts / hints) keep the larger value.
   */
  function merge(current, incoming) {
    var out = {};
    var k;
    for (k in current) if (Object.prototype.hasOwnProperty.call(current, k)) out[k] = Object.assign({}, current[k]);
    for (k in incoming) {
      if (!Object.prototype.hasOwnProperty.call(incoming, k)) continue;
      var a = out[k] || {};
      var b = incoming[k];
      var m = Object.assign({}, a);
      if (b.completed || a.completed) m.completed = true;
      var dates = [a.completedAt, b.completedAt].filter(Boolean).sort();
      if (dates.length) m.completedAt = dates[0];
      if (typeof b.code === 'string') m.code = b.code;
      if (b.last) m.last = b.last;
      ['attempts', 'hints'].forEach(function (f) {
        var v = Math.max(a[f] || 0, b[f] || 0);
        if (v > 0) m[f] = v;
      });
      out[k] = m;
    }
    return out;
  }

  /** Sum the learning records of a lesson's exercises. Returns { attempts, hints }. */
  function lessonStats(progress, courseId, lessonId, exerciseCount) {
    var out = { attempts: 0, hints: 0 };
    for (var i = 0; i < Math.max(1, exerciseCount || 1); i++) {
      var e = progress[courseId + '/' + lessonId + (i === 0 ? '' : '#' + (i + 1))];
      if (!e) continue;
      out.attempts += e.attempts || 0;
      out.hints += e.hints || 0;
    }
    return out;
  }

  // Lessons worth reviewing: completed lessons that took several grading runs or hints.
  // score = extra grading runs (attempts beyond the exercise count) + 2 per hint; lessons scoring below 2 are left out.
  // Highest score first; ties keep catalog order. catalog: { courses: [{ id, title, lessons: [{ id, title, exercises }] }] }
  var REVIEW_MIN_SCORE = 2;
  function reviewCandidates(progress, catalog, limit) {
    var out = [];
    var order = 0;
    (catalog.courses || []).forEach(function (course) {
      (course.lessons || []).forEach(function (lesson) {
        var n = Math.max(1, lesson.exercises || 1);
        for (var i = 0; i < n; i++) {
          var e = progress[course.id + '/' + lesson.id + (i === 0 ? '' : '#' + (i + 1))];
          if (!e || !e.completed) return;
        }
        var stats = lessonStats(progress, course.id, lesson.id, n);
        var score = Math.max(0, stats.attempts - n) + 2 * stats.hints;
        if (score < REVIEW_MIN_SCORE) return;
        out.push({ courseId: course.id, courseTitle: course.title, lessonId: lesson.id, lessonTitle: lesson.title,
          attempts: stats.attempts, hints: stats.hints, score: score, order: order++ });
      });
    });
    out.sort(function (a, b) { return b.score - a.score || a.order - b.order; });
    return out.slice(0, limit === undefined ? 3 : limit).map(function (c) { delete c.order; return c; });
  }

  // Study days come from completedAt (the first pass of each exercise), in the browser's local time.
  function dayKey(d) {
    return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
  }
  function studyDays(progress) {
    var days = {};
    Object.keys(progress).forEach(function (key) {
      var e = progress[key];
      if (!e || !e.completed || typeof e.completedAt !== 'string') return;
      var d = new Date(e.completedAt);
      if (!isNaN(d.getTime())) days[dayKey(d)] = true;
    });
    return days;
  }
  // { streak, days: [{ date, studied }] (the last 7 days, oldest first), total }.
  // The streak counts consecutive study days up to today, or up to yesterday when today has no study yet
  // (so it is not shown as broken before the day is over).
  function activity(progress, now) {
    var days = studyDays(progress);
    var today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    function shift(n) { return new Date(today.getFullYear(), today.getMonth(), today.getDate() - n); }
    var start = days[dayKey(today)] ? 0 : 1;
    var streak = 0;
    while (days[dayKey(shift(start + streak))]) streak++;
    var week = [];
    for (var i = 6; i >= 0; i--) week.push({ date: shift(i), studied: !!days[dayKey(shift(i))] });
    return { streak: streak, days: week, total: Object.keys(days).length };
  }

  /**
   * The lesson to continue: last = { course, lesson } (the last lesson opened, kept outside the progress data).
   * Returns { courseId, courseTitle, lessonId, lessonTitle, index } or null when it is gone from the catalog,
   * already completed, or (with onlyCourse) in another course.
   */
  function resumeTarget(last, progress, catalog, onlyCourse) {
    if (!last || typeof last.course !== 'string' || typeof last.lesson !== 'string') return null;
    if (onlyCourse && last.course !== onlyCourse) return null;
    var courses = (catalog && catalog.courses) || [];
    for (var c = 0; c < courses.length; c++) {
      if (courses[c].id !== last.course) continue;
      var lessons = courses[c].lessons || [];
      for (var i = 0; i < lessons.length; i++) {
        var lesson = lessons[i];
        if (lesson.id !== last.lesson) continue;
        var n = Math.max(1, lesson.exercises || 1);
        var done = true;
        for (var x = 0; x < n; x++) {
          var e = progress[last.course + '/' + lesson.id + (x === 0 ? '' : '#' + (x + 1))];
          if (!e || !e.completed) done = false;
        }
        if (done) return null;
        return { courseId: courses[c].id, courseTitle: courses[c].title, lessonId: lesson.id, lessonTitle: lesson.title, index: i };
      }
    }
    return null;
  }

  /**
   * Progress without the entries of one course ("<course>/<lesson>" and "<course>/<lesson>#N").
   * Returns { progress, removed } and leaves the given object unchanged.
   */
  function removeCourse(progress, courseId) {
    var kept = {};
    var removed = 0;
    var prefix = courseId + '/';
    Object.keys(progress || {}).forEach(function (key) {
      if (typeof courseId === 'string' && courseId && key.indexOf(prefix) === 0) removed++;
      else kept[key] = progress[key];
    });
    return { progress: kept, removed: removed };
  }

  /**
   * Study minutes left in a course: the sum of `minutes` of its lessons that are not complete
   * (a lesson is complete when every exercise is). Returns 0 when everything is done or nothing is known.
   */
  function remainingMinutes(progress, course) {
    var total = 0;
    var p = progress || {};
    ((course && course.lessons) || []).forEach(function (lesson) {
      var n = Math.max(1, lesson.exercises || 1);
      for (var x = 0; x < n; x++) {
        var e = p[course.id + '/' + lesson.id + (x === 0 ? '' : '#' + (x + 1))];
        if (!e || !e.completed) {
          if (isCount(lesson.minutes)) total += lesson.minutes;
          return;
        }
      }
    });
    return total;
  }

  return { remainingMinutes: remainingMinutes, lastResultText: lastResultText, removeCourse: removeCourse, resumeTarget: resumeTarget, activity: activity, reviewCandidates: reviewCandidates, lessonStats: lessonStats, sanitize: sanitize, exportData: exportData, parseImport: parseImport, merge: merge, VERSION: VERSION };
});
