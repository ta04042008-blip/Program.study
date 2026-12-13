// Service worker logic (src/sw.js) tested in a vm with fake caches / fetch.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const source = fs.readFileSync(new URL('../src/sw.js', import.meta.url), 'utf8');

function makeEnv({ online = true, existing = {} } = {}) {
  const store = new Map(Object.entries(existing).map(([k, v]) => [k, new Map(Object.entries(v))]));
  const listeners = {};
  const strip = (u) => u.split('?')[0];
  const cacheObj = (name) => ({
    addAll: async (urls) => { for (const u of urls) store.get(name).set(u, 'pre:' + u); },
    put: async (req, res) => { store.get(name).set(req.url, res.body); }
  });
  const caches = {
    open: async (name) => { if (!store.has(name)) store.set(name, new Map()); return cacheObj(name); },
    keys: async () => [...store.keys()],
    delete: async (name) => store.delete(name),
    match: async (req, opts) => {
      const c = store.get(opts.cacheName);
      if (!c) return undefined;
      if (c.has(req.url)) return { body: c.get(req.url) };
      if (opts.ignoreSearch) for (const [k, v] of c) if (strip(k) === strip(req.url)) return { body: v };
      return undefined;
    }
  };
  const self = {
    location: { origin: 'https://example.test' },
    addEventListener: (type, fn) => { listeners[type] = fn; },
    skipWaiting: async () => {},
    clients: { claim: async () => {} }
  };
  class Response { constructor(body, init) { this.body = body; this.status = init.status; } }
  const ctx = {
    self, caches, URL, Promise, Response,
    fetch: async (req) => {
      if (!online) throw new TypeError('Failed to fetch');
      return { ok: true, type: 'basic', body: 'net:' + req.url, clone() { return { body: this.body }; } };
    }
  };
  vm.runInNewContext(source.replace('__BUILD_VERSION__', 'v2').replace("['__PRECACHE_LIST__']", JSON.stringify(['./', 'lesson.html', 'data/catalog.json'])), ctx);
  async function fire(type, request) {
    let p; let responded;
    listeners[type]({ request, waitUntil: (x) => { p = x; }, respondWith: (x) => { responded = x; } });
    if (p) await p;
    return responded ? await responded : undefined;
  }
  return { store, fire };
}

const get = (url) => ({ method: 'GET', url });

test('install precaches every listed file into the versioned cache', async () => {
  const env = makeEnv();
  await env.fire('install');
  assert.deepEqual([...env.store.get('ps-cache-v2').keys()], ['./', 'lesson.html', 'data/catalog.json']);
});

test('activate deletes old caches of this site only', async () => {
  const env = makeEnv({ existing: { 'ps-cache-v1': {}, 'ps-cache-v2': {}, 'other-app': {} } });
  await env.fire('activate');
  assert.deepEqual([...env.store.keys()].sort(), ['other-app', 'ps-cache-v2']);
});

test('online: network response is returned and cached', async () => {
  const env = makeEnv();
  await env.fire('install');
  const res = await env.fire('fetch', get('https://example.test/data/catalog.json'));
  assert.equal(res.body, 'net:https://example.test/data/catalog.json');
  await new Promise((r) => setTimeout(r, 0));
  assert.equal(env.store.get('ps-cache-v2').get('https://example.test/data/catalog.json'), res.body);
});

test('offline: falls back to cache, ignoring the query string for pages', async () => {
  const env = makeEnv({ online: false, existing: { 'ps-cache-v2': { 'https://example.test/lesson.html': 'cached lesson' } } });
  const res = await env.fire('fetch', get('https://example.test/lesson.html?c=js-basics&l=01-hello'));
  assert.equal(res.body, 'cached lesson');
});

test('offline and not cached: 503 with a Japanese message', async () => {
  const env = makeEnv({ online: false });
  const res = await env.fire('fetch', get('https://example.test/missing.html'));
  assert.equal(res.status, 503);
  assert.match(res.body, /オフライン/);
});

test('non-GET and cross-origin requests are not intercepted', async () => {
  const env = makeEnv();
  assert.equal(await env.fire('fetch', { method: 'POST', url: 'https://example.test/x' }), undefined);
  assert.equal(await env.fire('fetch', get('https://other.test/x')), undefined);
});
