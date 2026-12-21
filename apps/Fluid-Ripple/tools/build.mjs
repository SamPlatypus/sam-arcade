// Builds dist/fluid-ripple.html: the whole app in one self-contained file.
// It opens straight from disk (file://), with no server and no network, which
// makes it easy to copy onto any device or share. The hosted PWA (index.html +
// sw.js) remains the installable version.
// Usage: node tools/build.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(root, p), 'utf8');

let html = read('index.html');

const css = read('css/app.css');
html = html.replace('<link rel="stylesheet" href="css/app.css">', () => `<style>\n${css}</style>`);

const svgIcon = 'data:image/svg+xml;base64,' + Buffer.from(read('icons/icon.svg')).toString('base64');
html = html.replace('<link rel="icon" href="icons/icon.svg" type="image/svg+xml">', `<link rel="icon" href="${svgIcon}" type="image/svg+xml">`);
// Hosting-only links have no meaning for a standalone file.
html = html
  .replace(/\s*<link rel="manifest"[^>]*>/, '')
  .replace(/\s*<link rel="icon" href="icons\/favicon-32\.png"[^>]*>/, '')
  .replace(/\s*<link rel="apple-touch-icon"[^>]*>/, '');

const scripts = [...html.matchAll(/<script src="([^"]+)" defer><\/script>/g)].map((m) => m[1]);
if (!scripts.length) throw new Error('no scripts found to inline');
const bundle = scripts.map((src) => {
  const code = read(src);
  if (/<\/script/i.test(code)) throw new Error(`${src} contains a closing script tag`);
  return `/* ---- ${src} ---- */\n${code}`;
}).join('\n');
html = html.replace(/(\s*<script src="[^"]+" defer><\/script>)+/, () =>
  `\n  <script>window.FR = { singleFile: true };</script>\n  <script>\n${bundle}\n  </script>`);

mkdirSync(join(root, 'dist'), { recursive: true });
writeFileSync(join(root, 'dist/fluid-ripple.html'), html);
console.log(`dist/fluid-ripple.html  ${(Buffer.byteLength(html) / 1024).toFixed(1)} KB  (${scripts.length} scripts inlined)`);
