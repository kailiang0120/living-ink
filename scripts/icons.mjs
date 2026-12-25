// Makes every file of the icons that nobody writes by hand, from the records in icons/set/ and the movements in icons/moves.js.
// check.mjs uses it: with --stamp it writes them, without it says which are out of date. The command "icons" of cli.mjs uses it too.
//   made()         { file: text } of all of them
//   bundle(names)  one script for a page without a bundler, with only these icons in it
//   find(words)    the names that fit what somebody calls them
import { readdirSync, readFileSync } from "node:fs";
import { css as themeCss, theme } from "../icons/theme.js";
import { alone, motion } from "../icons/css.js";
import { moves } from "../icons/moves.js";

const here = new URL("../icons/", import.meta.url), read = (file) => readFileSync(new URL(file, here), "utf8").replace(/\r/g, "");
const files = readdirSync(new URL("set/", here)).filter((file) => file.endsWith(".js"));
const sets = await Promise.all(files.map(async (file) => { const { group, default: icons } = await import(new URL(`set/${file}`, here).href); return { file, group, icons }; }));
// The order people meet them in. A group that is not named here comes last
const order = ["Actions", "Navigation", "Objects", "Interface", "Status", "Business", "Charts", "Documents", "Communication", "People and access", "Places and time", "Devices and media", "Text", "Design and drawing", "Development", "School and learning", "Weather and nature", "Health and food", "Home and kitchen", "Buildings and industry", "Energy and land", "Sport and play", "Shapes and signs"];
const place = (group) => (order.includes(group) ? order.indexOf(group) : order.length);
sets.sort((a, b) => place(a.group) - place(b.group));
export const icons = Object.fromEntries(sets.flatMap(({ group, icons }) => Object.entries(icons).map(([name, icon]) => [name, { group, ...icon }])));

// What is wrong with the records themselves
export function problems() {
  const found = [], seen = new Map(), parts = ["also", "d", "offset", "unseen", "move"], settings = ["use", "turn", "skew", "scale", "x", "y", "rise", "origin", "time", "ease", "delay"];
  for (const { file, icons } of sets) for (const [name, icon] of Object.entries(icons)) {
    const say = (what) => found.push(`icons/set/${file}: ${name} ${what}`);
    if (seen.has(name)) say(`is in ${seen.get(name)} too`);
    seen.set(name, file);
    if (!/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(name)) say("has a name that is not in small letters with hyphens");
    for (const key of Object.keys(icon)) if (!parts.includes(key)) say(`has an unknown setting, ${key}`);
    const drawn = typeof icon.d === "string" ? ["all"] : Object.keys(icon.d ?? {}), moving = Object.entries(icon.move ?? {});
    if (!drawn.length) say("has no drawing");
    if (!moving.length) say("does not move");
    for (const [part, move] of moving) {
      if (!drawn.includes(part)) say(`moves ${part}, which is not drawn`);
      if (!moves[move.use]) say(`uses a movement that is not in moves.js, ${move.use}`);
      for (const key of Object.keys(move)) if (!settings.includes(key)) say(`has an unknown setting, ${key}`);
      // The engine adds the unit itself. "7deg" would become "7degdeg", and the part would stand still
      for (const one of ["turn", "skew", "scale", "x", "y", "rise", "time", "delay"]) if (move[one] != null && typeof move[one] !== "number" && !(one === "scale" && /^-?[\d.]+, -?[\d.]+$/.test(move[one]))) say(`has ${one}: ${JSON.stringify(move[one])}. Write a number without its unit`);
      if ((move.delay ?? 0) + (move.time ?? 600) > 1000) say("moves for longer than a second");
    }
  }
  const used = new Set(Object.values(icons).flatMap(({ move }) => Object.values(move ?? {}).map(({ use }) => use)));
  for (const name of Object.keys(moves)) if (!used.has(name)) found.push(`icons/moves.js: no icon uses ${name}`);
  return found;
}

const key = (name) => (/^[a-zA-Z_$][\w$]*$/.test(name) ? name : JSON.stringify(name));
const lit = (value) => (Array.isArray(value) ? `[${value.map(lit).join(", ")}]` : value && typeof value === "object" ? `{ ${Object.entries(value).map(([name, one]) => `${key(name)}: ${lit(one)}`).join(", ")} }` : JSON.stringify(value));
// What the page needs: words to search with stay behind
const slim = ({ d, offset, unseen, move, raw }) => (raw ? { raw } : { d, ...(offset ? { offset } : {}), ...(unseen ? { unseen } : {}), move });
const note = (from) => `// Made from ${from} by: node scripts/check.mjs --stamp. Do not edit\n`;
// The engine as a plain script: the same lines, without the word export
const engine = () => read("engine.js").replace(/^(?:\/\/.*\n)+/, "").replace(/^export /gm, "").trim();
const indent = (text) => text.replace(/^(?=.)/gm, "  ");
const names = Object.keys(icons);

function script() {
  return `// Animated icon set, drawn for this system. Load with icons.css. Rules: references/design.md, "Icons".
//   <svg class="glyph" aria-hidden="true"><use href="#icon-bell"/></svg>
// An icon plays once when its link, button or label is pointed at, tapped or reached by keyboard.
// Add data-play to play it as it appears, or call playIcon(svg).
// morphIcon(button, "check") bends the lines of its icon into another icon. Give it the svg or whatever holds it.
// addIcon("name", { d, move }) teaches it one of your own. To load only the icons you use: icons/README.md
${note("icons/")}(() => {
${indent(engine())}

  // Each icon is one path, or named parts that move by themselves
  const groups = {
${sets.map(({ group, icons }) => `    ${lit(group)}: {\n${Object.entries(icons).map(([name, icon]) => `      ${key(name)}: ${lit(slim(icon))},`).join("\n")}\n    },`).join("\n")}
  };
  for (const set of Object.values(groups)) for (const [name, icon] of Object.entries(set)) add(name, icon);
  add("theme", ${lit(theme)});
  start();

  window.playIcon = play;
  window.morphIcon = morph;
  window.addIcon = add;
  window.designIcons = Object.fromEntries(Object.entries(groups).map(([group, set]) => [group, Object.keys(set)]));
})();
`;
}

export function made() {
  const list = `${note("icons/set/")}// Every group, its names, and what else people may call them. For a picker or a search\nexport const groups = {\n${sets.map(({ group, icons }) => `  ${lit(group)}: {\n${Object.entries(icons).map(([name, { also = "" }]) => `    ${key(name)}: ${lit(also)},`).join("\n")}\n  },`).join("\n")}\n};\n`;
  const out = {
    "assets/foundations/icons.js": script(),
    "assets/icons.css": `/* Icon motion. Each icon moves in the way its meaning suggests, once, in --icon-time.\n   Reduced motion is handled in components.css, which turns all animation off.\n   ${note("icons/").trim().slice(3)} */\n\n${motion()}${themeCss}`,
    "icons/all.js": `${note("icons/set/")}// Every icon at once. To load only what you use, import them one by one: import "living-ink/icons/bell"\nimport { add } from "./core.js";\n${sets.map(({ file }, i) => `import set${i} from "./set/${file}";`).join("\n")}\n\nfor (const set of [${sets.map((_, i) => `set${i}`).join(", ")}]) for (const [name, icon] of Object.entries(set)) add(name, icon);\nexport * from "./core.js";\n`,
    "icons/names.js": list,
    "examples/icon-names.js": list, // the sample page loads only from examples/ and assets/, so it works wherever those two are
    "icons/names.d.ts": `${note("icons/set/")}export type IconName =\n${names.map((name) => `  | "${name}"`).join("\n")};\nexport declare const groups: Record<string, Partial<Record<IconName, string>>>;\n`,
  };
  for (const name of names) out[`icons/one/${name}.js`] = `${note(`icons/set/${sets.find(({ icons }) => name in icons).file}`)}import { add } from "../core.js";\n\nexport default add(${lit(name)}, ${lit(slim(icons[name]))});\n`;
  return out;
}

export function bundle(wanted) {
  const some = new Set( // only the movements these icons make
    wanted.flatMap((name) => Object.values(icons[name].move).map(({ use }) => use)));
  return `// Living Ink icons: ${wanted.join(", ")}\n// Made by: living-ink icons. It needs no stylesheet and nothing else\n(() => {\n${indent(engine())}\n\n  const sheet = new CSSStyleSheet();\n  sheet.replaceSync(${lit(alone([...some]))});\n  document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];\n${wanted.map((name) => `  add(${lit(name)}, ${lit(slim(icons[name]))});`).join("\n")}\n  start();\n  window.playIcon = play;\n  window.morphIcon = morph;\n  window.addIcon = add;\n})();\n`;
}

export function find(words) {
  const all = words.toLowerCase().split(/\s+/).filter(Boolean);
  return names.filter((name) => { const text = `${name} ${name.replaceAll("-", " ")} ${icons[name].also ?? ""} ${icons[name].group}`.toLowerCase(); return all.every((word) => text.includes(word)); });
}
