// Builds the site GitHub Pages serves: copies the page, manifest and icons
// into _site/ and writes sw.js, the offline service worker, beside them.
//
//   node scripts/build-pages.mjs
//
// The worker's version is a hash of every file, so each deploy that changes
// anything installs a fresh offline copy. No dependencies; Node 18 or later.

import { createHash } from "node:crypto";
import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const out = join(root, "_site");
const SITE_FILES = ["index.html", "manifest.webmanifest", "favicon.svg", "icons"];

rmSync(out, { recursive: true, force: true });
mkdirSync(out);
for (const item of SITE_FILES) cpSync(join(root, item), join(out, item), { recursive: true });
// GitHub Pages would otherwise run the files through Jekyll.
writeFileSync(join(out, ".nojekyll"), "");

function listFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? listFiles(full) : [full];
  });
}

const files = listFiles(out)
  .map((full) => relative(out, full).split(sep).join("/"))
  .filter((file) => !file.startsWith("."))
  .sort();

const hash = createHash("sha256");
for (const file of files) {
  hash.update(file);
  hash.update(readFileSync(join(out, file)));
}
const version = hash.digest("hex").slice(0, 12);

// The page is cached under "./", the URL people install and open.
const precache = files.map((file) => (file === "index.html" ? "./" : file));

let worker = readFileSync(join(root, "scripts", "sw-template.js"), "utf8");
for (const [token, value] of [
  ['"__SW_VERSION__"', JSON.stringify(version)],
  ["= __SW_PRECACHE__;", `= ${JSON.stringify(precache)};`],
]) {
  if (!worker.includes(token)) throw new Error(`sw-template.js is missing ${token}`);
  worker = worker.replace(token, value);
}
writeFileSync(join(out, "sw.js"), worker);

console.log(`Built _site/ with ${files.length} files; sw.js version ${version}`);
