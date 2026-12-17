import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { checkBudgets, LIMITS } from '../scripts/lib/budget.mjs';

const ROOT = new URL('..', import.meta.url).pathname;

test('the built site stays within its size limits', () => {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'ps-budget-'));
  try {
    execFileSync(process.execPath, [path.join(ROOT, 'scripts', 'build.mjs'), '--out', out, '--dom-verified'], { stdio: 'pipe' });
    assert.deepEqual(checkBudgets(out), []);
  } finally {
    fs.rmSync(out, { recursive: true, force: true });
  }
});

test('files and pages over their limits are reported', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ps-budget-'));
  try {
    fs.mkdirSync(path.join(dir, 'js'));
    fs.mkdirSync(path.join(dir, 'data', 'c'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'js', 'big.js'), 'x'.repeat(LIMITS.js + 1));
    fs.writeFileSync(path.join(dir, 'js', 'ok.js'), 'x');
    fs.writeFileSync(path.join(dir, 'data', 'c', 'l.json'), 'x'.repeat(LIMITS.lessonJson + 1));
    fs.writeFileSync(path.join(dir, 'page.html'), '<script src="js/big.js"></script><script src="js/big.js"></script><script src="js/big.js"></script>');
    const files = checkBudgets(dir).map((o) => o.file);
    assert.ok(files.includes('js/big.js'));
    assert.ok(!files.includes('js/ok.js'));
    assert.ok(files.includes('data/c/l.json'));
    assert.ok(files.some((f) => f.startsWith('page.html')), 'the page counts the scripts it loads');
    assert.ok(checkBudgets(dir, { ...LIMITS, total: 10 }).some((o) => o.file === '(合計)'));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('load limits measured by the E2E leave room for the static page budget', () => {
  assert.ok(LIMITS.loadBytes >= LIMITS.page + LIMITS.lessonJson, 'a lesson page downloads its page budget plus its lesson data');
  assert.ok(LIMITS.loadBytes >= LIMITS.searchJson, 'the search page downloads search.json');
  assert.ok(LIMITS.loadMs > 0 && LIMITS.loadMs <= 5000);
});
