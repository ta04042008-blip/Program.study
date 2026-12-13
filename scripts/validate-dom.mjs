#!/usr/bin/env node
// Execution checks for DOM exercises (courses with "runtime": "dom"), in a real browser.
// Node has no DOM, so `npm run validate` only checks their structure; this script applies the same
// execution rules as validate.mjs through the actual sandbox (sandbox.html + dom-runner.js):
//   - the solution passes every test, twice
//   - the starter has no syntax error and does not pass
//   - every test fails on the starter or on an empty program
// Usage: npm run build && node scripts/validate-dom.mjs [contentDir]
// Exit codes: 0 ok, 1 errors, 2 Playwright not available.
import path from 'node:path';
import { createRequire } from 'node:module';
import { ROOT, loadContent } from './lib/content.mjs';
import { createServer } from './serve.mjs';

/** Validate every DOM exercise in contentDir using a Playwright page opened on a built site at base. */
export async function validateDom(page, base, contentDir) {
  await page.goto(base + 'index.html');
  await page.addScriptTag({ url: 'js/dom-runner.js' });
  const run = (html, code, tests) => page.evaluate((o) => PSDomRunner.run(o), { html, code, tests });
  const report = [];
  for (const c of loadContent(contentDir).courses) {
    if (c.course.runtime !== 'dom') continue;
    for (const l of c.lessons) {
      const errors = [];
      const many = l.exercises.length > 1;
      for (const ex of l.exercises) {
        const prefix = many ? `演習${ex.index + 1}: ` : '';
        const tests = (ex.meta && ex.meta.tests) || [];
        if (!tests.length || typeof ex.solution !== 'string') continue; // structural errors are reported by validate
        for (let round = 1; round <= 2; round++) {
          const res = await run(l.page, ex.solution, tests);
          if (!res.passed) {
            const failed = res.results.filter((r) => !r.passed).map((r) => `「${r.name}」: ${r.message}`);
            errors.push(`${prefix}模範解答がテストに合格しません（${round}回目）${res.error ? ' ' + res.error : ''} ${failed.join(' / ')}`.trim());
            break;
          }
        }
        const starter = await run(l.page, ex.starter || '', tests);
        if (starter.error && starter.error.startsWith('構文エラー')) errors.push(`${prefix}初期コードに構文エラーがあります: ${starter.error}`);
        if (starter.passed) errors.push(`${prefix}初期コードのままでテストに合格してしまいます`);
        const empty = await run(l.page, '', tests);
        tests.forEach((t, i) => {
          if (starter.results[i] && starter.results[i].passed && empty.results[i] && empty.results[i].passed) {
            errors.push(`${prefix}テスト「${t.name}」は何も書かなくても合格してしまいます`);
          }
        });
      }
      report.push({ label: `${c.dir}/${l.dir}`, errors });
    }
  }
  return report;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  let chromium;
  try {
    ({ chromium } = createRequire(import.meta.url)('playwright'));
  } catch (e) {
    console.error('Playwright が見つかりません（npm i --no-save playwright）。DOM 演習の実行検査をスキップします。');
    process.exit(2);
  }
  const contentDir = process.argv[2] ? path.resolve(process.argv[2]) : path.join(ROOT, 'content', 'courses');
  const server = createServer();
  await new Promise((r) => server.listen(0, r));
  const browser = await chromium.launch();
  let failed = 0;
  try {
    const page = await browser.newPage();
    const report = await validateDom(page, `http://127.0.0.1:${server.address().port}/`, contentDir);
    for (const r of report) {
      console.log(`${r.errors.length ? '✗' : '✓'} ${r.label}`);
      for (const e of r.errors) console.log(`    error: ${e}`);
      failed += r.errors.length;
    }
    console.log(`\n${report.length} DOM lesson(s) checked, ${failed} error(s).`);
  } finally {
    await browser.close();
    server.close();
  }
  process.exit(failed ? 1 : 0);
}
