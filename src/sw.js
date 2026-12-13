/* Program.study service worker: makes the site usable offline.
 * - install: precache every file of this build (the list and version are filled in by scripts/build.mjs)
 * - activate: delete caches of older builds
 * - fetch: network first (so online users always get the latest content), cache as fallback when offline
 */
'use strict';
var CACHE_PREFIX = 'ps-cache-';
var VERSION = '__BUILD_VERSION__';
var PRECACHE = ['__PRECACHE_LIST__'];
var CACHE_NAME = CACHE_PREFIX + VERSION;

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(function (cache) { return cache.addAll(PRECACHE); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys()
      .then(function (keys) {
        return Promise.all(keys.filter(function (k) {
          return k.indexOf(CACHE_PREFIX) === 0 && k !== CACHE_NAME;
        }).map(function (k) { return caches.delete(k); }));
      })
      .then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') return;
  if (new URL(req.url).origin !== self.location.origin) return;
  event.respondWith(
    fetch(req).then(function (res) {
      if (res && res.ok && res.type === 'basic') {
        var copy = res.clone();
        caches.open(CACHE_NAME).then(function (cache) { return cache.put(req, copy); });
      }
      return res;
    }).catch(function () {
      // Pages are precached without their query string (lesson.html?c=...&l=...).
      return caches.match(req, { cacheName: CACHE_NAME }).then(function (hit) {
        return hit || caches.match(req, { cacheName: CACHE_NAME, ignoreSearch: true });
      }).then(function (hit) {
        return hit || new Response('オフラインのため、このページを表示できません。', {
          status: 503,
          headers: { 'content-type': 'text/plain; charset=utf-8' }
        });
      });
    })
  );
});
