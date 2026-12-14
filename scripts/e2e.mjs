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
    await page.fill('#glossary-search', '配列');
    const visible = await page.locator('#glossary-list dt:visible').count();
    check(visible > 0 && visible < glossary.terms.length, 'glossary search filters terms');
    const withLesson = glossary.terms.find((t) => t.lessons.length);
    await page.fill('#glossary-search', '');
    await page.locator(`#${withLesson.id} + dd .term-lessons a`).first().click();
    await page.waitForSelector('#lesson-terms:not([hidden]) a');
    check(page.url().includes('l=' + withLesson.lessons[0].lesson), 'glossary links to its lesson');
    await page.locator('#terms-list a', { hasText: withLesson.term }).click();
    await page.waitForSelector('#glossary-list dt.highlight');
    check((await page.locator('#glossary-list dt.highlight').getAttribute('id')) === withLesson.id, 'lesson term links back to the highlighted glossary entry');
  }

  console.log('Site search');
  {
    await page.goto(base + 'search.html?q=' + encodeURIComponent('ループ'));
    await page.waitForSelector('#search-results li');
    const n = await page.locator('#search-results li').count();
    check(n > 0, `search from the URL finds results (${n})`);
    check(await page.locator('#search-results mark').count() > 0, 'matches are highlighted in snippets');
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
    const wrong = q.answer === 0 ? 1 : 0;
    await item.locator('input[type=radio]').nth(wrong).check();
    await item.locator('button').click();
    check((await item.locator('.quiz-result').textContent()).includes('不正解'), 'wrong answer is marked incorrect');
    check(await item.locator('.quiz-choice.correct').count() === 1, 'correct choice is highlighted after answering');
    await item.locator('input[type=radio]').nth(q.answer).check();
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

    // Structure of every page type.
    for (const url of [base + 'index.html', base + 'course.html?c=' + first.id, lessonUrl, base + 'glossary.html', base + 'search.html?q=%E9%85%8D%E5%88%97']) {
      await page.goto(url);
      await page.waitForLoadState('networkidle');
      const audit = await page.evaluate(() => {
        const visible = (el) => !el.closest('[hidden]') && el.getClientRects().length > 0;
        const name = (el) => (el.getAttribute('aria-label') || el.textContent || '').trim() ||
          (el.id && document.querySelector('label[for="' + el.id + '"]') ? 'label' : '');
        return {
          lang: document.documentElement.lang,
          h1: document.querySelectorAll('h1').length,
          unnamedButtons: [...document.querySelectorAll('button')].filter(visible).filter((b) => !name(b)).length,
          unlabeledInputs: [...document.querySelectorAll('input:not([type=hidden]):not([type=radio]), textarea, select')]
            .filter((i) => !i.hidden && !i.getAttribute('aria-label') && !(i.id && document.querySelector('label[for="' + i.id + '"]'))).length,
          emptyLinks: [...document.querySelectorAll('a')].filter(visible).filter((a) => !a.textContent.trim()).length
        };
      });
      const short = url.replace(base, '');
      check(audit.lang === 'ja', `${short}: <html lang="ja">`);
      check(audit.h1 === 1, `${short}: exactly one h1 (found ${audit.h1})`);
      check(audit.unnamedButtons === 0 && audit.emptyLinks === 0, `${short}: every visible button and link has a name`);
      check(audit.unlabeledInputs === 0, `${short}: every input has a label`);
    }
  }

  console.log('Asynchronous code in the browser');
  {
    const asyncLesson = [...sources.entries()].find(([, l]) => l.meta.introduces && l.meta.introduces.includes('async'));
    if (asyncLesson) {
      const [label, src] = asyncLesson;
      const [cId, lId] = label.split('/');
      await page.goto(base + `lesson.html?c=${cId}&l=${lId}`);
      await page.waitForSelector('#editor');
      await page.fill('#editor', src.exercises[0].solution);
      await page.click('#run-btn');
      await page.waitForSelector('#output .console, #output .muted:not(:empty)', { timeout: 5000 }).catch(() => {});
      await page.waitForFunction(() => !document.querySelector('#run-btn').disabled, null, { timeout: 5000 }).catch(() => {});
      const logs = await page.locator('#output .console').textContent().catch(() => '');
      check(logs.includes('こんにちは'), 'console output from setTimeout / Promise is shown after it fires (got "' + logs + '")');
      // Every test awaits a promise that never settles: results must still arrive within the runner limit.
      await page.fill('#editor', 'function delay(ms, value) { return new Promise(() => {}); }');
      await page.evaluate(() => { window.__t0 = Date.now(); });
      await page.click('#check-btn');
      await page.waitForSelector('#output .test-results', { timeout: 8000 });
      const elapsed = await page.evaluate(() => Date.now() - window.__t0);
      check(elapsed < 3000 && await page.locator('#output .test-results li.fail').count() === src.exercises[0].meta.tests.length,
        'never-settling promises fail each test within the overall time limit (' + elapsed + 'ms)');
      check((await page.locator('#output .test-results li.fail .detail').first().textContent()).includes('時間内'), 'a timed-out test explains that the promise did not settle');
    } else {
      check(false, 'a lesson introduces async');
    }
  }

  console.log('DOM sandbox');
  {
    const sb = await context.newPage();
    sb.on('pageerror', (e) => consoleErrors.push(e.message));
    await sb.goto(base + 'index.html');
    await sb.addScriptTag({ url: 'js/dom-runner.js' });
    const runDom = (opts) => sb.evaluate((o) => PSDomRunner.run(o), opts);
    const html = '<p id="msg">はじめ</p><button id="btn">押す</button>';
    let r = await runDom({
      html,
      code: 'const msg = document.querySelector("#msg");\ndocument.querySelector("#btn").addEventListener("click", () => { msg.textContent = "押された"; });\nconsole.log(msg.textContent);',
      tests: [
        { name: 'click changes text', code: 'document.querySelector("#btn").click(); assert.equal(document.querySelector("#msg").textContent, "押された");' },
        { name: 'await works', code: 'await new Promise((r) => setTimeout(r, 20)); assert.ok(true);' }
      ]
    });
    check(r.passed && r.logs[0] === 'はじめ', 'DOM code and tests run in the sandbox (' + JSON.stringify(r.results) + ')');
    r = await runDom({
      code: '',
      tests: [
        { name: 'no parent access', code: 'let blocked = false; try { parent.document.title; } catch (e) { blocked = true; } assert.ok(blocked);' },
        { name: 'no top page access', code: 'let blocked = false; try { top.document.title; } catch (e) { blocked = true; } assert.ok(blocked); assert.ok(window !== top);' },
        { name: 'opaque origin', code: 'assert.equal(window.origin, "null");' },
        { name: 'no requests to other hosts (CSP)', code: 'let directive = ""; document.addEventListener("securitypolicyviolation", (e) => { directive = e.effectiveDirective; }); let blocked = false; try { await fetch("https://example.com/"); } catch (e) { blocked = true; } await new Promise((r) => setTimeout(r, 50)); assert.ok(blocked); assert.equal(directive, "connect-src");' },
        { name: 'no storage', code: 'let blocked = false; try { localStorage.getItem("ps.progress.v1"); } catch (e) { blocked = true; } assert.ok(blocked);' },
        { name: 'no cookies', code: 'let blocked = false; try { document.cookie; } catch (e) { blocked = true; } assert.ok(blocked);' }
      ]
    });
    check(r.results.every((x) => x.passed), 'sandbox cannot reach the site, its storage or cookies (' + JSON.stringify(r.results) + ')');
    // allow-forms lets submit events fire; the sandbox CSP (form-action 'none') still blocks sending the form.
    r = await runDom({
      html: '<form id="f"><input name="q" value="x"><button id="send">送信</button></form>',
      code: 'let submits = 0;\ndocument.querySelector("#f").addEventListener("submit", () => { submits++; });',
      tests: [
        { name: 'submit event fires', code: 'const href = location.href; document.querySelector("#send").click(); assert.equal(submits, 1); await new Promise((r) => setTimeout(r, 100)); assert.equal(location.href, href);' },
        { name: 'still on the same page', code: 'assert.ok(document.querySelector("#f")); assert.equal(submits, 1);' }
      ]
    });
    check(r.passed, 'forms: submit events fire but the form is never sent (' + (r.error || JSON.stringify(r.results)) + ')');
    const t0 = Date.now();
    r = await runDom({ code: 'let n = 0;\nwhile (true) { try { n++; } catch (e) {} }', tests: [{ name: 't', code: 'assert.ok(true);' }] });
    const responsive = await sb.evaluate(() => 1 + 1);
    check(/実行時間の上限/.test(r.error || '') && responsive === 2 && Date.now() - t0 < 4000, 'infinite loop in the sandbox is stopped and the page stays responsive (' + r.error + ')');
    r = await runDom({ code: 'const a = 1;\nwhile (a < 0) {}\nnope();', tests: [] });
    check(r.errorLine === 3, 'the DOM sandbox reports the line of an error (loop guard keeps lines): ' + r.errorLine);
    r = await runDom({ code: 'console.log(', tests: [{ name: 't', code: 'assert.ok(true);' }] });
    check(/構文エラー/.test(r.error || ''), 'syntax errors are reported from the sandbox');
    check(await sb.locator('iframe').count() === 0, 'grading frames are removed after each run');
    // validate:dom on fixtures: the good lesson passes, the broken one is reported.
    const fixtures = path.join(ROOT, 'tests', 'fixtures', 'dom-content', 'courses');
    const domReport = await validateDom(sb, base, fixtures);
    const byLabel = Object.fromEntries(domReport.map((r) => [r.label, r.errors]));
    check(byLabel['dom-sample/01-good'] && byLabel['dom-sample/01-good'].length === 0, 'validate:dom accepts a correct DOM lesson (' + JSON.stringify(byLabel['dom-sample/01-good']) + ')');
    check((byLabel['dom-sample/02-bad'] || []).some((e) => e.includes('模範解答がテストに合格しません')), 'validate:dom reports a DOM solution that fails its tests');
    await sb.close();
  }

  console.log('DOM lesson page (fixture course)');
  {
    // Build the fixture DOM course into a temporary site and use the real lesson page.
    const os = await import('node:os');
    const { execFileSync } = await import('node:child_process');
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ps-dom-'));
    const fixtures = path.join(ROOT, 'tests', 'fixtures', 'dom-content', 'courses');
    const goodOnly = path.join(tmp, 'content');
    fs.cpSync(fixtures, goodOnly, { recursive: true });
    const cj = path.join(goodOnly, 'dom-sample', 'course.json');
    fs.writeFileSync(cj, JSON.stringify({ ...JSON.parse(fs.readFileSync(cj, 'utf8')), lessons: ['01-good'] }));
    fs.rmSync(path.join(goodOnly, 'dom-sample', 'lessons', '02-bad'), { recursive: true });
    execFileSync(process.execPath, [path.join(ROOT, 'scripts', 'build.mjs'), '--content', goodOnly, '--out', path.join(tmp, 'site'), '--dom-verified'], { stdio: 'pipe' });
    const domServer = createServer(path.join(tmp, 'site'));
    await new Promise((r) => domServer.listen(0, r));
    const domBase = `http://127.0.0.1:${domServer.address().port}/`;
    const dp = await context.newPage();
    dp.on('pageerror', (e) => consoleErrors.push(e.message));
    try {
      await dp.goto(domBase + 'lesson.html?c=dom-sample&l=01-good');
      await dp.waitForSelector('#editor');
      check(await dp.locator('#preview-wrap').isVisible(), 'DOM lesson shows the preview');
      await page.goto(lessonUrl);
      await page.waitForSelector('#editor');
      check(await page.locator('#preview-wrap').isHidden(), 'regular (non-DOM) lessons do not show the preview');
      const preview = dp.frameLocator('#preview iframe').frameLocator('iframe');
      await preview.locator('#msg').waitFor({ timeout: 5000 }).catch(() => {});
      check((await preview.locator('#msg').textContent().catch(() => '')) === 'はじめ', "the preview shows the lesson's page before running");
      const sol = fs.readFileSync(path.join(fixtures, 'dom-sample', 'lessons', '01-good', 'solution.js'), 'utf8');
      await dp.fill('#editor', sol);
      await dp.click('#check-btn');
      await dp.waitForSelector('#output .result-pass, #output .result-fail', { timeout: 8000 }).catch(() => {});
      check(await dp.locator('#output .result-pass').count() >= 1, 'DOM exercise is graded in the sandbox');
      await dp.click('#run-btn');
      await dp.waitForFunction(() => !document.querySelector('#run-btn').disabled, null, { timeout: 5000 }).catch(() => {});
      await preview.locator('#btn').click({ timeout: 5000 }).catch(() => {});
      check((await preview.locator('#msg').textContent().catch(() => '')) === '押された', 'after 実行, the preview reacts to clicks');
      check(await dp.locator('iframe').count() === 1, 'only the preview frame remains on the page');
      check(await dp.evaluate(() => localStorage.getItem('ps.progress.v1') || '').then((v) => v.includes('dom-sample/01-good')), 'passing a DOM exercise is saved as progress');

      // Offline: the sandbox frame (opaque origin) must still load its files from the cache.
      const offCtx = await browser.newContext();
      try {
        const off = await offCtx.newPage();
        off.on('pageerror', (e) => consoleErrors.push(e.message));
        await off.goto(domBase + 'index.html');
        await off.evaluate(() => Promise.race([navigator.serviceWorker.ready, new Promise((r) => setTimeout(r, 5000))]));
        await offCtx.setOffline(true);
        await off.goto(domBase + 'lesson.html?c=dom-sample&l=01-good').catch(() => {});
        await off.waitForSelector('#editor', { timeout: 5000 }).catch(() => {});
        // The host page (sandbox.html) is same-origin and cached; the isolated inner frame is built from srcdoc.
        const offPreview = off.frameLocator('#preview iframe').frameLocator('iframe');
        check((await offPreview.locator('#msg').textContent({ timeout: 5000 }).catch(() => '')) === 'はじめ', 'offline: the DOM preview loads from the cache');
        await off.fill('#editor', sol, { timeout: 2000 }).catch(() => {});
        await off.click('#check-btn', { timeout: 2000 }).catch(() => {});
        await off.waitForSelector('#output .result-pass, #output .result-fail, #output .result-error', { timeout: 8000 }).catch(() => {});
        check(await off.locator('#output .result-pass').count() >= 1, 'offline: DOM exercises are graded in the sandbox');
      } finally {
        await offCtx.setOffline(false);
        await offCtx.close();
      }
    } finally {
      await dp.close();
      domServer.close();
      fs.rmSync(tmp, { recursive: true, force: true });
    }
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
        await dp.waitForFunction(() => !document.querySelector('#run-btn').disabled, null, { timeout: 5000 }).catch(() => {});
        const pv = dp.frameLocator('#preview iframe').frameLocator('iframe');
        await pv.locator('#plus').click({ timeout: 5000 }).catch(() => {});
        await pv.locator('#plus').click({ timeout: 5000 }).catch(() => {});
        check((await pv.locator('#count').textContent().catch(() => '')) === '2', 'dom-basics/02-events: the counter works in the preview');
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
