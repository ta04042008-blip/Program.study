// Runs learner code + tests inside a Node vm context with a timeout.
// Used by the content validator and the unit tests.
//
// Tests may be asynchronous (see harness.buildProgram). runCode stays synchronous:
// - the context drains its microtasks after every evaluation (microtaskMode: 'afterEvaluate'),
// - setTimeout / setInterval use a virtual clock: pending timers are fired in order, one
//   evaluation each, without real waiting. So `await new Promise((r) => setTimeout(r, 500))`
//   finishes instantly and deterministically.
import vm from 'node:vm';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const harness = require('../../src/js/harness.js');

// A rejected promise that learner code never handles must not crash the validator process.
// Sandbox promises come from the vm context's own Promise, so they are told apart from host ones.
process.on('unhandledRejection', (reason, promise) => {
  if (promise && promise.constructor !== Promise) return;
  throw reason;
});

export const DEFAULT_TIMEOUT_MS = 2000;
// Virtual time the program may keep running after the tests finished (matches the browser runner).
export const AFTER_FINISH_MS = 1000;
const MAX_TIMER_FIRES = 10000;
const MAX_VIRTUAL_MS = 60000;

function timeoutError(ms) {
  return new Error('実行時間の上限（' + ms + 'ms）を超えました。無限ループになっていないか確認してください。');
}

export function runCode(userCode, tests = [], { timeoutMs = DEFAULT_TIMEOUT_MS } = {}) {
  const env = harness.createEnv(tests, { code: String(userCode) });
  const timers = new Map();
  let clock = 0;
  let seq = 0;
  function addTimer(fn, ms, args, repeat) {
    const id = ++seq;
    const delay = Math.max(0, Number(ms) || 0);
    timers.set(id, { id, at: clock + delay, delay, fn, args, repeat });
    return id;
  }
  const context = vm.createContext({
    __console: env.console,
    __assert: env.assert,
    __report: env.report,
    setTimeout: (fn, ms, ...args) => addTimer(fn, ms, args, false),
    setInterval: (fn, ms, ...args) => addTimer(fn, ms, args, true),
    clearTimeout: (id) => { timers.delete(id); },
    clearInterval: (id) => { timers.delete(id); }
  }, { microtaskMode: 'afterEvaluate' });

  let error = null;
  const evaluate = (code) => {
    try {
      vm.runInContext(code, context, { timeout: timeoutMs });
      return true;
    } catch (e) {
      error = e && e.code === 'ERR_SCRIPT_EXECUTION_TIMEOUT' ? timeoutError(timeoutMs) : e;
      return false;
    }
  };

  if (evaluate(harness.buildProgram(userCode, tests))) {
    let fires = 0;
    let finishedAt = null;
    while (timers.size) {
      if (env.state.finished && finishedAt === null) finishedAt = clock;
      let next = null;
      for (const t of timers.values()) if (!next || t.at < next.at || (t.at === next.at && t.id < next.id)) next = t;
      if (finishedAt !== null && next.at > finishedAt + AFTER_FINISH_MS) break;
      if (++fires > MAX_TIMER_FIRES || next.at > MAX_VIRTUAL_MS) {
        if (!env.state.finished) error = timeoutError(timeoutMs);
        break;
      }
      clock = next.at;
      if (next.repeat) next.at = clock + Math.max(1, next.delay);
      else timers.delete(next.id);
      context.__fire = () => {
        try {
          if (typeof next.fn === 'function') next.fn(...next.args);
        } catch (e) {
          env.report.asyncError(e);
        }
      };
      if (!evaluate('__fire()')) break;
    }
  }
  return harness.summarize(env.state, error);
}

export { harness };
