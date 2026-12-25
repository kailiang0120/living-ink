// Puts together the website, as it is published: the sample pages at the top, with the files they and other people load from it.
//   node scripts/site.mjs [folder, or "dist"]        To look at the result: FOLDER=dist node scripts/serve.mjs
// The host runs this and publishes the folder. It stops with an error if a page or a script would ask for a file that is not there,
// because a host may answer such a request with a page, and then nobody notices until a visitor sees a gap.
import { cpSync, existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, extname, join, posix, resolve, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
// Where each folder goes. The records in icons/set are only for making the rest, and for icons/all.js
export const published = { "": "examples", assets: "assets", icons: "icons" };

export function build(folder, some = Object.keys(published)) {
  for (const [to, from] of Object.entries(published)) if (some.includes(to)) cpSync(join(root, from), join(folder, to), { recursive: true });
  return folder;
}

// Everything a page or a script of the site asks for by itself, that is not in the folder
export function missing(folder) {
  const all = readdirSync(folder, { recursive: true, withFileTypes: true }).filter((one) => one.isFile()).map((one) => join(one.parentPath ?? one.path, one.name).slice(folder.length + 1).split(sep).join("/"));
  const there = new Set(all), lost = [];
  for (const file of all) {
    if (![".html", ".js", ".css"].includes(extname(file)) || file.startsWith("code/")) continue; // code/ is shown as words
    const text = readFileSync(join(folder, file), "utf8"), asked = [];
    if (file.endsWith(".html")) asked.push(...[...text.replace(/<pre>[^]*?<\/pre>/g, "").matchAll(/<(?:script|link|img|source|video|audio)\b[^>]*?\b(?:src|href)="([^"]+)"/g)].map((one) => one[1]));
    if (file.endsWith(".js")) asked.push(...[...text.replace(/^\s*(?:\/\/|\*).*$/gm, "").matchAll(/^\s*(?:import|export)\b[^"'\n]*["'](\.[^"']+)["']/gm)].map((one) => one[1]));
    if (file.endsWith(".css")) asked.push(...[...text.replace(/\/\*[^]*?\*\//g, "").matchAll(/url\("?([^")]+)"?\)|@import "([^"]+)"/g)].map((one) => one[1] ?? one[2]));
    for (const one of asked) {
      if (/^(?:https?:|data:|#|mailto:|\$)|\$\{|\/missing\.\w+$/.test(one)) continue; // missing.mp3 shows what a player says about a lost file
      const path = one.split(/[?#]/)[0], from = text.includes('<base href="/">') ? "/" : posix.dirname(`/${file}`), to = posix.resolve("/", from, path).slice(1);
      if (path && !there.has(to)) lost.push(`${file} asks for ${path}, and there is no ${to}`);
    }
  }
  return lost;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const folder = resolve(process.argv[2] ?? "dist");
  if (folder === root || root.startsWith(folder + sep)) { console.error("Choose a folder of its own for the site."); process.exit(2); }
  const lost = missing(build(folder));
  if (lost.length) { console.error(`The site is not complete:\n  ${lost.join("\n  ")}`); process.exit(1); }
  if (!existsSync(join(folder, "404.html"))) { console.error("There is no 404.html, so the host would answer for a lost file with the first page."); process.exit(1); }
  console.log(`The site is in ${folder}`);
}
