#!/usr/bin/env node
// Usage: node scripts/validate-content.mjs [--json]
// Exit code 0 = every lesson valid, 1 = at least one error.
import { validateAll } from './lib/validate.mjs';

const report = validateAll();
if (process.argv.includes('--json')) {
  console.log(JSON.stringify(report, null, 2));
} else {
  for (const e of report.globalErrors) console.log(`✗ ${e}`);
  for (const l of report.lessons) {
    const mark = l.errors.length ? '✗' : '✓';
    console.log(`${mark} ${l.label} [${l.status}]`);
    for (const e of l.errors) console.log(`    error: ${e}`);
    for (const w of l.warnings) console.log(`    warn:  ${w}`);
    if (l.runtime === 'dom') console.log('    note:  DOM 演習の実行検査は npm run validate:dom（実ブラウザ）で行います');
  }
  const published = report.lessons.filter((l) => l.status === 'published' && !l.errors.length).length;
  console.log(`\n${report.lessons.length} lessons checked, ${published} publishable, ${report.errorCount} error(s).`);
}
process.exit(report.ok ? 0 : 1);
