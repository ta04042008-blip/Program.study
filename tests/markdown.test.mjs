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
  const html = render('```js\nconst a = "<b>" ** 2;\n```');
  assert.equal(html, '<pre><code class="lang-js">const a = &quot;&lt;b&gt;&quot; ** 2;</code></pre>');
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
