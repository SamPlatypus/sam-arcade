// Renders icons/icon.svg into the PNG sizes the manifest and iOS need.
// Usage: node tools/make-icons.mjs   (needs Playwright + Chromium)
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const svg = readFileSync(join(root, 'icons/icon.svg'), 'utf8');

// Full-bleed variant: square corners (the OS applies its own mask).
const fullBleed = svg.replace('rx="112"', 'rx="0"');
// Maskable variant: full-bleed with the artwork shrunk into the 80% safe zone.
const maskable = fullBleed
  .replace(/(<rect[^>]*\/>)/, '$1<g transform="translate(256 256) scale(0.8) translate(-256 -256)">')
  .replace('</svg>', '</g></svg>');

const jobs = [
  { file: 'icon-192.png', size: 192, src: svg },
  { file: 'icon-512.png', size: 512, src: svg },
  { file: 'icon-maskable-512.png', size: 512, src: maskable },
  { file: 'apple-touch-icon.png', size: 180, src: fullBleed },
  { file: 'favicon-32.png', size: 32, src: svg }
];

const browser = await chromium.launch();
const page = await browser.newPage({ deviceScaleFactor: 1 });
for (const job of jobs) {
  await page.setViewportSize({ width: job.size, height: job.size });
  const html = `<!doctype html><html><body style="margin:0;background:transparent">
    <img src="data:image/svg+xml;base64,${Buffer.from(job.src).toString('base64')}" width="${job.size}" height="${job.size}" style="display:block"></body></html>`;
  await page.setContent(html);
  await page.waitForFunction(() => document.images[0].complete);
  const png = await page.screenshot({ omitBackground: true, clip: { x: 0, y: 0, width: job.size, height: job.size } });
  writeFileSync(join(root, 'icons', job.file), png);
  console.log('wrote icons/' + job.file);
}
await browser.close();
