// Checks the output comments in lesson bodies: `console.log(x); // 5` must match what the site's console shows.
// Each ```js block is run in the Node runner with every console.log call tagged by its line, so outputs can be
// attributed to lines. Only lines whose console.log ran exactly once are compared (loops and lines that never ran
// are skipped). A trailing full-width note such as `[3, 1, 2]（最初に出てきた順）` is not part of the output.
// Blocks that need an earlier block (ReferenceError) are retried with the earlier blocks in front of them.
import { runCode } from './node-runner.mjs';

const MARK = '\u0001';
const PRELUDE = 'function __out(line, ...args) { console.log("' + MARK + '" + line); console.log(...args); }\n';
// `code; // comment` — the code part must end with ; or ) so that `//` inside strings like "http://x" is not taken.
const COMMENTED_LOG = /^(.*\bconsole\.log\(.*[;)])\s*\/\/\s?(.*)$/;

export function jsBlocks(md) {
  const blocks = [];
  const re = /^```(\w*)\n([\s\S]*?)^```/gm;
  let m;
  while ((m = re.exec(String(md || '')))) {
    if (m[1] === 'js' || m[1] === 'javascript') blocks.push(m[2]);
  }
  return blocks;
}

function instrument(code) {
  const expected = new Map();
  const lines = code.split('\n').map((line, i) => {
    if (!/\bconsole\.log\(/.test(line)) return line;
    const m = line.match(COMMENTED_LOG);
    if (m) expected.set(i + 1, m[2].trim());
    return line.replace(/\bconsole\.log\(/g, '__out(' + (i + 1) + ', ');
  });
  return { code: lines.join('\n'), expected };
}

// Expected text of a comment: drop a trailing full-width note （…）.
export function expectedOutput(comment) {
  return comment.replace(/\s*（[^（）]*）$/, '').trim();
}

function outputsByLine(logs) {
  const out = new Map();
  for (let i = 0; i < logs.length; i++) {
    if (typeof logs[i] !== 'string' || logs[i][0] !== MARK) continue;
    const line = Number(logs[i].slice(1));
    if (!out.has(line)) out.set(line, []);
    if (i + 1 < logs.length) out.get(line).push(logs[i + 1]);
    i++;
  }
  return out;
}

// Returns [{ block, line, expected, actual }] for every comment that does not match.
export function checkBodyOutputs(md) {
  const blocks = jsBlocks(md);
  const problems = [];
  blocks.forEach((block, b) => {
    if (/^\s*(import|export)\b/m.test(block) || /\bdocument\./.test(block)) return;
    const { code, expected } = instrument(block);
    if (expected.size === 0) return;
    // A block may use what an earlier block defined (even inside try...catch or an async function, where no
    // error escapes), so later blocks run with the earlier ones in front first. Running such a block alone would
    // leave rejected promises inside the vm that surface as unhandled rejections in this process.
    // Earlier blocks are put in front as they are (keeps const/class visible) and, in case one of them throws on
    // purpose, each wrapped in try...catch (function declarations stay visible: the program is not strict).
    // Keep the run that could compare more lines, then the one with fewer mismatches. The block runs alone only
    // when it is the first one or the earlier blocks cannot go in front (e.g. the same const declared twice).
    let best = null;
    if (b > 0) {
      const earlier = blocks.slice(0, b);
      const prefixes = [earlier.join('\n'), earlier.map((x) => 'try {\n' + x + '\n} catch (__e) {}').join('\n')];
      for (const prefix of prefixes) {
        const run = runCode(prefix + '\n' + PRELUDE + code, []);
        if (/SyntaxError/.test(run.error || '')) continue;
        const again = compare(run, expected, b);
        if (!best || again.compared > best.compared || (again.compared === best.compared && again.found.length < best.found.length)) best = again;
        if (best.compared === expected.size && best.found.length === 0) break;
      }
    }
    if (!best) best = compare(runCode(PRELUDE + code, []), expected, b);
    problems.push(...best.found);
  });
  return problems;
}

function compare(result, expected, b) {
  const outputs = outputsByLine(result.logs || []);
  const found = [];
  let compared = 0;
  for (const [line, comment] of expected) {
    const got = outputs.get(line) || [];
    if (got.length !== 1) continue;
    compared++;
    // The comment matches as written, or without a trailing note （…）.
    if (got[0] === comment || got[0] === expectedOutput(comment)) continue;
    found.push({ block: b + 1, line, expected: expectedOutput(comment), actual: got[0] });
  }
  return { found, compared };
}
