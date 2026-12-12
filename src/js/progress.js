/*
 * Progress export/import helpers (pure functions, shared by the browser and unit tests).
 * Export format: { app: "program.study", version: 1, exportedAt, progress: { "<course>/<lesson>[#n]": entry } }
 * entry: { completed?: boolean, completedAt?: string, code?: string }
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

  function sanitizeEntry(e) {
    if (!e || typeof e !== 'object' || Array.isArray(e)) return null;
    var out = {};
    if (e.completed === true) out.completed = true;
    if (typeof e.completedAt === 'string' && e.completedAt.length <= 40 && !isNaN(Date.parse(e.completedAt))) out.completedAt = e.completedAt;
    if (typeof e.code === 'string' && e.code.length <= MAX_CODE) out.code = e.code;
    return Object.keys(out).length ? out : null;
  }

  /** Keep only well-formed keys and fields. Returns { progress, skipped }. */
  function sanitize(progress) {
    var clean = {};
    var skipped = 0;
    if (!progress || typeof progress !== 'object' || Array.isArray(progress)) return { progress: clean, skipped: 0 };
    var keys = Object.keys(progress);
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      var entry = KEY_RE.test(k) && i < MAX_ENTRIES ? sanitizeEntry(progress[k]) : null;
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
      progress: sanitize(progress).progress
    };
  }

  /** Parse an exported file's text. Throws an Error with a Japanese message when it is not usable. */
  function parseImport(text) {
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
    return sanitize(data.progress);
  }

  /**
   * Merge imported progress into the current one. Completion is never lost (OR),
   * the imported code wins when present, and the earliest completion date is kept.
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
      out[k] = m;
    }
    return out;
  }

  return { sanitize: sanitize, exportData: exportData, parseImport: parseImport, merge: merge, VERSION: VERSION };
});
