/*
 * Runs learner code that uses the DOM, inside <iframe sandbox="allow-scripts" src="sandbox.html">.
 * The parent posts { type: "run", html, code, tests }; we reply { type: "result", result }.
 * Loops are guarded (PSLoopGuard) because this frame cannot be terminated from outside.
 */
/* global PSHarness, PSLoopGuard */
(function () {
  'use strict';
  var AFTER_FINISH_MS = 1000;
  var started = false;

  function post(message) {
    parent.postMessage(message, '*');
  }

  function run(data) {
    if (started) return; // one run per frame: the parent creates a fresh frame each time
    started = true;
    var tests = data.tests || [];
    var env = PSHarness.createEnv(tests, { code: String(data.code || '') });
    var posted = false;
    function finish(error) {
      if (posted) return;
      posted = true;
      post({ type: 'result', result: PSHarness.summarize(env.state, error || null) });
    }

    // The lesson's fixed page (authored content, rendered inside this isolated frame only).
    document.getElementById('root').innerHTML = String(data.html || '');

    var guarded = PSLoopGuard.transform(PSHarness.buildProgram(String(data.code || ''), tests));
    if (!guarded.ok) {
      finish(new Error('コードを安全に実行する準備ができませんでした（ループの書き方を確認してください）'));
      return;
    }
    env.report.onFinish = function () {
      setTimeout(function () { finish(null); }, 0);
      setTimeout(function () { finish(null); }, AFTER_FINISH_MS);
    };
    window.__console = env.console;
    window.__assert = env.assert;
    window.__report = env.report;
    window.__guard = PSLoopGuard.createGuard({ maxMs: 1000 });
    window.addEventListener('error', function (e) { env.report.asyncError(e.error || e.message); });
    // Registered before the learner's code; it runs after their form handlers (window is reached last).
    // A real form submission would reload this frame and lose the run. Cancel the ones the learner's
    // code did not cancel; synthetic events (dispatchEvent) are left alone so tests can still check
    // whether the learner called preventDefault().
    window.addEventListener('submit', function (e) {
      if (e.isTrusted && !e.defaultPrevented) e.preventDefault();
    });
    try {
      (0, eval)(guarded.code);
    } catch (e) {
      finish(e);
    }
  }

  window.addEventListener('message', function (event) {
    if (event.source !== parent) return;
    var data = event.data;
    if (data && data.type === 'run') run(data);
  });
  post({ type: 'ready' });
})();
