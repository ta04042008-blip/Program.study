#!/usr/bin/env node
// Prints the next task to work on, parsed from TASKS.md.
// Order: in-progress [~] first, then open [ ] by priority (P1 > P2 > P3), then file order.
// Human-only items (H-xxx) are never selected. Use --brief for a compact SessionStart summary.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from './lib/content.mjs';

export function parseTasks(md) {
  const tasks = [];
  const re = /^- \[( |~|x|!)\] (?:P(\d) )?((?:T|H)-\d+) (.+)$/;
  for (const line of md.split('\n')) {
    const m = line.match(re);
    if (!m) continue;
    const state = { ' ': 'open', '~': 'in_progress', x: 'done', '!': 'blocked' }[m[1]];
    tasks.push({ state, priority: m[2] ? Number(m[2]) : 9, id: m[3], text: m[4].trim(), human: m[3].startsWith('H-') });
  }
  return tasks;
}

export function pickNext(tasks) {
  const ai = tasks.filter((t) => !t.human);
  const inProgress = ai.find((t) => t.state === 'in_progress');
  if (inProgress) return inProgress;
  const open = ai.filter((t) => t.state === 'open');
  open.sort((a, b) => a.priority - b.priority);
  return open[0] || null;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const brief = process.argv.includes('--brief');
  if (fs.existsSync(path.join(ROOT, 'STOP'))) {
    console.log('STOP ファイルがあります。自律作業は停止中です。何も変更せずに終了してください。');
    process.exit(0);
  }
  const tasks = parseTasks(fs.readFileSync(path.join(ROOT, 'TASKS.md'), 'utf8'));
  const next = pickNext(tasks);
  const count = (s) => tasks.filter((t) => !t.human && t.state === s).length;
  const humanOpen = tasks.filter((t) => t.human && t.state !== 'done');
  const summary = `タスク: 未着手 ${count('open')} / 作業中 ${count('in_progress')} / ブロック ${count('blocked')} / 完了 ${count('done')} / 要確認(人間) ${humanOpen.length}`;
  if (brief) {
    console.log('[Program.study] CLAUDE.md の手順に従って自律的に作業してください。');
    console.log(summary);
    console.log(next ? `次のタスク: ${next.id} (P${next.priority}${next.state === 'in_progress' ? ', 作業中' : ''}) ${next.text}` : '未完了タスクなし → ROADMAP.md の次フェーズからタスクを起こしてください。');
  } else {
    console.log(summary);
    if (next) console.log(`\n次のタスク: ${next.id} [P${next.priority}] ${next.state === 'in_progress' ? '(作業中・再開) ' : ''}\n  ${next.text}`);
    else console.log('\n未完了のタスクはありません。ROADMAP.md の次フェーズから TASKS.md にタスクを追加してください。');
    const blocked = tasks.filter((t) => !t.human && t.state === 'blocked');
    if (blocked.length) console.log('\nブロック中:\n' + blocked.map((t) => `  ${t.id} ${t.text}`).join('\n'));
    if (humanOpen.length) console.log('\n人間の確認待ち:\n' + humanOpen.map((t) => `  ${t.id} ${t.text}`).join('\n'));
  }
}
