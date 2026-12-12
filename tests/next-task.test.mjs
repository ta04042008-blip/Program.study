import test from 'node:test';
import assert from 'node:assert/strict';
import { parseTasks, pickNext } from '../scripts/next-task.mjs';

const md = `
- [x] P1 T-001 done
- [ ] P2 T-003 later
- [ ] P1 T-004 first open
- [!] P1 T-005 blocked
- [ ] H-001 human item
- [ ] P1 T-006 second open
`;

test('parses states, priorities and human items', () => {
  const t = parseTasks(md);
  assert.equal(t.length, 6);
  assert.deepEqual(t.map((x) => x.state), ['done', 'open', 'open', 'blocked', 'open', 'open']);
  assert.equal(t.find((x) => x.id === 'H-001').human, true);
});

test('picks the highest priority open task, never human or blocked ones', () => {
  assert.equal(pickNext(parseTasks(md)).id, 'T-004');
});

test('in-progress tasks are resumed first', () => {
  assert.equal(pickNext(parseTasks(md + '- [~] P3 T-009 resume me\n')).id, 'T-009');
});

test('returns null when nothing is left', () => {
  assert.equal(pickNext(parseTasks('- [x] P1 T-1 a\n- [ ] H-2 b')), null);
});

test('the real TASKS.md parses', async () => {
  const fs = await import('node:fs');
  const tasks = parseTasks(fs.readFileSync(new URL('../TASKS.md', import.meta.url), 'utf8'));
  assert.ok(tasks.length > 0);
});
