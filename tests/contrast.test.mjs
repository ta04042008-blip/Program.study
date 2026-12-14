import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

// WCAG 2.x contrast of the site's color tokens (src/css/style.css), light and dark themes.
const CSS = fs.readFileSync(new URL('../src/css/style.css', import.meta.url), 'utf8');

function tokens(block) {
  const out = {};
  for (const m of block.matchAll(/--([\w-]+):\s*(#[0-9a-fA-F]{6})\s*;/g)) out[m[1]] = m[2];
  return out;
}
const light = tokens(CSS.slice(CSS.indexOf(':root'), CSS.indexOf('}', CSS.indexOf(':root'))));
const darkStart = CSS.indexOf('@media (prefers-color-scheme: dark)');
const dark = { ...light, ...tokens(CSS.slice(darkStart, CSS.indexOf('}', CSS.indexOf(':root', darkStart)))) };

function luminance(hex) {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
export function contrast(a, b) {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}

// [foreground, background] pairs that appear as text in the UI (normal-size text: 4.5:1).
const PAIRS = [
  ['text', 'bg'], ['text', 'surface'], ['text', 'code-bg'], ['text', 'mark-bg'],
  ['muted', 'bg'], ['muted', 'surface'], ['muted', 'code-bg'],
  ['accent', 'bg'], ['accent', 'surface'], ['accent-text', 'accent'],
  ['pass', 'surface'], ['pass', 'bg'], ['fail', 'surface'], ['fail', 'bg'], ['on-pass', 'pass'],
  ['syn-keyword', 'code-bg'], ['syn-string', 'code-bg'], ['syn-number', 'code-bg'], ['syn-comment', 'code-bg'],
  ['editor-text', 'editor-bg']
];

test('both palettes are read from style.css', () => {
  assert.equal(light.text, '#1d2330');
  assert.notEqual(dark.text, light.text, 'dark theme values were not read');
  assert.ok(Object.keys(light).length >= 15);
});

test('contrast helper matches known values', () => {
  assert.equal(Math.round(contrast('#000000', '#ffffff') * 10) / 10, 21);
  assert.equal(Math.round(contrast('#777777', '#ffffff') * 100) / 100, 4.48);
});

for (const [name, theme] of [['light', light], ['dark', dark]]) {
  test(`text colors meet WCAG AA (4.5:1) in the ${name} theme`, () => {
    const low = [];
    for (const [fg, bg] of PAIRS) {
      assert.ok(theme[fg] && theme[bg], `token --${fg} / --${bg} not found`);
      const r = contrast(theme[fg], theme[bg]);
      if (r < 4.5) low.push(`--${fg} on --${bg}: ${r.toFixed(2)}`);
    }
    assert.deepEqual(low, []);
  });
}

test('hard-coded colors of the file tabs and the DOM sandbox pages meet AA', () => {
  assert.ok(contrast('#ffffff', '#1e2433') >= 4.5);
  const sandbox = fs.readFileSync(new URL('../src/css/sandbox.css', import.meta.url), 'utf8');
  const pairs = [['#1d2433', '#ffffff'], ['#1d2433', '#e5e7eb'], ['#065f46', '#d1fae5'], ['#b45309', '#ffffff'], ['#b91c1c', '#ffffff'], ['#6b7280', '#ffffff']];
  for (const [fg, bg] of pairs) {
    assert.ok(sandbox.includes(fg), `${fg} is still used in sandbox.css`);
    assert.ok(contrast(fg, bg) >= 4.5, `${fg} on ${bg}: ${contrast(fg, bg).toFixed(2)}`);
  }
});
