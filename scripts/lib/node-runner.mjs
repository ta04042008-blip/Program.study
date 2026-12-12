// Runs learner code + tests inside a Node vm context with a timeout.
// Used by the content validator and the unit tests.
import vm from 'node:vm';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const harness = require('../../src/js/harness.js');

export const DEFAULT_TIMEOUT_MS = 2000;

export function runCode(userCode, tests = [], { timeoutMs = DEFAULT_TIMEOUT_MS } = {}) {
  const env = harness.createEnv(tests);
  const context = vm.createContext({
    __console: env.console,
    __assert: env.assert,
    __report: env.report
  });
  let error = null;
  try {
    vm.runInContext(harness.buildProgram(userCode, tests), context, { timeout: timeoutMs });
  } catch (e) {
    if (e && e.code === 'ERR_SCRIPT_EXECUTION_TIMEOUT') {
      error = new Error('実行時間の上限（' + timeoutMs + 'ms）を超えました。無限ループになっていないか確認してください。');
    } else {
      error = e;
    }
  }
  return harness.summarize(env.state, error);
}

export { harness };
