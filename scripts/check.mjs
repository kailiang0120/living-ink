// Checks that the system agrees with itself. Run: node scripts/check.mjs
// 1. Contrast of every palette, light and dark  2. Every var(--x) exists
// 3. No raw hex outside tokens.css              4. File links and paths in the docs exist
// 5. Every icon used is in the set             6. No outside libraries, remote files or dependencies
// 7. Every script is in parts.json, after what it needs, and every file is in the README
// 8. The display's pages load files that exist, and shell.js names the parts that are on them
// 9. Each page asks for its files by a mark made from their contents, so no browser mixes an old file with a new page.
//    After changing a stylesheet or script, run: node scripts/check.mjs --stamp
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { icons as records, made as iconFiles, problems as iconProblems } from "./icons.mjs";
import { build as buildSite, missing as missingFrom } from "./site.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const read = (file) => readFileSync(join(root, file), "utf8");
const list = (dir) => readdirSync(join(root, dir), { withFileTypes: true }).filter((one) => one.isFile()).map(({ name }) => `${dir}/${name}`);
const folders = (dir) => readdirSync(join(root, dir), { withFileTypes: true }).filter((one) => one.isDirectory()).map(({ name }) => `${dir}/${name}`);
const everything = (dir) => [...list(dir), ...folders(dir).flatMap(everything)];
const problems = [];

const tokens = read("assets/tokens.css");
const settings = ["--turn", "--skew", "--scale", "--x", "--y", "--rise", "--t"]; // how far a part of an icon moves: set by its record
const defined = new Set([...settings, ...[...(tokens + read("assets/cursor.css")).matchAll(/^\s*(--[\w-]+):/gm)].map((m) => m[1])]);
const coloursIn = (text) => Object.fromEntries([...text.matchAll(/(--[\w-]+):\s*light-dark\((#\w{6}),\s*(#\w{6})\)/g)].map((m) => [m[1], [m[2], m[3]]]));
const colours = coloursIn(tokens);
const inkFiles = list("assets").filter((file) => /^assets\/ink-[\w-]+\.css$/.test(file));
const palettes = { graphite: colours, ...Object.fromEntries(inkFiles.map((file) => [file.slice(11, -4), { ...colours, ...coloursIn(read(file)) }])) };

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
pairs.push(["on-accent", "accent", 4.5], ["on-accent", "accent-hover", 4.5], ["accent-hover", "accent-soft", 4.5], ["on-mark", "mark", 4.5], ["on-live", "live", 4.5], ["live", "ground", 3], ["live", "raised", 3]);
for (const [palette, colours] of Object.entries(palettes)) for (const [front, back, minimum] of pairs) {
  ["light", "dark"].forEach((mode, i) => {
    if (!colours[`--${front}`] || !colours[`--${back}`]) return problems.push(`Missing colour token: --${front} or --${back}`);
    const ratio = contrast(colours[`--${front}`][i], colours[`--${back}`][i]);
    if (ratio < minimum) problems.push(`Contrast ${ratio.toFixed(2)} (needs ${minimum}): --${front} on --${back}, ${palette}, ${mode}`);
  });
}

// On a ticked row the colours change sides: the dark theme's words stand on the light theme's ink, and the other way round
for (const [palette, colours] of Object.entries(palettes)) for (const i of [0, 1]) {
  const ratio = contrast(colours["--ink"][1 - i], colours["--accent"][i]);
  if (ratio < 4.5) problems.push(`Contrast ${ratio.toFixed(2)} (needs 4.5): words on a ticked row, ${palette}, ${["light", "dark"][i]}`);
}

// A palette sets every colour that Graphite sets, leaves the status colours alone, and does not look like one of them
const status = ["--info", "--ok", "--warn", "--danger"];
const own = Object.keys(coloursIn(tokens.slice(tokens.indexOf("[data-ink"), tokens.indexOf("color-scheme:"))));
const lab = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  const [l, m, s] = [0.4122 * r + 0.5363 * g + 0.0514 * b, 0.2119 * r + 0.6807 * g + 0.1074 * b, 0.0883 * r + 0.2817 * g + 0.63 * b].map(Math.cbrt);
  return [0.2105 * l + 0.7936 * m - 0.0041 * s, 1.978 * l - 2.4286 * m + 0.4506 * s, 0.0259 * l + 0.7825 * m - 0.8087 * s];
};
const apart = (a, b) => 100 * Math.hypot(...lab(a).map((v, i) => v - lab(b)[i]));
for (const file of inkFiles) {
  const sets = Object.keys(coloursIn(read(file)));
  for (const name of own) if (!sets.includes(name)) problems.push(`${file}: ${name} is missing`);
  for (const name of sets) if (!own.includes(name)) problems.push(`${file}: ${name} is not for a palette to change`);
  if (!read(file).includes(`[data-ink="${file.slice(11, -4)}"]`)) problems.push(`${file}: the data-ink name and the file name differ`);
}
for (const [palette, colours] of Object.entries(palettes)) for (const name of ["--mark", "--live"]) for (const tone of status) colours[name].forEach((hex, i) => {
  if (apart(hex, colours[tone][i]) < 9.5) problems.push(`${palette}: ${name} looks like ${tone}, ${["light", "dark"][i]}`);
});

// Words under the big ink, drawn the way components.css blends them: turned over if they would be lost, then tinted by the mark
const parse = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const bright = ([r, g, b]) => (r * 0.299 + g * 0.587 + b * 0.114) / 255 > 0.5;
for (const [palette, colours] of Object.entries(palettes)) ["light", "dark"].forEach((mode, i) => {
  const mark = parse(colours["--mark"][i]), light = bright(mark), flip = light === bright(parse(colours["--ink"][i]));
  const under = (name) => "#" + parse(colours[name][i]).map((v) => (flip ? 255 - v : v)).map((v, k) => (light ? Math.round((v * mark[k]) / 255) : Math.max(v, mark[k])).toString(16).padStart(2, "0")).join("");
  for (const text of ["--ink", "--ink-2"]) {
    const ratio = contrast(under(text), under("--ground"));
    if (ratio < 4.5) problems.push(`Contrast ${ratio.toFixed(2)} (needs 4.5): ${text} under the big ink, ${palette}, ${mode}`);
  }
});

// Every icon's record is sound, and the files made from the records are up to date
const icons = new Set(["theme", ...Object.keys(records)]), stamp = process.argv.includes("--stamp"), iconMade = iconFiles();
problems.push(...iconProblems());
if (stamp) mkdirSync(join(root, "icons/one"), { recursive: true });
for (const [file, text] of Object.entries(iconMade)) if (!existsSync(join(root, file)) || read(file).replace(/\r/g, "") !== text) { if (stamp) writeFileSync(join(root, file), text); else problems.push(`${file} is out of date. Run: node scripts/check.mjs --stamp`); }
for (const file of list("icons/one")) if (!iconMade[file]) problems.push(`${file}: no icon has this name. Delete it`);

// A browser may send "out of sight" and "in sight" together. Whoever reads only the first keeps waiting for ever
for (const file of [...everything("assets"), ...everything("examples")].filter((f) => f.endsWith(".js"))) if (/IntersectionObserver\(\(\[/.test(read(file))) problems.push(`${file}: read the last message of an IntersectionObserver, not the first`);

// Tokens used, raw colours, paths in docs
const docs = ["README.md", "SKILL.md", "AGENTS.md", "CHANGELOG.md", "icons/README.md", ...list("references")];
const code = [...everything("assets"), ...everything("icons"), ...everything("examples")].filter((f) => [".css", ".html", ".js"].includes(extname(f)));
for (const file of [...docs, ...code]) {
  const text = read(file);
  for (const [, name] of text.matchAll(/var\((--[\w-]+)\)/g)) {
    if (!defined.has(name) && !text.includes(`${name}:`)) problems.push(`${file}: unknown token ${name}`);
  }
  for (const [, name] of text.matchAll(/#icon-([a-z][\w-]*)"\/>/g)) {
    if (!icons.has(name)) problems.push(`${file}: unknown icon ${name}`);
  }
  if (code.includes(file) && file !== "assets/tokens.css" && !inkFiles.includes(file)) {
    for (const [hex] of text.matchAll(/#[0-9a-f]{6}\b/gi)) problems.push(`${file}: raw colour ${hex}, use a token`);
  }
  if (code.includes(file)) {
    const outside = /(?:src|href)="(?:https?:)?\/\/[^"]*\.(?:m?js|css)\b|@import(?! "\.\/)|url\(["']?(?:https?:)?\/\/|\bimport\s+[^"'\n;=]*\bfrom\s*["'](?!\.)|\bimport\s*\(?\s*["'](?!\.|living-ink[\/"])[\w@\/:-]+["']\s*[;)]/;
    const found = (file.startsWith("icons/") ? text.replace(/^\/\/.*$/gm, "") : text).match(outside);
    if (found) problems.push(`${file}: outside library or remote file: ${found[0]}`);
  }
  if (docs.includes(file)) {
    for (const [, link] of text.matchAll(/\]\((?!https?:|#)([^)\s]+)\)/g)) {
      if (!existsSync(resolve(root, dirname(file), link.split("#")[0]))) problems.push(`${file}: broken link ${link}`);
    }
    for (const [, path] of text.matchAll(/`((?:references|assets|icons|examples|scripts)\/[\w./-]+)`/g)) {
      if (!existsSync(join(root, path))) problems.push(`${file}: missing file ${path}`);
    }
  }
}

const pack = JSON.parse(read("package.json"));
for (const key of Object.keys(pack)) if (/dependencies$/i.test(key)) problems.push(`package.json: ${key}. This system has no dependencies`);
if (existsSync(join(root, "node_modules"))) problems.push("node_modules exists. This system has no dependencies");
for (const file of [...code, ...list("scripts"), ...list("tests")]) {
  // A link that people press may lead away. Nothing a page loads by itself may
  let text = read(file).replace(/<a\b[^>]*>/g, "");
  // Canonical and sharing metadata identify the published site without loading it.
  if (/^examples\/[\w-]+\.html$/.test(file)) {
    text = text.replace(/<(?:link rel="canonical" href|meta property="og:(?:url|image)" content)="https:\/\/living-ink\.kailiang\.dev\/[\w./-]*">/g, "");
  }
  for (const [url] of text.matchAll(/https?:\/\/[\w.-]+/g)) if (!/^http:\/\/(?:www\.w3\.org|localhost)$/.test(url) && file !== "scripts/check.mjs") problems.push(`${file}: outside address ${url}`);
  if (file.endsWith(".mjs")) for (const [, still, asked, from = still ?? asked] of text.matchAll(/^\s*(?:import|export)\b[^"\n]*"([^"]+)"|\bimport\(\s*"([^"]+)"/gm)) if (!/^(?:node:|\.)/.test(from)) problems.push(`${file}: outside module ${from}`);
}

// Every page of the display loads files that exist, and its links to other pages arrive
const pages = list("examples").filter((file) => file.endsWith(".html"));
const markOf = (path) => createHash("sha256").update(readFileSync(path, "utf8").replace(/\r/g, "")).digest("hex").slice(0, 8);
for (const page of pages) {
  const old = read(page);
  const text = old.replace(/((?:src|href)=")([\w./-]+\.(?:css|js))(?:\?v=\w*)?"/g, (whole, start, path) => {
    const file = resolve(root, dirname(page), path);
    return existsSync(file) ? `${start}${path}?v=${markOf(file)}"` : whole;
  });
  if (text === old) continue;
  if (process.argv.includes("--stamp")) writeFileSync(join(root, page), text); else problems.push(`${page}: a file it loads has changed. Run: node scripts/check.mjs --stamp`);
}
for (const file of pages) for (const [, link] of read(file).replace(/<pre>[^]*?<\/pre>/g, "").matchAll(/(?:src|href)="((?!#|https?:|mailto:|tel:|data:)[^"$]+)"/g)) {
  const path = link.split(/[?#]/)[0], id = link.split("#")[1], to = join(root, "examples", path);
  if (!/\.(?:html|js|css|jpg|png|svg)$/.test(path)) continue;
  if (!existsSync(to)) problems.push(`${file}: missing file ${path}`);
  else if (id && ![`id="${id}"`, `data-view="${id}"`].some((one) => readFileSync(to, "utf8").includes(one))) problems.push(`${file}: ${link} has no such part`);
}
for (const [, page, inside] of read("examples/shell.js").matchAll(/page: "(\w+)".*parts: \[\n([^]*?)\n {2,4}\] \}/g)) {
  const text = read(`examples/${page}.html`), named = [...inside.matchAll(/^ +\["([\w-]+)"/gm)].map((one) => one[1]), there = [...text.matchAll(/class="sample" id="([\w-]+)"/g)].map((one) => one[1]);
  if (named.join() !== there.join()) problems.push(`examples/shell.js: the parts of ${page} differ from examples/${page}.html`);
  for (const [, id, icon] of inside.matchAll(/^ +\["([\w-]+)", "([\w-]+)"/gm)) if (!icons.has(icon)) problems.push(`examples/shell.js: ${id} has an unknown icon, ${icon}`);
}

// The website as visitors get it: the sample pages need only examples/ and assets/, and with icons/ beside them that folder is whole too
const site = mkdtempSync(join(tmpdir(), "living-ink-"));
for (const some of [["", "assets"], ["icons"]]) problems.push(...missingFrom(buildSite(site, some)).map((one) => `On the website, ${one}`));
if (!existsSync(join(site, "404.html"))) problems.push("examples/404.html is missing, so the host would answer for a lost file with the first page");
rmSync(site, { recursive: true });

const parts = JSON.parse(read("assets/parts.json"));
// The code beside a part: every one that says it has code has a file, every file belongs to a part, and it names real scripts and classes
const coded = pages.flatMap((page) => [...read(page).matchAll(/class="sample" id="([\w-]+)" data-code/g)].map((one) => one[1])), snippets = everything("examples/code"), styles = read("assets/components.css");
for (const file of snippets) read(file).split(/\r?\n/).forEach((line, i) => { if (line.length > 96) problems.push(`${file}:${i + 1} is ${line.length} characters long. Break it, so nobody has to scroll to read it`); });
for (const id of coded) if (!snippets.includes(`examples/code/${id}.html`)) problems.push(`examples/code/${id}.html is missing`);
for (const file of snippets) {
  const text = read(file), first = /^<!-- parts: ([\w ]*?) ?-->\r?\n/.exec(text);
  if (!coded.includes(file.split("/").pop().replace(".html", ""))) problems.push(`${file}: no part has data-code for it`);
  if (!first) problems.push(`${file}: the first line must be <!-- parts: … -->`);
  for (const name of first?.[1].split(" ").filter(Boolean) ?? []) if (!parts.some((part) => part.name === name)) problems.push(`${file}: no part is called ${name}`);
  for (const [, names] of text.replace(/<script[^>]*>/g, "").matchAll(/ class="([^"]+)"/g)) for (const name of names.split(" ")) if (!styles.includes(`.${name}`)) problems.push(`${file}: unknown class ${name}`);
}
const order = parts.map((part) => part.name);
// import "living-ink/<part>": one file for each, made here from parts.json, so nobody has to know what needs what
const made = {}, note = "// Made from assets/parts.json by: node scripts/check.mjs --stamp. Do not edit\n", path = (part) => `import "../assets/${part.in}/${part.name}.js";\n`;
const always = parts.filter((part) => part.always).sort((a, b) => (b.name === "ready") - (a.name === "ready"));
const gives = (some) => some.flatMap((part) => part.gives ?? []);
const make = (name, lines, names) => {
  made[`import/${name}.js`] = note + lines + names.map((one) => `export const ${one} = window.${one};\n`).join("");
  if (names.length) made[`import/${name}.d.ts`] = note + names.map((one) => `export const ${one}: any;\n`).join("");
};
make("index", always.map(path).join(""), gives(always));
for (const part of parts) {
  const needs = new Set(), add = (one) => one.needs?.forEach((name) => { const need = parts.find((other) => other.name === name); add(need); needs.add(need); });
  add(part);
  make(part.name, 'import "./index.js";\n' + (part.always ? "" : [...[...needs].filter((need) => !need.always).sort((a, b) => order.indexOf(a.name) - order.indexOf(b.name)), part].map(path).join("")), part.gives ?? []);
}
if (process.argv.includes("--stamp")) mkdirSync(join(root, "import"), { recursive: true });
for (const [file, text] of Object.entries(made)) if (!existsSync(join(root, file)) || read(file).replace(/\r/g, "") !== text) { if (process.argv.includes("--stamp")) writeFileSync(join(root, file), text); else problems.push(`${file} is out of date. Run: node scripts/check.mjs --stamp`); }
if (existsSync(join(root, "import"))) for (const file of list("import")) if (!made[file]) problems.push(`${file}: no part has this name. Delete it`);
for (const part of parts) for (const name of part.gives ?? []) if (!read(`assets/${part.in}/${part.name}.js`).includes(`window.${name} =`)) problems.push(`assets/parts.json: ${part.name} does not give ${name}`);
for (const file of everything("assets").filter((f) => f.endsWith(".js"))) if (!parts.some((part) => `assets/${part.in}/${part.name}.js` === file)) problems.push(`assets/parts.json: ${file} is missing`);
parts.forEach((part, i) => {
  if (!existsSync(join(root, `assets/${part.in}/${part.name}.js`))) problems.push(`assets/parts.json: ${part.name} has no file`);
  for (const need of part.needs ?? []) if (!order.includes(need) || (order.indexOf(need) > i && !part.head)) problems.push(`assets/parts.json: ${part.name} needs ${need} before it`);
});
const readme = read("README.md");
const { version } = JSON.parse(read("package.json"));
if (!new RegExp(`^## ${version.replaceAll(".", "\\.")}\r?$`, "m").test(read("CHANGELOG.md"))) problems.push(`CHANGELOG.md: nothing is written about ${version}`);
if (!readme.includes(`Version ${version} `)) problems.push(`README.md: the version is not ${version}`);
for (const file of [...list("references"), ...everything("assets"), ...list("icons"), ...everything("examples"), ...list("scripts"), ...list("tests")]) if (!/\/fonts\/|examples\/code\//.test(file) && !readme.includes(` ${file.split("/").pop()}`)) problems.push(`README.md: ${file} is not in the file list`);
if (!read("SKILL.md").includes(`name: ${pack.name}\n`)) problems.push("SKILL.md and package.json have different names");

if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log(`All good: ${pairs.length * 2 * Object.keys(palettes).length} contrast checks, ${Object.keys(palettes).length} palettes, ${defined.size - settings.length} tokens, ${icons.size} icons, ${docs.length} documents.`);
