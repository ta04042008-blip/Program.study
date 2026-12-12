/* Web Worker: executes learner code in isolation from the page (no DOM access). */
/* global importScripts, PSHarness */
importScripts('harness.js');

self.onmessage = function (event) {
  var data = event.data || {};
  var tests = data.tests || [];
  var env = PSHarness.createEnv(tests);
  self.__console = env.console;
  self.__assert = env.assert;
  self.__report = env.report;
  var error = null;
  try {
    (0, eval)(PSHarness.buildProgram(data.code || '', tests));
  } catch (e) {
    error = e;
  }
  self.postMessage(PSHarness.summarize(env.state, error));
};
