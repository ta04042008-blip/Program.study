#!/usr/bin/env node
// Builds the static site into dist/.
// Only lessons with status "published" that pass validation are included.
// If ANY lesson has a validation error the build fails, so unverified content is never deployed.
import { checkBudgets, formatBudget } from './lib/budget.mjs';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { ROOT, loadContent } from './lib/content.mjs';
import { validateAll } from './lib/validate.mjs';
import { lessonMinutes } from './lib/estimate.mjs';
import { plainText, lessonSearchText } from './lib/search-index.mjs';

// Options (used by tests): --content <courses dir> --out <dist dir>
function option(name) {
  const i = process.argv.indexOf(name);
  return i >= 0 && process.argv[i + 1] ? path.resolve(process.argv[i + 1]) : null;
}
const DIST = option('--out') || path.join(ROOT, 'dist');
const SRC = path.join(ROOT, 'src');
const allowInvalid = process.argv.includes('--allow-invalid-drafts');
// DOM lessons are only published when `npm run validate:dom` has passed in the same pipeline.
const domVerified = process.argv.includes('--dom-verified');
const skippedDom = [];

const content = option('--content') ? loadContent(option('--content')) : loadContent();
const report = validateAll(content);
const broken = report.lessons.filter((l) => l.errors.length);
const blocking = allowInvalid ? broken.filter((l) => l.status === 'published') : broken;
if (report.globalErrors.length || blocking.length) {
  console.error('Build aborted: content validation failed. Run `npm run validate` for details.');
  for (const e of report.globalErrors) console.error('  ✗ ' + e);
  for (const l of blocking) console.error('  ✗ ' + l.label + ': ' + l.errors.join(' / '));
  process.exit(1);
}
const valid = new Set(report.lessons.filter((l) => !l.errors.length).map((l) => l.label));

fs.rmSync(DIST, { recursive: true, force: true });
fs.cpSync(SRC, DIST, { recursive: true, filter: (p) => path.basename(p) !== 'package.json' });
fs.mkdirSync(path.join(DIST, 'data'), { recursive: true });

const catalog = { generatedAt: new Date().toISOString(), courses: [] };
let lessonCount = 0;
for (const c of content.courses) {
  let lessons = c.lessons.filter((l) => l.meta && l.meta.status === 'published' && valid.has(`${c.dir}/${l.dir}`));
  if (c.course.runtime === 'dom' && !domVerified) {
    lessons.forEach((l) => skippedDom.push(`${c.dir}/${l.dir}`));
    lessons = [];
  }
  if (!lessons.length) continue;
  const outDir = path.join(DIST, 'data', c.course.id);
  fs.mkdirSync(outDir, { recursive: true });
  for (const l of lessons) {
    const data = {
      id: l.meta.id,
      title: l.meta.title,
      objectives: l.meta.objectives,
      body: l.body,
      page: c.course.runtime === 'dom' ? l.page : undefined,
      quiz: l.meta.quiz || [],
      exercises: l.exercises.map((ex) => ({
        title: ex.meta.title || null,
        instructions: ex.instructions,
        starter: ex.sources ? null : ex.starter,
        // Multi-file exercises: every file's starter code (the last file is the entry).
        files: ex.sources ? ex.sources.map((f) => ({ name: f.name, starter: f.starter, readonly: f.readonly || undefined })) : undefined,
        hints: ex.meta.hints,
        tests: ex.meta.tests
      }))
      // solution*.js are intentionally not published.
    };
    fs.writeFileSync(path.join(outDir, `${l.meta.id}.json`), JSON.stringify(data));
    lessonCount++;
  }
  catalog.courses.push({
    id: c.course.id,
    title: c.course.title,
    description: c.course.description,
    level: c.course.level,
    language: c.course.language,
    runtime: c.course.runtime || 'js',
    prerequisites: (c.course.prerequisites || []).map((id) => {
      const dep = content.courses.find((x) => x.course.id === id);
      return { id, title: dep ? dep.course.title : id };
    }),
    lessons: lessons.map((l) => ({ id: l.meta.id, title: l.meta.title, exercises: l.exercises.length, minutes: lessonMinutes(l) }))
  });
}
fs.writeFileSync(path.join(DIST, 'data', 'catalog.json'), JSON.stringify(catalog, null, 2));

// Glossary: only keep references to lessons that are actually published.
const published = new Map();
for (const c of catalog.courses) for (const l of c.lessons) published.set(`${c.id}/${l.id}`, { course: c.id, lesson: l.id, title: l.title });
const termNames = new Map((content.glossary ? content.glossary.terms : []).map((t) => [t.id, t.term]));
const glossary = {
  terms: (content.glossary ? content.glossary.terms : [])
    .map((t) => ({ id: t.id, term: t.term, reading: t.reading, description: t.description, lessons: t.lessons.filter((l) => published.has(l)).map((l) => published.get(l)), related: (t.related || []).map((r) => ({ id: r, term: termNames.get(r) })) }))
    .sort((a, b) => a.reading.localeCompare(b.reading, 'ja'))
};
fs.writeFileSync(path.join(DIST, 'data', 'glossary.json'), JSON.stringify(glossary));

// Search index: published lessons (body + exercise instructions; code blocks only as names) and glossary terms.
function lessonEntry(md, extra) {
  const { text, keywords } = lessonSearchText(md, extra);
  return keywords ? { text, keywords } : { text };
}
const searchIndex = [];
for (const c of content.courses) {
  const courseMeta = catalog.courses.find((x) => x.id === c.course.id);
  if (!courseMeta) continue;
  for (const l of c.lessons) {
    if (!published.has(`${c.dir}/${l.dir}`)) continue;
    searchIndex.push({
      type: 'lesson',
      group: c.course.id,
      title: l.meta.title,
      context: courseMeta.title,
      url: `lesson.html?c=${encodeURIComponent(c.course.id)}&l=${encodeURIComponent(l.meta.id)}`,
      ...lessonEntry(l.body, l.exercises.map((ex) => ex.instructions).join('\n'))
    });
  }
}
for (const t of glossary.terms) {
  searchIndex.push({ type: 'term', group: 'glossary', title: t.term, context: '用語集', url: `glossary.html#${encodeURIComponent(t.id)}`, text: plainText(t.description), keywords: t.reading });
}
fs.writeFileSync(path.join(DIST, 'data', 'search.json'), JSON.stringify(searchIndex));
fs.writeFileSync(path.join(DIST, '.nojekyll'), '');

// Service worker: precache every built file. The version is a hash of the contents (excluding the
// catalog timestamp), so the cache is replaced only when something actually changed.
function listFiles(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const full = path.join(dir, e.name);
    return e.isDirectory() ? listFiles(full) : [full];
  });
}
const precache = listFiles(DIST)
  .map((f) => path.relative(DIST, f).split(path.sep).join('/'))
  .filter((f) => f !== 'sw.js' && !f.startsWith('.'))
  .sort();
const hash = crypto.createHash('sha256');
for (const f of precache) {
  let data = fs.readFileSync(path.join(DIST, f), 'utf8');
  if (f === 'data/catalog.json') data = data.replace(/"generatedAt": "[^"]*"/, '');
  hash.update(f + '\0' + data + '\0');
}
const swVersion = hash.digest('hex').slice(0, 12);
const swPath = path.join(DIST, 'sw.js');
const swSource = fs.readFileSync(swPath, 'utf8');
if (!swSource.includes('__BUILD_VERSION__') || !swSource.includes("['__PRECACHE_LIST__']")) {
  console.error('Build aborted: src/sw.js placeholders not found.');
  process.exit(1);
}
fs.writeFileSync(swPath, swSource
  .replace('__BUILD_VERSION__', swVersion)
  .replace("['__PRECACHE_LIST__']", JSON.stringify(['./', ...precache])));
if (skippedDom.length) console.log(`Skipped ${skippedDom.length} DOM lesson(s) (run validate:dom and build with --dom-verified to publish): ${skippedDom.join(', ')}`);
const overBudget = checkBudgets(DIST);
for (const line of formatBudget(overBudget)) console.warn(`warning: 配信サイズの上限を超えています: ${line}`);
console.log(`Built ${path.relative(ROOT, DIST) || "."}/: ${catalog.courses.length} course(s), ${lessonCount} lesson(s), ${glossary.terms.length} glossary term(s), ${searchIndex.length} search entries, ${precache.length + 1} offline files (sw ${swVersion}).`);
