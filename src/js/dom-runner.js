/*
 * Main-page side of the DOM sandbox: creates <iframe sandbox="allow-scripts" src="sandbox.html">,
 * sends the code and tests, and resolves with the same result shape as PSRunner.run.
 * options: { html, code, tests, container (element to show the frame in; hidden if omitted) }
 */
(function (root) {
  'use strict';
  var TIMEOUT_MS = 3000;

  function failure(tests, message) {
    return {
      logs: [],
      results: (tests || []).map(function (t) { return { name: t.name, passed: false, message: '未実行' }; }),
      error: message,
      passed: false
    };
  }

  function run(options) {
    var tests = options.tests || [];
    return new Promise(function (resolve) {
      var frame = document.createElement('iframe');
      frame.setAttribute('sandbox', 'allow-scripts');
      frame.setAttribute('title', options.container ? '実行結果のプレビュー' : '採点用の実行環境');
      frame.className = 'sandbox-frame';
      if (!options.container) frame.hidden = true;
      var done = false;
      function finish(result) {
        if (done) return;
        done = true;
        clearTimeout(timer);
        window.removeEventListener('message', onMessage);
        if (!options.container && frame.parentNode) frame.parentNode.removeChild(frame);
        resolve(result);
      }
      function onMessage(event) {
        // The frame has an opaque origin ("null"): identify it by its window, not by origin.
        if (event.source !== frame.contentWindow) return;
        var data = event.data || {};
        if (data.type === 'ready') {
          frame.contentWindow.postMessage({ type: 'run', html: options.html || '', code: options.code || '', tests: tests }, '*');
        } else if (data.type === 'result') {
          finish(data.result);
        }
      }
      var timer = setTimeout(function () {
        if (frame.parentNode && !options.container) frame.parentNode.removeChild(frame);
        finish(failure(tests, '実行時間の上限（' + TIMEOUT_MS / 1000 + '秒）を超えました。無限ループになっていないか確認してください。'));
      }, TIMEOUT_MS);
      window.addEventListener('message', onMessage);
      frame.src = 'sandbox.html';
      var host = options.container || document.body;
      if (options.container) host.innerHTML = '';
      host.appendChild(frame);
    });
  }

  root.PSDomRunner = { run: run, TIMEOUT_MS: TIMEOUT_MS };
})(this);
