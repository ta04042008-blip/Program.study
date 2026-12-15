/*
 * Quiz helpers (pure functions, shared by the browser and unit tests).
 * order(question, n) -> a permutation of 0..n-1 used to display the choices.
 * Authors tend to put the right answer in the same place; mixing the display order keeps learners from guessing
 * by position. The order is derived from the question text, so it is the same on every visit and in every browser
 * (and answers are still graded by the original choice number).
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.PSQuiz = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // FNV-1a over UTF-16 code units: a small, stable 32-bit seed.
  function hash(text) {
    var h = 0x811c9dc5;
    var s = String(text);
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 0x01000193) >>> 0;
    }
    return h >>> 0;
  }

  // xorshift32: deterministic pseudo-random numbers from the seed.
  function generator(seed) {
    var x = seed || 0x9e3779b9;
    return function () {
      x ^= x << 13; x >>>= 0;
      x ^= x >>> 17;
      x ^= x << 5; x >>>= 0;
      return x / 4294967296;
    };
  }

  function order(question, n) {
    var out = [];
    for (var i = 0; i < n; i++) out.push(i);
    var next = generator(hash(question));
    for (var j = n - 1; j > 0; j--) {
      var k = Math.floor(next() * (j + 1));
      var t = out[j]; out[j] = out[k]; out[k] = t;
    }
    return out;
  }

  return { order: order, hash: hash };
});
