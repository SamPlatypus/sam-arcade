#!/usr/bin/env node
// Render the PNG app icons from icons/icon.svg (needs Playwright + Chromium).

import { readFileSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

// CommonJS require honours NODE_PATH / global installs, unlike ESM import.
const { chromium } = createRequire(import.meta.url)('playwright');

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const svg = readFileSync(join(root, 'icons/icon.svg'), 'utf8');
const inner = svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');

const targets = [
  { file: 'icon-192.png', size: 192, pad: 0, round: true },
  { file: 'icon-512.png', size: 512, pad: 0, round: true },
  { file: 'apple-touch-icon.png', size: 180, pad: 0, round: false },
  { file: 'icon-maskable-512.png', size: 512, pad: 0.2, round: false },
];

const browser = await chromium.launch();
const page = await browser.newPage({ deviceScaleFactor: 1 });
for (const t of targets) {
  // Maskable / Apple icons are full-bleed squares; content sits in the safe zone.
  const body = t.round
    ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="${t.size}" height="${t.size}">${inner}</svg>`
    : `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-32 * t.pad} ${-32 * t.pad} ${32 * (1 + 2 * t.pad)} ${32 * (1 + 2 * t.pad)}" width="${t.size}" height="${t.size}"><rect x="-50" y="-50" width="200" height="200" fill="#257de0"/>${inner.replace(/<rect[^>]*\/>/, '')}</svg>`;
  await page.setViewportSize({ width: t.size, height: t.size });
  await page.setContent(`<html><body style="margin:0;background:transparent">${body}</body></html>`);
  await page.locator('svg').screenshot({ path: join(root, 'icons', t.file), omitBackground: true });
  console.log('icons/' + t.file);
}
await browser.close();
