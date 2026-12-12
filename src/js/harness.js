/*
 * Program.study test harness.
 * Shared by the browser (Web Worker) and Node (content validator / unit tests).
 * It has no dependencies and does not touch the DOM.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.PSHarness = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function formatValue(value, depth) {
    depth = depth || 0;
    if (typeof value === 'string') return depth === 0 ? value : JSON.stringify(value);
    if (value === undefined) return 'undefined';
    if (value === null) return 'null';
    if (typeof value === 'number' || typeof value === 'boolean' || typeof value === 'bigint') return String(value);
    if (typeof value === 'function') return '[Function ' + (value.name || 'anonymous') + ']';
    if (typeof value === 'symbol') return value.toString();
    if (depth > 4) return Array.isArray(value) ? '[Array]' : '[Object]';
    if (Array.isArray(value)) {
      return '[' + value.map(function (v) { return formatValue(v, depth + 1); }).join(', ') + ']';
    }
    if (value instanceof Error) return value.name + ': ' + value.message;
    var keys = Object.keys(value);
    if (keys.length === 0) return '{}';
    return '{ ' + keys.map(function (k) { return k + ': ' + formatValue(value[k], depth + 1); }).join(', ') + ' }';
  }

  function AssertionError(message) {
    var err = new Error(message);
    err.name = 'AssertionError';
    return err;
  }

  function deepEqual(a, b) {
    if (Object.is(a, b)) return true;
    if (typeof a !== 'object' || typeof b !== 'object' || a === null || b === null) return false;
    if (Array.isArray(a) !== Array.isArray(b)) return false;
    var ka = Object.keys(a);
    var kb = Object.keys(b);
    if (ka.length !== kb.length) return false;
    for (var i = 0; i < ka.length; i++) {
      if (!Object.prototype.hasOwnProperty.call(b, ka[i])) return false;
      if (!deepEqual(a[ka[i]], b[ka[i]])) return false;
    }
    return true;
  }

  function show(v) {
    return typeof v === 'string' ? JSON.stringify(v) : formatValue(v, 1);
  }

  var assert = {
    ok: function (value, message) {
      if (!value) throw AssertionError(message || '条件が満たされていません');
    },
    equal: function (actual, expected, message) {
      if (!Object.is(actual, expected)) {
        throw AssertionError((message ? message + ' — ' : '') + '期待値: ' + show(expected) + ' / 実際: ' + show(actual));
      }
    },
    deepEqual: function (actual, expected, message) {
      if (!deepEqual(actual, expected)) {
        throw AssertionError((message ? message + ' — ' : '') + '期待値: ' + show(expected) + ' / 実際: ' + show(actual));
      }
    },
    includes: function (haystack, needle, message) {
      if (haystack == null || typeof haystack.indexOf !== 'function' || haystack.indexOf(needle) === -1) {
        throw AssertionError((message ? message + ' — ' : '') + show(needle) + ' が含まれていません');
      }
    },
    throws: function (fn, message) {
      var threw = false;
      try { fn(); } catch (e) { threw = true; }
      if (!threw) throw AssertionError(message || 'エラーが発生しませんでした');
    },
    isFunction: function (value, name) {
      if (typeof value !== 'function') {
        throw AssertionError('関数 ' + name + ' が定義されていません');
      }
    }
  };

  /**
   * Build a self-invoking program that runs the user's code and then each test
   * in the same scope. The program expects the globals __console, __assert and
   * __report to exist in the scope it is evaluated in.
   */
  function buildProgram(userCode, tests) {
    var parts = [];
    parts.push('(function (console, assert, __report) {');
    parts.push('var __logs = __report.logs;');
    parts.push('__report.phase("user");');
    parts.push(String(userCode));
    parts.push('\n;__report.phase("tests");');
    (tests || []).forEach(function (t, i) {
      parts.push('try { (function () {\n' + t.code + '\n})(); __report.pass(' + i + '); } catch (__e) { __report.fail(' + i + ', __e); }');
    });
    parts.push('__report.phase("done");');
    parts.push('})(__console, __assert, __report);');
    return parts.join('\n');
  }

  function createEnv(tests) {
    var logs = [];
    var results = (tests || []).map(function (t) {
      return { name: t.name, passed: false, message: '未実行' };
    });
    var state = { phase: 'init', logs: logs, results: results };
    var consoleObj = {
      log: function () {
        var args = Array.prototype.slice.call(arguments);
        if (logs.length < 1000) logs.push(args.map(function (a) { return formatValue(a); }).join(' '));
      }
    };
    consoleObj.info = consoleObj.log;
    consoleObj.warn = consoleObj.log;
    consoleObj.error = consoleObj.log;
    var report = {
      logs: logs,
      phase: function (p) { state.phase = p; },
      pass: function (i) { results[i].passed = true; results[i].message = 'OK'; },
      fail: function (i, e) {
        results[i].passed = false;
        results[i].message = e && e.message ? (e.name === 'AssertionError' ? e.message : e.name + ': ' + e.message) : String(e);
      }
    };
    return { console: consoleObj, assert: assert, report: report, state: state };
  }

  /** Convert an execution outcome into a summary object shared by all runners. */
  function summarize(state, error) {
    var out = {
      logs: state.logs.slice(),
      results: state.results,
      error: null,
      passed: false
    };
    if (error) {
      var where = state.phase === 'init' ? '構文エラー' : state.phase === 'user' ? '実行時エラー' : 'エラー';
      out.error = where + ': ' + (error.message || String(error));
    }
    out.passed = !out.error && state.phase === 'done' && out.results.length > 0 &&
      out.results.every(function (r) { return r.passed; });
    return out;
  }

  return {
    formatValue: formatValue,
    deepEqual: deepEqual,
    assert: assert,
    buildProgram: buildProgram,
    createEnv: createEnv,
    summarize: summarize
  };
});
