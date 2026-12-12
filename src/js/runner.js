/* Main-thread wrapper around the runner worker with a hard timeout. */
(function (root) {
  'use strict';
  var TIMEOUT_MS = 3000;

  function run(code, tests) {
    return new Promise(function (resolve) {
      var worker = new Worker('js/runner-worker.js');
      var done = false;
      var timer = setTimeout(function () {
        if (done) return;
        done = true;
        worker.terminate();
        resolve({
          logs: [],
          results: (tests || []).map(function (t) { return { name: t.name, passed: false, message: '未実行' }; }),
          error: '実行時間の上限（' + TIMEOUT_MS / 1000 + '秒）を超えました。無限ループになっていないか確認してください。',
          passed: false
        });
      }, TIMEOUT_MS);
      worker.onmessage = function (e) {
        if (done) return;
        done = true;
        clearTimeout(timer);
        worker.terminate();
        resolve(e.data);
      };
      worker.onerror = function (e) {
        if (done) return;
        done = true;
        clearTimeout(timer);
        worker.terminate();
        resolve({ logs: [], results: [], error: 'エラー: ' + (e.message || '不明なエラー'), passed: false });
      };
      worker.postMessage({ code: code, tests: tests || [] });
    });
  }

  root.PSRunner = { run: run, TIMEOUT_MS: TIMEOUT_MS };
})(this);
