// WCAG 2.x contrast checks for the colour pairs the UI actually uses, in light and dark themes.
// Colours are read from src/css/style.css so a palette change cannot silently break contrast.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const css = fs.readFileSync(new URL('../src/css/style.css', import.meta.url), 'utf8');

function vars(block) {
  const out = {};
  for (const m of block.matchAll(/--([\w-]+):\s*(#[0-9a-fA-F]{3,6})\s*;/g)) out[m[1]] = m[2];
  return out;
}
const light = vars(css.slice(css.indexOf(':root {'), css.indexOf('}', css.indexOf(':root {'))));
const darkStart = css.indexOf('{', css.indexOf(':root:not([data-theme="light"])'));
const dark = { ...light, ...vars(css.slice(darkStart, css.indexOf('}', darkStart))) };
// The learner's own choice (<html data-theme="dark">) must use exactly the same colours as the OS dark mode.
const chosenStart = css.indexOf('{', css.indexOf(':root[data-theme="dark"] {'));
const chosenDark = { ...light, ...vars(css.slice(chosenStart, css.indexOf('}', chosenStart))) };
const gutter = (css.match(/\.gutter \{[^}]*?color:\s*(#[0-9a-fA-F]{6})/) || [])[1];

function lum(hex) {
  let h = hex.slice(1);
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export function contrast(a, b) {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}

// [foreground, background, where it is used]
const PAIRS = [
  ['text', 'bg', 'body text'],
  ['text', 'surface', 'cards / panels'],
  ['text', 'code-bg', 'inline code, notes'],
  ['muted', 'bg', 'secondary text'],
  ['muted', 'surface', 'secondary text on cards'],
  ['muted', 'code-bg', 'badges'],
  ['accent', 'bg', 'links'],
  ['accent', 'surface', 'links on cards, selected tab'],
  ['accent-text', 'accent', 'primary buttons'],
  ['pass', 'surface', 'passed tests'],
  ['pass', 'bg', 'success messages'],
  ['fail', 'surface', 'failed tests, errors'],
  ['fail', 'bg', 'error messages'],
  ['editor-text', 'editor-bg', 'code editor, console'],
  ['syn-keyword', 'code-bg', 'highlighted keywords'],
  ['syn-string', 'code-bg', 'highlighted strings'],
  ['syn-number', 'code-bg', 'highlighted numbers'],
  ['syn-comment', 'code-bg', 'highlighted comments'],
  ['text', 'mark-bg', 'search match highlight']
];

test('no hard-coded white text on the pass colour', () => {
  assert.ok(!/background:\s*var\(--pass\);\s*color:\s*#fff/.test(css));
});

test('palette was parsed', () => {
  for (const k of ['text', 'bg', 'surface', 'muted', 'accent', 'pass', 'fail']) {
    assert.ok(light[k] && dark[k], `missing --${k}`);
  }
  assert.ok(gutter, 'gutter colour not found');
});

for (const [name, theme] of [['light', light], ['dark', dark]]) {
  for (const [fg, bg, where] of PAIRS) {
    test(`${name}: --${fg} on --${bg} (${where}) ≥ 4.5:1`, () => {
      const ratio = contrast(theme[fg], theme[bg]);
      assert.ok(ratio >= 4.5, `${theme[fg]} on ${theme[bg]} = ${ratio.toFixed(2)}:1`);
    });
  }
  test(`${name}: line numbers on editor ≥ 4.5:1`, () => {
    const ratio = contrast(gutter, theme['editor-bg']);
    assert.ok(ratio >= 4.5, `${gutter} on ${theme['editor-bg']} = ${ratio.toFixed(2)}:1`);
  });
  test(`${name}: --on-pass on --pass (completed badge) ≥ 4.5:1`, () => {
    const ratio = contrast(theme['on-pass'], theme.pass);
    assert.ok(ratio >= 4.5, `${theme['on-pass']} on ${theme.pass} = ${ratio.toFixed(2)}:1`);
  });
}

// Hard-coded colours outside the palette: the file tabs (style.css) and the DOM exercise pages (sandbox.css).
test('file tabs and DOM sandbox pages: hard-coded colours ≥ 4.5:1', () => {
  assert.ok(/\.file-tab\[aria-selected="true"\] \{[^}]*background: #1e2433; color: #ffffff/.test(css), 'selected file tab colours changed: update this test');
  assert.ok(contrast('#ffffff', '#1e2433') >= 4.5);
  const sandbox = fs.readFileSync(new URL('../src/css/sandbox.css', import.meta.url), 'utf8');
  const pairs = [['#1d2433', '#ffffff'], ['#1d2433', '#e5e7eb'], ['#065f46', '#d1fae5'], ['#b45309', '#ffffff'], ['#b91c1c', '#ffffff'], ['#6b7280', '#ffffff']];
  for (const [fg, bg] of pairs) {
    assert.ok(sandbox.includes(fg), `${fg} is no longer used in sandbox.css: update this test`);
    assert.ok(contrast(fg, bg) >= 4.5, `${fg} on ${bg} = ${contrast(fg, bg).toFixed(2)}:1`);
  }
});

test('the dark theme chosen in the settings has the same colours as the OS dark mode', () => {
  assert.ok(darkStart > 0 && chosenStart > 0, 'both dark colour blocks are found');
  assert.notEqual(dark.bg, light.bg, 'the dark block was read');
  assert.deepEqual(chosenDark, dark);
});
