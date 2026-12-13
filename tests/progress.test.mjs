import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const P = require('../src/js/progress.js');

const sample = {
  'js-basics/01-hello': { completed: true, completedAt: '2026-12-01T00:00:00.000Z', code: 'console.log(1)' },
  'js-basics/05-loops#2': { code: 'x' }
};

test('export → import round trip keeps progress', () => {
  const file = JSON.stringify(P.exportData(sample, new Date('2026-12-12T00:00:00Z')));
  const { progress, skipped } = P.parseImport(file);
  assert.deepEqual(progress, sample);
  assert.equal(skipped, 0);
});

test('sanitize drops malformed keys and fields', () => {
  const { progress, skipped } = P.sanitize({
    'js-basics/01-hello': { completed: 'yes', code: 1, extra: '<script>' },
    '__proto__': { completed: true },
    'bad key': { completed: true },
    'js-basics/02-variables#1': { completed: true },
    'js-basics/03-functions': { completed: true, completedAt: 'not a date' }
  });
  assert.deepEqual(progress, { 'js-basics/03-functions': { completed: true } });
  assert.equal(skipped, 3);
  assert.equal(Object.getPrototypeOf(progress), Object.prototype);
});

test('parseImport rejects other files with Japanese messages', () => {
  assert.throws(() => P.parseImport('not json'), /JSON/);
  assert.throws(() => P.parseImport('{"progress":{}}'), /進捗ファイルではありません/);
  assert.throws(() => P.parseImport('{"app":"program.study","version":99,"progress":{}}'), /バージョン/);
});

test('merge never loses completion and keeps the earliest date', () => {
  const current = { 'c/a': { completed: true, completedAt: '2026-12-05T00:00:00.000Z', code: 'old' }, 'c/b': { code: 'keep' } };
  const incoming = { 'c/a': { completedAt: '2026-12-01T00:00:00.000Z', code: 'new' }, 'c/c': { completed: true } };
  assert.deepEqual(P.merge(current, incoming), {
    'c/a': { completed: true, completedAt: '2026-12-01T00:00:00.000Z', code: 'new' },
    'c/b': { code: 'keep' },
    'c/c': { completed: true }
  });
  assert.equal(current['c/a'].code, 'old', 'inputs are not mutated');
});

test('learning records (attempts / hints) are sanitized and merged by max', () => {
  const { progress } = P.sanitize({
    'c/a': { attempts: 3, hints: 2 },
    'c/b': { attempts: -1, hints: 1.5 },
    'c/c': { attempts: '4', hints: 0 },
    'c/d': { attempts: 1e9 }
  });
  assert.deepEqual(progress, { 'c/a': { attempts: 3, hints: 2 } });
  assert.deepEqual(P.merge({ 'c/a': { attempts: 3, hints: 2 } }, { 'c/a': { attempts: 5, hints: 1 }, 'c/b': { hints: 1 } }), {
    'c/a': { attempts: 5, hints: 2 },
    'c/b': { hints: 1 }
  });
});

test('lessonStats sums every exercise of a lesson', () => {
  const progress = { 'c/l': { attempts: 2, hints: 1 }, 'c/l#2': { attempts: 4 }, 'c/l#3': { hints: 2 }, 'c/other': { attempts: 9 } };
  assert.deepEqual(P.lessonStats(progress, 'c', 'l', 3), { attempts: 6, hints: 3 });
  assert.deepEqual(P.lessonStats(progress, 'c', 'l', 1), { attempts: 2, hints: 1 });
  assert.deepEqual(P.lessonStats({}, 'c', 'l', 2), { attempts: 0, hints: 0 });
});
