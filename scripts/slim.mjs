// Keeps only the styles that a project uses, in the order they were in, so nothing else changes. No parsing library: CSS is
// rules, and a rule is needed when every class in one of its selectors is a word somewhere in the project.
//   slim(css, words)     words: a Set of every word in the project's files and in the scripts it loads
//   stylesFor(text)      text: all of the project's files. Finds the parts they name, and gives { css, full, parts }
import { readFileSync } from "node:fs";
import { icons } from "./icons.mjs";

// Splits css into its top-level rules: { head, body } for a block, { head } for a line such as @import
function* rules(css) {
  let from = 0, depth = 0, open = 0;
  for (let i = 0; i < css.length; i++) {
    const c = css[i];
    if (c === "/" && css[i + 1] === "*") { i = css.indexOf("*/", i + 2) + 1; if (!i) return; continue; }
    if (c === '"' || c === "'") { while (css[++i] !== c && i < css.length) if (css[i] === "\\") i++; continue; }
    if (c === "{" && !depth++) open = i;
    if (c === "}" && !--depth) { yield { head: css.slice(from, open), body: css.slice(open + 1, i) }; from = i + 1; }
    if (c === ";" && !depth) { yield { head: css.slice(from, i + 1) }; from = i + 1; }
  }
}
const bare = (text) => text.replace(/\/\*[^]*?\*\//g, "").trim();
// Splits at commas that are not inside brackets or quotes
function list(text) {
  const all = [];
  let depth = 0, from = 0, quote = "";
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quote) { if (c === quote) quote = ""; continue; }
    if (c === '"' || c === "'") quote = c;
    else if (c === "(" || c === "[") depth++;
    else if (c === ")" || c === "]") depth--;
    else if (c === "," && !depth) { all.push(text.slice(from, i)); from = i + 1; }
  }
  return [...all, text.slice(from)];
}
// Can this selector match anything? What is inside :not() says nothing. Of :is(a, b), one is enough
function used(selector, words) {
  let rest = "";
  for (let i = 0; i < selector.length; i++) {
    const open = /^:(not|is|where|has|host|nth-[\w-]+)\(/.exec(selector.slice(i));
    if (!open) { rest += selector[i]; continue; }
    let depth = 1, j = i + open[0].length, quote = "";
    for (const from = j; depth; j++) {
      const c = selector[j];
      if (c === undefined) return true; // not understood, so it stays
      if (quote) { if (c === quote) quote = ""; } else if (c === '"' || c === "'") quote = c; else if (c === "(") depth++; else if (c === ")" && !--depth && /^(?:is|where|has)$/.test(open[1]) && !list(selector.slice(from, j)).some((one) => used(one, words))) return false;
    }
    i = j - 1;
  }
  return [...rest.replace(/"[^"]*"|'[^']*'/g, "").matchAll(/\.([a-zA-Z_][\w-]*)/g)].every(([, name]) => words.has(name) || words.begin?.some((start) => name.startsWith(start)));
}


export function stylesFor(text) {
  const read = (file) => readFileSync(new URL(`../${file}`, import.meta.url), "utf8").replace(/\r/g, "");
  const { name } = JSON.parse(read("package.json")), parts = JSON.parse(read("assets/parts.json"));
  const wanted = new Set(parts.filter((part) => part.always)), add = (part) => { wanted.add(part); for (const need of part.needs ?? []) add(parts.find((one) => one.name === need)); };
  for (const part of parts) if ([`${name}/${part.name}"`, `${name}/${part.name}'`, `${part.in}/${part.name}.js`].some((said) => text.includes(said))) add(part);
  // icons.js knows every icon there is. Which ones a project shows is in its own words
  const scripts = [...wanted].filter((part) => part.name !== "icons").map((part) => read(`assets/${part.in}/${part.name}.js`).replace(/^\s*\/\/.*$/gm, ""));
  const words = new Set([...[text, ...scripts].join("\n").matchAll(/[a-zA-Z_][\w-]*/g)].flatMap(([word]) => [word, word.replace(/^icon-/, "")]));
  // Names a script puts together, such as `tone-${n}`: whatever begins like that stays. The pieces of an icon are i-…
  words.begin = ["i-", ...new Set([...[text, ...scripts].join("\n").matchAll(/(?<![\w-])([a-zA-Z][\w-]*-)(?=\$\{|["'`] ?\+|\{\{)/g)].map((one) => one[1]))];
  // The movements that those icons make. When a name is put together, it can be any icon
  if (words.begin.includes("icon-") && /icon-(?=\$\{|["'`] ?\+|\{\{)/.test(text)) words.begin.push("m-");
  else for (const [name, { move }] of Object.entries(icons)) if (words.has(name)) for (const { use } of Object.values(move)) words.add(`m-${use}`);
  words.add("play").add("glyph").add("i-unseen");
  const full = read("assets/components.css") + read("assets/icons.css");
  return { css: slim(full, words), full, parts: [...wanted].map((part) => part.name) };
}

export function slim(css, words) {
  const walk = (text) => {
    const kept = [];
    for (const { head, body } of rules(text)) {
      const name = bare(head);
      if (body === undefined) kept.push(name);
      else if (/^@(?:media|supports|container|layer|scope|starting-style)\b/.test(name)) { const inside = walk(body); if (inside.length) kept.push(`${name} {\n${inside.join("\n")}\n}`); }
      else if (name.startsWith("@")) kept.push(`${name} {${body}}`);
      else {
        const some = list(name).filter((one) => used(one, words));
        if (some.length) kept.push(`${some.map((one) => one.trim()).join(", ")} {${body}}`);
      }
    }
    return kept;
  };
  const kept = walk(css), all = kept.filter((one) => !/^@(?:-webkit-)?keyframes/.test(one)).join("\n");
  // Movements that nothing left asks for go too
  return kept.filter((one) => { const name = /^@(?:-webkit-)?keyframes\s+([\w-]+)/.exec(one)?.[1]; return !name || new RegExp(`(?<![\\w-])${name}(?![\\w-])`).test(all); }).map((one) => one.replace(/\/\*[^]*?\*\//g, "")).join("\n") + "\n";
}
