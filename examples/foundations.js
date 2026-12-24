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

for (const step of ["0-5", 1, "1-5", 2, "2-5", 3, "3-5", 4, "4-5", 5, "5-5", 6, "6-5", 7, "7-5", 8, 9, 10, 11]) {
  document.querySelector("#spaces").insertAdjacentHTML("beforeend",
    `<div class="space-row"><code>--space-${step}</code><span style="width: var(--space-${step})"></span><small class="quiet">${parseFloat(getComputedStyle(document.documentElement).getPropertyValue(`--space-${step}`)) * 16}px</small></div>`);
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

// Icon morph: there and back, and any icon into any other
document.querySelector("#icon-morph").addEventListener("click", ({ target }) => {
  const button = target.closest("[data-morphs]");
  if (!button) return;
  const [first, second] = button.dataset.morphs.split(" "), next = button.querySelector("svg").dataset.icon === first ? 1 : 0;
  window.morphIcon(button, [first, second][next]);
  button.setAttribute("aria-label", button.dataset.says.split(", ")[next]);
});
document.querySelector("#next-icon").addEventListener("click", () => {
  const svg = document.querySelector("#any-icon"), names = Object.values(window.designIcons).flat().filter((name) => name !== svg.dataset.icon);
  const name = names[Math.floor(Math.random() * names.length)];
  window.morphIcon(svg, name);
  document.querySelector("#any-name").textContent = name;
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
    "map-pin": "location place marker", globe: "world web internet", history: "past recent", alarm: "clock", plane: "flight travel", car: "drive vehicle", bed: "sleep hotel", laptop: "computer", mobile: "phone", desktop: "computer screen monitor", database: "data storage", code: "developer", camera: "photo", voice: "talk speak wave sound ai", microphone: "voice record", volume: "sound speaker", "volume-off": "mute silent", "microphone-off": "mute", film: "movie video", wifi: "internet network",
    quote: "citation", unlock: "open", password: "secret", accessibility: "a11y", terminal: "console command", branch: "git", bug: "error insect", plugin: "extension puzzle", bot: "robot ai", rain: "weather", temperature: "thermometer heat", leaf: "nature plant green", pulse: "health heart", "first-aid": "medical health", pill: "medicine", coffee: "drink cup break", meal: "food eat restaurant",
    paste: "clipboard insert", swap: "exchange switch transfer replace", move: "drag arrows pan reposition", unlink: "disconnect broken detach", eraser: "rubber clear wipe", brush: "paint format style", gear: "cog settings machine engine", pointer: "cursor mouse arrow", unfold: "expand all open", fold: "collapse all shut", first: "start beginning page", last: "end final page", columns: "split layout", palette: "paint colour color theme art",
    verified: "approved badge official trusted", siren: "emergency urgent ambulance police alarm", forward: "send on share", "reply-all": "respond everyone", contacts: "address book people directory", headset: "headphones audio call centre agent", broadcast: "live signal radio sensor stream", neutral: "meh face emoji feedback", sad: "unhappy face emoji feedback bad", hash: "number channel tag topic",
    checklist: "tasks to do tick list audit", "file-check": "approved document signed off", "file-search": "review inspect audit document", spreadsheet: "excel table csv", contract: "agreement signed legal document", certificate: "award diploma licence license", stamp: "approve seal official", newspaper: "news article press", presentation: "slides board training lecture",
    money: "cash banknote pay salary", ticket: "coupon voucher pass event", barcode: "product code scan sku", umbrella: "insurance cover protection", scales: "law legal justice balance compliance weigh", gavel: "auction court judge legal ruling", safe: "vault deposit treasury", savings: "piggy bank deposit", till: "cash register point of sale pos checkout", exchange: "currency foreign convert refund", "chart-scatter": "dots plot graph",
    "calendar-add": "new event booking appointment", locate: "gps crosshair my position", navigate: "directions arrow gps north", bus: "transport public", train: "rail metro transport", ship: "boat sea freight port vessel", bicycle: "bike cycle", luggage: "suitcase travel baggage trip", keyboard: "typing shortcuts keys", "wifi-off": "offline no internet network", rewind: "back faster", "fast-forward": "skip faster", shuffle: "random mix", captions: "subtitles cc", cctv: "security camera surveillance",
    strikethrough: "cross out", "align-justify": "paragraph full", indent: "nest right", outdent: "left", superscript: "power exponent footnote", subscript: "formula", "user-check": "approved verified member attendance", fingerprint: "biometric identity touch", crown: "owner premium admin king", vote: "ballot election poll", workflow: "automation process steps", rocket: "launch deploy release start", network: "nodes connections graph", merge: "git join combine", braces: "json data curly brackets api", chip: "processor cpu hardware computer",
    stethoscope: "doctor medical clinic", syringe: "injection vaccine needle", tooth: "dentist dental", flask: "lab test chemistry experiment", microscope: "lab science research", dna: "genetics biology", hospital: "clinic medical", "room-service": "hotel concierge bell cloche food", warehouse: "storage depot garage", factory: "manufacturing plant production industry", crane: "construction building site port", lift: "elevator floors", stock: "inventory boxes goods pallet", forklift: "warehouse logistics", "hard-hat": "helmet safety construction builder", weight: "kg mass heavy load", ruler: "measure size length dimensions", sofa: "furniture couch living room", fan: "ventilation air cooling",
    plug: "electricity power socket charge", solar: "panel sun energy renewable", "wind-turbine": "energy renewable power", fuel: "petrol gas diesel pump station", tap: "water faucet utility plumbing", recycle: "waste green reuse", plant: "seedling grow garden sprout", tree: "forest park pine", wheat: "grain crop farm harvest", tractor: "farm agriculture machine", paw: "pet animal vet dog cat",
    "add-circle": "plus new create", "minus-circle": "remove less subtract", "close-circle": "cancel clear dismiss x", select: "marquee selection dashed area all", focus: "frame viewfinder center target", restart: "replay rotate left again reset",
    sync: "update reload refresh exchange", flip: "mirror reflect horizontal", magic: "wand auto automatic ai enhance", sparkles: "ai generate new magic stars", hand: "stop raise wave hello pan grab", "arrow-up-right": "diagonal north east open",
    "arrow-up-left": "diagonal north west", "arrow-down-right": "diagonal south east", "arrow-down-left": "diagonal south west", "corner-down-right": "nested child turn sub", "corner-down-left": "enter return key line break", "more-vertical": "kebab dots menu options",
    nib: "pen ink fountain write author", lamp: "light desk", magnet: "attract snap pull", bucket: "pail fill clean", "paint-roller": "decorate wall theme", screwdriver: "tool repair fix",
    shirt: "clothes wear fashion tee", hanger: "clothes wardrobe laundry", backpack: "school travel bag", glasses: "spectacles read view", lifebuoy: "help support rescue", extinguisher: "fire safety",
    cone: "traffic road works careful", split: "columns panes side by side", "picture-in-picture": "pip floating window video", progress: "loading bar percent", slider: "range adjust", "shield-off": "unsafe unprotected",
    "shield-alert": "security warning risk", infinity: "unlimited forever loop endless", basket: "shopping cart checkout", diamond: "gem premium jewel value", medal: "award winner prize rank", passport: "travel identity border document",
    unbox: "package open delivery parcel", "chart-area": "graph statistics trend", "chart-donut": "ring share pie statistics", files: "documents copy several", "file-remove": "delete document minus", "file-code": "script source json",
    "file-image": "picture photo jpg png", "file-lock": "private secret protected", "file-download": "save get export", "file-upload": "send import", "folder-check": "done saved complete", "phone-incoming": "call receive",
    "phone-outgoing": "call dial", "phone-missed": "call declined ended", "chat-question": "faq ask help", chats: "conversation discussion messages forum", rss: "feed subscribe news", podcast: "audio show listen",
    "calendar-close": "cancel event delete date", parking: "car park garage", "traffic-light": "signal stop go", road: "street highway drive way", signpost: "direction way guide", anchor: "harbour port boat marine",
    scooter: "kick ride electric", helicopter: "fly rescue aircraft", "steering-wheel": "drive driver control", stairs: "steps floor climb level", city: "town skyline urban office", tent: "camp outdoor holiday",
    mountain: "hike landscape outdoor peak", bath: "tub bathroom wash", shower: "bathroom wash water", tablet: "ipad screen device", watch: "wrist smartwatch time", tv: "television screen show",
    mouse: "scroll click computer", headphones: "listen music audio", speaker: "sound audio loud", gamepad: "game controller play console", router: "internet modem network", usb: "cable connect plug port",
    bluetooth: "wireless connect", "hard-drive": "disk storage ssd", remote: "control tv", "battery-low": "empty charge power", "battery-charging": "charge power electric", signal: "reception mobile network bars",
    cast: "stream screen share airplay", "video-off": "camera disabled meeting", fridge: "kitchen cold food", "washing-machine": "laundry clothes", record: "recording capture live", playlist: "queue songs music",
    equaliser: "equalizer sound levels audio", "repeat-one": "loop again song", eject: "remove disc", disc: "vinyl album cd record", contrast: "brightness display theme", piano: "keys music instrument",
    "text-size": "font bigger smaller aa", paragraph: "pilcrow text block", highlighter: "marker mark colour text", "text-wrap": "line break fold", "line-height": "spacing leading paragraph", spellcheck: "grammar proof correct language",
    "clear-format": "plain remove style text", "user-circle": "account profile avatar person", "user-search": "find person people candidate", "user-lock": "blocked private account", walk: "person pedestrian foot steps", wheelchair: "access disabled mobility",
    baby: "child infant family", commit: "git version change", "pull-request": "git merge review code", variable: "value parameter formula", cookie: "consent privacy biscuit", brain: "think ai mind memory learning",
    "partly-cloudy": "sun cloud day forecast", fog: "mist haze", wind: "air breeze blow", sunrise: "morning dawn", sunset: "evening dusk", "water-drop": "humidity liquid",
    snowflake: "cold winter frozen ice", rainbow: "colour pride hope", flame: "fire hot streak trending burn", waves: "sea swim water pool ocean", planet: "space saturn world astronomy", atom: "science physics react nuclear",
    telescope: "stars astronomy look explore", flower: "garden spring plant blossom", mushroom: "forest fungus", fish: "seafood sea animal", bird: "animal tweet fly", cat: "pet animal kitten",
    dog: "pet animal puppy", butterfly: "insect garden change", bandage: "plaster injury heal wound", "heart-pulse": "health rate cardio beat", dumbbell: "gym fitness exercise weight", sleep: "snooze night rest zzz",
    wine: "drink bar alcohol", beer: "drink bar pub", cake: "birthday celebrate dessert party", pizza: "slice fast food", burger: "fast food lunch", cherries: "fruit fresh sweet",
    "ice-cream": "dessert sweet summer", bottle: "drink water milk", "chef-hat": "cook kitchen restaurant", "ev-charger": "electric car station", football: "soccer ball game", basketball: "ball game hoop",
    dice: "random chance game luck", chess: "pawn strategy game", cards: "play poker deck", masks: "theatre drama show arts", balloon: "party celebrate birthday", circle: "round shape",
    square: "shape box", triangle: "shape", hexagon: "shape polygon", equals: "same maths result", divide: "maths split", "plus-minus": "maths tolerance",
    sigma: "sum total maths", pi: "maths constant"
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
