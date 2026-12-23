// Swatches and spacing bars read the live tokens, so they always match tokens.css.
const colours = {
  ground: "Page", sunken: "Set back", raised: "Floating",
  ink: "Text", "ink-2": "Supporting text", line: "Dividers", "line-strong": "Control edges",
  accent: "Act", "accent-hover": "Act, hover", "accent-soft": "Selected", "on-accent": "Text on accent",
  live: "Ink in use", "on-live": "Text on ink in use", mark: "Needs attention, big ink", "on-mark": "Text on the mark",
};
const toHex = (rgb) => "#" + rgb.match(/\d+/g).slice(0, 3).map((n) => Number(n).toString(16).padStart(2, "0")).join("");

const swatches = document.querySelector("#swatches");
for (const [name, job] of Object.entries(colours)) {
  const item = document.createElement("li");
  item.innerHTML = `<span class="swatch" style="background: var(--${name})"></span><strong>${job}</strong><code>--${name}</code><code class="quiet"></code>`;
  swatches.append(item);
}

function showValues() {
  for (const item of swatches.children) {
    item.lastElementChild.textContent = toHex(getComputedStyle(item.firstElementChild).backgroundColor);
  }
}
document.addEventListener("themechange", showValues);
showValues();

for (let step = 1; step <= 8; step++) {
  document.querySelector("#spaces").insertAdjacentHTML("beforeend",
    `<div class="space-row"><code>--space-${step}</code><span style="width: var(--space-${step})"></span></div>`);
}

// Every icon, at 32px and at its two working sizes
const glyph = (name, size) => `<svg class="glyph" aria-hidden="true" style="width: ${size}px; height: ${size}px"><use href="#icon-${name}"/></svg>`;
document.querySelector("#icon-groups").innerHTML = Object.entries(window.designIcons).map(([group, names]) => `
  <h4>${group}</h4>
  <ul class="icon-list">${names.map((name) => `<li><button type="button">${glyph(name, 32)}<span class="row">${glyph(name, 20)}${glyph(name, 16)}</span><code>${name}</code></button></li>`).join("")}</ul>`).join("");
const playAll = (root) => root.querySelectorAll("svg[data-icon]").forEach(window.playIcon);
document.querySelector("#play-all").addEventListener("click", () => {
  document.querySelectorAll(".icon-list li:not([hidden]) button").forEach((tile, i) => setTimeout(() => playAll(tile), i * 60));
});
document.querySelector("#icon-groups").addEventListener("click", (event) => {
  const tile = event.target.closest("button");
  if (tile) playAll(tile);
});

// Find an icon by its name, its group, or what people may call it instead
{
  const also = {
    add: "plus new create", minus: "remove less", close: "cancel dismiss cross x", check: "tick done yes ok", search: "find magnifier", edit: "pencil write change", delete: "trash bin remove", copy: "duplicate", link: "url chain", download: "save get", upload: "send file", undo: "back revert", refresh: "reload sync", filter: "funnel", sort: "order", settings: "gear cog options preferences", redo: "forward", cut: "scissors", save: "disk floppy", attach: "paperclip", star: "favourite favorite rating", heart: "like love favourite favorite", tag: "label price", expand: "fullscreen maximise maximize", shrink: "minimise minimize", drag: "move handle grip", repeat: "loop", power: "off on",
    menu: "hamburger", more: "dots ellipsis", home: "house", external: "open new tab", "sign-out": "logout log out exit leave", "sign-in": "login log in enter",
    user: "person profile account", users: "people team group members", calendar: "date day", hourglass: "wait", clock: "time hour", bell: "notification alert", mail: "email envelope letter", image: "photo picture", lock: "secure private", eye: "view show see", "eye-off": "hide hidden", key: "access", shield: "security safe protect", bulb: "idea tip light", bolt: "fast lightning energy", target: "goal aim", wrench: "tool repair fix", box: "package parcel", gift: "present reward", cart: "shopping basket", truck: "delivery shipping", hammer: "tool build",
    dropdown: "select", switch: "toggle", mark: "highlight", grid: "tiles", info: "information about", help: "question support", success: "check done ok", warning: "alert caution danger", sun: "light day", moon: "dark night", error: "fail problem", block: "ban forbidden stop",
    briefcase: "work job", building: "office company", wallet: "money pay", card: "credit payment", coins: "money cash", receipt: "bill invoice", percent: "discount", bag: "shopping", store: "shop", bank: "finance", trophy: "award win", education: "school graduate course", gauge: "speed meter", hierarchy: "organisation organization tree",
    note: "memo", signature: "sign", bookmark: "save", scan: "read", chat: "message talk", phone: "call", at: "mention email", megaphone: "announce", comment: "message", smile: "happy emoji face", language: "translate", support: "help headset", "thumbs-up": "like good", "thumbs-down": "dislike bad",
    "map-pin": "location place marker", globe: "world web internet", history: "past recent", alarm: "clock", plane: "flight travel", car: "drive vehicle", bed: "sleep hotel", laptop: "computer", mobile: "phone", desktop: "computer screen monitor", database: "data storage", code: "developer", camera: "photo", microphone: "voice record", volume: "sound speaker", "volume-off": "mute silent", "microphone-off": "mute", film: "movie video", wifi: "internet network",
    quote: "citation", unlock: "open", password: "secret", accessibility: "a11y", terminal: "console command", branch: "git", bug: "error insect", plugin: "extension puzzle", bot: "robot ai", rain: "weather", temperature: "thermometer heat", leaf: "nature plant green", pulse: "health heart", "first-aid": "medical health", pill: "medicine", coffee: "drink cup break", meal: "food eat restaurant",
  };
  const field = document.querySelector("#find-icon"), count = document.querySelector("#icon-count"), lists = [...document.querySelectorAll(".icon-list")];
  const all = lists.flatMap((list) => [...list.children].map((item) => { const name = item.querySelector("code").textContent; return { item, text: `${name} ${name.replaceAll("-", " ")} ${also[name] ?? ""} ${list.previousElementSibling.textContent}`.toLowerCase() }; }));
  const find = () => {
    const words = field.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    let many = 0;
    for (const { item, text } of all) { item.hidden = !words.every((word) => text.includes(word)); many += item.hidden ? 0 : 1; }
    for (const list of lists) list.hidden = list.previousElementSibling.hidden = ![...list.children].some((item) => !item.hidden);
    count.textContent = !words.length ? `${all.length} icons` : many ? `${many} of ${all.length} icons` : `No icon for “${field.value.trim()}”. Try another word.`;
    document.querySelector("#play-all").disabled = !many;
  };
  field.addEventListener("input", find);
  find();
}

/* Hero: how much ink follows the pointer */
document.querySelector("#hero-amount").addEventListener("input", ({ target }) => {
  for (const hero of document.querySelectorAll(".hero")) hero.dataset.amount = [0.5, 0.75, 1, 1.6, 2.2, 3][target.value];
});

/* Ink: how fast its drops fall */
document.querySelector("#hero-speed").addEventListener("input", ({ target }) => document.querySelectorAll(".hero").forEach((hero) => { hero.dataset.dropSpeed = [0.3, 0.6, 1, 1.5, 2][target.value]; }));
