/* Web Worker: executes learner code in isolation from the page (no DOM access). */
/* global importScripts, PSHarness */
importScripts('harness.js');

// After the tests finish, timers the learner started (e.g. setTimeout(..., 500)) may still be
// pending: wait for them so their console output is shown, but never longer than this.
var AFTER_FINISH_MS = 1000;

self.onmessage = function (event) {
  var data = event.data || {};
  var tests = data.tests || [];
  var env = PSHarness.createEnv(tests, { code: data.code || '' });
  var posted = false;
  var pending = {};
  var pendingCount = 0;
  var realSetTimeout = self.setTimeout.bind(self);
  var realClearTimeout = self.clearTimeout.bind(self);

  function post(error) {
    if (posted) return;
    posted = true;
    self.postMessage(PSHarness.summarize(env.state, error || null));
  }
  function postWhenIdle() {
    if (env.state.finished && pendingCount === 0) post(null);
  }

  // Track the learner's timers so we know when the program has nothing left to do.
  self.setTimeout = function (fn, ms) {
    var args = Array.prototype.slice.call(arguments, 2);
    var id = realSetTimeout(function () {
      if (pending[id]) { delete pending[id]; pendingCount--; }
      try {
        if (typeof fn === 'function') fn.apply(null, args);
      } catch (e) {
        env.report.asyncError(e);
      }
      // Let promise callbacks scheduled by fn run before deciding that the program is idle.
      realSetTimeout(postWhenIdle, 0);
    }, ms);
    pending[id] = true;
    pendingCount++;
    return id;
  };
  self.clearTimeout = function (id) {
    if (pending[id]) { delete pending[id]; pendingCount--; }
    realClearTimeout(id);
  };

  env.report.onFinish = function () {
    realSetTimeout(postWhenIdle, 0);
    realSetTimeout(function () { post(null); }, AFTER_FINISH_MS);
  };
  self.__console = env.console;
  self.__assert = env.assert;
  self.__report = env.report;
  try {
    (0, eval)(PSHarness.buildProgram(data.code || '', tests));
  } catch (e) {
    post(e);
  }
};
