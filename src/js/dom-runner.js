/*
 * Main-page side of the DOM sandbox: creates <iframe src="sandbox.html"> (the host page), which builds
 * the isolated inner frame (sandbox="allow-scripts allow-forms", opaque origin) and relays messages.
 * Sends the code and tests, and resolves with the same result shape as PSRunner.run.
 * options: { html, code, tests, container (element to show the frame in; hidden if omitted) }
 *
 * The host page is same-origin so the Service Worker serves it offline. Loading the frames and
 * running the code have separate time limits, so a slow or missing connection is not reported
 * as an infinite loop.
 */
(function (root) {
  'use strict';
  var TIMEOUT_MS = 3000;
  var LOAD_TIMEOUT_MS = 10000;
  var OFFLINE_MESSAGE = 'DOM 演習の実行にはインターネット接続が必要です。接続を確認してから、もう一度お試しください。';
  var LOAD_ERROR_MESSAGE = '実行環境を読み込めませんでした。インターネット接続を確認してから、もう一度お試しください。';

  function failure(tests, message) {
    return {
      logs: [],
      results: (tests || []).map(function (t) { return { name: t.name, passed: false, message: '未実行' }; }),
      error: message,
      passed: false
    };
  }

  function showNotice(container, message) {
    if (!container) return;
    container.innerHTML = '';
    var p = document.createElement('p');
    p.className = 'sandbox-notice muted';
    p.textContent = message;
    container.appendChild(p);
  }

  function isOffline() {
    return typeof navigator !== 'undefined' && navigator.onLine === false;
  }

  function run(options) {
    var tests = options.tests || [];
    return new Promise(function (resolve) {
      var frame = document.createElement('iframe');
      frame.setAttribute('title', options.container ? '実行結果のプレビュー' : '採点用の実行環境');
      frame.className = 'sandbox-frame';
      if (!options.container) frame.hidden = true;
      var done = false;
      var sent = false;
      var timer;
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
          if (sent) return; // the inner frame reloaded (e.g. it navigated itself): never run twice
          sent = true;
          clearTimeout(timer);
          timer = setTimeout(function () {
            finish(failure(tests, '実行時間の上限（' + TIMEOUT_MS / 1000 + '秒）を超えました。無限ループになっていないか確認してください。'));
          }, TIMEOUT_MS);
          frame.contentWindow.postMessage({ type: 'run', html: options.html || '', code: options.code || '', tests: tests }, '*');
        } else if (data.type === 'result') {
          finish(data.result);
        } else if (data.type === 'load-error') {
          loadFailed();
        }
      }
      function loadFailed() {
        if (done) return;
        var message = isOffline() ? OFFLINE_MESSAGE : LOAD_ERROR_MESSAGE;
        showNotice(options.container, message);
        finish(failure(tests, message));
      }
      timer = setTimeout(loadFailed, LOAD_TIMEOUT_MS);
      window.addEventListener('message', onMessage);
      frame.src = 'sandbox.html';
      var host = options.container || document.body;
      if (options.container) host.innerHTML = '';
      host.appendChild(frame);
    });
  }

  root.PSDomRunner = { run: run, TIMEOUT_MS: TIMEOUT_MS, LOAD_TIMEOUT_MS: LOAD_TIMEOUT_MS, OFFLINE_MESSAGE: OFFLINE_MESSAGE };
})(this);
