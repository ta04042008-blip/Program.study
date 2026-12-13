/*
 * Loop guard: rewrites learner code so that every loop calls __guard() on each iteration.
 * Used where code cannot be stopped from outside (the DOM sandbox iframe runs on the page's thread).
 *
 *   while (cond)            -> while (__guard(), cond)          (also the `while` of do...while)
 *   for (a; cond; b)        -> for (a; __guard(), cond; b)      (empty cond -> __guard(), true)
 *   for (x of xs) {         -> for (x of xs) { __guard();
 *
 * The guard sits in the loop header, so a try...catch inside the loop body cannot swallow it.
 * Strings, comments and template literals are skipped by a small tokenizer.
 * transform(code) -> { code, loops, ok }   (ok is false when a loop header could not be parsed)
 * createGuard(options) -> function that throws once the limits are exceeded (and keeps throwing).
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.PSLoopGuard = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var TOKEN = new RegExp([
    '(\\/\\/[^\\n]*|\\/\\*[\\s\\S]*?(?:\\*\\/|$))', // 1 comment
    '("(?:\\\\[\\s\\S]|[^"\\\\\\n])*"?|\'(?:\\\\[\\s\\S]|[^\'\\\\\\n])*\'?|`(?:\\\\[\\s\\S]|[^`\\\\])*`?)', // 2 string / template
    '([A-Za-z_$][\\w$]*)', // 3 word
    '(\\s+)', // 4 whitespace
    '([\\s\\S])' // 5 any other single character
  ].join('|'), 'g');

  function tokenize(code) {
    var tokens = [];
    var m;
    TOKEN.lastIndex = 0;
    while ((m = TOKEN.exec(code)) !== null) {
      var type = m[1] ? 'comment' : m[2] ? 'string' : m[3] ? 'word' : m[4] ? 'space' : 'punct';
      tokens.push({ type: type, text: m[0] });
    }
    return tokens;
  }

  function significant(t) { return t.type !== 'space' && t.type !== 'comment'; }

  function nextSig(tokens, i) {
    for (var j = i + 1; j < tokens.length; j++) if (significant(tokens[j])) return j;
    return -1;
  }
  function prevSig(tokens, i) {
    for (var j = i - 1; j >= 0; j--) if (significant(tokens[j])) return j;
    return -1;
  }

  /** Index of the ")" matching the "(" at index open, or -1. */
  function matchParen(tokens, open) {
    var depth = 0;
    for (var j = open; j < tokens.length; j++) {
      var t = tokens[j];
      if (t.type !== 'punct') continue;
      if (t.text === '(' || t.text === '[' || t.text === '{') depth++;
      else if (t.text === ')' || t.text === ']' || t.text === '}') {
        depth--;
        if (depth === 0) return t.text === ')' ? j : -1;
      }
    }
    return -1;
  }

  /** Indexes of ";" directly inside the parens (open, close). */
  function topSemicolons(tokens, open, close) {
    var out = [];
    var depth = 0;
    for (var j = open + 1; j < close; j++) {
      var t = tokens[j];
      if (t.type !== 'punct') continue;
      if (t.text === '(' || t.text === '[' || t.text === '{') depth++;
      else if (t.text === ')' || t.text === ']' || t.text === '}') depth--;
      else if (t.text === ';' && depth === 0) out.push(j);
    }
    return out;
  }

  function transform(code) {
    var tokens = tokenize(String(code));
    var insertAfter = {}; // token index -> text to insert after it
    var loops = 0;
    var ok = true;
    function add(i, text) { insertAfter[i] = (insertAfter[i] || '') + text; }

    for (var i = 0; i < tokens.length; i++) {
      var t = tokens[i];
      if (t.type !== 'word' || (t.text !== 'while' && t.text !== 'for')) continue;
      var before = prevSig(tokens, i);
      if (before >= 0 && tokens[before].text === '.') continue; // obj.for / obj.while
      var open = nextSig(tokens, i);
      if (t.text === 'for' && open >= 0 && tokens[open].text === 'await') open = nextSig(tokens, open);
      if (open < 0 || tokens[open].text !== '(') continue;
      var close = matchParen(tokens, open);
      if (close < 0) { ok = false; continue; }
      if (t.text === 'while') {
        add(open, '__guard(), ');
        loops++;
        continue;
      }
      var semis = topSemicolons(tokens, open, close);
      if (semis.length === 2) {
        var empty = true;
        for (var j = semis[0] + 1; j < semis[1]; j++) if (significant(tokens[j])) empty = false;
        add(semis[0], empty ? ' __guard(), true' : ' __guard(),');
        loops++;
      } else if (semis.length === 0) {
        // for...of / for...in: guard at the start of a block body (finite collections otherwise).
        var body = nextSig(tokens, close);
        if (body >= 0 && tokens[body].text === '{') {
          add(body, ' __guard();');
          loops++;
        }
      } else {
        ok = false;
      }
    }
    var out = '';
    for (var k = 0; k < tokens.length; k++) {
      out += tokens[k].text;
      if (insertAfter[k]) out += insertAfter[k];
    }
    return { code: out, loops: loops, ok: ok };
  }

  var MESSAGE = '実行時間の上限を超えました。無限ループになっていないか確認してください。';

  function createGuard(options) {
    options = options || {};
    var maxIterations = options.maxIterations || 1000000;
    var maxMs = options.maxMs || 1000;
    var now = options.now || function () { return Date.now(); };
    var start = now();
    var count = 0;
    var tripped = false;
    return function __guard() {
      count++;
      // Checking the clock is slower than counting: do it every 1000 iterations.
      if (tripped || count > maxIterations || (count % 1000 === 0 && now() - start > maxMs)) {
        tripped = true;
        throw new RangeError(MESSAGE);
      }
    };
  }

  return { transform: transform, createGuard: createGuard, tokenize: tokenize, MESSAGE: MESSAGE };
});
