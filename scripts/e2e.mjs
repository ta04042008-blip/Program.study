#!/usr/bin/env node
// Browser end-to-end check of the built site (run `npm run build` first).
// Solves every published lesson with its reference solution through the real UI,
// and checks error handling, persistence, console errors and mobile layout.
// Requires Playwright + Chromium. Exit code 2 = Playwright unavailable (skipped).
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, loadContent } from './lib/content.mjs';
import { createServer } from './serve.mjs';
import { validateDom } from './validate-dom.mjs';
import { LIMITS } from './lib/budget.mjs';

const require = createRequire(import.meta.url);
let chromium;
try {
  ({ chromium } = require('playwright'));
} catch {
  try { ({ chromium } = await import('playwright')); } catch {
    console.log('SKIP: playwright is not installed (npm i --no-save playwright && npx playwright install chromium).');
    process.exit(2);
  }
}
if (!fs.existsSync(path.join(ROOT, 'dist', 'data', 'catalog.json'))) {
  console.error('dist/ is missing. Run `npm run build` first.');
  process.exit(1);
}

const failures = [];
const fileTabId = (name) => '#file-tab-' + name.replace(/[^\w-]/g, '-');
/** Types the reference solution: the editor, or every editable file of a multi-file exercise. */
async function fillSolution(pg, ex) {
  if (!ex.sources) return pg.fill('#editor', ex.solution);
  for (const f of ex.sources) {
    if (f.readonly) continue;
    await pg.click(fileTabId(f.name));
    await pg.fill('#editor', f.solution);
  }
}
// Accessibility audit of a page or frame (no external tools). Returns a list of problems, empty when fine.
// checks: lang="ja", one h1 (pages only), named buttons/links, labelled form controls, no heading jumps (h2 → h4),
// img alt, unique ids.
async function audit(target, { frame = false } = {}) {
  return target.evaluate((isFrame) => {
    const problems = [];
    const visible = (el) => !el.closest('[hidden]') && el.getClientRects().length > 0;
    const describe = (el) => el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/).join('.') : '');
    const labelledBy = (el) => (el.getAttribute('aria-labelledby') || '').split(/\s+/).filter(Boolean)
      .map((id) => document.getElementById(id)).filter(Boolean).map((n) => n.textContent.trim()).join(' ');
    const name = (el) => (el.getAttribute('aria-label') || labelledBy(el) || el.textContent || el.getAttribute('title') || '').trim();
    if (!isFrame && document.documentElement.lang !== 'ja') problems.push('html の lang が ja ではない');
    if (!isFrame && document.querySelectorAll('h1').length !== 1) problems.push('h1 が 1 つではない（' + document.querySelectorAll('h1').length + '）');
    for (const el of document.querySelectorAll('button, a[href], [role=button], [role=option], [role=tab]')) {
      if (visible(el) && !name(el)) problems.push('名前のない ' + describe(el));
    }
    for (const el of document.querySelectorAll('input:not([type=hidden]), textarea, select')) {
      if (!visible(el) && !el.matches('#import-file')) continue;
      if (el.matches('#import-file')) continue; // opened through its visible button
      const labelled = el.getAttribute('aria-label') || labelledBy(el) || el.closest('label') ||
        (el.id && document.querySelector('label[for="' + CSS.escape(el.id) + '"]'));
      if (!labelled) problems.push('ラベルのない ' + describe(el));
    }
    let last = isFrame ? 1 : 0;
    for (const h of document.querySelectorAll('h1, h2, h3, h4, h5, h6')) {
      if (!visible(h)) continue;
      const level = Number(h.tagName[1]);
      if (last && level > last + 1) problems.push('見出しが飛んでいる：h' + last + ' の次に h' + level + '「' + h.textContent.trim().slice(0, 20) + '」');
      last = level;
    }
    for (const img of document.querySelectorAll('img')) if (!img.hasAttribute('alt')) problems.push('alt のない ' + describe(img));
    const seen = new Set();
    for (const el of document.querySelectorAll('[id]')) {
      if (seen.has(el.id)) problems.push('id「' + el.id + '」が重複している');
      seen.add(el.id);
    }
    return problems;
  }, frame);
}

function check(cond, msg) {
  if (cond) console.log('  ✓ ' + msg);
  else { console.log('  ✗ ' + msg); failures.push(msg); }
}

const server = createServer();
await new Promise((r) => server.listen(0, r));
const base = `http://127.0.0.1:${server.address().port}/`;
const browser = await chromium.launch();
const context = await browser.newContext();
const page = await context.newPage();
const consoleErrors = [];
page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });
page.on('pageerror', (e) => consoleErrors.push(e.message));
page.on('dialog', (d) => d.accept());

try {
  const catalog = JSON.parse(fs.readFileSync(path.join(ROOT, 'dist', 'data', 'catalog.json'), 'utf8'));
  const sources = new Map();
  for (const c of loadContent().courses) for (const l of c.lessons) sources.set(`${c.dir}/${l.dir}`, l);

  console.log('Index page');
  await page.goto(base + 'index.html');
  await page.waitForSelector('#course-list .card');
  check(await page.locator('#course-list .card').count() === catalog.courses.length, 'all courses listed');
  check(!(await page.locator('#review').isVisible()), 'no review suggestions before any progress');
  check(!(await page.locator('#streak').isVisible()), 'no study streak before any progress');
  check(!(await page.locator('#resume').isVisible()), 'no "continue" link before opening a lesson');
  check((await page.locator('#course-list .card').first().textContent()).includes('目安 約 '), 'course cards show the study time');

  for (const course of catalog.courses) {
    console.log(`Course ${course.id}`);
    await page.goto(base + 'course.html?c=' + course.id);
    await page.waitForSelector('#lesson-list li');
    check(await page.locator('#lesson-list li').count() === course.lessons.length, 'all lessons listed');
    check(/^全 \d+ レッスン・目安 約 /.test(await page.locator('#course-time').textContent()), 'course shows its study time');
    check((await page.locator('#lesson-list li .time').first().textContent()) === '約 ' + course.lessons[0].minutes + ' 分', 'lessons show their study time');
    check(!(await page.locator('#course-complete').isVisible()), 'completion section hidden before finishing');
    if (course.prerequisites && course.prerequisites.length) {
      const text = await page.locator('#course-prereq').textContent();
      check(course.prerequisites.every((p) => text.includes(p.title)), 'prerequisite courses are shown');
      check(text.includes('✓'), 'completed prerequisite is marked');
    }

    for (const lesson of course.lessons) {
      const src = sources.get(`${course.id}/${lesson.id}`);
      await page.goto(base + `lesson.html?c=${course.id}&l=${lesson.id}`);
      await page.waitForSelector('#lesson-body h2, #lesson-body p');
      const multi = src.exercises.length > 1;
      check((await page.locator('#exercise-tabs').isVisible()) === multi, `${lesson.id}: exercise tabs ${multi ? 'shown' : 'hidden'}`);
      for (const ex of src.exercises) {
        const tag = `${lesson.id}${multi ? ' #' + (ex.index + 1) : ''}`;
        if (multi) await page.click(`#exercise-tab-${ex.index + 1}`);
        if (ex.sources) {
          let loaded = true;
          for (const f of ex.sources) {
            await page.click(fileTabId(f.name));
            loaded = loaded && (await page.locator('#editor').inputValue()) === f.starter;
          }
          check(loaded, `${tag}: starter code of every file loaded`);
        } else {
          check((await page.locator('#editor').inputValue()) === ex.starter, `${tag}: starter code loaded`);
        }
        check(!(await page.locator('#completed-badge').isVisible()), `${tag}: completed badge hidden before solving`);
        await page.click('#check-btn');
        await page.waitForSelector('#output .result-fail, #output .result-pass');
        check(await page.locator('#output .result-fail').count() === 1, `${tag}: starter does not pass`);
        await fillSolution(page, ex);
        await page.click('#check-btn');
        await page.waitForSelector('#output .result-pass, #output .result-fail');
        check(await page.locator('#output .result-pass').count() >= 1, `${tag}: solution passes in the browser`);
        check(await page.locator('#completed-badge').isVisible(), `${tag}: completed badge shown`);
      }
      if (lesson === course.lessons[course.lessons.length - 1]) {
        check(await page.locator('#output a', { hasText: '修了ページ' }).count() === 1, 'finishing the last exercise links to the completion page');
      }
      if (multi) {
        await page.click('#exercise-tab-1');
        const first = src.exercises[0];
        const shown = first.sources ? first.sources[0].solution : first.solution;
        check((await page.locator('#editor').inputValue()) === shown, `${lesson.id}: switching tabs restores each exercise's code`);
        check((await page.locator('#exercise-tabs .tab.done').count()) === src.exercises.length, `${lesson.id}: every tab marked done`);
      }
    }
    await page.goto(base + 'course.html?c=' + course.id);
    await page.waitForSelector('#lesson-list li');
    check(await page.locator('#lesson-list li.completed').count() === course.lessons.length, 'completion persisted in localStorage');
    check(await page.locator('#course-complete').isVisible(), 'course completion section shown');
    check(await page.locator('#complete-summary li').count() === course.lessons.length, 'completion summary lists every lesson');
    check(await page.locator('#complete-next p').count() > 0, 'completion section suggests what to do next');
    check(/^修了日：\d{4}年\d{1,2}月\d{1,2}日$/.test(await page.locator('#complete-date').textContent()), 'completion date shown');
    check((await page.locator('#complete-course').textContent()).includes(course.title), 'completion record names the course');
    if (course === catalog.courses[0]) {
    await page.evaluate(() => { window.__printed = 0; window.print = () => { window.__printed++; }; });
    await page.click('#print-btn');
    check(await page.evaluate(() => window.__printed) === 1, 'print button opens the print dialog');
    await page.emulateMedia({ media: 'print' });
    check(await page.locator('#course-complete').isVisible(), 'print: completion section printed');
    check(await page.locator('#course-title').isVisible(), 'print: course title printed');
    for (const sel of ['.site-header', '.site-footer', '#lesson-list', '#complete-next', '#print-btn']) {
      check(!(await page.locator(sel).isVisible()), `print: ${sel} hidden`);
    }
    check(await page.evaluate(() => getComputedStyle(document.body).backgroundColor) === 'rgb(255, 255, 255)', 'print: white background');
    // The next course is not finished yet at this point of the loop.
    await page.goto(base + 'course.html?c=' + catalog.courses[1].id);
    await page.waitForSelector('#lesson-list li');
    check(await page.locator('#lesson-list').isVisible() && await page.locator('.site-header').isVisible(), 'print: unfinished course prints as usual');
    await page.emulateMedia({ media: 'screen' });
    }
  }

  console.log('Lesson table of contents');
  {
    await page.goto(base + 'lesson.html?c=js-intermediate&l=10-map-set');
    await page.waitForSelector('#lesson-body h2');
    const headings = await page.locator('#lesson-body h2').allTextContents();
    check(await page.locator('#lesson-toc').isVisible(), 'longer lessons show a table of contents');
    const links = await page.locator('#toc-list a').allTextContents();
    check(JSON.stringify(links) === JSON.stringify([...headings, '理解度チェック', '演習']), 'contents list every heading, the quiz and the exercise');
    await page.locator('#toc-list a').nth(1).click();
    check(page.url().endsWith('#sec-2') && await page.locator('#sec-2').isVisible(), 'a contents link jumps to its heading');
    await page.locator('#toc-list a', { hasText: '演習' }).click();
    check(page.url().endsWith('#exercise') && await page.evaluate(() => { const r = document.getElementById('exercise-heading').getBoundingClientRect(); return r.top >= 0 && r.top < innerHeight; }), 'a contents link jumps to the exercise');
    await page.goto(base + 'lesson.html?c=algorithms&l=08-selection-sort');
    await page.waitForSelector('#lesson-body h2');
    check(!(await page.locator('#lesson-toc').isVisible()), 'short lessons have no table of contents');
    check(/^レッスン \d+ \/ \d+・目安 約 \d+ 分$/.test(await page.locator('#lesson-step').textContent()), 'lesson shows its study time');
  }

  console.log('Review suggestions');
  {
    const course = catalog.courses[0];
    const lesson = course.lessons[0];
    await page.evaluate((key) => {
      const p = JSON.parse(localStorage.getItem('ps.progress.v1'));
      p[key] = Object.assign({}, p[key], { attempts: 4, hints: 1 });
      localStorage.setItem('ps.progress.v1', JSON.stringify(p));
    }, course.id + '/' + lesson.id);
    await page.goto(base + 'index.html');
    await page.waitForSelector('#course-list .card');
    check(await page.locator('#review').isVisible(), 'lessons that needed many runs are suggested for review');
    const link = page.locator('#review-list a').first();
    check((await link.textContent()) === lesson.title, 'the most-struggled lesson comes first');
    check((await page.locator('#review-list li').first().textContent()).includes('採点 4 回・ヒント 1 回'), 'review shows the runs and hints');
    check(await page.locator('#review-list li').count() <= 3, 'at most three suggestions');
    await link.click();
    await page.waitForSelector('#lesson-title');
    check(page.url().includes('l=' + lesson.id), 'review link opens the lesson');
  }

  console.log('Continue where you left off');
  {
    const course = catalog.courses[0];
    const lesson = course.lessons[1];
    const key = course.id + '/' + lesson.id;
    // Take this lesson's progress away (it was solved earlier) and keep it to put back.
    const saved = await page.evaluate((k) => {
      const p = JSON.parse(localStorage.getItem('ps.progress.v1'));
      const out = {};
      for (const name of Object.keys(p)) if (name === k || name.startsWith(k + '#')) { out[name] = p[name]; delete p[name]; }
      localStorage.setItem('ps.progress.v1', JSON.stringify(p));
      return out;
    }, key);
    await page.goto(base + 'lesson.html?c=' + course.id + '&l=' + lesson.id);
    await page.waitForSelector('#lesson-body h2');
    await page.goto(base + 'index.html');
    await page.waitForSelector('#course-list .card');
    check(await page.locator('#resume').isVisible(), 'the top page offers to continue the unfinished lesson');
    check((await page.locator('#resume').textContent()).includes(lesson.title) && (await page.locator('#resume').textContent()).includes(course.title), 'the link names the lesson and its course');
    await page.goto(base + 'course.html?c=' + course.id);
    await page.waitForSelector('#lesson-list li');
    check(await page.locator('#course-resume').isVisible(), 'its course page offers to continue too');
    await page.goto(base + 'course.html?c=' + catalog.courses[1].id);
    await page.waitForSelector('#lesson-list li');
    check(!(await page.locator('#course-resume').isVisible()), 'other course pages do not');
    await page.goto(base + 'index.html');
    await page.waitForSelector('#course-list .card');
    await page.locator('#resume a').click();
    await page.waitForSelector('#lesson-title');
    check(page.url().includes('l=' + lesson.id), 'the link opens the lesson');
    await page.evaluate((entries) => {
      const p = JSON.parse(localStorage.getItem('ps.progress.v1'));
      localStorage.setItem('ps.progress.v1', JSON.stringify(Object.assign(p, entries)));
    }, saved);
    await page.goto(base + 'index.html');
    await page.waitForSelector('#course-list .card');
    check(!(await page.locator('#resume').isVisible()), 'no link once the lesson is completed');
  }

  console.log('Clear one course\'s progress');
  {
    const course = catalog.courses[0];
    const other = catalog.courses[1];
    const snapshot = await page.evaluate(() => localStorage.getItem('ps.progress.v1'));
    const countFor = (id) => page.evaluate((cid) => Object.keys(JSON.parse(localStorage.getItem('ps.progress.v1') || '{}')).filter((k) => k.startsWith(cid + '/')).length, id);
    const otherBefore = await countFor(other.id);
    check(await countFor(course.id) > 0 && otherBefore > 0, 'both courses have progress before clearing');
    await page.goto(base + 'course.html?c=' + course.id);
    await page.waitForSelector('#lesson-list li');
    check(await page.locator('#course-reset-btn').isVisible(), 'the clear button is shown when the course has progress');
    page.removeAllListeners('dialog');
    page.once('dialog', (d) => d.dismiss());
    await page.locator('#course-reset-btn').click();
    page.on('dialog', (d) => d.accept());
    check(await countFor(course.id) > 0, 'cancelling the dialog keeps the progress');
    await page.locator('#course-reset-btn').click();
    await page.waitForFunction(() => document.querySelector('#course-reset-status').textContent.includes('消しました'));
    check(await countFor(course.id) === 0, 'the course progress is cleared');
    check(await countFor(other.id) === otherBefore, 'other courses keep their progress');
    check(await page.locator('#lesson-list li.completed').count() === 0, 'no lesson is shown as completed after clearing');
    check(!(await page.locator('#course-reset-btn').isVisible()), 'the clear button is hidden when there is nothing to clear');
    check(await page.evaluate(() => document.activeElement && document.activeElement.id) === 'course-title', 'focus moves to the course title');
    await page.evaluate((v) => localStorage.setItem('ps.progress.v1', v), snapshot);
  }

  console.log('Remaining study time on the course page');
  {
    const course = catalog.courses[0];
    const snapshot = await page.evaluate(() => localStorage.getItem('ps.progress.v1'));
    const fmt = (m) => { const h = Math.floor(m / 60); const r = m % 60; return '約 ' + (h ? h + ' 時間' + (r ? ' ' + r + ' 分' : '') : r + ' 分'); };
    const first = course.lessons[0];
    const partial = {};
    for (let x = 0; x < Math.max(1, first.exercises || 1); x++) partial[course.id + '/' + first.id + (x === 0 ? '' : '#' + (x + 1))] = { completed: true };
    const left = course.lessons.slice(1).reduce((sum, l) => sum + (l.minutes || 0), 0);
    const show = async (progress) => {
      await page.evaluate((v) => localStorage.setItem('ps.progress.v1', v), JSON.stringify(progress));
      await page.goto(base + 'course.html?c=' + course.id);
      await page.waitForSelector('#lesson-list li');
    };
    await show(partial);
    check((await page.locator('#course-remaining').textContent()) === '残りの目安 ' + fmt(left), 'the remaining time is the sum of the incomplete lessons (' + fmt(left) + ')');
    check(await page.locator('#lesson-filter-btn').isVisible(), 'the "未完了だけ表示" button is shown while the course is partly done');
    await page.click('#lesson-filter-btn');
    check((await page.getAttribute('#lesson-filter-btn', 'aria-pressed')) === 'true', 'the filter button is pressed');
    check(await page.locator('#lesson-list li:visible').count() === course.lessons.length - 1 && await page.locator('#lesson-list li.completed:visible').count() === 0, 'completed lessons are hidden');
    check((await page.textContent('#lesson-filter-status')).includes('1 レッスン'), 'the hidden count is announced');
    await page.click('#lesson-filter-btn');
    check(await page.locator('#lesson-list li:visible').count() === course.lessons.length, 'pressing again shows every lesson');
    await page.goto(base + 'index.html');
    await page.waitForSelector('#course-list .card');
    const card = page.locator('#course-list .card').first();
    check((await card.locator('.remaining').textContent()) === '残りの目安 ' + fmt(left), 'the started course card shows the remaining time');
    check(await page.locator('#course-list .card .remaining').count() === 1, 'courses not started show no remaining time');
    await show({});
    check(await page.locator('#course-remaining').count() === 0, 'no remaining time before any lesson is done (the total is already shown)');
    check(await page.locator('#lesson-filter').isHidden(), 'no filter before any lesson is done');
    const all = {};
    for (const l of course.lessons) for (let x = 0; x < Math.max(1, l.exercises || 1); x++) all[course.id + '/' + l.id + (x === 0 ? '' : '#' + (x + 1))] = { completed: true };
    await show(all);
    check(await page.locator('#course-remaining').count() === 0, 'no remaining time when the course is complete');
    check(await page.locator('#lesson-filter').isHidden(), 'no filter when the course is complete');
    await page.goto(base + 'index.html');
    await page.waitForSelector('#course-list .card');
    check((await page.locator('#course-list .card').first().locator('.course-done').textContent()) === '✓ 修了', 'a completed course card shows 修了');
    check(await page.locator('#course-list .card .course-done').count() === 1, 'courses not completed show no 修了 mark');
    check(await page.locator('#course-list .card').first().locator('.remaining').count() === 0, 'a completed course card shows no remaining time');
    await show(partial);
    await page.goto(base + 'index.html');
    await page.waitForSelector('#course-list .card');
    check(await page.locator('#course-list .card .course-done').count() === 0, 'a started but unfinished course has no 修了 mark');
    await page.evaluate((v) => localStorage.setItem('ps.progress.v1', v), snapshot);
  }

  console.log('Text size setting');
  {
    await page.goto(base + 'index.html');
    await page.waitForSelector('#course-list .card');
    const rootSize = () => page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).fontSize));
    check(await page.locator('input[name="font-size"][value="normal"]').isChecked(), 'normal text size is selected by default');
    const normal = await rootSize();
    await page.locator('input[name="font-size"][value="large"]').check();
    check((await page.getAttribute('html', 'data-font-size')) === 'large', 'choosing large applies at once');
    check((await rootSize()) > normal, 'large text is bigger (' + normal + 'px → ' + (await rootSize()) + 'px)');
    for (const url of ['lesson.html?c=' + catalog.courses[0].id + '&l=' + catalog.courses[0].lessons[0].id, 'glossary.html', 'search.html', 'course.html?c=' + catalog.courses[0].id]) {
      await page.goto(base + url);
      check((await page.getAttribute('html', 'data-font-size')) === 'large' && (await rootSize()) > normal, 'large text is kept on ' + url.split('?')[0]);
    }
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto(base + 'lesson.html?c=' + catalog.courses[0].id + '&l=' + catalog.courses[0].lessons[0].id);
    await page.waitForSelector('#lesson-title');
    check(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), 'large text does not overflow a 375px screen');
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto(base + 'index.html');
    await page.waitForSelector('#course-list .card');
    check(await page.locator('input[name="font-size"][value="large"]').isChecked(), 'the saved choice is shown');
    await page.locator('input[name="font-size"][value="normal"]').check();
    check((await rootSize()) === normal, 'back to the normal text size');
  }

  console.log('Colour theme setting');
  {
    const bg = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    for (const scheme of ['light', 'dark']) {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto(base + 'index.html');
      await page.waitForSelector('#course-list .card');
      check(await page.locator('input[name="theme"][value="auto"]').isChecked(), scheme + ' OS: "follow the device" is selected by default');
      const osBg = await bg();
      await page.locator('input[name="theme"][value="dark"]').check();
      const darkBg = await bg();
      await page.locator('input[name="theme"][value="light"]').check();
      const lightBg = await bg();
      check(darkBg === 'rgb(18, 21, 28)' && lightBg === 'rgb(247, 248, 250)', scheme + ' OS: dark and light can be chosen (' + darkBg + ' / ' + lightBg + ')');
      check(osBg === (scheme === 'dark' ? darkBg : lightBg), scheme + ' OS: "follow the device" uses the OS colours');
      await page.goto(base + 'glossary.html');
      check((await bg()) === lightBg, scheme + ' OS: the chosen theme is kept on other pages');
      await page.goto(base + 'index.html');
      await page.waitForSelector('#course-list .card');
      check(await page.locator('input[name="theme"][value="light"]').isChecked(), scheme + ' OS: the saved theme is shown');
      await page.locator('input[name="theme"][value="auto"]').check();
      check((await bg()) === osBg && (await page.getAttribute('html', 'data-theme')) === null, scheme + ' OS: back to following the device');
    }
    await page.emulateMedia({ colorScheme: 'light' });
    const lesson = catalog.courses[0].lessons[0];
    await page.locator('input[name="font-size"][value="large"]').check();
    await page.locator('input[name="theme"][value="dark"]').check();
    await page.goto(base + 'index.html');
    await page.waitForSelector('#course-list .card');
    check((await page.getAttribute('html', 'data-font-size')) === 'large' && (await page.getAttribute('html', 'data-theme')) === 'dark', 'text size and theme are saved together');
    await page.goto(base + 'lesson.html?c=' + catalog.courses[0].id + '&l=' + lesson.id);
    await page.waitForSelector('#lesson-title');
    const colours = await page.evaluate(() => [getComputedStyle(document.body).color, getComputedStyle(document.body).backgroundColor]);
    check(colours[0] === 'rgb(230, 233, 239)' && colours[1] === 'rgb(18, 21, 28)', 'lesson page uses the dark colours on a light OS (' + colours.join(' on ') + ')');
    await page.goto(base + 'index.html');
    await page.waitForSelector('#course-list .card');
    await page.locator('input[name="font-size"][value="normal"]').check();
    await page.locator('input[name="theme"][value="auto"]').check();
  }

  console.log('Study streak');
  {
    await page.goto(base + 'index.html');
    await page.waitForSelector('#course-list .card');
    check(await page.locator('#streak').isVisible(), 'study streak is shown after solving exercises');
    check((await page.locator('#streak-count').textContent()) === '連続学習 1 日', 'solving today starts a 1-day streak');
    check(await page.locator('#streak-days li').count() === 7, 'the last 7 days are shown');
    check((await page.locator('#streak-days li').last().getAttribute('class')) === 'on', 'today is marked as studied');
    // Add study records for the two previous days (local noon).
    await page.evaluate(() => {
      const p = JSON.parse(localStorage.getItem('ps.progress.v1'));
      const day = (n) => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - n); return d.toISOString(); };
      p['e2e/streak-1'] = { completed: true, completedAt: day(1) };
      p['e2e/streak-2'] = { completed: true, completedAt: day(2) };
      localStorage.setItem('ps.progress.v1', JSON.stringify(p));
    });
    await page.reload();
    await page.waitForSelector('#course-list .card');
    check((await page.locator('#streak-count').textContent()) === '連続学習 3 日', 'consecutive days count up the streak');
    const classes = await page.locator('#streak-days li').evaluateAll((els) => els.map((e) => e.className).join(','));
    check(classes === 'off,off,off,off,on,on,on', 'the last three days are marked: ' + classes);
    await page.evaluate(() => {
      const p = JSON.parse(localStorage.getItem('ps.progress.v1'));
      delete p['e2e/streak-1']; delete p['e2e/streak-2'];
      localStorage.setItem('ps.progress.v1', JSON.stringify(p));
    });
  }

  console.log('Progress export / import');
  {
    const first = catalog.courses[0];
    await page.goto(base + 'index.html');
    await page.waitForSelector('#course-list .card');
    const [download] = await Promise.all([page.waitForEvent('download'), page.click('#export-btn')]);
    const exported = JSON.parse(fs.readFileSync(await download.path(), 'utf8'));
    check(exported.app === 'program.study' && Object.keys(exported.progress).length >= first.lessons.length, 'export contains the completed lessons');
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    await page.waitForSelector('#course-list .card');
    check((await page.locator('.progress-label').first().textContent()).startsWith('0 /'), 'progress cleared');
    const [chooser] = await Promise.all([page.waitForEvent('filechooser'), page.click('#import-btn')]);
    await chooser.setFiles({ name: 'p.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(exported)) });
    await page.waitForSelector('#data-status.result-pass');
    const label = await page.locator('.progress-label').first().textContent();
    check(label.startsWith(first.lessons.length + ' /'), 'import restores progress (' + label + ')');
    const [chooser2] = await Promise.all([page.waitForEvent('filechooser'), page.click('#import-btn')]);
    await chooser2.setFiles({ name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('{"hello":1}') });
    await page.waitForSelector('#data-status.result-error');
    check((await page.locator('#data-status').textContent()).includes('進捗ファイルではありません'), 'invalid file is rejected with a message');
  }

  const first = catalog.courses[0];
  const lessonUrl = base + `lesson.html?c=${first.id}&l=${first.lessons[0].id}`;
  console.log('Last grading result');
  {
    await page.goto(lessonUrl);
    await page.waitForSelector('#lesson-body p');
    const text = async () => ((await page.locator('#output .last-result').count()) ? await page.locator('#output .last-result').textContent() : '');
    const solved = (await text()).match(/^前回の採点：(\d+) \/ (\d+) 合格$/);
    check(!!solved && solved[1] === solved[2], 'a solved exercise shows its last result as all passed (' + (await text()) + ')');
    await page.fill('#editor', '');
    await page.click('#check-btn');
    await page.waitForSelector('#output .result-fail');
    await page.reload();
    await page.waitForSelector('#lesson-body p');
    check((await text()) === '前回の採点：0 / ' + (solved ? solved[2] : '?') + ' 合格', 'after a failed grading, the page shows 0 passed (' + (await text()) + ')');
  }

  console.log('Copy an example to the editor');
  {
    await page.goto(lessonUrl);
    await page.waitForSelector('#lesson-body p');
    const buttons = page.locator('#lesson-body .copy-to-editor');
    const jsBlocks = await page.locator('#lesson-body pre > code.lang-js').count();
    check(jsBlocks > 0 && await buttons.count() === jsBlocks, 'each JavaScript example has a copy button (' + jsBlocks + ')');
    const example = (await page.locator('#lesson-body pre > code.lang-js').first().textContent()).trim();
    await page.fill('#editor', '// mine');
    await buttons.first().click();
    const value = await page.inputValue('#editor');
    check(value === '// mine\n\n' + example + '\n', 'the example is added after the learner\'s code');
    check(await page.evaluate(() => document.activeElement.id) === 'editor', 'focus moves to the editor');
    await page.waitForTimeout(600);
    await page.reload();
    await page.waitForSelector('#lesson-body p');
    check((await page.inputValue('#editor')).includes(example), 'the copied code is saved as the draft');
    await page.click('#reset-btn');
    await page.waitForFunction(() => !document.querySelector('#editor').value.includes('// mine'));
  }

  console.log('Error handling');
  await page.goto(lessonUrl);
  await page.waitForSelector('#lesson-body p');
  await page.fill('#editor', 'while (true) {}');
  await page.click('#run-btn');
  await page.waitForSelector('#output .result-error', { timeout: 10000 });
  check((await page.locator('#output .result-error').textContent()).includes('実行時間の上限'), 'infinite loop is stopped');
  await page.fill('#editor', 'console.log(');
  await page.click('#run-btn');
  await page.waitForSelector('#output .result-error');
  check((await page.locator('#output .result-error').textContent()).includes('構文エラー'), 'syntax error is reported');
  check(await page.locator('#output .explain').count() === 1, 'syntax error has a Japanese explanation');
  await page.fill('#editor', 'consol.log(1)');
  await page.click('#run-btn');
  await page.waitForSelector('#output .result-error');
  check((await page.locator('#output .explain').textContent()).includes('「consol」'), 'ReferenceError is explained with the misspelled name');
  await page.fill('#editor', '');
  await page.click('#check-btn');
  await page.waitForSelector('#output .result-fail');
  check(await page.locator('#output .result-error').count() === 0, 'empty code: failing tests, no runtime error');
  await page.fill('#editor', 'document.title = "x"');
  await page.click('#run-btn');
  await page.waitForSelector('#output .result-error');
  check((await page.locator('#output .result-error').textContent()).includes('document'), 'learner code has no DOM access');
  await page.goto(base + 'lesson.html?c=nope&l=nope');
  await page.waitForSelector('.error-box');
  check(true, 'unknown course shows an error box');

  console.log('Glossary');
  {
    const glossary = JSON.parse(fs.readFileSync(path.join(ROOT, 'dist', 'data', 'glossary.json'), 'utf8'));
    await page.goto(base + 'glossary.html');
    await page.waitForSelector('#glossary-list dt');
    check(await page.locator('#glossary-list dt').count() === glossary.terms.length, 'glossary lists every term');
    // A query that matches only a few terms (a common word such as 配列 now appears in every kana row).
    await page.fill('#glossary-search', 'ヒープ');
    const visible = await page.locator('#glossary-list dt:visible').count();
    check(visible > 0 && visible < glossary.terms.length, 'glossary search filters terms');
    const indexLinks = await page.locator('#glossary-index a').count();
    const visibleRows = await page.locator('#glossary-list section:visible').count();
    check(visibleRows > 0 && visibleRows < indexLinks, 'searching hides rows without a match (' + visibleRows + ' of ' + indexLinks + ')');
    check(await page.locator('#glossary-index li:visible').count() === visibleRows, 'the index shows only rows with a match');
    await page.fill('#glossary-search', '');
    check(indexLinks >= 5 && await page.locator('#glossary-list section:visible').count() === indexLinks, 'the index links every kana row (' + indexLinks + ')');
    check(await page.locator('#glossary-list section h2').first().textContent() === 'あ行', 'rows start with あ行');
    const lastLink = page.locator('#glossary-index a').last();
    const target = (await lastLink.getAttribute('href')).slice(1);
    await lastLink.click();
    await page.waitForFunction((id) => location.hash === '#' + id, target);
    const top = await page.evaluate((id) => document.getElementById(id).getBoundingClientRect().top, target);
    check(top >= 0 && top < 80, 'an index link scrolls to its row (top ' + Math.round(top) + 'px)');
    const withLesson = glossary.terms.find((t) => t.lessons.length);
    await page.fill('#glossary-search', '');
    await page.locator(`#${withLesson.id} + dd .term-lessons a`).first().click();
    await page.waitForSelector('#lesson-terms:not([hidden]) a');
    check(page.url().includes('l=' + withLesson.lessons[0].lesson), 'glossary links to its lesson');
    await page.locator('#terms-list a', { hasText: withLesson.term }).click();
    await page.waitForSelector('#glossary-list dt.highlight');
    check((await page.locator('#glossary-list dt.highlight').getAttribute('id')) === withLesson.id, 'lesson term links back to the highlighted glossary entry');
    const withRelated = glossary.terms.find((t) => t.related.length && t.term.indexOf(t.related[0].term) === -1 && t.related[0].term.indexOf(t.term) === -1);
    check(!!withRelated, 'some terms have related terms');
    await page.goto(base + 'glossary.html');
    await page.waitForSelector('#glossary-list dt');
    check(await page.locator('#glossary-list .term-related a').count() === glossary.terms.reduce((n, t) => n + t.related.length, 0), 'every related term is linked');
    await page.fill('#glossary-search', withRelated.term);
    const rel = withRelated.related[0];
    const relDt = page.locator(`dt[id="${rel.id}"]`);
    const hiddenBefore = !(await relDt.isVisible());
    await page.locator(`dt[id="${withRelated.id}"] + dd .term-related a`, { hasText: rel.term }).first().click();
    await page.waitForSelector(`dt[id="${rel.id}"].highlight`, { timeout: 3000 }).catch(() => {});
    check(await relDt.isVisible() && (await relDt.getAttribute('class') || '').includes('highlight'), 'a related term link shows and highlights that term' + (hiddenBefore ? ' (the filter is cleared)' : ''));
    check(await page.locator('#glossary-list dt.highlight').count() === 1, 'only one term is highlighted at a time');
  }

  console.log('Site search');
  {
    await page.goto(base + 'search.html?q=' + encodeURIComponent('ループ'));
    await page.waitForSelector('#search-results li');
    const n = await page.locator('#search-results li').count();
    check(n > 0, `search from the URL finds results (${n})`);
    check(await page.locator('#search-results mark').count() > 0, 'matches are highlighted in snippets');
    check(await page.locator('#search-results li > a mark').count() > 0, 'matches are highlighted in titles');
    check(await page.evaluate(() => [...document.querySelectorAll('#search-results mark')].every((m) => m.children.length === 0)), 'marks hold plain text only');
    await page.goto(base + 'search.html?q=' + encodeURIComponent('配列 ループ'));
    await page.waitForSelector('#search-results li');
    const markTexts = await page.locator('#search-results mark').allTextContents();
    check(markTexts.some((t) => t.includes('配列')) && markTexts.some((t) => t.includes('ループ')), 'every search term is highlighted');
    await page.goto(base + 'search.html?q=' + encodeURIComponent('ループ'));
    await page.waitForSelector('#search-results li');
    const filters = page.locator('#search-filter .filter');
    check(await filters.count() >= 3, 'results can be filtered by course (' + await filters.count() + ' buttons)');
    check((await filters.first().getAttribute('aria-pressed')) === 'true', '「すべて」 is selected first');
    const glossaryBtn = filters.filter({ hasText: '用語集' });
    const glossaryCount = Number((await glossaryBtn.textContent()).match(/（(\d+)）/)[1]);
    await glossaryBtn.click();
    await page.waitForFunction(() => location.search.includes('c=glossary'));
    check(await page.locator('#search-results li').count() === glossaryCount, 'the glossary filter shows only its ' + glossaryCount + ' result(s)');
    check(await page.locator('#search-results .badge', { hasText: 'レッスン' }).count() === 0, 'no lesson in the glossary filter');
    check((await glossaryBtn.getAttribute('aria-pressed')) === 'true', 'the selected filter is pressed');
    await page.reload();
    await page.waitForSelector('#search-results li');
    check(await page.locator('#search-results li').count() === glossaryCount, 'the filter is kept in the URL');
    await filters.first().click();
    await page.waitForFunction(() => !location.search.includes('c='));
    check(await page.locator('#search-results li').count() === n, 'すべて shows every result again');
    await page.fill('#search-input', 'ぷろぐらむ');
    await page.waitForFunction(() => location.search.includes('q='));
    await page.waitForSelector('#search-results li');
    check((await page.locator('#search-results li a').first().textContent()).length > 0, 'hiragana query finds katakana text');
    await page.fill('#search-input', 'zzzz存在しない語');
    await page.waitForFunction(() => document.querySelector('#search-count').textContent.includes('見つかりませんでした'));
    check(await page.locator('#search-results li').count() === 0, 'no-hit query shows a message');
    await page.fill('#search-input', '<img src=x onerror=alert(1)>');
    await page.waitForTimeout(400);
    check(await page.locator('#search-count img, #search-results img').count() === 0, 'query text is never rendered as HTML');
    await page.fill('#search-input', 'try catch');
    await page.waitForSelector('#search-results li a');
    await page.locator('#search-results li a').first().click();
    await page.waitForLoadState('networkidle');
    check(/lesson\.html|glossary\.html/.test(page.url()), 'clicking a result opens the page');
  }

  console.log('Recent searches');
  {
    await page.evaluate(() => localStorage.removeItem('ps.search.recent.v1'));
    await page.goto(base + 'search.html');
    await page.waitForSelector('#search-count');
    check(await page.locator('#search-recent').isHidden(), 'no recent searches at first');
    for (const q of ['配列', 'ループ', '配列']) {
      await page.fill('#search-input', q);
      await page.press('#search-input', 'Enter');
      await page.waitForSelector('#search-results li');
    }
    await page.fill('#search-input', '');
    await page.waitForSelector('#search-recent:not([hidden])');
    check(JSON.stringify(await page.locator('#search-recent-list a').allTextContents()) === JSON.stringify(['配列', 'ループ']), 'submitted searches are listed newest first, without duplicates');
    await page.locator('#search-recent-list a', { hasText: 'ループ' }).click();
    await page.waitForSelector('#search-results li');
    check((await page.inputValue('#search-input')) === 'ループ' && page.url().includes('q=' + encodeURIComponent('ループ')), 'a recent search runs again with one click');
    check(await page.locator('#search-recent').isHidden(), 'recent searches are hidden while showing results');
    await page.goto(base + 'search.html');
    await page.waitForSelector('#search-recent:not([hidden])');
    check((await page.locator('#search-recent-list a').first().textContent()) === 'ループ', 'recent searches are kept after reloading');
    await page.click('#search-recent-clear');
    check(await page.locator('#search-recent').isHidden() && await page.evaluate(() => localStorage.getItem('ps.search.recent.v1')) === null, 'the clear button removes the history');
    await page.goto(base + 'search.html?q=' + encodeURIComponent('<b>x</b>'));
    await page.waitForSelector('#search-count');
    await page.press('#search-input', 'Enter');
    await page.fill('#search-input', '');
    await page.waitForSelector('#search-recent:not([hidden])');
    check(await page.locator('#search-recent-list b').count() === 0 && (await page.locator('#search-recent-list a').first().textContent()) === '<b>x</b>', 'saved searches are shown as text');
    await page.evaluate(() => localStorage.removeItem('ps.search.recent.v1'));
  }

  console.log('Quiz');
  const quizLesson = [...sources.entries()].find(([, l]) => Array.isArray(l.meta.quiz) && l.meta.quiz.length);
  if (quizLesson) {
    const [label, l] = quizLesson;
    const [cId, lId] = label.split('/');
    const q = l.meta.quiz[0];
    await page.goto(base + `lesson.html?c=${cId}&l=${lId}`);
    await page.waitForSelector('#quiz .quiz-item');
    check(await page.locator('#quiz .quiz-item').count() === l.meta.quiz.length, 'all quiz questions rendered');
    const item = page.locator('#quiz .quiz-item').first();
    await item.locator('button').click();
    check((await item.locator('.quiz-result').textContent()).includes('選んでください'), 'quiz asks for a choice when none is selected');
    const { order } = require(path.join(ROOT, 'src', 'js', 'quiz.js'));
    const shown = await item.locator('input[type=radio]').evaluateAll((inputs) => inputs.map((i) => Number(i.value)));
    check(JSON.stringify(shown) === JSON.stringify(order(q.question, q.choices.length)), 'choices are shown in the mixed order');
    const wrong = q.answer === 0 ? 1 : 0;
    await item.locator(`input[value="${wrong}"]`).check();
    await item.locator('button').click();
    check((await item.locator('.quiz-result').textContent()).includes('不正解'), 'wrong answer is marked incorrect');
    check(await item.locator('.quiz-choice.correct').count() === 1, 'correct choice is highlighted after answering');
    await item.locator(`input[value="${q.answer}"]`).check();
    await item.locator('button').click();
    check((await item.locator('.quiz-result').textContent()).includes('正解！'), 'right answer is marked correct');
    check(await item.locator('.quiz-choice.wrong').count() === 0, 'previous wrong mark is cleared');
  } else {
    check(false, 'at least one lesson has a quiz');
  }

  console.log('Learning records');
  {
    const c0 = catalog.courses[0];
    const l0 = c0.lessons.find((l) => sources.get(`${c0.id}/${l.id}`).exercises[0].meta.hints.length > 0);
    const ex0 = sources.get(`${c0.id}/${l0.id}`).exercises[0];
    await page.evaluate(() => localStorage.removeItem('ps.progress.v1'));
    await page.goto(base + `lesson.html?c=${c0.id}&l=${l0.id}`);
    await page.waitForSelector('#editor');
    await page.click('#hint-btn');
    await page.click('#check-btn');
    await page.waitForSelector('#output .result-fail, #output .result-pass, #output .result-error');
    await page.fill('#editor', ex0.solution);
    await page.click('#check-btn');
    await page.waitForSelector('#output .result-pass');
    await page.click('#check-btn'); // after passing, further runs are not counted
    await page.waitForSelector('#output .result-pass');
    await page.goto(base + 'course.html?c=' + c0.id);
    await page.waitForSelector('#lesson-list li');
    const stats = await page.locator('#lesson-list li').nth(c0.lessons.indexOf(l0)).locator('.stats').textContent();
    check(stats === '採点 2 回・ヒント 1 回', 'course page shows grading runs until pass and hints used (got "' + stats + '")');
    check((await page.locator('#lesson-list .stats:not(:empty)').count()) === 1, 'lessons without records show no stats');
  }

  console.log('Multi-exercise progress');
  const multiLesson = [...sources.entries()].find(([, l]) => l.exercises.length > 1);
  if (multiLesson) {
    const [label] = multiLesson;
    const [cId, lId] = label.split('/');
    // Only the first exercise solved (legacy key) → lesson must not count as completed.
    await page.evaluate(([c, l]) => localStorage.setItem('ps.progress.v1', JSON.stringify({ [c + '/' + l]: { completed: true } })), [cId, lId]);
    await page.goto(base + 'course.html?c=' + cId);
    await page.waitForSelector('#lesson-list li');
    check(await page.locator('#lesson-list li.completed').count() === 0, 'lesson with an unsolved exercise is not completed');
    await page.goto(base + `lesson.html?c=${cId}&l=${lId}`);
    await page.waitForSelector('#exercise-tabs .tab');
    check((await page.locator('#exercise-tab-1').textContent()).startsWith('✓'), 'legacy progress key marks exercise 1 done');
    await page.focus('#exercise-tab-1');
    await page.keyboard.press('ArrowRight');
    check((await page.locator('#exercise-tab-2').getAttribute('aria-selected')) === 'true', 'arrow keys switch exercise tabs');
  } else {
    check(false, 'at least one lesson has multiple exercises');
  }

  console.log('Syntax highlighting');
  await page.goto(base + `lesson.html?c=${first.id}&l=${first.lessons[2].id}`);
  await page.waitForSelector('#lesson-body pre');
  check(await page.locator('#lesson-body pre .tok-keyword').count() > 0, 'lesson code blocks are highlighted');
  check(await page.locator('#lesson-body pre script, #lesson-body pre img').count() === 0, 'highlighted code contains no injected elements');

  console.log('Editor input assistance');
  {
    await page.goto(lessonUrl);
    await page.waitForSelector('#lesson-body p');
    await page.fill('#editor', '');
    await page.focus('#editor');
    await page.keyboard.type('function f() {');
    await page.keyboard.press('Enter');
    await page.keyboard.type('if (true) {');
    await page.keyboard.press('Enter');
    await page.keyboard.type('return 1;');
    await page.keyboard.press('Enter');
    await page.keyboard.type('}');
    await page.keyboard.press('Enter');
    await page.keyboard.type('}');
    const typed = await page.locator('#editor').inputValue();
    check(typed === 'function f() {\n  if (true) {\n    return 1;\n  }\n}', 'Enter keeps indentation and } dedents: ' + JSON.stringify(typed));
    check((await page.locator('#gutter').textContent()).split('\n').length === 5, 'gutter updates after auto-indented Enter');
    await page.keyboard.press('Tab');
    await page.waitForTimeout(600);
    const draft = await page.evaluate(() => Object.values(JSON.parse(localStorage.getItem('ps.progress.v1') || '{}')).map((x) => x.code).join('|'));
    check(draft.includes('}\n}  '), 'draft is saved after Tab insertion');
    // IME: a composing Enter must not be intercepted.
    const intercepted = await page.evaluate(() => {
      const t = document.getElementById('editor');
      const ev = new KeyboardEvent('keydown', { key: 'Enter', isComposing: true, bubbles: true, cancelable: true });
      t.dispatchEvent(ev);
      return ev.defaultPrevented;
    });
    check(!intercepted, 'Enter during IME composition is left to the browser');
  }

  console.log('Editor gutter');
  await page.goto(lessonUrl);
  await page.waitForSelector('#lesson-body p');
  const lines = Array.from({ length: 60 }, (_, i) => `console.log(${i + 1});`).join('\n');
  await page.fill('#editor', lines);
  check((await page.locator('#gutter').textContent()).split('\n').length === 60, 'gutter shows one number per line');
  await page.locator('#editor').evaluate((t) => { t.scrollTop = t.scrollHeight; t.dispatchEvent(new Event('scroll')); });
  const sync = await page.evaluate(() => {
    const t = document.getElementById('editor'); const g = document.getElementById('gutter');
    return Math.abs(t.scrollTop - g.scrollTop);
  });
  check(sync <= 1, 'gutter scroll follows the editor');
  const rowsAligned = await page.evaluate(() => {
    const t = getComputedStyle(document.getElementById('editor')); const g = getComputedStyle(document.getElementById('gutter'));
    return t.lineHeight === g.lineHeight && t.fontSize === g.fontSize && t.paddingTop === g.paddingTop;
  });
  check(rowsAligned, 'gutter rows align with editor rows');

  console.log('Accessibility');
  {
    // Keyboard only: reach the editor with Tab, type, grade with Ctrl+Enter, then leave with Esc + Tab.
    await page.goto(lessonUrl);
    await page.waitForSelector('#lesson-body p');
    let reached = false;
    for (let i = 0; i < 80 && !reached; i++) {
      await page.keyboard.press('Tab');
      reached = await page.evaluate(() => document.activeElement && document.activeElement.id === 'editor');
    }
    check(reached, 'editor is reachable with the Tab key');
    await page.keyboard.press('ControlOrMeta+a');
    await page.keyboard.type('consol.log(1)');
    await page.keyboard.press('Tab');
    check((await page.locator('#editor').inputValue()).endsWith('  '), 'Tab inside the editor indents');
    check(await page.evaluate(() => document.activeElement.id) === 'editor', 'Tab keeps focus in the editor while typing');
    await page.keyboard.press('ControlOrMeta+Enter');
    await page.waitForSelector('#output .test-results');
    check(true, 'Ctrl+Enter grades from the keyboard');
    await page.keyboard.press('Escape');
    await page.keyboard.press('Tab');
    check(await page.evaluate(() => document.activeElement.id) === 'run-btn', 'Esc then Tab leaves the editor (no keyboard trap)');
    await page.keyboard.press('Shift+Tab');
    check(await page.evaluate(() => document.activeElement.id) === 'editor', 'Shift+Tab returns to the editor');
    await page.keyboard.press('Tab');
    check(await page.evaluate(() => document.activeElement.id) === 'editor', 'Tab indents again after returning');

    // The audit itself finds problems.
    await page.setContent('<html lang="en"><body><h1>a</h1><h1>b</h1><h3>c</h3><button></button><a href="#x"></a><input id="q"><img><p id="d"></p><p id="d"></p></body></html>');
    const sample = await audit(page);
    check(sample.length === 8, `audit detects lang, h1, heading jump, button, link, label, alt and duplicate id (${sample.join(' / ')})`);

    // Structure of every page: all courses, all lessons, glossary and search.
    const urls = [base + 'index.html', base + 'glossary.html', base + 'search.html?q=%E9%85%8D%E5%88%97'];
    for (const c of catalog.courses) {
      urls.push(base + 'course.html?c=' + c.id);
      for (const l of c.lessons) urls.push(base + 'lesson.html?c=' + c.id + '&l=' + l.id);
    }
    const found = [];
    for (const url of urls) {
      await page.goto(url);
      await page.waitForLoadState('networkidle');
      for (const p of await audit(page)) found.push(url.replace(base, '') + ': ' + p);
    }
    check(found.length === 0, `accessibility audit of ${urls.length} pages${found.length ? ': ' + found.slice(0, 10).join(' / ') : ''}`);
  }

  console.log('DOM courses (real content, built with --dom-verified)');
  {
    // The normal dist skips DOM lessons; build a site that includes them and solve every exercise in the real page.
    const os = await import('node:os');
    const { execFileSync } = await import('node:child_process');
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ps-domc-'));
    execFileSync(process.execPath, [path.join(ROOT, 'scripts', 'build.mjs'), '--out', tmp, '--dom-verified'], { stdio: 'pipe' });
    const domCatalog = JSON.parse(fs.readFileSync(path.join(tmp, 'data', 'catalog.json'), 'utf8'));
    const domCourses = domCatalog.courses.filter((c) => c.runtime === 'dom');
    check(domCourses.length > 0, 'the --dom-verified build includes the DOM courses');
    const srv = createServer(tmp);
    await new Promise((r) => srv.listen(0, r));
    const dBase = `http://127.0.0.1:${srv.address().port}/`;
    const dCtx = await browser.newContext();
    const dp = await dCtx.newPage();
    dp.on('pageerror', (e) => consoleErrors.push(e.message));
    dp.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });
    const waitResult = () => dp.waitForSelector('#output .result-pass, #output .result-fail, #output .result-error', { timeout: 8000 }).catch(() => {});
    try {
      for (const course of domCourses) {
        for (const lesson of course.lessons) {
          const src = sources.get(`${course.id}/${lesson.id}`);
          await dp.goto(dBase + `lesson.html?c=${course.id}&l=${lesson.id}`);
          await dp.waitForSelector('#editor');
          check(await dp.locator('#preview-wrap').isVisible(), `${course.id}/${lesson.id}: preview shown`);
          await dp.frameLocator('#preview iframe').frameLocator('iframe').locator('body *').first().waitFor({ timeout: 8000 }).catch(() => {});
          const inner = dp.frames().find((f) => f.parentFrame() && f.parentFrame().url().includes('sandbox.html'));
          const domProblems = [...await audit(dp), ...(inner ? await audit(inner, { frame: true }) : ['演習の画面が見つからない'])];
          check(domProblems.length === 0, `${course.id}/${lesson.id}: accessibility audit of the page and the exercise screen${domProblems.length ? ': ' + domProblems.join(' / ') : ''}`);
          const multi = src.exercises.length > 1;
          for (const ex of src.exercises) {
            const tag = `${course.id}/${lesson.id}${multi ? ' #' + (ex.index + 1) : ''}`;
            if (multi) await dp.click(`#exercise-tab-${ex.index + 1}`);
            await dp.click('#check-btn');
            await waitResult();
            check(await dp.locator('#output .result-pass').count() === 0, `${tag}: starter does not pass`);
            await dp.fill('#editor', ex.solution);
            await dp.click('#check-btn');
            await waitResult();
            check(await dp.locator('#output .result-pass').count() >= 1, `${tag}: solution passes in the real page`);
          }
        }
      }
      // The preview is interactive: run the counter solution and click its button inside the frame.
      const events = sources.get('dom-basics/02-events');
      if (events) {
        await dp.goto(dBase + 'lesson.html?c=dom-basics&l=02-events');
        await dp.waitForSelector('#editor');
        await dp.fill('#editor', events.exercises[0].solution);
        await dp.click('#run-btn');
        // Wait until the run has finished, then check each click (polling: the frame updates asynchronously).
        await dp.waitForFunction(() => !document.querySelector('#run-btn').disabled && !document.querySelector('#output').textContent.includes('実行中'), null, { timeout: 8000 }).catch(() => {});
        const pv = dp.frameLocator('#preview iframe').frameLocator('iframe');
        const seen = [];
        const countAfterClick = async (want) => {
          await pv.locator('#plus').click({ timeout: 5000 }).catch(() => {});
          let value = '';
          for (let i = 0; i < 30 && value !== want; i++) {
            value = await pv.locator('#count').textContent({ timeout: 1000 }).catch(() => '');
            if (value !== want) await dp.waitForTimeout(100);
          }
          seen.push(value);
          return value === want;
        };
        const counted = (await countAfterClick('1')) && (await countAfterClick('2'));
        check(counted, `dom-basics/02-events: the counter works in the preview (after each click: ${JSON.stringify(seen)})`);
      }
    } finally {
      await dCtx.close();
      srv.close();
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  }

  console.log('Multi-file exercises (fixture course)');
  {
    const os = await import('node:os');
    const { execFileSync } = await import('node:child_process');
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ps-mod-'));
    const fixtures = path.join(ROOT, 'tests', 'fixtures', 'module-content', 'courses');
    execFileSync(process.execPath, [path.join(ROOT, 'scripts', 'build.mjs'), '--content', fixtures, '--out', tmp], { stdio: 'pipe' });
    const srv = createServer(tmp);
    await new Promise((r) => srv.listen(0, r));
    const mBase = `http://127.0.0.1:${srv.address().port}/`;
    const mCtx = await browser.newContext();
    const mp = await mCtx.newPage();
    mp.on('pageerror', (e) => consoleErrors.push(e.message));
    mp.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });
    const lessonJson = JSON.parse(fs.readFileSync(path.join(tmp, 'data', 'mod-sample', '01-files.json'), 'utf8'));
    check(!JSON.stringify(lessonJson).includes('n * 2'), 'multi-file exercises: solutions are not published');
    const ex = loadContent(fixtures).courses[0].lessons[0].exercises[0];
    const url = mBase + 'lesson.html?c=mod-sample&l=01-files';
    const waitResult = () => mp.waitForSelector('#output .result-pass, #output .result-fail', { timeout: 8000 }).catch(() => {});
    try {
      await mp.goto(url);
      await mp.waitForSelector('#file-tabs .file-tab');
      check(await mp.locator('#file-tabs .file-tab').count() === 3, 'one tab per file');
      await mp.click(fileTabId('data.js'));
      check(await mp.locator('#editor').evaluate((e) => e.readOnly), 'read-only files cannot be edited');
      check(((await mp.locator('#editor-label').textContent()) || '').includes('data.js'), 'the editor is labelled with the file name');
      await mp.click(fileTabId('math.js'));
      check(!(await mp.locator('#editor').evaluate((e) => e.readOnly)), 'other files are editable');
      // A wrong import is explained before anything runs.
      await mp.click(fileTabId('main.js'));
      await mp.fill('#editor', 'import { triple } from "./math.js";\nconst result = 0;');
      await mp.click('#check-btn');
      await waitResult();
      check(((await mp.locator('#output').textContent()) || '').includes('math.js に triple という export はありません'), 'a wrong import is explained');
      // A runtime error inside another file is located in that file.
      await mp.fill('#editor', ex.sources[2].solution);
      await mp.click(fileTabId('math.js'));
      await mp.fill('#editor', 'export function double(n) {\n  return n.x.y;\n}');
      await mp.click('#check-btn');
      await waitResult();
      const where = (await mp.locator('#output').textContent().catch(() => '')) || '';
      check(where.includes('場所：math.js の 2 行目'), 'errors are located by file and line (' + where.slice(0, 120) + ')');
      await fillSolution(mp, ex);
      await mp.click(fileTabId('data.js'));
      await mp.click(fileTabId('math.js'));
      check((await mp.locator('#editor').inputValue()) === ex.sources[1].solution, 'switching files keeps what was typed');
      await mp.click('#check-btn');
      await waitResult();
      check(await mp.locator('#output .result-pass').count() >= 1, 'the bundled files pass the tests');
      await mp.reload();
      await mp.waitForSelector('#file-tabs .file-tab');
      await mp.click(fileTabId('main.js'));
      check((await mp.locator('#editor').inputValue()) === ex.sources[2].solution, 'every file is restored after a reload');
      check(await mp.locator('#completed-badge').isVisible(), 'the multi-file exercise is marked completed');
      mp.once('dialog', (d) => d.accept());
      await mp.click('#reset-btn');
      await mp.click(fileTabId('math.js'));
      check((await mp.locator('#editor').inputValue()) === ex.sources[1].starter, 'reset restores the starter code of every file');
    } finally {
      await mCtx.close();
      srv.close();
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  }

  console.log('Error locations');
  {
    await page.goto(lessonUrl);
    await page.waitForSelector('#editor');
    await page.fill('#editor', 'const a = 1;\nconst b = 2;\nnope();');
    await page.click('#run-btn');
    await page.waitForSelector('#output .result-error', { timeout: 5000 }).catch(() => {});
    check(((await page.locator('#output .error-location').textContent().catch(() => '')) || '') === '場所：3 行目', 'runtime errors show the line (worker)');
    await page.fill('#editor', 'function f(x) {\n  return x.y.z;\n}\nf({});');
    await page.click('#run-btn');
    await page.waitForSelector('#output .result-error', { timeout: 5000 }).catch(() => {});
    check(((await page.locator('#output .error-location').textContent().catch(() => '')) || '') === '場所：2 行目', 'the line inside a function is shown');
    await page.fill('#editor', 'const a = 1;\nconst = 2;\nconsole.log(a);');
    await page.click('#run-btn');
    await page.waitForSelector('#output .result-error', { timeout: 5000 }).catch(() => {});
    check(((await page.locator('#output .error-location').textContent().catch(() => '')) || '') === '場所：2 行目', 'syntax errors show the line in the browser too');
  }

  console.log('Screen reader support');
  {
    const src0 = sources.get(`${first.id}/${first.lessons[0].id}`);
    await page.goto(lessonUrl);
    await page.waitForSelector('#lesson-body p');
    check(await page.locator('#output').getAttribute('aria-live') === null, 'visible output is not a live region (long logs are not read out)');
    check(await page.locator('#sr-status[role=status]').count() === 1, 'a single status region announces results');
    for (const name of ['実行', '採点する', 'ヒント', 'リセット']) {
      check(await page.getByRole('button', { name, exact: true }).count() === 1, `button name without emoji: ${name}`);
    }
    const srText = async (part) => {
      await page.waitForFunction((p) => document.querySelector('#sr-status').textContent.includes(p), part, { timeout: 5000 }).catch(() => {});
      return page.locator('#sr-status').textContent();
    };
    await page.fill('#editor', '// まだ書いていない');
    await page.click('#check-btn');
    const failMsg = await srText('採点結果');
    check(/採点結果：\d+ 件中 0 件合格。/.test(failMsg), 'grading result is announced as a short summary (got "' + failMsg + '")');
    check(await page.locator('#output [role=status], #output [role=alert]').count() === 0, 'no nested live regions inside the output');
    check((await page.locator('#output .test-results li.fail .visually-hidden').first().textContent()) === '不合格：', 'failed tests have a text equivalent for ✗');
    await page.click('#hint-btn');
    check((await srText('ヒント 1')).startsWith('ヒント 1：'), 'revealed hint is announced');
    await page.fill('#editor', src0.exercises[0].solution);
    await page.click('#check-btn');
    check((await srText('すべて')).includes('すべてのテストに合格しました'), 'passing is announced');
    await page.click('#run-btn');
    check((await srText('実行結果')).startsWith('実行結果：コンソール出力'), 'run result is announced');
  }

  console.log('Mobile layout');
  const mobile = await browser.newPage({ viewport: { width: 375, height: 740 } });
  mobile.on('pageerror', (e) => consoleErrors.push(e.message));
  for (const url of [base + 'index.html', base + 'course.html?c=' + first.id, lessonUrl, base + 'glossary.html', base + 'search.html?q=%E9%85%8D%E5%88%97']) {
    await mobile.goto(url);
    await mobile.waitForLoadState('networkidle');
    const overflow = await mobile.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    check(overflow <= 0, `no horizontal overflow at 375px: ${url.replace(base, '')}`);
  }

  console.log('Installable app (manifest)');
  {
    await page.goto(base + 'index.html');
    const info = await page.evaluate(async () => {
      const href = document.querySelector('link[rel=manifest]').href;
      const res = await fetch(href);
      const m = await res.json();
      const icons = await Promise.all(m.icons.map((i) => fetch(new URL(i.src, href)).then((r) => r.ok)));
      return { type: res.headers.get('content-type'), name: m.short_name, icons };
    });
    check(info.type.startsWith('application/manifest+json') && info.name === 'Program.study', 'manifest is served with its MIME type');
    check(info.icons.length >= 3 && info.icons.every(Boolean), 'all manifest icons load');
  }

  console.log('Page load budget');
  {
    // First visit with no cache and no service worker, so every byte is downloaded.
    const ctx = await browser.newContext({ serviceWorkers: 'block' });
    const lp = await ctx.newPage();
    const c0 = catalog.courses[0];
    const pages = ['index.html', 'course.html?c=' + c0.id, 'lesson.html?c=' + c0.id + '&l=' + c0.lessons[0].id, 'glossary.html', 'search.html?q=' + encodeURIComponent('配列')];
    for (const url of pages) {
      await lp.goto(base + url, { waitUntil: 'networkidle' });
      const m = await lp.evaluate(() => {
        const nav = performance.getEntriesByType('navigation')[0];
        const all = [nav].concat(performance.getEntriesByType('resource'));
        return {
          ms: Math.round(nav.domContentLoadedEventEnd - nav.startTime),
          bytes: all.reduce((sum, e) => sum + (e.encodedBodySize || 0), 0),
          files: all.length
        };
      });
      const name = url.split('?')[0];
      check(m.bytes > 0 && m.bytes <= LIMITS.loadBytes, `${name}: downloads ${(m.bytes / 1024).toFixed(1)} KB in ${m.files} files (limit ${LIMITS.loadBytes / 1024} KB)`);
      check(m.ms <= LIMITS.loadMs, `${name}: DOMContentLoaded after ${m.ms} ms (limit ${LIMITS.loadMs} ms)`);
    }
    await ctx.close();
  }

  console.log('Offline support');
  {
    // A fresh context: open only the top page, then go offline and use a lesson never opened before.
    const offCtx = await browser.newContext();
    const off = await offCtx.newPage();
    off.on('pageerror', (e) => consoleErrors.push(e.message));
    await off.goto(base + 'index.html');
    const swReady = await off.evaluate(() => Promise.race([
      navigator.serviceWorker.ready.then((r) => !!r.active),
      new Promise((r) => setTimeout(() => r(false), 5000))
    ]).catch(() => false));
    check(swReady, 'service worker is installed and active');
    const lastCourse = catalog.courses[catalog.courses.length - 1];
    const lastLesson = lastCourse.lessons[lastCourse.lessons.length - 1];
    const src = sources.get(`${lastCourse.id}/${lastLesson.id}`);
    await offCtx.setOffline(true);
    await off.goto(base + `lesson.html?c=${lastCourse.id}&l=${lastLesson.id}`).catch(() => {});
    await off.waitForSelector('#lesson-body h2', { timeout: 5000 }).catch(() => {});
    check(((await off.locator('h1').textContent({ timeout: 2000 }).catch(() => '')) || '').includes(lastLesson.title), 'offline: an unvisited lesson opens from the cache');
    await fillSolution(off, src.exercises[0]).catch(() => {});
    await off.click('#check-btn', { timeout: 2000 }).catch(() => {});
    await off.waitForSelector('#output .result-pass, #output .result-fail, #output .result-error', { timeout: 10000 }).catch(() => {});
    check(await off.locator('#output .result-pass').count() >= 1, 'offline: grading works (worker script from the cache)');
    await off.goto(base + 'glossary.html').catch(() => {});
    await off.waitForSelector('#glossary-list dt', { timeout: 5000 }).catch(() => {});
    check(await off.locator('#glossary-list dt').count() > 0, 'offline: glossary opens from the cache');
    await offCtx.setOffline(false);
    await offCtx.close();
  }

  check(consoleErrors.length === 0, 'no console errors' + (consoleErrors.length ? ': ' + consoleErrors.join(' | ') : ''));
} finally {
  await browser.close();
  server.close();
}

if (failures.length) {
  console.log(`\nE2E FAILED: ${failures.length} check(s) failed.`);
  process.exit(1);
}
console.log('\nE2E passed.');
