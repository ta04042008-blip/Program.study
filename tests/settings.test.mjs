import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const S = require('../src/js/settings.js');

function memoryStorage(initial) {
  const data = Object.assign({}, initial);
  return {
    getItem: (k) => (k in data ? data[k] : null),
    setItem: (k, v) => { data[k] = String(v); },
    data
  };
}
function fakeDoc() {
  const attrs = {};
  return { documentElement: { setAttribute: (k, v) => { attrs[k] = v; } }, attrs };
}

test('settings default to the normal text size', () => {
  assert.deepEqual(S.load(memoryStorage()), { fontSize: 'normal' });
});

test('settings are saved and applied to the page', () => {
  const storage = memoryStorage();
  assert.deepEqual(S.save(storage, { fontSize: 'large' }), { fontSize: 'large' });
  assert.deepEqual(S.load(storage), { fontSize: 'large' });
  const doc = fakeDoc();
  S.apply(doc, storage);
  assert.equal(doc.attrs['data-font-size'], 'large');
});

test('broken or unknown values fall back to normal', () => {
  assert.deepEqual(S.load(memoryStorage({ [S.KEY]: '{oops' })), { fontSize: 'normal' });
  assert.deepEqual(S.load(memoryStorage({ [S.KEY]: '{"fontSize":"huge"}' })), { fontSize: 'normal' });
  assert.deepEqual(S.save(memoryStorage(), { fontSize: '<b>' }), { fontSize: 'normal' });
});

test('blocked storage does not break the page', () => {
  const blocked = { getItem() { throw new Error('denied'); }, setItem() { throw new Error('denied'); } };
  assert.deepEqual(S.load(blocked), { fontSize: 'normal' });
  assert.deepEqual(S.save(blocked, { fontSize: 'large' }), { fontSize: 'large' });
  const doc = fakeDoc();
  S.apply(doc, blocked);
  assert.equal(doc.attrs['data-font-size'], 'normal');
  assert.equal(S.apply(null, blocked), null);
});
