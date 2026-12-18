// Registry of JavaScript syntax features that lessons introduce, with detectors.
// Detection runs on code with comments and string contents removed (see stripCode),
// except `template-literal`, which looks for backticks before strings are removed.

export const FEATURES = [
  { id: 'console-log', label: 'console.log', re: /\bconsole\.log\b/ },
  { id: 'let', label: 'let', re: /\blet\b/ },
  { id: 'const', label: 'const', re: /\bconst\b/ },
  { id: 'template-literal', label: 'テンプレートリテラル', raw: true, re: /`/ },
  { id: 'function', label: 'function 宣言', re: /\bfunction\b/ },
  { id: 'return', label: 'return', re: /\breturn\b/ },
  { id: 'if-else', label: 'if / else', re: /\bif\s*\(|\belse\b/ },
  { id: 'strict-equality', label: '=== / !==', re: /[=!]==/ },
  { id: 'logical-operators', label: '&& / || / !（論理演算子）', re: /&&|\|\||!(?!=)/ },
  { id: 'for', label: 'for 文', re: /\bfor\s*\(\s*(let|var|;)/ },
  { id: 'increment', label: '++ / += などの複合代入', re: /\+\+|--|[+\-*/%]=(?!=)/ },
  { id: 'array-push', label: 'push', re: /\.push\s*\(/ },
  { id: 'array-pop-shift', label: 'pop / shift（配列から取り出す）', re: /\.(pop|shift)\s*\(/ },
  { id: 'length', label: 'length', re: /\.length\b/ },
  { id: 'for-of', label: 'for...of', re: /\bfor\s*\(\s*(const|let)\s+\w+\s+of\b/ },
  { id: 'string-methods', label: '文字列メソッド（trim / split / slice / includes / toUpperCase / toLowerCase）', re: /\.(trim|split|slice|includes|toUpperCase|toLowerCase)\s*\(/ },
  { id: 'arrow-function', label: 'アロー関数', re: /=>/ },
  { id: 'array-hof', label: 'map / filter / reduce', re: /\.(map|filter|reduce)\s*\(/ },
  { id: 'while', label: 'while 文', re: /\bwhile\s*\(/ },
  { id: 'break-continue', label: 'break / continue', re: /\b(break|continue)\b/ },
  { id: 'number-conversion', label: 'Number() / Number.isInteger', re: /\bNumber\s*[.(]/ },
  { id: 'throw', label: 'throw / new Error', re: /\bthrow\b|\bnew\s+Error\b/ },
  { id: 'try-catch', label: 'try...catch', re: /\btry\s*\{|\bcatch\b/ },
  { id: 'math', label: 'Math オブジェクト', re: /\bMath\./ },
  { id: 'to-fixed', label: 'toFixed', re: /\.toFixed\s*\(/ },
  { id: 'default-parameters', label: 'デフォルト引数', re: /\bfunction\b[^(]*\([^)]*\w\s*=[^=>]/ },
  // Not taught in any lesson yet: using these is always reported until a lesson introduces them.
  { id: 'array-search', label: 'some / every / find / findIndex / indexOf', re: /\.(some|every|find|findIndex|indexOf)\s*\(/ },
  { id: 'for-each', label: 'forEach', re: /\.forEach\s*\(/ },
  { id: 'array-sort', label: 'sort（比較関数）', re: /\.sort\s*\(/ },
  { id: 'object-entries', label: 'Object.keys / values / entries', re: /\bObject\.(keys|values|entries)\s*\(/ },
  { id: 'spread', label: 'スプレッド構文 / 残余引数（...）', re: /\.\.\.(?=[\w[{(])/ },
  { id: 'destructuring', label: '分割代入', re: /\b(const|let|var)\s*[[{]|\bfunction\s*\w*\s*\(\s*[[{]|\(\s*[[{][^()]*[\]}]\s*\)\s*=>/ },
  { id: 'class', label: 'class', re: /\bclass\s+\w/ },
  { id: 'class-extends', label: 'extends / super（クラスの継承）', re: /\bclass\s+\w+\s+extends\b|\bsuper\s*[(.]/ },
  { id: 'class-accessor', label: 'get / set（ゲッター・セッター）', re: /^\s*(get|set)\s+[A-Za-z_$][\w$]*\s*\(/m },
  { id: 'class-static', label: 'static（クラスのメソッド・プロパティ）', re: /^\s*static\s+[A-Za-z_$]/m },
  { id: 'iterator-protocol', label: 'Symbol.iterator（イテレータの仕組み）', re: /\bSymbol\.iterator\b/ },
  { id: 'generator', label: 'ジェネレータ（function* / yield）', re: /\bfunction\s*\*|\byield\b/ },
  { id: 'array-create', label: 'Array.from / fill / flat（配列の作り方）', re: /\bArray\.from\s*\(|\.(fill|flat)\s*\(/ },
  { id: 'bitwise', label: 'ビット演算（<< / >> / & / |）', re: /<<|>>|(^|[^&])&(?![&=])|(^|[^|])\|(?![|=])/m },
  { id: 'async-iteration', label: 'for await...of / 非同期ジェネレータ（async function*）', re: /\bfor\s+await\b|\basync\s+function\s*\*|\basync\s*\*/ },
  { id: 'string-pad', label: 'padStart / padEnd / repeat（文字列の整形）', re: /\.(padStart|padEnd|repeat)\s*\(/ },
  { id: 'try-finally', label: 'finally', re: /\bfinally\s*\{/ },
  { id: 'instanceof', label: 'instanceof', re: /\binstanceof\b/ },
  { id: 'map-set', label: 'Map / Set', re: /\bnew\s+(Map|Set)\b/ },
  { id: 'json', label: 'JSON.stringify / JSON.parse', re: /\bJSON\.(stringify|parse)\s*\(/ },
  // A regex literal: `/.../flags` right after an operator, bracket or `return` (so `a / b` is not taken), or new RegExp.
  { id: 'regex', label: '正規表現', re: /(?:^|[=(,:!&|?{};[]|\breturn)\s*\/(?![*\/\s])(?:\\.|\[(?:\\.|[^\]\n])*\]|[^\/\n\\[])+\/[dgimsuy]*|\bnew\s+RegExp\b/m },
  { id: 'async', label: 'async / await / Promise', re: /\b(async|await|Promise)\b/ },
  { id: 'optional-chaining', label: '?. / ??', re: /\?\.|\?\?/ },
  { id: 'ternary', label: '条件演算子（a ? b : c）', re: /(^|[^?])\?(?![.?])/ },
  { id: 'module-export', label: 'export（モジュール）', re: /\bexport\s+(default\b|function\b|async\b|class\b|const\b|let\b|var\b|\{)/ },
  { id: 'module-import', label: 'import（モジュール）', re: /\bimport\s*(\{|\*|[A-Za-z_$][\w$]*\s*(,|from\b))/ },
  { id: 'dom-query', label: 'document.querySelector など（要素の取得）', re: /\bdocument\.(querySelector|querySelectorAll|getElementById)\b/ },
  { id: 'dom-text', label: 'textContent', re: /\.textContent\b/ },
  { id: 'dom-class', label: 'classList', re: /\.classList\b/ },
  { id: 'dom-event', label: 'addEventListener（イベント）', re: /\.addEventListener\s*\(/ },
  { id: 'dom-create', label: 'createElement / appendChild（要素の作成と追加）', re: /\bdocument\.createElement\b|\.appendChild\s*\(/ },
  { id: 'dom-prevent-default', label: 'preventDefault（既定の動作を止める）', re: /\.preventDefault\s*\(/ },
  { id: 'dom-attr', label: '属性の読み書き（hidden・setAttribute・dataset）', re: /\.(setAttribute|getAttribute)\s*\(|\.dataset\b|\.hidden\b/ },
  { id: 'dom-remove', label: 'remove()（要素の削除）', re: /\.remove\s*\(\s*\)/ },
  { id: 'interval', label: 'setInterval / clearInterval（くり返しのタイマー）', re: /\b(setInterval|clearInterval)\s*\(/ },
  { id: 'var', label: 'var', re: /\bvar\b/ },
  { id: 'loose-equality', label: '== / !=（=== を使う）', re: /[^=!<>]==(?!=)|!=(?!=)/ }
];

export const FEATURE_IDS = new Set(FEATURES.map((f) => f.id));

/** Remove comments and the contents of string/template literals (keeps the quote characters). */
export function stripCode(code) {
  let out = '';
  let i = 0;
  const s = String(code);
  while (i < s.length) {
    const c = s[i];
    const n = s[i + 1];
    if (c === '/' && n === '/') {
      while (i < s.length && s[i] !== '\n') i++;
    } else if (c === '/' && n === '*') {
      i += 2;
      while (i < s.length && !(s[i] === '*' && s[i + 1] === '/')) i++;
      i += 2;
    } else if (c === '"' || c === "'" || c === '`') {
      out += c;
      i++;
      while (i < s.length && s[i] !== c) {
        if (s[i] === '\\') i++;
        else if (c === '`' && s[i] === '$' && s[i + 1] === '{') {
          // keep template expressions: they are code
          let depth = 0;
          i++;
          while (i < s.length) {
            if (s[i] === '{') depth++;
            else if (s[i] === '}' && --depth === 0) break;
            out += s[i];
            i++;
          }
          out += ' ';
        } else if (c !== '`' && s[i] === '\n') break;
        i++;
      }
      out += c;
      i++;
    } else {
      out += c;
      i++;
    }
  }
  return out;
}

/** Feature ids used by a piece of code. */
export function detectFeatures(code) {
  const raw = String(code).replace(/\/\/[^\n]*/g, '');
  const stripped = stripCode(code);
  return FEATURES.filter((f) => f.re.test(f.raw ? raw : stripped)).map((f) => f.id);
}

/** ```js fenced blocks of a markdown document. */
export function codeBlocks(md) {
  const blocks = [];
  const re = /^```\s*(js|javascript)\s*\n([\s\S]*?)^```\s*$/gm;
  let m;
  while ((m = re.exec(String(md || ''))) !== null) blocks.push(m[2]);
  return blocks;
}

export function featureLabel(id) {
  const f = FEATURES.find((x) => x.id === id);
  return f ? f.label : id;
}
