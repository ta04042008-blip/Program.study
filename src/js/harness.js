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
    var tag = Object.prototype.toString.call(value);
    if (tag === '[object Promise]') return 'Promise';
    if (tag === '[object Map]' || tag === '[object Set]') {
      var parts = [];
      value.forEach(function (v, k) {
        parts.push(tag === '[object Map]' ? formatValue(k, depth + 1) + ' => ' + formatValue(v, depth + 1) : formatValue(v, depth + 1));
      });
      return (tag === '[object Map]' ? 'Map(' : 'Set(') + value.size + ') ' + (parts.length ? '{ ' + parts.join(', ') + ' }' : '{}');
    }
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
    var tag = Object.prototype.toString.call(a);
    if (tag !== Object.prototype.toString.call(b)) return false;
    if (tag === '[object Map]' || tag === '[object Set]') {
      if (a.size !== b.size) return false;
      var same = true;
      // Keys are compared by identity (as Map/Set do); Map values are compared deeply.
      a.forEach(function (v, k) {
        if (!same) return;
        if (!b.has(k) || (tag === '[object Map]' && !deepEqual(v, b.get(k)))) same = false;
      });
      if (!same) return false;
    }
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

  var TEST_TIMEOUT_MS = 1000;
  // After one test has timed out, the rest get a short limit so the whole run stays within the runner's limit.
  var TEST_TIMEOUT_AFTER_TIMEOUT_MS = 150;

  /**
   * Build a self-invoking program that runs the user's code and then each test
   * in the same scope. The program expects the globals __console, __assert and
   * __report to exist in the scope it is evaluated in.
   * Tests run one after another as async functions, so a test may use `await`;
   * a test that does not settle within TEST_TIMEOUT_MS fails. When all tests are
   * done the program calls __report.finish().
   */
  // buildProgram puts the learner's code on this line of the program (the lines before it are fixed).
  var USER_CODE_LINE = 6;

  function lineCount(code) { return String(code).split('\n').length; }

  /**
   * Line of the learner's code (1-based) where error e happened, from its stack, or null.
   * Chrome / Node: "<anonymous>:LINE:COL" (eval, vm). Firefox: "> eval:LINE:COL" or e.lineNumber.
   * Frames outside the learner's code (tests, the harness) are skipped.
   */
  function errorLine(e, userLines) {
    if (!e || typeof e !== 'object' || !userLines) return null;
    var candidates = [];
    var re = /(?:<anonymous>|> eval|> Function):(\d+)/g;
    var m;
    var stack = typeof e.stack === 'string' ? e.stack : '';
    while ((m = re.exec(stack)) !== null) candidates.push(Number(m[1]));
    if (!candidates.length && typeof e.lineNumber === 'number') candidates.push(e.lineNumber);
    for (var i = 0; i < candidates.length; i++) {
      var line = candidates[i] - USER_CODE_LINE + 1;
      if (line >= 1 && line <= userLines) return line;
    }
    return null;
  }

  // Errors that a cut-off prefix of valid code can produce (V8 / SpiderMonkey wording).
  var TRUNCATION = /Unexpected end of input|Unterminated template|end of script|missing \} after|unterminated/i;

  /**
   * Line of a syntax error in the learner's code when the engine does not say (Chrome's eval):
   * parse growing prefixes (line 1, lines 1-2, ...) and take the first one that fails with
   * the same message as the whole program, unless that message can come from cutting the code off.
   * Returns null when unsure.
   */
  function syntaxErrorLine(code, message) {
    if (typeof code !== 'string' || !message || TRUNCATION.test(message)) return null;
    var lines = code.split('\n');
    if (lines.length > 200) return null; // keep it cheap
    function parses(src) {
      try { Function(src); return true; } catch (e) { return false; }
    }
    // A prefix that only lacks closing brackets ("if (a) {") is not wrong yet.
    var CLOSERS = ['}', ')', ']'];
    function closable(prefix, depth) {
      if (parses(prefix)) return true;
      if (depth === 0) return false;
      for (var i = 0; i < CLOSERS.length; i++) {
        if (closable(prefix + '\n' + CLOSERS[i], depth - 1)) return true;
      }
      return false;
    }
    for (var k = 1; k <= lines.length; k++) {
      var prefix = lines.slice(0, k).join('\n');
      var error = null;
      try { Function(prefix); } catch (e) { error = e; }
      if (!error) continue;
      if (!(error instanceof SyntaxError) || TRUNCATION.test(error.message) || closable(prefix, 3)) continue;
      return error.message === message ? k : null;
    }
    return null;
  }

  function buildProgram(userCode, tests) {
    var parts = [];
    parts.push('(function (console, assert, __report) {');
    parts.push('var __logs = __report.logs;');
    parts.push('var __setTimer = typeof setTimeout === "function" ? setTimeout : null;');
    parts.push('var __clearTimer = typeof clearTimeout === "function" ? clearTimeout : null;');
    parts.push('__report.phase("user");');
    parts.push(String(userCode));
    parts.push('\n;__report.phase("tests");');
    parts.push('var __tests = [');
    (tests || []).forEach(function (t, i) {
      parts.push((i ? ', ' : '') + 'async function () {\n' + t.code + '\n}');
    });
    parts.push('];');
    parts.push([
      '(function __runTest(i) {',
      '  if (i >= __tests.length) { __report.phase("done"); __report.finish(); return; }',
      '  var settled = false;',
      '  var timer = null;',
      '  function settle(ok, e) {',
      '    if (settled) return;',
      '    settled = true;',
      '    if (timer !== null && __clearTimer) __clearTimer(timer);',
      '    if (ok) __report.pass(i); else __report.fail(i, e);',
      '    __runTest(i + 1);',
      '  }',
      '  if (__setTimer) timer = __setTimer(function () { settle(false, __report.timeoutError()); }, __report.testTimeout());',
      '  var p;',
      '  try { p = __tests[i](); } catch (e) { settle(false, e); return; }',
      '  p.then(function () { settle(true); }, function (e) { settle(false, e); });',
      '})(0);'
    ].join('\n'));
    parts.push('})(__console, __assert, __report);');
    return parts.join('\n');
  }
  /** options.code: the learner's code, to tell which lines of an error's stack are theirs. */
  function createEnv(tests, options) {
    var userLines = options && typeof options.code === 'string' ? lineCount(options.code) : 0;
    var logs = [];
    var results = (tests || []).map(function (t) {
      return { name: t.name, passed: false, message: '未実行' };
    });
    var state = { phase: 'init', logs: logs, results: results, finished: false, timedOut: false, userLines: userLines, code: options && options.code };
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
      onFinish: null,
      testTimeout: function () {
        return state.timedOut ? TEST_TIMEOUT_AFTER_TIMEOUT_MS : TEST_TIMEOUT_MS;
      },
      timeoutError: function () {
        state.timedOut = true;
        return AssertionError('テストが時間内（' + TEST_TIMEOUT_MS / 1000 + ' 秒）に終わりませんでした。Promise が解決（resolve）されているか、await を付け忘れていないか確認しましょう');
      },
      finish: function () {
        state.finished = true;
        if (typeof report.onFinish === 'function') report.onFinish();
      },
      /** An error thrown later by a timer callback of the learner's code. */
      asyncError: function (e) {
        if (logs.length < 1000) logs.push('エラー（あとから実行された処理）: ' + (e && e.message ? e.name + ': ' + e.message : String(e)));
      },
      phase: function (p) { state.phase = p; },
      pass: function (i) { results[i].passed = true; results[i].message = 'OK'; },
      fail: function (i, e) {
        results[i].passed = false;
        results[i].message = e && e.message ? (e.name === 'AssertionError' ? e.message : e.name + ': ' + e.message) : String(e);
        var line = e && e.name !== 'AssertionError' ? errorLine(e, userLines) : null;
        if (line) results[i].line = line;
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
      var line = errorLine(error, state.userLines);
      if (!line && state.phase === 'init' && error.name === 'SyntaxError') line = syntaxErrorLine(state.code, error.message);
      if (line) out.errorLine = line;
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
    errorLine: errorLine,
    syntaxErrorLine: syntaxErrorLine,
    USER_CODE_LINE: USER_CODE_LINE,
    TEST_TIMEOUT_MS: TEST_TIMEOUT_MS,
    createEnv: createEnv,
    summarize: summarize
  };
});
