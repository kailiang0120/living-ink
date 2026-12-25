// The icon library: all the names are there at once, so a browser's own search and a screen reader find them too. The drawings are not:
// a tile is drawn as it comes near the window and wiped when it is far away again, and only what is in sight moves.
// If the names or the drawings do not arrive, the page says so and offers to try again.

// The line gets thinner as the icon grows: references/design.md, "Icons"
const line = { 16: 1.75, 20: 1.5, 24: 1.4, 32: 1.25 };
const glyph = (name, size) => `<svg class="glyph" aria-hidden="true" style="width: ${size}px; height: ${size}px; stroke-width: ${line[size]}"><use href="#icon-${name}"/></svg>`;
const field = document.querySelector("#find-icon"), group = document.querySelector("#icon-group"), count = document.querySelector("#icon-count"), failed = document.querySelector("#icons-failed"), again = failed.querySelector("button"), next = document.querySelector("#next-icon"), playSeen = document.querySelector("#play-seen"), room = document.querySelector("#icon-groups");

let groups = {}, lists = [], all = [];
const nameOf = new Map(), drawings = document.querySelector('script[src*="foundations/icons.js"]').src;

// Another address for each try, because a browser keeps the bad answer of the last one
async function get(tries) {
  const other = tries ? `&try=${tries}` : "";
  const names = import(document.querySelector("#icon-names").href + other);
  if (!window.playIcon) await new Promise((done, stop) => document.head.append(Object.assign(document.createElement("script"), { src: `${drawings}&try=${tries + 1}`, onload: done, onerror: stop })));
  if (!window.playIcon) throw new Error("The drawings did not arrive");
  ({ groups } = await names);
}
async function start(tries = 0) {
  count.textContent = "Getting the icons…";
  again.setAttribute("aria-disabled", "true");
  try { await get(tries); } catch (error) {
    if (!tries) return start(1); // it may be an old bad answer that the browser kept: ask once more before saying anything
    console.warn("The icons did not load.", error);
    count.textContent = "";
    again.removeAttribute("aria-disabled");
    again.onclick = () => { if (!again.hasAttribute("aria-disabled")) start(tries + 1); };
    failed.hidden = true; // hidden and shown again, so a second failure is read out too
    requestAnimationFrame(() => { const held = document.activeElement === document.body && tries; failed.hidden = false; if (held) again.focus(); });
    return;
  }
  const held = document.activeElement === again;
  failed.hidden = true;
  show();
  if (held) field.focus();
}
function show() {
  group.insertAdjacentHTML("beforeend", Object.entries(groups).map(([name, icons]) => `<option value="${name}" data-note="${Object.keys(icons).length} icons">${name}</option>`).join(""));
  room.innerHTML = Object.entries(groups).map(([name, icons]) => `<section class="icon-group" aria-label="${name}"><h4>${name}</h4>
  <ul class="icon-list">${Object.keys(icons).map((icon) => `<li><button type="button"><span class="icon-drawn"></span><code>${icon}</code></button></li>`).join("")}</ul></section>`).join("");
  lists = [...room.children].map((section) => ({ section, name: section.querySelector("h4").textContent, tiles: [...section.querySelectorAll("li")] }));
  all = lists.flatMap(({ name, tiles }) => tiles.map((tile) => { const icon = tile.querySelector("code").textContent; return { tile, icon, group: name, text: `${icon} ${icon.replaceAll("-", " ")} ${groups[name][icon]} ${name}`.toLowerCase() }; }));
  for (const { tile, icon } of all) { nameOf.set(tile, icon); near.observe(tile); sight.observe(tile); }
  next.disabled = false;
  find();
}

// Drawn a little before it is seen, a few in each frame, so a quick scroll never waits for them. The last message counts:
// "out of sight" and "in sight" can come together
const waiting = new Set(), near = new IntersectionObserver((changes) => {
  if (!waiting.size) requestAnimationFrame(draw);
  for (const { target, isIntersecting } of changes) if (isIntersecting) waiting.add(target); else { waiting.delete(target); target.querySelector(".icon-drawn").replaceChildren(); }
}, { rootMargin: "500px 0px" });
function draw() {
  const end = performance.now() + 5;
  // What can be seen goes first
  for (const tile of [...waiting].sort((a, b) => seen.has(b) - seen.has(a))) {
    waiting.delete(tile);
    const paper = tile.querySelector(".icon-drawn"), name = nameOf.get(tile);
    if (!paper.firstChild) paper.innerHTML = `${glyph(name, 32)}<span class="row">${glyph(name, 24)}${glyph(name, 20)}${glyph(name, 16)}</span>`;
    if (performance.now() > end) break;
  }
  if (waiting.size) requestAnimationFrame(draw);
}
// What leaves the window stops
const seen = new Set(), sight = new IntersectionObserver((changes) => {
  for (const { target, isIntersecting } of changes) {
    if (isIntersecting) { seen.add(target); continue; }
    seen.delete(target);
    for (const svg of target.querySelectorAll(".play")) svg.classList.remove("play");
  }
});

const play = (tile) => { if (seen.has(tile)) tile.querySelectorAll("svg[data-icon]").forEach(window.playIcon); };
room.addEventListener("click", ({ target }) => { const tile = target.closest("li"); if (tile) play(tile); });
let wave = [];
playSeen.addEventListener("click", () => {
  wave.forEach(clearTimeout);
  wave = all.filter(({ tile }) => seen.has(tile)).map(({ tile }, i) => setTimeout(play, i * 40, tile));
});

function find() {
  if (!all.length) return; // still on its way: what is typed counts when it is here
  const words = field.value.trim().toLowerCase().split(/\s+/).filter(Boolean), one = group.value;
  let many = 0;
  room.classList.toggle("chosen", words.length > 0 || !!one);
  for (const { tile, text, group } of all) {
    const fits = (!one || group === one) && words.every((word) => text.includes(word));
    if (tile.hidden === fits) tile.hidden = !fits;
    if (fits) many++;
  }
  for (const { section, tiles } of lists) section.hidden = tiles.every((tile) => tile.hidden);
  count.textContent = many ? `${words.length || one ? `${many} of ${all.length}` : all.length} icons` : `No icon for “${field.value.trim()}”. Try another word.`;
  playSeen.disabled = !many;
  // Someone further down the page would look at what is below the few that are left
  if ((words.length || one) && room.getBoundingClientRect().top < 0) field.closest(".row").scrollIntoView({ block: "center", behavior: "instant" });
}
// A search goes through every group, also when one was chosen before
field.addEventListener("input", () => {
  if (group.value && field.value) { group.value = ""; group.dispatchEvent(new Event("change", { bubbles: true })); }
  find();
});
group.addEventListener("change", () => { if (group.value) field.value = ""; find(); });
start();

// Icon morph: there and back, and any icon into any other
document.querySelector("#icon-morph").addEventListener("click", ({ target }) => {
  const button = target.closest("[data-morphs]");
  if (!button) return;
  const [first, second] = button.dataset.morphs.split(" "), other = button.querySelector("svg").dataset.icon === first ? 1 : 0;
  window.morphIcon(button, [first, second][other]);
  button.setAttribute("aria-label", button.dataset.says.split(", ")[other]);
});
next.addEventListener("click", () => {
  const svg = document.querySelector("#any-icon"), others = all.map(({ icon }) => icon).filter((name) => name !== svg.dataset.icon);
  const name = others[Math.floor(Math.random() * others.length)];
  window.morphIcon(svg, name);
  document.querySelector("#any-name").textContent = name;
});
