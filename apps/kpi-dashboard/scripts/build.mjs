#!/usr/bin/env node
// Zero-dependency build:
//  1. Stamps sw.js with a content hash + the list of files to precache.
//  2. Bundles the ES modules + CSS into dist/studio-kpis.html — one file that
//     opens straight from disk (file://), attachable, fully offline.

import { readFileSync, writeFileSync, readdirSync, statSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, dirname, relative, resolve, posix } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const rel = (p) => relative(root, p).split('\\').join('/');

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

// ---------------------------------------------------------------- 1. sw.js --
const assets = [
  'index.html', 'manifest.webmanifest',
  ...walk(join(root, 'icons')).map(rel),
  ...walk(join(root, 'src')).map(rel).filter((p) => /\.(js|css)$/.test(p)),
].sort();
const hash = createHash('sha256');
for (const a of assets) hash.update(a).update(readFileSync(join(root, a)));
const version = hash.digest('hex').slice(0, 10);
const swPath = join(root, 'sw.js');
const sw = readFileSync(swPath, 'utf8');
const block = `/* build:start */\nconst VERSION = '${version}';\nconst ASSETS = [\n  './',\n${assets.map((a) => `  './${a}',`).join('\n')}\n];\n/* build:end */`;
const nextSw = sw.replace(/\/\* build:start \*\/[\s\S]*?\/\* build:end \*\//, block);
if (nextSw !== sw) writeFileSync(swPath, nextSw);
console.log(`sw.js  version ${version} · ${assets.length + 1} files precached`);

// ------------------------------------------------------------- 2. bundle --
const IMPORT_RE = /^import\s+(\{[^}]*\}|\*\s+as\s+[A-Za-z_$][\w$]*)\s+from\s+['"]([^'"]+)['"];?[ \t]*$/gm;
const EXPORT_DECL_RE = /^export\s+(?:async\s+)?(function\*?|const|let|class)\s+([A-Za-z_$][\w$]*)/gm;

const modules = new Map(); // abs path → { id, code, deps }
const order = [];
const visiting = new Set();

function load(abs) {
  if (modules.has(abs)) return modules.get(abs);
  if (visiting.has(abs)) throw new Error(`Circular import involving ${rel(abs)}`);
  visiting.add(abs);
  let code = readFileSync(abs, 'utf8');
  if (/^export\s*\{/m.test(code) || /^export\s+default/m.test(code)) {
    throw new Error(`${rel(abs)}: use "export function/const/class" declarations only`);
  }
  const imports = [];
  code = code.replace(IMPORT_RE, (_, spec, from) => {
    const dep = resolve(dirname(abs), from);
    imports.push({ spec: spec.trim(), dep });
    return `/*import:${imports.length - 1}*/`;
  });
  if (/^\s*import\s/m.test(code)) throw new Error(`${rel(abs)}: unsupported import form (use named or namespace imports)`);
  const exportsList = [];
  code = code.replace(EXPORT_DECL_RE, (m, kind, name) => {
    exportsList.push(name);
    return m.replace(/^export\s+/, '');
  });
  for (const imp of imports) load(imp.dep);
  const id = `__m${order.length}`;
  const mod = { id, abs, code, imports, exportsList };
  modules.set(abs, mod);
  order.push(mod);
  visiting.delete(abs);
  return mod;
}

function binding(spec, depId) {
  if (spec.startsWith('* as ')) return `const ${spec.slice(5).trim()} = ${depId};`;
  const m = /^\{([\s\S]*)\}$/.exec(spec);
  if (!m) throw new Error(`Unsupported import specifier: ${spec}`);
  const parts = m[1].replace(/\s+/g, ' ').split(',').map((s) => s.trim()).filter(Boolean).map((s) => {
    const [a, b] = s.split(/\s+as\s+/);
    return b ? `${a}: ${b}` : a;
  });
  return `const { ${parts.join(', ')} } = ${depId};`;
}

load(join(root, 'src/main.js'));
let bundle = '';
for (const mod of order) {
  let code = mod.code;
  mod.imports.forEach((imp, i) => {
    code = code.replace(`/*import:${i}*/`, binding(imp.spec, modules.get(imp.dep).id));
  });
  bundle += `// ---- ${rel(mod.abs)}\nconst ${mod.id} = (() => {\n${code}\nreturn { ${mod.exportsList.join(', ')} };\n})();\n`;
}
bundle = bundle.replace(/<\/script/gi, '<\\/script');

const css = readFileSync(join(root, 'src/styles.css'), 'utf8');
const iconSvg = readFileSync(join(root, 'icons/icon.svg'), 'utf8').trim();
let html = readFileSync(join(root, 'index.html'), 'utf8');
html = html
  .replace(/\s*<link rel="manifest"[^>]*>/, '')
  .replace(/\s*<link rel="apple-touch-icon"[^>]*>/, '')
  .replace(/<link rel="icon"[^>]*>/, `<link rel="icon" href="data:image/svg+xml,${encodeURIComponent(iconSvg)}">`)
  .replace(/<link rel="stylesheet" href="src\/styles.css">/, () => `<style>\n${css}</style>`)
  .replace(/<script type="module" src="src\/main.js"><\/script>/, () => `<script type="module">\n${bundle}</script>`);
if (html.includes('src="src/main.js"') || html.includes('href="src/styles.css"')) throw new Error('index.html changed: update the build replacements');

mkdirSync(join(root, 'dist'), { recursive: true });
const out = join(root, 'dist/studio-kpis.html');
writeFileSync(out, html);
console.log(`dist/studio-kpis.html  ${(html.length / 1024).toFixed(0)} KB · ${order.length} modules`);
