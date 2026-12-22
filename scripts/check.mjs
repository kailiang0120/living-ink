// Checks that the system agrees with itself. Run: node scripts/check.mjs
// 1. Text and control contrast, light and dark  2. Every var(--x) exists
// 3. No raw hex outside tokens.css              4. File links and paths in the docs exist
// 5. Every icon used is in the set             6. No outside libraries, remote files or dependencies
// 7. Every script is in parts.json, after what it needs, and every file is in the README
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const read = (file) => readFileSync(join(root, file), "utf8");
const list = (dir) => readdirSync(join(root, dir)).map((name) => `${dir}/${name}`);
const problems = [];

const tokens = read("assets/tokens.css");
const defined = new Set([...tokens.matchAll(/^\s*(--[\w-]+):/gm)].map((m) => m[1]));
const colours = Object.fromEntries(
  [...tokens.matchAll(/(--[\w-]+):\s*light-dark\((#\w{6}),\s*(#\w{6})\)/g)].map((m) => [m[1], [m[2], m[3]]]));

// Contrast
const luminance = (hex) => [1, 3, 5]
  .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
  .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  .reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0);
const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
const pairs = [];
for (const surface of ["ground", "sunken", "raised"]) {
  for (const text of ["ink", "ink-2", "accent", "info", "ok", "warn", "danger"]) pairs.push([text, surface, 4.5]);
  pairs.push(["line-strong", surface, 3]);
}
for (const tone of ["info", "ok", "warn", "danger"]) pairs.push([tone, "accent-soft", 4.5], ["on-status", tone, 4.5]);
pairs.push(["on-status", "danger-hover", 4.5]);
for (const tone of ["accent", "info", "ok", "warn", "danger"]) {
  pairs.push(["ink", `${tone}-soft`, 4.5], ["accent", `${tone}-soft`, 4.5], [tone, `${tone}-soft`, 4.5]);
}
pairs.push(["on-accent", "accent", 4.5], ["on-accent", "accent-hover", 4.5], ["accent-hover", "accent-soft", 4.5], ["on-mark", "mark", 4.5]);
for (const [front, back, minimum] of pairs) {
  ["light", "dark"].forEach((mode, i) => {
    if (!colours[`--${front}`] || !colours[`--${back}`]) return problems.push(`Missing colour token: --${front} or --${back}`);
    const ratio = contrast(colours[`--${front}`][i], colours[`--${back}`][i]);
    if (ratio < minimum) problems.push(`Contrast ${ratio.toFixed(2)} (needs ${minimum}): --${front} on --${back}, ${mode}`);
  });
}

const icons = new Set(["theme", ...[...read("assets/icons.js").matchAll(/^ {6}"?([\w-]+)"?: ["{]/gm)].map((m) => m[1])]);

// Tokens used, raw colours, paths in docs
const docs = ["README.md", "SKILL.md", "AGENTS.md", ...list("references")];
const code = [...list("assets"), ...list("examples")].filter((f) => [".css", ".html", ".js"].includes(extname(f)));
for (const file of [...docs, ...code]) {
  const text = read(file);
  for (const [, name] of text.matchAll(/var\((--[\w-]+)\)/g)) {
    if (!defined.has(name) && !text.includes(`${name}:`)) problems.push(`${file}: unknown token ${name}`);
  }
  for (const [, name] of text.matchAll(/#icon-([a-z][\w-]*)"\/>/g)) {
    if (!icons.has(name)) problems.push(`${file}: unknown icon ${name}`);
  }
  if (code.includes(file) && file !== "assets/tokens.css") {
    for (const [hex] of text.matchAll(/#[0-9a-f]{6}\b/gi)) problems.push(`${file}: raw colour ${hex}, use a token`);
  }
  if (code.includes(file)) {
    const outside = /(?:src|href)="(?:https?:)?\/\/[^"]*\.(?:m?js|css)\b|@import|url\(["']?(?:https?:)?\/\/|\bimport\b[^\n]*["'](?!\.)[^"'\n]+["']/;
    const found = text.match(outside);
    if (found) problems.push(`${file}: outside library or remote file: ${found[0]}`);
  }
  if (docs.includes(file)) {
    for (const [, link] of text.matchAll(/\]\((?!https?:|#)([^)\s]+)\)/g)) {
      if (!existsSync(resolve(root, dirname(file), link.split("#")[0]))) problems.push(`${file}: broken link ${link}`);
    }
    for (const [, path] of text.matchAll(/`((?:references|assets|examples|scripts)\/[\w.-]+)`/g)) {
      if (!existsSync(join(root, path))) problems.push(`${file}: missing file ${path}`);
    }
  }
}

// Themes may change anything except the status colours
const reserved = /"--(?:info|ok|warn|danger|on-status)(?:-\w+)?"/;
if (reserved.test(read("examples/palettes.data.js"))) problems.push("examples/palettes.data.js: a palette changes a reserved status colour");

const pack = JSON.parse(read("package.json"));
for (const key of Object.keys(pack)) if (/dependencies$/i.test(key)) problems.push(`package.json: ${key}. This system has no dependencies`);
if (existsSync(join(root, "node_modules"))) problems.push("node_modules exists. This system has no dependencies");
for (const file of [...code, ...list("scripts")]) {
  const text = read(file);
  for (const [url] of text.matchAll(/https?:\/\/[\w.-]+/g)) if (!/^http:\/\/(?:www\.w3\.org|localhost)$/.test(url) && file !== "scripts/check.mjs") problems.push(`${file}: outside address ${url}`);
  if (file.endsWith(".mjs")) for (const [, from] of text.matchAll(/\b(?:from|import)\s*\(?\s*"([^"]+)"/g)) if (!/^(?:node:|\.)/.test(from)) problems.push(`${file}: outside module ${from}`);
}

const parts = JSON.parse(read("assets/parts.json"));
const order = parts.map((part) => part.name);
for (const file of list("assets").filter((f) => f.endsWith(".js"))) if (!order.includes(file.slice(7, -3))) problems.push(`assets/parts.json: ${file} is missing`);
parts.forEach((part, i) => {
  if (!existsSync(join(root, `assets/${part.name}.js`))) problems.push(`assets/parts.json: ${part.name} has no file`);
  for (const need of part.needs ?? []) if (!order.includes(need) || (order.indexOf(need) > i && !part.head)) problems.push(`assets/parts.json: ${part.name} needs ${need} before it`);
});
const readme = read("README.md");
for (const file of [...list("references"), ...list("assets"), ...list("examples"), ...list("scripts")]) if (!readme.includes(` ${file.split("/")[1]}`)) problems.push(`README.md: ${file} is not in the file list`);
if (!read("SKILL.md").includes(`name: ${pack.name}\n`)) problems.push("SKILL.md and package.json have different names");

if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log(`All good: ${pairs.length * 2} contrast checks, ${defined.size} tokens, ${icons.size} icons, ${docs.length} documents.`);
