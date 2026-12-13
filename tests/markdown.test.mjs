import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { render, inline } = require('../src/js/markdown.js');

test('headings map to h2-h3 (h1 is the page title)', () => {
  assert.equal(render('# A\n## B\n### C'), '<h2>A</h2>\n<h2>B</h2>\n<h3>C</h3>');
});

test('raw HTML is escaped', () => {
  const html = render('<script>alert(1)</script> <img src=x onerror=alert(1)>');
  assert.ok(!html.includes('<script'));
  assert.ok(!html.includes('<img'));
});

test('code blocks are escaped and not formatted', () => {
  const html = render('```text\nconst a = "<b>" ** 2;\n```');
  assert.equal(html, '<pre><code class="lang-text">const a = &quot;&lt;b&gt;&quot; ** 2;</code></pre>');
});

test('js code blocks are highlighted safely', () => {
  const html = render('```js\nconst a = "<b>"; // <i>\n```');
  assert.equal(html, '<pre><code class="lang-js"><span class="tok-keyword">const</span> a = <span class="tok-string">&quot;&lt;b&gt;&quot;</span>; <span class="tok-comment">// &lt;i&gt;</span></code></pre>');
});

test('inline formatting', () => {
  assert.equal(inline('**太字** と `a < b` と *斜体*'), '<strong>太字</strong> と <code>a &lt; b</code> と <em>斜体</em>');
});

test('only http(s) links are produced', () => {
  assert.match(inline('[x](https://example.com)'), /<a href="https:\/\/example.com"/);
  assert.ok(!inline('[x](javascript:alert(1))').includes('<a'));
});

test('lists and notes', () => {
  assert.equal(render('- a\n- b'), '<ul><li>a</li><li>b</li></ul>');
  assert.equal(render('1. a\n2. b'), '<ol><li>a</li><li>b</li></ol>');
  assert.equal(render('> note'), '<aside class="note">note</aside>');
});

test('paragraph lines are joined', () => {
  assert.equal(render('a\nb\n\nc'), '<p>a b</p>\n<p>c</p>');
});

test('highlighter: tokens inside strings and comments are not re-coloured', async () => {
  const { highlightJs } = require('../src/js/markdown.js');
  assert.equal(highlightJs("'if 1'"), '<span class="tok-string">&#39;if 1&#39;</span>');
  assert.equal(highlightJs('// return 2'), '<span class="tok-comment">// return 2</span>');
  assert.equal(highlightJs('x1 = constant'), 'x1 = constant');
  assert.equal(highlightJs('n >= 3.5'), 'n &gt;= <span class="tok-number">3.5</span>');
});

test('highlighter output never contains unescaped markup from the source', async () => {
  const { highlightJs } = require('../src/js/markdown.js');
  const nasty = '"<script>alert(1)</script>" + `<img src=x onerror=1>` // </span><b>';
  const html = highlightJs(nasty).replace(/<\/?span( class="tok-[a-z]+")?>/g, '');
  assert.ok(!/[<>]/.test(html), html);
});

test('tables: header, rows, inline formatting and escaping', () => {
  const html = render('| 演習 | 書き方 |\n| --- | :---: |\n| 1 | `a < b` と **太字** |\n| 2 | <script>x</script> |');
  assert.match(html, /<table><thead><tr><th scope="col">演習<\/th><th scope="col">書き方<\/th><\/tr><\/thead>/);
  assert.match(html, /<td><code>a &lt; b<\/code> と <strong>太字<\/strong><\/td>/);
  assert.ok(!html.includes('<script>'), 'raw HTML in a cell is escaped');
  assert.equal((html.match(/<tr>/g) || []).length, 3);
});

test('a line with pipes but no separator row stays a paragraph', () => {
  assert.equal(render('| a | b |'), '<p>| a | b |</p>');
});
