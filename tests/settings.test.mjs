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
  return { documentElement: { setAttribute: (k, v) => { attrs[k] = v; }, removeAttribute: (k) => { delete attrs[k]; } }, attrs };
}

test('settings default to the normal text size', () => {
  assert.deepEqual(S.load(memoryStorage()), { fontSize: 'normal', theme: 'auto' });
});

test('settings are saved and applied to the page', () => {
  const storage = memoryStorage();
  assert.deepEqual(S.save(storage, { fontSize: 'large' }), { fontSize: 'large', theme: 'auto' });
  assert.deepEqual(S.load(storage), { fontSize: 'large', theme: 'auto' });
  const doc = fakeDoc();
  S.apply(doc, storage);
  assert.equal(doc.attrs['data-font-size'], 'large');
});

test('broken or unknown values fall back to normal', () => {
  assert.deepEqual(S.load(memoryStorage({ [S.KEY]: '{oops' })), { fontSize: 'normal', theme: 'auto' });
  assert.deepEqual(S.load(memoryStorage({ [S.KEY]: '{"fontSize":"huge"}' })), { fontSize: 'normal', theme: 'auto' });
  assert.deepEqual(S.save(memoryStorage(), { fontSize: '<b>' }), { fontSize: 'normal', theme: 'auto' });
});

test('blocked storage does not break the page', () => {
  const blocked = { getItem() { throw new Error('denied'); }, setItem() { throw new Error('denied'); } };
  assert.deepEqual(S.load(blocked), { fontSize: 'normal', theme: 'auto' });
  assert.deepEqual(S.save(blocked, { fontSize: 'large' }), { fontSize: 'large', theme: 'auto' });
  const doc = fakeDoc();
  S.apply(doc, blocked);
  assert.equal(doc.attrs['data-font-size'], 'normal');
  assert.equal(S.apply(null, blocked), null);
});

test('the colour theme is saved without losing the text size', () => {
  const storage = memoryStorage();
  S.save(storage, { fontSize: 'large' });
  assert.deepEqual(S.save(storage, { theme: 'dark' }), { fontSize: 'large', theme: 'dark' });
  const doc = fakeDoc();
  S.apply(doc, storage);
  assert.deepEqual(doc.attrs, { 'data-font-size': 'large', 'data-theme': 'dark' });
  S.save(storage, { theme: 'auto' });
  S.apply(doc, storage);
  assert.deepEqual(doc.attrs, { 'data-font-size': 'large' }, 'auto follows the OS: no data-theme');
  assert.deepEqual(S.save(storage, { theme: 'neon' }), { fontSize: 'large', theme: 'auto' });
});
