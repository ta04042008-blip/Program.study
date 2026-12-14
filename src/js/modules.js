/*
 * Pseudo modules for exercises with several files (docs/design-modules.md).
 * bundle(files, entry) turns import / export into one plain script:
 *
 *   __modules["math.js"] = (function () { "use strict"; function add() {...} return { add: add }; })();
 *   const { add } = __modules["math.js"];   // in the entry file, which stays at the top level
 *
 * The entry file stays at the top level so the exercise's tests can see its names.
 * Supported: export function / async function / class / const / let / var, export { a, b as c },
 * export default <expr | function | class>, import { a, b as c } / import x / import * as ns / import x, { a }.
 * Only "./<file>.js" specifiers of the same exercise are allowed. Errors are Japanese messages.
 *
 * files: [{ name: "math.js", code: "..." }, ...]  ->  { ok: true, code } | { ok: false, error }
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.PSModules = factory();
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

  function ModuleError(message) { this.message = message; }

  function significant(t) { return t.type !== 'space' && t.type !== 'comment'; }
  function nextSig(tokens, i) {
    for (var j = i + 1; j < tokens.length; j++) if (significant(tokens[j])) return j;
    return -1;
  }
  function prevSig(tokens, i) {
    for (var j = i - 1; j >= 0; j--) if (significant(tokens[j])) return j;
    return -1;
  }
  function isOpen(t) { return t.type === 'punct' && (t.text === '(' || t.text === '[' || t.text === '{'); }
  function isClose(t) { return t.type === 'punct' && (t.text === ')' || t.text === ']' || t.text === '}'); }

  // Tokens after which a line break does not end a statement.
  var CONTINUES = /^[,=+\-*\/%&|^!~?:<>.(\[{]$/;

  /** Index of the last token of the statement starting at i (top level of that statement). */
  function statementEnd(tokens, i) {
    var depth = 0;
    for (var j = i; j < tokens.length; j++) {
      var t = tokens[j];
      if (isOpen(t)) depth++;
      else if (isClose(t)) depth--;
      else if (depth === 0 && t.type === 'punct' && t.text === ';') return j;
      else if (depth === 0 && t.type === 'space' && t.text.indexOf('\n') !== -1 && j > i) {
        var p = prevSig(tokens, j);
        var n = nextSig(tokens, j);
        if (n === -1) return p;
        var pt = tokens[p];
        var nt = tokens[n];
        var prevContinues = pt.type === 'punct' && CONTINUES.test(pt.text);
        var nextContinues = nt.type === 'punct' && /^[,=+*\/%&|^?:<>.)\]}]$/.test(nt.text);
        if (!prevContinues && !nextContinues) return p;
      }
    }
    return tokens.length - 1;
  }

  /** Index of the "}" closing the "{" at open. */
  function matchBrace(tokens, open) {
    var depth = 0;
    for (var j = open; j < tokens.length; j++) {
      if (isOpen(tokens[j])) depth++;
      else if (isClose(tokens[j])) {
        depth--;
        if (depth === 0) return j;
      }
    }
    return -1;
  }

  function specifier(file, tok) {
    if (!tok || tok.type !== 'string') throw new ModuleError(file + '：import の from のあとには "./ファイル名.js" を書きます。');
    var s = tok.text.slice(1, -1);
    var m = /^\.\/([\w\-.]+\.js)$/.exec(s);
    if (!m) throw new ModuleError(file + '：「' + s + '」は読み込めません。この演習で使えるのは "./math.js" のように同じ演習のファイルだけです。');
    return m[1];
  }

  /** Parses "{ a, b as c }" starting at the "{" index. Returns { pairs: [[imported/local, exported/local]], end }. */
  function braceList(file, tokens, open) {
    var close = matchBrace(tokens, open);
    if (close === -1) throw new ModuleError(file + '：{ } の対応がとれていません。');
    var pairs = [];
    var j = nextSig(tokens, open);
    while (j !== -1 && j < close) {
      var a = tokens[j];
      if (a.type !== 'word') throw new ModuleError(file + '：{ } の中には名前を , で区切って書きます。');
      var k = nextSig(tokens, j);
      var b = a.text;
      if (tokens[k].type === 'word' && tokens[k].text === 'as') {
        var c = nextSig(tokens, k);
        if (tokens[c].type !== 'word') throw new ModuleError(file + '：as のあとには名前を書きます。');
        b = tokens[c].text;
        k = nextSig(tokens, c);
      }
      pairs.push([a.text, b]);
      if (tokens[k].text === ',') k = nextSig(tokens, k);
      j = k;
    }
    return { pairs: pairs, end: close };
  }

  /** Names declared by "const a = 1, b = [x, y];" (simple identifiers only). */
  function declaredNames(file, tokens, kw, end) {
    var names = [];
    var depth = 0;
    var expectName = true;
    for (var j = nextSig(tokens, kw); j !== -1 && j <= end; j = nextSig(tokens, j)) {
      var t = tokens[j];
      if (expectName) {
        if (t.type !== 'word') throw new ModuleError(file + '：export const { ... } のような分割代入の export には対応していません。名前を 1 つずつ export しましょう。');
        names.push(t.text);
        expectName = false;
        continue;
      }
      if (isOpen(t)) depth++;
      else if (isClose(t)) depth--;
      else if (depth === 0 && t.text === ',') expectName = true;
    }
    return names;
  }

  /**
   * Rewrites one file. Returns { code, imports: [{ from, names: [[imported, local]], def, ns }], exports: { name: local } }.
   */
  function rewrite(file, code) {
    var tokens = tokenize(code);
    var out = []; // replacement text per token index (undefined = keep)
    var imports = [];
    var exports = {};
    var depth = 0;
    // Replaced statements keep their line breaks, so line N of the file stays line N (for error locations).
    function replace(from, to, text) {
      var breaks = '';
      for (var j = from; j <= to; j++) {
        breaks += (tokens[j].text.match(/\n/g) || []).join('');
        out[j] = '';
      }
      out[from] = text + breaks;
    }
    function addExport(name, local) {
      if (Object.prototype.hasOwnProperty.call(exports, name)) throw new ModuleError(file + '：「' + name + '」が 2 回 export されています。');
      exports[name] = local;
    }

    for (var i = 0; i < tokens.length; i++) {
      var t = tokens[i];
      if (isOpen(t)) { depth++; continue; }
      if (isClose(t)) { depth--; continue; }
      if (t.type !== 'word' || (t.text !== 'import' && t.text !== 'export')) continue;
      var n = nextSig(tokens, i);
      var nt = n === -1 ? null : tokens[n];
      if (t.text === 'import') {
        if (nt && nt.type === 'punct' && (nt.text === '(' || nt.text === '.')) continue; // import() / import.meta: left as is
        if (depth !== 0) throw new ModuleError(file + '：import はファイルのいちばん外側（関数や { } の外）に書きます。');
        var end = statementEnd(tokens, i);
        var imp = { names: [], def: null, ns: null, from: null };
        var j = n;
        if (nt.type === 'string') throw new ModuleError(file + '：import "./x.js" だけの書き方には対応していません。import { 名前 } from "./x.js" と書きましょう。');
        if (nt.type === 'word' && nt.text !== 'from') {
          imp.def = nt.text;
          j = nextSig(tokens, j);
          if (tokens[j].text === ',') j = nextSig(tokens, j);
        }
        if (tokens[j].text === '*') {
          var as = nextSig(tokens, j);
          var nsName = nextSig(tokens, as);
          if (tokens[as].text !== 'as' || tokens[nsName].type !== 'word') throw new ModuleError(file + '：import * as 名前 from "./x.js" の形で書きます。');
          imp.ns = tokens[nsName].text;
          j = nextSig(tokens, nsName);
        } else if (tokens[j].text === '{') {
          var list = braceList(file, tokens, j);
          imp.names = list.pairs;
          j = nextSig(tokens, list.end);
        }
        if (!tokens[j] || tokens[j].text !== 'from') throw new ModuleError(file + '：import 文には from "./ファイル名.js" が必要です。');
        imp.from = specifier(file, tokens[nextSig(tokens, j)]);
        var parts = [];
        var mod = '__modules[' + JSON.stringify(imp.from) + ']';
        if (imp.def) parts.push('const ' + imp.def + ' = ' + mod + '.default;');
        if (imp.ns) parts.push('const ' + imp.ns + ' = ' + mod + ';');
        if (imp.names.length) {
          parts.push('const { ' + imp.names.map(function (p) { return p[0] === p[1] ? p[0] : p[0] + ': ' + p[1]; }).join(', ') + ' } = ' + mod + ';');
        }
        imports.push(imp);
        replace(i, end, parts.join(' '));
        i = end;
        continue;
      }
      // export
      if (depth !== 0) throw new ModuleError(file + '：export はファイルのいちばん外側（関数や { } の外）に書きます。');
      if (!nt) throw new ModuleError(file + '：export のあとに何を export するかを書きます。');
      if (nt.text === '{') {
        var el = braceList(file, tokens, n);
        var after = nextSig(tokens, el.end);
        if (after !== -1 && tokens[after].text === 'from') throw new ModuleError(file + '：export { ... } from "./x.js"（読み込んだものをそのまま export する書き方）には対応していません。');
        el.pairs.forEach(function (p) { addExport(p[1], p[0]); });
        var stop = after !== -1 && tokens[after].text === ';' ? after : el.end;
        replace(i, stop, '');
        i = stop;
      } else if (nt.text === 'default') {
        var d = nextSig(tokens, n);
        var dt = tokens[d];
        var isFn = dt.text === 'function' || dt.text === 'class' ||
          (dt.text === 'async' && tokens[nextSig(tokens, d)].text === 'function');
        if (isFn) {
          var nameIdx = nextSig(tokens, dt.text === 'async' ? nextSig(tokens, d) : d);
          if (tokens[nameIdx].text === '*') nameIdx = nextSig(tokens, nameIdx);
          if (tokens[nameIdx].type === 'word' && tokens[nameIdx].text !== 'extends') {
            addExport('default', tokens[nameIdx].text);
            replace(i, d - 1, '');
            continue;
          }
        }
        addExport('default', '__default');
        replace(i, d - 1, 'const __default = ');
      } else if (nt.text === 'function' || nt.text === 'class' || nt.text === 'async') {
        var fi = nt.text === 'async' ? nextSig(tokens, n) : n;
        var ni = nextSig(tokens, fi);
        if (tokens[ni].text === '*') ni = nextSig(tokens, ni);
        if (tokens[ni].type !== 'word') throw new ModuleError(file + '：export する関数やクラスには名前を付けます。');
        addExport(tokens[ni].text, tokens[ni].text);
        replace(i, n - 1, '');
      } else if (nt.text === 'const' || nt.text === 'let' || nt.text === 'var') {
        declaredNames(file, tokens, n, statementEnd(tokens, n)).forEach(function (name) { addExport(name, name); });
        replace(i, n - 1, '');
      } else {
        throw new ModuleError(file + '：export のあとには function・class・const・let・{ } ・default のどれかを書きます。');
      }
    }
    var code2 = tokens.map(function (tok, k) { return out[k] === undefined ? tok.text : out[k]; }).join('');
    return { code: code2, imports: imports, exports: exports };
  }

  function bundle(files, entry) {
    try {
      var byName = {};
      files.forEach(function (f) { byName[f.name] = f; });
      if (!byName[entry]) throw new ModuleError('ファイル ' + entry + ' がありません。');
      var parsed = {};
      var order = [];
      var state = {}; // name -> 'visiting' | 'done'
      (function visit(name, from) {
        if (state[name] === 'done') return;
        if (state[name] === 'visiting') throw new ModuleError(from + ' と ' + name + ' がおたがいを import しています（循環参照）。どちらか一方にまとめましょう。');
        if (!byName[name]) throw new ModuleError(from + '：ファイル ' + name + ' がありません。');
        state[name] = 'visiting';
        parsed[name] = rewrite(name, String(byName[name].code));
        parsed[name].imports.forEach(function (imp) { visit(imp.from, name); });
        state[name] = 'done';
        order.push(name);
      })(entry, entry);

      // Every imported name must be exported by its file.
      order.forEach(function (name) {
        parsed[name].imports.forEach(function (imp) {
          var ex = parsed[imp.from].exports;
          if (imp.def && !Object.prototype.hasOwnProperty.call(ex, 'default')) {
            throw new ModuleError(name + '：' + imp.from + ' には export default がありません。');
          }
          imp.names.forEach(function (p) {
            if (!Object.prototype.hasOwnProperty.call(ex, p[0])) {
              throw new ModuleError(name + '：' + imp.from + ' に ' + p[0] + ' という export はありません。');
            }
          });
        });
      });

      var parts = ['const __modules = {};'];
      var lines = []; // where each file starts in the bundle: [{ name, start (1-based), count }]
      var line = 2; // the next line of the bundle
      function lineCount(text) { return text.split('\n').length; }
      order.forEach(function (name) {
        if (name === entry) return;
        var p = parsed[name];
        var keys = Object.keys(p.exports);
        var obj = '{ ' + keys.map(function (k) { return JSON.stringify(k) + ': ' + p.exports[k]; }).join(', ') + ' }';
        lines.push({ name: name, start: line + 2, count: lineCount(p.code) });
        var chunk = '__modules[' + JSON.stringify(name) + '] = Object.freeze((function () {\n"use strict";\n' + p.code + '\nreturn ' + obj + ';\n})());';
        parts.push(chunk);
        line += lineCount(chunk);
      });
      lines.push({ name: entry, start: line, count: lineCount(parsed[entry].code) });
      parts.push(parsed[entry].code);
      return { ok: true, code: parts.join('\n'), order: order, lines: lines };
    } catch (e) {
      if (e instanceof ModuleError) return { ok: false, error: e.message };
      throw e;
    }
  }

  /** File and line of line n of a bundle (from bundle(...).lines), or null for the glue code. */
  function locate(lines, n) {
    for (var i = 0; i < (lines || []).length; i++) {
      var f = lines[i];
      if (n >= f.start && n < f.start + f.count) return { name: f.name, line: n - f.start + 1 };
    }
    return null;
  }

  return { bundle: bundle, rewrite: rewrite, locate: locate };
});
