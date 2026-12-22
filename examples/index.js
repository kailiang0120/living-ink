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

// What each dialog says when it is done
const done = { delete: "Belt sander deleted.", add: "Borrower added.", return: "Return recorded for the belt sander." };
for (const dialog of document.querySelectorAll("dialog")) {
  dialog.addEventListener("close", () => {
    if (done[dialog.returnValue]) notify(done[dialog.returnValue], { tone: "ok" });
    dialog.querySelector("form")?.reset();
  });
}

// Every icon, at 32px and at its two working sizes
const glyph = (name, size) => `<svg class="glyph" aria-hidden="true" style="width: ${size}px; height: ${size}px"><use href="#icon-${name}"/></svg>`;
document.querySelector("#icon-groups").innerHTML = Object.entries(window.designIcons).map(([group, names]) => `
  <h4>${group}</h4>
  <ul class="icon-list">${names.map((name) => `<li><button type="button">${glyph(name, 32)}<span class="row">${glyph(name, 20)}${glyph(name, 16)}</span><code>${name}</code></button></li>`).join("")}</ul>`).join("");
const playAll = (root) => root.querySelectorAll("svg[data-icon]").forEach(window.playIcon);
document.querySelector("#play-all").addEventListener("click", () => {
  document.querySelectorAll(".icon-list button").forEach((tile, i) => setTimeout(() => playAll(tile), i * 60));
});
document.querySelector("#icon-groups").addEventListener("click", (event) => {
  const tile = event.target.closest("button");
  if (tile) playAll(tile);
});

// File upload: pretends to send, and the second sample fails the first time
const photos = document.querySelector("#photos");
let stumbled = false;
const pretend = (file, { progress, signal }) => new Promise((resolve, reject) => {
  let share = 0;
  const timer = setInterval(() => {
    if (signal.aborted) { clearInterval(timer); return; }
    share += 0.04 + Math.random() * 0.08;
    if (file.name === "blade-guard.jpg" && !stumbled && share > 0.5) { stumbled = true; clearInterval(timer); reject(new Error("The connection dropped. Try again.")); return; }
    progress(share);
    if (share >= 1) { clearInterval(timer); resolve(); }
  }, 160);
});
photos.send = pretend;
document.querySelector("#receipt").send = pretend;
document.querySelector("#sample-files").addEventListener("click", () => {
  const made = (name, bytes, type) => new File([new Uint8Array(bytes)], name, { type, lastModified: 1 });
  photos.add([made("sander-front.jpg", 2400000, "image/jpeg"), made("blade-guard.jpg", 1300000, "image/jpeg"), made("price-list.xlsx", 84000, "application/vnd.ms-excel")]);
});

document.querySelector("#upload-tiles").addEventListener("click", (event) => { if (event.target.closest(".panel > .files button")) event.target.closest("li").remove(); });

// Steps: the last button sends, then the line becomes a tick
document.querySelector("#fault-form").addEventListener("submit", (event) => {
  event.preventDefault();
  event.target.finish();
  event.target.querySelector(".row").hidden = true;
  event.target.querySelectorAll(".review button").forEach((button) => { button.disabled = true; });
  notify("Report sent. We will reply within 2 days.", { tone: "ok" });
});

// Page numbers: 120 loans, five on each page
{
  const tools = ["Belt sander", "Cordless drill", "Heat gun", "Jigsaw", "Tile cutter", "Circular saw", "Angle grinder"];
  const people = ["Farid Hassan", "Mei Ling Tan", "Arjun Nair", "Siti Aminah", "Daniel Wong", "Grace Lim", "Priya Raman", "Hafiz Omar"];
  document.querySelector("#loan-table tbody").innerHTML = Array.from({ length: 120 }, (_, n) => `<tr><th scope="row">${1120 - n}</th><td>${tools[(n * 3) % 7]}</td><td>${people[(n * 5) % 8]}</td></tr>`).join("");
}

// Loading placeholder: pretends to load for four seconds, first when it is seen and then on request
{
  const row = (tool, name, due) => `<tr><th scope="row">${tool}</th><td>${name}</td><td>${due}</td></tr>`;
  const person = (initials, name, what) => `<li><span class="avatar" aria-hidden="true">${initials}</span><p><strong>${name}</strong><br><span class="quiet">${what}</span></p></li>`;
  const real = {
    "wait-people": person("MT", "Mei Ling Tan", "Two tools out, one due today") + person("AN", "Arjun Nair", "Extension ladder, 6 m") + person("FH", "Farid Hassan", "Belt sander, 6 days late"),
    "wait-story": '<div class="picture"><svg viewBox="0 0 320 96" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="320" height="96" fill="var(--sunken)"/><circle cx="246" cy="34" r="15" fill="var(--line-strong)"/><path d="M0 96L74 40l46 34 38-26 60 48z" fill="var(--ink)"/><path d="M150 96l72-40 98 40z" fill="var(--ink-2)"/></svg></div><p>The Ampang branch opened its third tool wall this month. Members built it in two weekends, from shelves other branches no longer needed.</p>',
    "wait-table": () => { document.querySelector("#wait-table tbody").innerHTML = row("Belt sander", "Farid Hassan", "16 Dec 2026") + row("Extension ladder", "Arjun Nair", "22 Dec 2026") + row("Heat gun", "Siti Aminah", "25 Dec 2026") + row("Circular saw", "Grace Lim", "31 Dec 2026"); },
  };
  const section = document.querySelector("#loading"), again = section.querySelector("[data-load-again]");
  let timer;
  const load = () => { clearTimeout(timer); timer = setTimeout(() => { for (const [id, content] of Object.entries(real)) pen.write(document.getElementById(id), content); }, 4000); };
  again.addEventListener("click", () => { for (const id in real) pen.wait(document.getElementById(id)); load(); });
  new IntersectionObserver(([seen], watch) => { if (seen.isIntersecting) { watch.disconnect(); load(); } }, { threshold: 0.3 }).observe(section);
}

// Quick search: every part on this page, some tools and members, and a few actions
{
  const parts = [...document.querySelectorAll(".sidebar h2 + ul a")].map((link) => ({
    name: link.querySelector("span").textContent, group: "Parts", detail: link.closest("ul").previousElementSibling.textContent,
    icon: link.querySelector("svg").dataset.icon ?? link.querySelector("use").getAttribute("href").replace("#icon-", ""), run: () => link.click(),
  }));
  const table = document.querySelector('.sidebar a[href="#table"]');
  const tools = [["Belt sander", "Overdue"], ["Cordless drill", "Due today"], ["Extension ladder", "Due today"], ["Heat gun", "On loan"]].map(([name, detail]) => ({ name, detail, group: "Tools", icon: "box", run: () => table.click() }));
  const actions = [
    { name: "Switch between light and dark", group: "Actions", icon: "theme", words: "theme night day", run: () => document.querySelector("[data-theme-toggle]").click() },
    { name: "Show or hide the sidebar", group: "Actions", icon: "sidebar", words: "collapse menu", run: () => document.querySelector("[data-sidebar-toggle]").click() },
    { name: "Go to the top", group: "Actions", icon: "arrow-up", run: () => scrollTo({ top: 0 }) },
  ];
  quickSearch({ items: [...actions, ...parts, ...tools], empty: "Try the name of a part, such as table, or an action, such as dark." });
}

// Side panel: the record for each row
const loans = {
  418: ["Belt sander", "Overdue by 6 days.", { Borrower: "Farid Hassan", Lent: "2 Dec 2026", Due: "16 Dec 2026", Branch: "Ampang", "Late fee": "RM 12.00" }],
  421: ["Cordless drill", "Due back today.", { Borrower: "Mei Ling Tan", Lent: "8 Dec 2026", Due: "22 Dec 2026", Branch: "Bangsar" }],
  424: ["Extension ladder, 6 m", "Due back today.", { Borrower: "Arjun Nair", Lent: "8 Dec 2026", Due: "22 Dec 2026", Branch: "Cheras", Deposit: "RM 50.00" }],
  427: ["Heat gun", "Due in 3 days.", { Borrower: "Siti Aminah", Lent: "11 Dec 2026", Due: "25 Dec 2026", Branch: "Ampang" }],
  430: ["Jigsaw", "Due in 5 days.", { Borrower: "Daniel Wong", Lent: "13 Dec 2026", Due: "27 Dec 2026", Branch: "Bangsar" }],
  433: ["Tile cutter", "Due in 9 days.", { Borrower: "Grace Lim", Lent: "17 Dec 2026", Due: "31 Dec 2026", Branch: "Cheras", Deposit: "RM 50.00" }],
};
document.querySelector("#loans-beside").fill = (key, panel) => {
  const [name, state, facts] = loans[key];
  panel.querySelector("h4").textContent = name;
  panel.querySelector(".beside-body").innerHTML = `<p>${state}</p><dl class="record">${Object.entries(facts).map(([term, value]) => `<div><dt>${term}</dt><dd>${value}</dd></div>`).join("")}</dl><div class="actions"><button class="button" type="button">Record return</button><button class="button secondary" type="button">Extend</button></div>`;
};

// The fund: each gift is a drop of ink
let raised = 11820;
document.querySelector("#add-gift").addEventListener("click", (event) => {
  raised = Math.min(20000, raised + 500);
  const fund = document.querySelector("#fund");
  rollTo(fund.querySelector(".figure"), `RM ${raised.toLocaleString("en-US")}`);
  fillTo(fund, `${raised}/20000`);
  fund.querySelector(".change span").innerHTML = raised < 20000 ? `<strong>RM ${(20000 - raised).toLocaleString("en-US")} to go</strong> to reach RM 20,000` : "<strong>Goal reached</strong>";
  event.currentTarget.disabled = raised === 20000;
});

// The top bar sample: links and search stay on this page
const sampleBar = document.querySelector("#top-bar .topbar");
sampleBar.querySelector("nav").addEventListener("click", (event) => {
  const link = event.target.closest("a");
  if (!link) return;
  event.preventDefault();
  for (const other of link.parentElement.children) other.removeAttribute("aria-current");
  link.setAttribute("aria-current", "page");
});
sampleBar.querySelector("form").addEventListener("submit", (event) => {
  event.preventDefault();
  const words = event.target.querySelector("input").value.trim();
  if (words) notify(`This is where the results for “${words}” would show.`);
});
document.querySelector('.sidebar a[href="#icons"]').insertAdjacentHTML("beforeend", `<span class="count">${Object.values(window.designIcons).flat().length}</span>`);

// Sidebar: mark the part being read, keep its link in view, and close the phone menu after a choice
const menu = document.querySelector("#menu");
const scroller = menu.querySelector(".sidebar-scroll");
const links = [...menu.querySelectorAll('a[href^="#"]')];
const parts = links.map((link) => document.querySelector(link.hash));
let chosen = -1; // a clicked link stays marked until the reader scrolls on their own
function follow() {
  const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 2;
  const read = chosen >= 0 ? chosen : atEnd ? parts.length - 1 : Math.max(0, parts.findLastIndex((part) => part.getBoundingClientRect().top < 120));
  if (links[read].hasAttribute("aria-current")) return;
  links.forEach((link, i) => (i === read ? link.setAttribute("aria-current", "true") : link.removeAttribute("aria-current")));
  const box = links[read].getBoundingClientRect();
  const frame = scroller.getBoundingClientRect();
  if (box.top < frame.top || box.bottom > frame.bottom) scroller.scrollTop += box.top - frame.top - frame.height / 2;
}
addEventListener("scroll", follow, { passive: true });
follow();
for (const type of ["wheel", "touchmove", "keydown"]) addEventListener(type, () => { chosen = -1; }, { passive: true });
links.forEach((link, i) => link.addEventListener("click", () => { chosen = i; follow(); }));
menu.addEventListener("click", (event) => { if (event.target.closest("a") && menu.matches(":popover-open")) menu.hidePopover(); });

// A status that moves through its five states
const states = [["", "Reserved"], ["info", "On loan"], ["warn", "Due today"], ["danger", "Overdue"], ["ok", "Returned"]];
let state = 0;
document.querySelector("#next-status").addEventListener("click", () => {
  state = (state + 1) % states.length;
  const status = document.querySelector("#changing");
  [status.className, status.textContent] = [`status ${states[state][0]}`, states[state][1]];
});

const samples = {
  ok: ["Return recorded for the belt sander.", { tone: "ok", action: "Undo", onAction: () => notify("The belt sander is out on loan again.") }],
  info: ["Link copied."],
  danger: ["We couldn't save the loan. Your entries are still here.", { tone: "danger", action: "Try again", onAction: () => notify("Loan saved.", { tone: "ok" }) }],
};
for (const button of document.querySelectorAll("[data-notify]")) button.addEventListener("click", () => notify(...samples[button.dataset.notify]));

for (const button of document.querySelectorAll("[data-print]")) {
  button.addEventListener("click", () => {
    const count = button.closest(".table-wrap").querySelectorAll("tr[data-picked]").length;
    notify(`${count} ${count === 1 ? "label" : "labels"} sent to the printer.`, { tone: "ok" });
  });
}

// Find a part by its name here, or by what other libraries call it: "modal", "toast", "gantt"
const findPart = document.querySelector(".find-part input"), noPart = document.querySelector(".find-none");
findPart.addEventListener("input", () => {
  const words = findPart.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  let many = 0;
  for (const list of document.querySelectorAll(".sidebar-scroll > ul")) {
    const group = list.previousElementSibling;
    for (const item of list.children) if (!item.matches(".flow-ink, .flow-tone")) { item.hidden = !words.every((word) => `${item.textContent} ${item.dataset.also ?? ""} ${group.textContent}`.toLowerCase().includes(word)); many += item.hidden ? 0 : 1; }
    list.hidden = group.hidden = ![...list.children].some((item) => !item.hidden);
  }
  noPart.textContent = many ? "" : `Nothing called ${findPart.value.trim()}.`;
  noPart.hidden = many > 0;
});
findPart.addEventListener("keydown", (event) => { if (event.key === "Enter") document.querySelector(".sidebar-scroll li:not([hidden]) > a")?.click(); });
