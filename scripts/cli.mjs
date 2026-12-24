#!/usr/bin/env node
// The living-ink command. It uses only what comes with Node.js. Help: node scripts/cli.mjs help
import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { basename, dirname, extname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";
import { stylesFor } from "./slim.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const { name, version } = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
const parts = JSON.parse(readFileSync(join(root, "assets/parts.json"), "utf8"));
// How this was started, so the messages show a command that works
const run = process.env.npm_command === "exec" ? `npx ${name}` : `node "${relative(process.cwd(), process.argv[1]) || process.argv[1]}"`;
const [command = "help", ...rest] = process.argv.slice(2);

const help = `${name} ${version}

  install              Add the skill for you, in every project (~/.claude/skills/${name})
  install --project    Add it to the project in this folder (.claude/skills/${name})
  install --to <dir>   Add it to another skills folder, for an agent other than Claude
  install --update     Replace an installed copy. The old one is moved to a backup folder, not deleted
  copy <dir>           Copy the CSS, scripts, icons and font into a project, without the skill
  copy <dir> --force   The same, and replace files there that differ
  css <dir...>         Write one stylesheet with only the styles the files in these folders use
  css ... --out <file> Where to write it (ink.css)
  icons <name...>      Write one plain script with only the icons you name. It needs nothing else
  icons ... --out <file> Where to write it (icons.js)
  icons --find <word>  List the icons that fit a word, such as money
  parts                List every script, what it is for and what it needs
  tags <part...>       Print the HTML tags for the parts you name, in the right order
  tags ... --base x/   The same, with the folder the files are served from
  show                 Serve the sample display at http://localhost:4870
  help                 Show this list`;

function stop(message) {
  console.error(message);
  process.exit(1);
}

// Read the options, and refuse anything unknown instead of ignoring it
function options(flags, valued = []) {
  const found = { words: [] };
  for (let i = 0; i < rest.length; i++) {
    const word = rest[i];
    if (valued.includes(word)) {
      found[word] = rest[++i];
      if (!found[word] || found[word].startsWith("--")) stop(`${word} needs a value after it.`);
    } else if (flags.includes(word)) found[word] = true;
    else if (word.startsWith("-")) stop(`Unknown option: ${word}\nRun ${run} help to see them all.`);
    else found.words.push(word);
  }
  return found;
}
const files = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((entry) => (entry.isDirectory() ? files(join(dir, entry.name)) : [join(dir, entry.name)]));
const there = (path) => { try { return lstatSync(path); } catch { return null; } };

function install() {
  const chosen = options(["--project", "--update"], ["--to"]);
  if (chosen.words.length) stop(`Unknown word: ${chosen.words[0]}. To choose a folder, use --to <dir>.`);
  if (chosen["--project"] && chosen["--to"]) stop("Use either --project or --to, not both.");
  const skills = chosen["--to"] ? resolve(chosen["--to"]) : join(chosen["--project"] ? process.cwd() : homedir(), ".claude", "skills");
  const target = join(skills, name);
  if (target === root || target.startsWith(root + sep)) stop("That folder is inside this package. Choose another one.");
  const old = there(target);
  let backup;
  if (old?.isSymbolicLink()) stop(`${target} is a link to another folder, so it is already up to date with that folder. Nothing was changed.`);
  if (old && !chosen["--update"]) stop(`${target} already exists. Nothing was changed.\nTo replace it, run the same command with --update. The old copy is kept as a backup.`);
  if (old) {
    // Outside the skills folder, so an agent does not load the backup as a second skill
    backup = join(dirname(skills), `${name}-backups`, new Date().toISOString().replace(/[:.]/g, "-"));
    mkdirSync(dirname(backup), { recursive: true });
    renameSync(target, backup);
  }
  mkdirSync(target, { recursive: true });
  for (const item of ["SKILL.md", "AGENTS.md", "README.md", "CHANGELOG.md", "LICENSE", "package.json", "references", "assets", "icons", "import", "examples", "scripts"]) cpSync(join(root, item), join(target, item), { recursive: true });
  console.log(`Installed ${name} ${version} in ${target}`);
  if (backup) console.log(`The old copy is in ${backup}\nIf you had changed it, copy your changes back from there, such as references/taste.md.`);
  console.log(`Start a new session, then ask for a page or say "use ${name}".`);
}

function copy() {
  const chosen = options(["--force"]);
  if (chosen.words.length !== 1) stop(`Say where to: ${run} copy <dir>`);
  const target = resolve(chosen.words[0]), from = join(root, "assets");
  if (target === from || target.startsWith(from + sep)) stop("That folder is inside this package. Choose another one.");
  const wanted = [...files(from).filter((file) => basename(file) !== "parts.json"), join(root, "LICENSE")];
  const place = (file) => (dirname(file) === root ? basename(file) : relative(from, file));
  const differ = wanted.filter((file) => { const to = join(target, place(file)); return existsSync(to) && !readFileSync(to).equals(readFileSync(file)); });
  if (differ.length && !chosen["--force"]) stop(`These files are already in ${target} and differ:\n  ${differ.map(place).join("\n  ")}\nNothing was changed. To replace them, add --force.`);
  for (const file of wanted) {
    const to = join(target, place(file));
    mkdirSync(dirname(to), { recursive: true });
    cpSync(file, to);
  }
  console.log(`Copied ${wanted.length} files to ${target}\nFor the tags to load them: ${run} tags <part...>`);
}

function tags() {
  const chosen = options([], ["--base"]);
  const wanted = new Set(parts.filter((part) => part.always).map((part) => part.name));
  const add = (one, by) => {
    const part = parts.find((other) => other.name === one);
    if (!part) stop(`Unknown part: ${one}${by ? `, needed by ${by}` : ""}\nRun ${run} parts to see them all.`);
    wanted.add(one);
    for (const need of part.needs ?? []) if (!wanted.has(need)) add(need, one);
  };
  for (const word of chosen.words) add(word.replace(/\.js$/, ""));
  if (/^[a-z]:[\\/]/i.test(chosen["--base"] ?? "")) stop(`--base is a web address, not a folder on this computer. Git Bash on Windows changes "/assets/" into one.\nLeave out the first slash (--base assets/), or put MSYS_NO_PATHCONV=1 before the command.`);
  const base = (chosen["--base"] ?? "").replace(/([^/])$/, "$1/");
  const some = parts.filter((part) => wanted.has(part.name));
  console.log(["<!-- In <head> -->",
    ...["tokens", "components", "icons"].map((file) => `<link rel="stylesheet" href="${base}${file}.css">`),
    ...some.filter((part) => part.head).map((part) => `<script src="${base}${part.in}/${part.name}.js"></script>`),
    "", "<!-- At the end of <body> -->",
    ...some.filter((part) => !part.head).map((part) => `<script src="${base}${part.in}/${part.name}.js" defer></script>`)].join("\n"));
}

// Only what a project uses. It reads the project's own files, and the scripts of the parts they name
function css() {
  const chosen = options([], ["--out"]), out = resolve(chosen["--out"] ?? "ink.css");
  if (!chosen.words.length) stop(`Say which folders or files use it: ${run} css src`);
  if (extname(out) !== ".css") stop("--out has to be a .css file.");
  if (out.startsWith(root + sep)) stop("That file is inside this package. Choose another place.");
  const mark = "/* Made by living-ink css";
  if (existsSync(out) && !readFileSync(out, "utf8").startsWith(mark)) stop(`${out} is there already, and this command did not make it. Nothing was changed.`);
  const look = (path) => {
    if (!there(path)) stop(`There is no ${path}`);
    if (!there(path).isDirectory()) return [path];
    return readdirSync(path, { withFileTypes: true }).flatMap((one) => (one.name === "node_modules" || one.name.startsWith(".") ? [] : one.isDirectory() ? look(join(path, one.name)) : [join(path, one.name)]));
  };
  // The system's own files name every part there is, so a copy of them in the project says nothing about what it uses
  const own = new Set([...parts.map((part) => join(part.in, `${part.name}.js`)), join("import", "index.js"), "tokens.css", "components.css", "icons.css", "living-ink.css"]);
  const read = [...new Set(chosen.words.flatMap((word) => look(resolve(word))))].filter((file) => /\.(?:html?|[mc]?[jt]sx?|vue|svelte|astro|mdx?|php|erb|py|rb|cshtml|razor|twig|liquid|hbs|ejs|njk|css)$/i.test(file) && file !== out && ![...own].some((one) => file.endsWith(sep + one)));
  if (!read.length) stop("No pages or scripts were found there.");
  const { css: kept, full, parts: found } = stylesFor(read.map((file) => readFileSync(file, "utf8")).join("\n"));
  const less = `${mark} ${version} from ${read.length} ${read.length === 1 ? "file" : "files"}. Run the command again after using something new */\n${kept}`;
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, less);
  const size = (some) => `${Math.round(Buffer.byteLength(some) / 1024)} KB, ${Math.round(gzipSync(some).length / 1024)} KB compressed`;
  console.log(`Wrote ${out}\n${size(less)}. Everything would be ${size(full)}.\nParts found: ${found.join(", ")}\nLoad it after tokens.css, in the place of components.css and icons.css.`);
}

// Icons by themselves: one file with only the chosen ones, or the names that fit a word
async function icons() {
  const chosen = options([], ["--out", "--find"]), { bundle, find, icons: all } = await import("./icons.mjs");
  if (chosen["--find"]) {
    const some = find([chosen["--find"], ...chosen.words].join(" "));
    return console.log(some.length ? some.join("\n") : "No icon fits that. Try another word.");
  }
  if (!chosen.words.length) stop(`Say which icons: ${run} icons bell check\nTo look for one: ${run} icons --find money`);
  const names = [...new Set(chosen.words)];
  for (const word of names) if (!all[word]) { const near = find(word); stop(`There is no icon called ${word}.${near.length ? ` These fit the word: ${near.slice(0, 8).join(", ")}` : ""}`); }
  const out = resolve(chosen["--out"] ?? "icons.js"), mark = "// Living Ink icons: ";
  if (extname(out) !== ".js") stop("--out has to be a .js file.");
  if (out.startsWith(root + sep)) stop("That file is inside this package. Choose another place.");
  if (existsSync(out) && !readFileSync(out, "utf8").startsWith(mark)) stop(`${out} is there already, and this command did not make it. Nothing was changed.`);
  const text = bundle(names);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, text);
  console.log(`Wrote ${out} with ${names.length} ${names.length === 1 ? "icon" : "icons"}: ${Math.round(gzipSync(text).length / 102.4) / 10} KB compressed.\nLoad it: <script src="${basename(out)}" defer></script>`);
}

function list() {
  options([]);
  console.log(`In a project with a bundler: npm install ${name}, then import "${name}/<part>".\n`);
  for (const folder of new Set(parts.map((part) => part.in))) {
    console.log(`${folder}/`);
    for (const part of parts.filter((one) => one.in === folder)) console.log(`  ${part.name.padEnd(11)} ${part.use}${part.always ? " (always)" : ""}${part.needs ? `. Needs ${part.needs.join(", ")}` : ""}`);
  }
}

const commands = { install, copy, css, icons, parts: list, tags, show: () => import("./serve.mjs"), help: () => console.log(help), "--help": () => console.log(help), "-h": () => console.log(help), "--version": () => console.log(version) };
if (!Object.hasOwn(commands, command)) stop(`Unknown command: ${command}\n\n${help}`);
try {
  await commands[command]();
} catch (error) {
  stop(`It did not work: ${error.message}`);
}
