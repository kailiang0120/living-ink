// What makes the icons work: it draws them, plays them and bends one into another. It knows no icon by itself; add() teaches it one.
//   add("bell", icon)        icon: { d, offset, move, unseen }. The records are in set/, and the way to write one is in README.md here
//   svg("bell", { size })    its markup, for a server or a template. Works without a page
//   play(svg)                plays it once
//   morph(button, "check")   bends the lines of its icon into another icon. Give it the svg or whatever holds it
//   start()                  fills every <svg><use href="#icon-bell"/></svg> on the page, now and later, and plays them when people point at them
// An icon plays once when its link, button or label is pointed at or reached by keyboard. Add data-play to play it as it appears.
const icons = {}, drawings = new Map(), SVG = "http://www.w3.org/2000/svg";
let missing, started = false, waiting;

export const has = (name) => Object.hasOwn(icons, name);
// What to do about an icon nobody has added yet: ask is given its name, and may add it later
export function whenMissing(ask) { missing = ask; if (started) fillAll(document); }
export function add(name, icon) {
  icons[name] = icon;
  drawings.delete(name);
  // One look round the page for all the icons that are added together
  if (started) waiting ??= Promise.resolve().then(() => { waiting = undefined; fillAll(document); });
  return { name, ...icon, toString: () => svg(name) };
}

const view = (name) => `${(icons[name].offset ?? [0, 0]).join(" ")} 20 20`;
// How far, round which point and how late a part moves. What it does is its class, and css.js says what each one is
const units = { turn: "deg", skew: "deg", scale: "", x: "px", y: "px", rise: "px" };
const styleOf = (move) => [
  ...Object.keys(units).filter((key) => move[key] != null).map((key) => `--${key}: ${move[key]}${units[key]}`),
  ...(move.origin ? [`transform-origin: ${move.origin}`] : []),
  ...(move.time ? [`animation-duration: ${move.time}ms`] : []),
  ...(move.ease ? [`animation-timing-function: ${move.ease}`] : []),
  ...(move.delay ? [`animation-delay: ${move.delay}ms`] : []),
].join("; ");
function markup(name, still) {
  const icon = icons[name];
  if (icon.raw) return icon.raw;
  return Object.entries(typeof icon.d === "string" ? { all: icon.d } : icon.d).map(([key, d]) => {
    const move = icon.move?.[key], style = still && move ? styleOf(move) : "";
    return `<path class="i-${key}${move ? ` m-${move.use}` : ""}${icon.unseen?.includes(key) ? " i-unseen" : ""}" pathLength="1" d="${d}"${style ? ` style="${style}"` : ""}/>`;
  }).join("");
}

// The line gets thinner as the icon grows, so all of them look drawn with one pen
export function svg(name, { size, label } = {}) {
  if (!has(name)) throw new Error(`There is no icon called "${name}"`);
  const safe = label?.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
  const line = size ? ` width="${size}" height="${size}" style="width: ${size}px; height: ${size}px; stroke-width: ${size <= 16 ? 1.75 : size <= 20 ? 1.5 : size <= 28 ? 1.4 : 1.2}"` : "";
  return `<svg class="glyph" data-icon="${name}" viewBox="${view(name)}"${line} ${safe ? `role="img" aria-label="${safe}"` : 'aria-hidden="true"'}>${markup(name, true)}</svg>`;
}

function fill(svg) {
  const name = svg.querySelector("use")?.getAttribute("href")?.replace("#icon-", "");
  if (!name) return;
  if (!has(name)) return missing?.(name); // it may be in the page's own sprite, or still on its way
  svg.dataset.icon = name;
  svg.setAttribute("viewBox", view(name));
  svg.innerHTML = markup(name);
  // Set from here and not in the markup, so it also works where a page forbids styles in its markup
  if (icons[name].move) for (const path of svg.children) { const move = icons[name].move[path.classList[0].slice(2)]; if (move) path.style.cssText = styleOf(move); }
  if ("play" in svg.dataset) play(svg);
}

// Plays to the end even if the pointer leaves, so icons never snap back
export function play(svg) {
  if (svg.classList.contains("play")) return;
  svg.classList.add("play");
  Promise.allSettled(svg.getAnimations({ subtree: true }).map((animation) => animation.finished))
    .then(() => svg.classList.remove("play"));
}

// Morph: every line of an icon as many points along it, so any line can bend into any other
const POINTS = 48, moving = new WeakMap();
function linesOf(name) {
  if (drawings.has(name)) return drawings.get(name);
  const { d: drawn, unseen, offset: [right, down] = [0, 0] } = icons[name], path = document.createElementNS(SVG, "path"), found = [];
  for (const d of typeof drawn === "string" ? [drawn] : Object.keys(drawn).filter((key) => !unseen?.includes(key)).map((key) => drawn[key])) {
    let from = "M0 0"; // where the pen was lifted: a small m counts from there
    for (const piece of d.split(/(?=[Mm])/)) {
      path.setAttribute("d", from + piece);
      const long = path.getTotalLength(), line = Array.from({ length: POINTS }, (_, i) => { const { x, y } = path.getPointAtLength(Math.max(0.001, long * i / (POINTS - 1))); return [x - right, y - down]; });
      found.push(line);
      const [x, y] = line[/z\s*$/i.test(piece) ? 0 : POINTS - 1];
      from = `M${x + right} ${y + down}`;
    }
  }
  drawings.set(name, found);
  return found;
}
const gap = (a, b) => a.reduce((sum, [x, y], i) => sum + Math.hypot(x - b[i][0], y - b[i][1]), 0);
// One line that has to become many is cut into as many pieces, the longest line first. Copies of it would scribble over each other
const length = (line) => line.reduce((sum, [x, y], i) => i ? sum + Math.hypot(x - line[i - 1][0], y - line[i - 1][1]) : 0, 0);
function cut(lines, many) {
  const parts = lines.map(() => 1), long = lines.map(length);
  for (let left = many - lines.length; left > 0; left--) { let most = 0; for (const i of parts.keys()) if (long[i] / parts[i] > long[most] / parts[most]) most = i; parts[most]++; }
  const at = (line, place) => { const i = Math.min(POINTS - 2, Math.floor(place)), rest = place - i; return [0, 1].map((k) => line[i][k] + (line[i + 1][k] - line[i][k]) * rest); };
  return lines.flatMap((line, i) => Array.from({ length: parts[i] }, (_, k) => line.map((_, n) => at(line, (POINTS - 1) * (k + n / (POINTS - 1)) / parts[i]))));
}
// Which old line becomes which new one: the nearest first. When one side has more lines, some split or run together
function pairs(old, next) {
  if (next.length > old.length * 2) old = cut(old, next.length); else if (old.length > next.length * 2) next = cut(next, old.length);
  const all = old.flatMap((a, i) => next.map((b, j) => { const back = [...b].reverse(), one = gap(a, b), two = gap(a, back); return { i, j, a, b: one <= two ? b : back, far: Math.min(one, two) }; })).sort((x, y) => x.far - y.far);
  const usedOld = new Set(), usedNext = new Set(), chosen = [];
  const take = (free) => { for (const pair of all) if (free(pair)) { usedOld.add(pair.i); usedNext.add(pair.j); chosen.push(pair); } };
  take(({ i, j }) => !usedOld.has(i) && !usedNext.has(j));
  take(({ i, j }) => !usedOld.has(i) || !usedNext.has(j));
  return chosen;
}
export async function morph(target, name) {
  const svg = target?.localName === "svg" ? target : target?.querySelector("svg");
  if (!svg) return;
  if (!has(name)) await missing?.(name);
  if (!has(name)) { console.warn(`morphIcon: there is no icon called "${name}"`); return svg; }
  if (svg.querySelector(":scope > use")) fill(svg);
  const was = svg.dataset.icon;
  if (was === name) return moving.get(svg)?.done ?? svg;
  const old = moving.get(svg)?.now ?? (icons[was]?.d ? linesOf(was) : null); // changed its mind halfway: go on from there
  cancelAnimationFrame(moving.get(svg)?.frame);
  moving.get(svg)?.end();
  svg.classList.remove("play");
  svg.innerHTML = `<use href="#icon-${name}"/>`;
  fill(svg);
  if (!old || document.hidden || !svg.isConnected || matchMedia("(prefers-reduced-motion: reduce)").matches) return svg;
  const [right, down] = icons[name].offset ?? [0, 0], both = pairs(old, linesOf(name)), pen = document.createElementNS(SVG, "path"), state = {};
  pen.setAttribute("class", "i-morph");
  svg.append(pen);
  svg.setAttribute("data-morph", "");
  moving.set(svg, state);
  state.done = new Promise((resolve) => { state.end = () => { pen.remove(); svg.removeAttribute("data-morph"); moving.delete(svg); resolve(svg); }; });
  let start;
  const step = (time) => {
    start ??= time;
    const part = Math.min(1, (time - start) / 380), ease = part < 0.5 ? 4 * part ** 3 : 1 - (2 - 2 * part) ** 3 / 2;
    state.now = both.map(({ a, b }) => a.map(([x, y], i) => [x + (b[i][0] - x) * ease, y + (b[i][1] - y) * ease]));
    pen.setAttribute("d", state.now.map((line) => `M${line.map(([x, y]) => `${(x + right).toFixed(2)} ${(y + down).toFixed(2)}`).join("L")}`).join(""));
    if (part < 1 && svg.isConnected) state.frame = requestAnimationFrame(step); else state.end();
  };
  step(performance.now());
  return state.done;
}

const triggers = ".empty, .points > li, .drop, .files li, .notice, .avatar, .input-wrap, .page-header li, [role=\"option\"], a, button, label, summary, [data-animate]";
const playIn = (trigger) => trigger?.querySelectorAll("svg[data-icon]").forEach((svg) => { if (svg.closest(triggers) === trigger) play(svg); }); // a button inside plays its own
const fillAll = (root) => root.querySelectorAll("svg:has(> use[href^='#icon-'])").forEach(fill);

export function start() {
  if (started) return;
  started = true;
  document.addEventListener("pointerover", (event) => {
    const trigger = event.target.closest(triggers);
    if (trigger && !trigger.contains(event.relatedTarget)) playIn(trigger);
  });
  document.addEventListener("focusin", (event) => {
    if (event.target.matches(":focus-visible")) playIn(event.target.closest(triggers));
  });
  fillAll(document);
  // Only what is new is searched, never all that is around it: a list of a thousand rows would be read a thousand times
  new MutationObserver((changes) => {
    for (const { addedNodes } of changes) for (const node of addedNodes) {
      if (node.nodeType !== 1 || !node.isConnected) continue;
      const svg = node.localName === "use" ? node.parentNode : node;
      if (svg.localName === "svg" && svg.querySelector(":scope > use[href^='#icon-']")) fill(svg);
      else if (svg.namespaceURI !== SVG) fillAll(svg);
    }
  }).observe(document.documentElement, { childList: true, subtree: true });
}
