// Web App Manifest: required fields, icons exist with the declared sizes, every page links it.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const SRC = new URL('../src/', import.meta.url).pathname;
const manifest = JSON.parse(fs.readFileSync(path.join(SRC, 'manifest.webmanifest'), 'utf8'));

function pngSize(file) {
  const b = fs.readFileSync(file);
  assert.equal(b.toString('latin1', 1, 4), 'PNG', `${file} is not a PNG`);
  return `${b.readUInt32BE(16)}x${b.readUInt32BE(20)}`;
}

test('manifest has the fields needed to install the app', () => {
  for (const f of ['name', 'short_name', 'start_url', 'scope', 'display', 'theme_color', 'background_color', 'lang']) {
    assert.ok(manifest[f], `manifest.${f} is missing`);
  }
  assert.equal(manifest.lang, 'ja');
  assert.ok(!manifest.start_url.startsWith('/'), 'start_url must be relative (the site is served from a sub-path on GitHub Pages)');
  const sizes = manifest.icons.filter((i) => i.type === 'image/png' && i.purpose !== 'maskable').map((i) => i.sizes);
  assert.ok(sizes.includes('192x192') && sizes.includes('512x512'), 'PNG icons of 192 and 512 px are required');
  assert.ok(manifest.icons.some((i) => i.purpose === 'maskable'), 'a maskable icon is provided');
});

test('every icon file exists and PNG sizes match the manifest', () => {
  for (const icon of manifest.icons) {
    const file = path.join(SRC, icon.src);
    assert.ok(fs.existsSync(file), `${icon.src} does not exist`);
    if (icon.type === 'image/png') assert.equal(pngSize(file), icon.sizes, icon.src);
  }
});

test('every page links the manifest, icon and theme color', () => {
  for (const f of fs.readdirSync(SRC).filter((n) => n.endsWith('.html') && n !== 'sandbox.html')) {
    const html = fs.readFileSync(path.join(SRC, f), 'utf8');
    assert.ok(html.includes('<link rel="manifest" href="manifest.webmanifest">'), `${f}: manifest link`);
    assert.ok(html.includes('<link rel="icon" href="icons/icon.svg"'), `${f}: icon link`);
    assert.ok(html.includes(`<meta name="theme-color" content="${manifest.theme_color}">`), `${f}: theme-color matches the manifest`);
  }
});

test('the DOM sandbox keeps its isolation settings', () => {
  const html = fs.readFileSync(path.join(SRC, 'sandbox.html'), 'utf8');
  const csp = (html.match(/Content-Security-Policy" content="([^"]+)"/) || [])[1] || '';
  assert.match(csp, /default-src 'none'/);
  assert.match(csp, /form-action 'none'/);
  assert.doesNotMatch(csp, /connect-src[^;]*(\*|https?:)/, 'the inner frame must not reach other hosts');
  // The learner's code runs in the inner frame built by sandbox-host.js: scripts and forms only (no allow-same-origin).
  const host = fs.readFileSync(path.join(SRC, 'js', 'sandbox-host.js'), 'utf8');
  const attrs = [...host.matchAll(/setAttribute\('sandbox', '([^']+)'\)/g)].map((m) => m[1]);
  assert.equal(attrs.length, 1);
  assert.deepEqual(attrs[0].split(' ').sort(), ['allow-forms', 'allow-scripts']);
});
