// Text for the site search index (dist/data/search.json).
// Prose stays as plain text; fenced code blocks are left out and only the names used in them
// (identifiers such as `padStart` or `Math.floor`) are kept as keywords, so the index stays small
// while a search for a function or method name still finds the lesson.

const FENCE = /^```[^\n]*\n([\s\S]*?)^```[ \t]*$/gm;

const KEYWORDS = new Set(('break case catch class const continue default delete do else export extends false finally for ' +
  'function if import in instanceof let new null of return static super switch this throw true try typeof undefined ' +
  'var void while yield async await get set from').split(' '));

/** Markdown → plain text (code blocks removed). */
export function plainText(md) {
  return String(md || '')
    .replace(FENCE, ' ')
    .replace(/^```.*$/gm, '')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^>\s?/gm, '')
    .replace(/^\s*([-*]|\d+\.)\s+/gm, '')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Names used in the fenced code blocks of a Markdown text, in first-use order, without JS keywords. */
export function codeNames(md) {
  const names = [];
  const seen = new Set();
  for (const m of String(md || '').matchAll(FENCE)) {
    // Drop string and comment contents so words inside them are not taken as names.
    const code = m[1]
      .replace(/\/\/[^\n]*/g, ' ')
      .replace(/"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\.|[^`\\])*`/g, ' ');
    for (const n of code.match(/[A-Za-z_$][\w$]*(?:\.[A-Za-z_$][\w$]*)*/g) || []) {
      if (n.length < 2 || KEYWORDS.has(n) || seen.has(n)) continue;
      seen.add(n);
      names.push(n);
    }
  }
  return names;
}

/** { text, keywords } for one lesson: its prose, plus the code names that the prose does not already contain. */
export function lessonSearchText(md) {
  const text = plainText(md);
  const lower = text.toLowerCase();
  const keywords = codeNames(md).filter((n) => !lower.includes(n.toLowerCase()));
  return { text, keywords: keywords.join(' ') };
}
