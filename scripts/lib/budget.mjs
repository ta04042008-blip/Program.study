// Size limits for the published site (dist/). Checked by build (warnings) and tests/budget.test.mjs.
import fs from 'node:fs';
import path from 'node:path';

export const LIMITS = {
  total: 1500 * 1024, // the whole site
  js: 50 * 1024, // each script
  css: 25 * 1024, // each stylesheet
  lessonJson: 50 * 1024, // each data/<course>/<lesson>.json
  searchJson: 300 * 1024, // data/search.json
  page: 150 * 1024, // an HTML page plus the scripts and stylesheets it loads
  // Measured in a real browser by scripts/e2e.mjs (first visit, no cache):
  loadBytes: 450 * 1024, // everything a page downloads until it has settled (incl. data/*.json)
  loadMs: 3000 // navigation start → DOMContentLoaded, served from localhost
};

function walk(dir, base = dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, base, out);
    else out.push({ rel: path.relative(base, p).split(path.sep).join('/'), size: fs.statSync(p).size });
  }
  return out;
}

/** Returns [{ file, size, limit }] for everything over its limit. */
export function checkBudgets(dir, limits = LIMITS) {
  const files = walk(dir);
  const size = new Map(files.map((f) => [f.rel, f.size]));
  const over = [];
  const add = (file, s, limit) => { if (s > limit) over.push({ file, size: s, limit }); };
  add('(合計)', files.reduce((a, f) => a + f.size, 0), limits.total);
  for (const f of files) {
    if (f.rel.endsWith('.js')) add(f.rel, f.size, limits.js);
    else if (f.rel.endsWith('.css')) add(f.rel, f.size, limits.css);
    else if (f.rel === 'data/search.json') add(f.rel, f.size, limits.searchJson);
    else if (/^data\/[^/]+\/[^/]+\.json$/.test(f.rel)) add(f.rel, f.size, limits.lessonJson);
  }
  for (const f of files.filter((x) => x.rel.endsWith('.html'))) {
    const html = fs.readFileSync(path.join(dir, f.rel), 'utf8');
    const refs = [...html.matchAll(/<(?:script[^>]*\ssrc|link[^>]*\shref)="([^"]+\.(?:js|css))"/g)].map((m) => m[1]);
    const total = refs.reduce((a, r) => a + (size.get(path.posix.join(path.posix.dirname(f.rel), r)) || 0), f.size);
    add(f.rel + '（読み込む JS/CSS を含む）', total, limits.page);
  }
  return over;
}

export function formatBudget(over) {
  return over.map((o) => `${o.file}: ${(o.size / 1024).toFixed(1)} KB（上限 ${(o.limit / 1024).toFixed(0)} KB）`);
}
