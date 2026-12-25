// The page of icons draws itself. If its script does not arrive, it says so instead of leaving a gap
// Each try asks at another address, because a browser may keep the bad answer
{
  const own = document.querySelector('script[type="module"][src^="icons.js"]'), lost = (tries) => {
    const failed = document.querySelector("#icons-failed"), again = failed.querySelector("button");
    document.querySelector("#icon-count").textContent = "";
    failed.hidden = false;
    again.onclick = () => {
      failed.hidden = true;
      document.querySelector("#icon-count").textContent = "Getting the icons…";
      document.head.append(Object.assign(document.createElement("script"), { type: "module", src: `${own.src}&try=${tries}`, onerror: () => lost(tries + 1) }));
      document.querySelector("#find-icon").focus();
    };
  };
  own?.addEventListener("error", () => lost(1));
}

// What every page of the display does: the sidebar follows you, finds a part, and Ctrl+K searches it all.

// Sidebar: mark the part being read, keep its link in view, and close the phone menu after a choice
const menu = document.querySelector("#menu"), scroller = menu.querySelector(".sidebar-scroll");
// Parts above the one in the address may still be drawn and push it down. Keep it in place until the reader moves
const target = performance.getEntriesByType("navigation")[0]?.type === "navigate" && location.hash && document.getElementById(location.hash.slice(1));
if (target) {
  const settle = new ResizeObserver(() => requestAnimationFrame(() => { if (!done) target.scrollIntoView({ behavior: "instant" }); })), stop = () => { done = true; settle.disconnect(); };
  let done = false;
  settle.observe(document.body);
  setTimeout(stop, 2000);
  for (const type of ["wheel", "touchstart", "pointerdown", "keydown"]) addEventListener(type, stop, { once: true, passive: true });
}
const links = [...menu.querySelectorAll('.sidebar-scroll a[href^="#"]')], parts = links.map((link) => document.querySelector(link.hash));
let chosen = links.findIndex((link) => link.hash === location.hash); // a chosen link stays marked until the reader scrolls on their own
// The browser says which part crosses a line near the top, and when the end is in sight. Measuring them on every step of a
// scroll made the browser lay out the whole page again and again
const across = new Set(), last = document.createElement("div");
let here = 0, atEnd = false, line;
function look() {
  line?.disconnect();
  across.clear();
  line = new IntersectionObserver((news) => {
    for (const { target, isIntersecting } of news) across[isIntersecting ? "add" : "delete"](parts.indexOf(target));
    here = across.size ? Math.max(...across) : Math.max(0, parts.findLastIndex((part) => part.getBoundingClientRect().top < 120)); // between two parts
    follow();
  }, { rootMargin: `-119px 0px ${Math.min(0, 121 - innerHeight)}px 0px` });
  for (const part of parts) line.observe(part);
}
function follow() {
  if (!links.length) return;
  const read = chosen >= 0 ? chosen : atEnd ? parts.length - 1 : here;
  if (links[read].hasAttribute("aria-current")) return;
  links.forEach((link, i) => (i === read ? link.setAttribute("aria-current", "true") : link.removeAttribute("aria-current")));
  if (!links[read].offsetHeight) return; // its group is folded
  const box = links[read].getBoundingClientRect(), frame = scroller.getBoundingClientRect();
  if (box.top < frame.top || box.bottom > frame.bottom) scroller.scrollTop += box.top - frame.top - frame.height / 2;
}
if (links.length) {
  document.body.append(last);
  new IntersectionObserver((news) => { atEnd = news.at(-1).isIntersecting; follow(); }, { rootMargin: "0px 0px 4px 0px" }).observe(last); // the end can be part of a pixel out of sight
  let tall = innerHeight;
  addEventListener("resize", () => { if (innerHeight !== tall) { tall = innerHeight; look(); } });
  look();
  follow();
}
for (const type of ["wheel", "touchmove", "keydown"]) addEventListener(type, () => { if (chosen >= 0) { chosen = -1; follow(); } }, { passive: true });
links.forEach((link, i) => link.addEventListener("click", () => { chosen = i; follow(); }));
menu.addEventListener("click", (event) => { if (event.target.closest("a") && menu.matches(":popover-open")) menu.hidePopover(); });
if (window.designIcons) menu.querySelector('a[href$="#icons"]').insertAdjacentHTML("beforeend", `<span class="count">${Object.values(window.designIcons).flat().length}</span>`);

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

// Quick search: every part, some tools and members, and a few actions
{
  const parts = [...document.querySelectorAll(".sidebar h2 + ul a")].map((link) => ({
    name: link.querySelector("span").textContent, words: link.parentElement.dataset.also, group: "Parts", detail: link.closest("ul").previousElementSibling.textContent,
    icon: link.querySelector("svg").dataset.icon ?? link.querySelector("use").getAttribute("href").replace("#icon-", ""), run: () => link.click(),
  }));
  const table = document.querySelector('.sidebar a[href$="#table"]');
  const tools = [["Belt sander", "Overdue"], ["Cordless drill", "Due today"], ["Extension ladder", "Due today"], ["Heat gun", "On loan"]].map(([name, detail]) => ({ name, detail, group: "Tools", icon: "box", run: () => table.click() }));
  const actions = [
    { name: "Switch between light and dark", group: "Actions", icon: "theme", words: "theme night day", run: () => document.querySelector("[data-theme-toggle]").click() },
    { name: "Show or hide the sidebar", group: "Actions", icon: "sidebar", words: "collapse menu", run: () => document.querySelector("[data-sidebar-toggle]").click() },
    { name: "Go to the top", group: "Actions", icon: "arrow-up", run: () => scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }) },
  ];
  const quick = quickSearch({ items: [...actions, ...parts, ...tools], empty: "Try the name of a part, such as table, or an action, such as dark." });

  // The hero's search takes a whole sentence, such as "pick a date". It looks for the words of the part that fits it best:
  // a word that few parts go by says more, and so does one that comes early
  document.querySelector("#hero-find")?.addEventListener("submit", (event) => {
    event.preventDefault();
    const typed = event.target.querySelector("input").value.trim(), names = parts.map((one) => `${one.name} ${one.words} ${one.detail}`.toLowerCase());
    const words = typed.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter((word) => word.length > 2 || word === "ai");
    const worth = words.map((word, i) => 1 / (names.filter((name) => name.includes(word)).length || 1) - i / 1000);
    const fits = names.map((name) => words.filter((word) => name.includes(word)));
    const score = fits.map((some) => some.reduce((sum, word) => sum + worth[words.indexOf(word)], 0));
    quick.open(fits[score.indexOf(Math.max(...score))].join(" ") || typed);
  });
}

// What each dialog says when it is done
const done = { delete: "Belt sander deleted.", add: "Borrower added.", return: "Return recorded for the belt sander." };
for (const dialog of document.querySelectorAll("dialog")) {
  dialog.addEventListener("close", () => {
    if (done[dialog.returnValue]) notify(done[dialog.returnValue], { tone: "ok" });
    dialog.querySelector("form")?.reset();
  });
}

const samples = {
  ok: ["Return recorded for the belt sander.", { tone: "ok", action: "Undo", onAction: () => notify("The belt sander is out on loan again.") }],
  info: ["Link copied."],
  danger: ["We couldn't save the loan. Your entries are still here.", { tone: "danger", action: "Try again", onAction: () => notify("Loan saved.", { tone: "ok" }) }],
};
for (const button of document.querySelectorAll("[data-notify]")) button.addEventListener("click", () => notify(...samples[button.dataset.notify]));
