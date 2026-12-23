// The frame around every page of the display: the bar on a phone, and the sidebar. It runs where it stands, before the page is shown.
// This list is the only place that says which part is on which page: [id, icon, name, what other libraries call it].
(() => {
  const groups = [
    { page: "foundations", title: "Foundations", parts: [
      ["ink", "ink", "Ink", "cursor pointer follow motion hero"],
      ["colour", "colour", "Colour", "theme palette ink dark"],
      ["type", "type", "Type", "font typography text"],
      ["space", "space", "Space", "spacing"],
      ["icons", "shapes", "Icons", ""],
      ["row-height", "rows", "Same row, same height", ""],
      ["bento", "tiles", "Bento tiles", "cards panel layout grid"],
    ] },
    { page: "buttons", title: "Buttons and menus", parts: [
      ["buttons", "button", "Buttons", ""],
      ["links", "link", "Link", "anchor"],
      ["menu-part", "more", "Menu", "dropdown actions popover"],
    ] },
    { page: "typing", title: "Typing and uploading", parts: [
      ["text-field", "text-field", "Text field", "input textarea password form"],
      ["small-fields", "tag", "Number, tags and code", "stepper chips otp quantity"],
      ["edit-in-place", "edit", "Edit in place", "inline"],
      ["upload", "upload", "File upload", "attach dropzone file"],
      ["steps", "clipboard", "Steps", "wizard stepper form"],
    ] },
    { page: "choosing", title: "Choosing", parts: [
      ["dropdown", "dropdown", "Dropdown", "select combobox picker"],
      ["date-time", "calendar", "Date and time", "calendar clock picker"],
      ["checkbox", "checkbox", "Checkbox", "tick"],
      ["radio", "radio", "Radio", "option"],
      ["switch", "switch", "Switch", "toggle"],
      ["slider", "settings", "Slider", "range"],
    ] },
    { page: "finding", title: "Finding and moving around", parts: [
      ["top-bar", "window", "Top bar", "navbar header notifications"],
      ["side-bar", "sidebar", "Sidebar", "navigation nav drawer"],
      ["page-header", "window", "Page header", "breadcrumb title trail"],
      ["tabs", "tabs", "Tabs", ""],
      ["filter", "filter", "Filter", "segmented"],
      ["quick-search", "search", "Quick search", "command palette"],
      ["folder-tree", "folder", "Folder tree", "tree view explorer directory files nested"],
    ] },
    { page: "tables", title: "Tables and numbers", parts: [
      ["table", "table", "Table", "grid list sort"],
      ["table-filter", "filter", "Table with filter", ""],
      ["table-columns", "table", "Table with many filters", ""],
      ["pages", "book", "Page numbers", "pagination"],
      ["statistics", "trend-up", "Statistics", "kpi metric stat progress"],
      ["charts", "chart-bar", "Charts", "graph bar line donut pie"],
      ["activity", "calendar-check", "Activity heatmap", "contribution github calendar graph year"],
    ] },
    { page: "planning", title: "Planning", parts: [
      ["board", "board", "Board", "kanban cards drag"],
      ["month", "calendar", "Month calendar", "calendar events booking"],
      ["timeline", "timeline", "Timeline", "gantt schedule plan project"],
    ] },
    { page: "people", title: "People", parts: [
      ["sign-in", "edit", "Sign in", "login password"],
      ["avatar", "user", "Avatar", "profile photo"],
      ["chat", "chat", "AI chat", "assistant bot gpt llm ask stream copilot"],
      ["comments", "comment", "Comments", "activity feed history thread mention at"],
      ["approval", "signature", "Approval", "signature sign"],
    ] },
    { page: "messages", title: "Messages", parts: [
      ["status", "status", "Status", "badge tag pill"],
      ["notice", "info", "Notice", "alert banner"],
      ["pop-up", "bell", "Pop-up notice", "toast snackbar"],
      ["mark", "mark", "Mark", "highlight"],
      ["tooltip", "chat", "Tooltip", "hint help info"],
      ["guide", "compass", "First-time guide", "onboarding tour"],
    ] },
    { page: "windows", title: "Windows and viewers", parts: [
      ["dialog-part", "window", "Dialog", "modal confirm"],
      ["side-panel", "window", "Side panel", "drawer detail record"],
      ["viewer", "image", "Photo viewer", "lightbox gallery image file"],
    ] },
    { page: "waiting", title: "Loading, empty and errors", parts: [
      ["loader", "refresh", "Loader", "spinner busy"],
      ["loading", "edit", "Loading placeholder", "skeleton placeholder"],
      ["empty", "folder", "Empty state", "blank nothing"],
      ["errors", "warning", "Error pages", "404 403 offline access"],
    ] },
    { page: "website", title: "Website sections", parts: [
      ["hero", "megaphone", "Hero", "landing headline"],
      ["features", "star", "Features", "benefits"],
      ["questions", "help", "Questions and answers", "faq accordion"],
      ["action", "bolt", "Call to action", "cta banner"],
      ["footer", "layers", "Footer", ""],
    ] },
  ];
  // The logo: a page of three lines. Two lie still; the third is alive, and lifts off the paper when people point at it
  const flat = "M7 46H20C26 46 30 46 34 46C40 46 44 46 48.3 46C52 46 55 46 57 46C57 49 57 52 57 55C55 55 53 55 51.4 55C48 55 45 55 41.6 55C37 55 31.6 55 20 55H7Z", over = "M7 46H20C26 46 28.5 42.4 31.7 35.6C36.2 26.2 40.4 19.6 48.2 19.6C56.2 19.6 58.8 26 61.8 32.6C62.5 34.2 60.4 35 59.4 33.7C57.4 31 54.6 29.8 51.4 29.8C45.8 29.8 43.8 33.4 41.4 37.6C36.6 45.8 31.6 55 20 55H7Z", awake = "M7 46H20C26 46 28.7 43 32 36.6C36.6 27.6 40.6 21.3 48.3 21.3C56 21.3 58.3 27.6 61.2 34.8C61.8 36.4 59.8 37.2 58.8 35.8C56.9 33 54.4 31.5 51.4 31.5C46 31.5 44 34.6 41.6 38.5C36.8 46.2 31.6 55 20 55H7Z";
  const logo = `<svg class="logo" viewBox="0 0 64 64" aria-hidden="true"><path d="M7 8.5H57V17.5H7ZM7 26H29V35H7Z"/><path d="${awake}"><animate attributeName="d" begin="indefinite" dur="1.1s" calcMode="spline" values="${flat};${flat};${over};${awake}" keyTimes="0;0.18;0.72;1" keySplines="0 0 1 1;0.45 0 0.2 1;0.4 0 0.4 1"/></path></svg>`;
  const wakes = new WeakMap();
  const wake = (mark) => { if (matchMedia("(prefers-reduced-motion: reduce)").matches || performance.now() - (wakes.get(mark) ?? -2000) < 1200) return; wakes.set(mark, performance.now()); mark.querySelector("animate").beginElement(); };
  const icon = (name) => `<svg class="glyph" aria-hidden="true"><use href="#icon-${name}"/></svg>`;
  const here = location.pathname.split("/").pop().replace(/\.html$/, "") || "index"; // some hosts leave out .html
  const address = (page, id) => (page === here ? `#${id}` : `${page}.html#${id}`);

  // Everything was on one page once, so an old address still arrives
  if (here === "index" && location.hash) { const old = groups.find(({ parts }) => parts.some(([id]) => `#${id}` === location.hash)); if (old) location.replace(`${old.page}.html${location.hash}`); }

  const item = (href, name, label, also = "") => `<li data-also="${also}"><a class="sidebar-item" href="${href}">${icon(name)}<span>${label}</span></a></li>`;
  const list = groups.map(({ page, title, parts }) => `<h2>${title}</h2><ul>${parts.map(([id, name, label, also]) => item(address(page, id), name, label, also)).join("")}</ul>`).join("");
  const shell = document.currentScript.parentElement;
  shell.insertAdjacentHTML("beforebegin", `<div class="menu-bar">
    <button class="button light icon" type="button" popovertarget="menu" aria-label="Menu"><svg aria-hidden="true"><use href="#icon-menu"/></svg></button>
    <a class="menu-home" href="index.html">${logo}Living Ink</a><button type="button" data-theme-toggle></button></div>`);
  document.currentScript.insertAdjacentHTML("beforebegin", `<nav class="sidebar" id="menu" popover aria-label="Components">
    <div class="sidebar-head"><a class="brand" href="index.html"${here === "index" ? ' aria-current="page"' : ""}>${logo}Living Ink</a><button class="button light icon" type="button" data-sidebar-toggle><svg aria-hidden="true"><use href="#icon-sidebar"/></svg></button></div>
    <div class="sidebar-find"><div class="find-part input-wrap"><svg class="glyph lead" aria-hidden="true"><use href="#icon-search"/></svg><input class="input" type="search" placeholder="Find a part" aria-label="Find a part" autocomplete="off"><button type="button" data-clear aria-label="Clear search">${icon("close")}</button></div></div>
    <div class="sidebar-scroll" data-folds="closed"><p class="find-none quiet" role="status" hidden></p>${list}</div>
    <div class="sidebar-foot"><button type="button" data-theme-toggle></button></div></nav>`);

  for (const home of document.querySelectorAll(".brand, .menu-home")) for (const type of ["pointerenter", "focus"]) home.addEventListener(type, () => wake(home.querySelector(".logo")));

  // The part this page opens on, so its group is the one that is open
  const opens = [...shell.querySelectorAll('.sidebar-scroll a[href^="#"]')];
  (opens.find((link) => link.hash === location.hash) ?? opens[0])?.setAttribute("aria-current", "true");
  window.foldSidebar();

  // The list stays where it was from one page to the next
  const scroller = shell.querySelector(".sidebar-scroll"), kept = { get() { try { return Number(sessionStorage.getItem("display-list")); } catch { return 0; } }, set(value) { try { sessionStorage.setItem("display-list", value); } catch { /* private window */ } } };
  scroller.scrollTop = kept.get();
  addEventListener("pagehide", () => kept.set(scroller.scrollTop));

  document.addEventListener("DOMContentLoaded", () => {
    const main = document.querySelector("main"), at = groups.findIndex(({ page }) => page === here);
    if (!main) return; // on its way to another page
    // The start page opens with the logo waking up
    const words = main.querySelector(".intro .hero-text");
    if (words) { words.insertAdjacentHTML("afterbegin", logo); wake(words.firstElementChild); }
    // The start page shows every group
    main.querySelector("[data-all-parts]")?.insertAdjacentHTML("beforeend", groups.map(({ page, title, parts }) => `<section class="panel"><h3><a href="${page}.html">${title}</a></h3><ul>${parts.map(([id, name, label]) => `<li><a href="${page}.html#${id}">${icon(name)}<span>${label}</span></a></li>`).join("")}</ul></section>`).join(""));
    if (at < 0) return;
    const [before, after] = [groups[at - 1], groups[at + 1]];
    main.insertAdjacentHTML("beforeend", `<nav class="page-turn" aria-label="More parts">${before ? `<a class="button secondary" href="${before.page}.html">${icon("arrow-left")}${before.title}</a>` : ""}${after ? `<a class="button secondary" href="${after.page}.html">${after.title}${icon("arrow-right")}</a>` : ""}</nav>`);
  });
})();
