// Loads course/lesson sources from content/ into plain objects.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const CONTENT_DIR = path.join(ROOT, 'content', 'courses');
export const LESSON_FILES = ['meta.json', 'body.md', 'exercise.md', 'starter.js', 'solution.js'];

function readIfExists(file) {
  return fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null;
}

function parseJSON(file, problems) {
  const raw = readIfExists(file);
  if (raw === null) {
    problems.push(`${path.relative(ROOT, file)} がありません`);
    return null;
  }
  try {
    return JSON.parse(raw);
  } catch (e) {
    problems.push(`${path.relative(ROOT, file)} の JSON が不正です: ${e.message}`);
    return null;
  }
}

/**
 * Returns { courses: [{ dir, course, lessons: [{ dir, meta, body, instructions, starter, solution }] , orphans }], problems }
 * `problems` here only covers files that could not be read/parsed; semantic checks live in validate.mjs.
 */
export function loadContent(contentDir = CONTENT_DIR) {
  const problems = [];
  const courses = [];
  if (!fs.existsSync(contentDir)) return { courses, problems: [`${contentDir} がありません`] };
  const courseDirs = fs.readdirSync(contentDir, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort();
  for (const cdir of courseDirs) {
    const coursePath = path.join(contentDir, cdir);
    const course = parseJSON(path.join(coursePath, 'course.json'), problems);
    if (!course) continue;
    const lessonsDir = path.join(coursePath, 'lessons');
    const existing = fs.existsSync(lessonsDir)
      ? fs.readdirSync(lessonsDir, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name)
      : [];
    const listed = Array.isArray(course.lessons) ? course.lessons : [];
    const lessons = [];
    for (const ldir of listed) {
      const lp = path.join(lessonsDir, String(ldir));
      if (!fs.existsSync(lp)) {
        problems.push(`${cdir}: course.json に記載されたレッスン ${ldir} のディレクトリがありません`);
        continue;
      }
      lessons.push({
        dir: String(ldir),
        path: lp,
        meta: parseJSON(path.join(lp, 'meta.json'), problems),
        body: readIfExists(path.join(lp, 'body.md')),
        instructions: readIfExists(path.join(lp, 'exercise.md')),
        starter: readIfExists(path.join(lp, 'starter.js')),
        solution: readIfExists(path.join(lp, 'solution.js'))
      });
    }
    const orphans = existing.filter((d) => !listed.includes(d)).sort();
    courses.push({ dir: cdir, path: coursePath, course, lessons, orphans });
  }
  courses.sort((a, b) => (a.course.order ?? 999) - (b.course.order ?? 999) || a.dir.localeCompare(b.dir));
  return { courses, problems };
}
