// Copies TerraBot's notes and search word lists from the Understory app into
// index.html, so the page stays a single file with no build step.
//
// Run from this repository's root, pointing at an Understory checkout
// (it defaults to ../understory-permaculture):
//
//   node --experimental-strip-types scripts/sync-notes.mjs ../understory-permaculture
//
// Only the data block in index.html is replaced; the page's markup, styles
// and script are edited by hand. Needs Node 22.6 or later.

import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const appDir = resolve(process.argv[2] ?? resolve(root, "../understory-permaculture"));
const sourcePath = resolve(appDir, "src/lib/terrabot.ts");
const pagePath = resolve(root, "index.html");

const { knowledge, modulePrompts, starterQuestions } = await import(pathToFileURL(sourcePath).href);

// The stop words and synonym groups are private to the module, so read their literals from the source.
const source = readFileSync(sourcePath, "utf8");
const stopMatch = source.match(/const STOP = new Set\(\s*"([^"]+)"/);
const synonymMatch = source.match(/const SYNONYM_GROUPS: string\[\]\[\] = (\[[\s\S]*?\n\]);/);
if (!stopMatch || !synonymMatch) throw new Error(`Could not find STOP or SYNONYM_GROUPS in ${sourcePath}`);
const stopWords = stopMatch[1].split(" ");
const synonymGroups = JSON.parse(synonymMatch[1].replace(/\/\*[\s\S]*?\*\//g, "").replace(/,(\s*\])/g, "$1"));

const data = { knowledge, modulePrompts, starterQuestions, stopWords, synonymGroups };
// Escape "<" so no note can close the script tag early.
const json = JSON.stringify(data, null, 1).replace(/</g, "\\u003c");

const page = readFileSync(pagePath, "utf8");
const pattern = /(<script id="terrabot-data" type="application\/json">\n)[\s\S]*?(\n<\/script>)/;
if (!pattern.test(page)) throw new Error("Could not find the terrabot-data block in index.html");
writeFileSync(pagePath, page.replace(pattern, (_, open, close) => `${open}${json}${close}`));

console.log(`Wrote ${knowledge.length} notes to index.html`);
