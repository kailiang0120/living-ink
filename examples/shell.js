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
      ["pop-up", "bell", "Pop-up notice", "toast snackbar popup message"],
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
  // The logo: a page of three lines, in an L for Living. The L's foot is alive, and lifts off the paper when people point at it.
  // The other two make room: they end in its curve. Each is written lying, a little too far, and at rest
  const low = ["M-7 10H2V45H10C16 45 20 45 24 45C30 45 34 45 38.3 45C42 45 45 45 47 45C47 48 47 51 47 54C45 54 43 54 41.4 54C38 54 35 54 31.6 54C27 54 21.6 54 10 54H-7Z", "M-7 10H2V45H10C16 45 18.7 41.8 22 35.2C26.3 24.7 30.2 16.2 38.2 16.2C46.3 16.2 48.4 22.8 51.8 30.6C52.5 32.2 50.4 33 49.4 31.7C47.3 29.6 44.6 27.2 41.4 27.2C35.8 27.2 34 32 31.6 36.5C26.8 44.5 21.6 54 10 54H-7Z", "M-7 10H2V45H10C16 45 18.7 41.8 22 35.2C26.5 25.3 30.4 17.2 38.2 17.2C46 17.2 47.9 24.4 51.2 32.8C51.8 34.4 49.8 35.2 48.8 33.8C46.9 31 44.4 28.2 41.4 28.2C36 28.2 34 32 31.6 36.5C26.8 44.5 21.6 54 10 54H-7Z"];
  const top = ["M7 10H36C41 10 44 10 47 10C47 13 47 16 47 19C44 19 41 19 38.3 19C35 19 32 19 29 19C27.4 19 26 19 24 19H7Z", "M7 10H33.4C37.2 10 40.3 10.9 42.6 12.6C43.2 13.2 42.8 14 41.8 13.7C40.4 13.3 39.2 13.1 37.8 13.1C33.8 13.1 31.4 15.7 28.8 17.4C27 18.5 25.3 19 22.8 19H7Z", "M7 10H33.4C37.2 10 40.1 11.3 42.2 13.4C42.8 14.1 42.4 14.9 41.4 14.6C40.2 14.2 39.2 14 37.8 14C33.8 14 31.4 15.7 28.8 17.4C27 18.5 25.3 19 22.8 19H7Z"];
  const mid = ["M7 27.5H19C19 30.5 19 33.5 19 36.5H7Z", "M7 27.5H21.6C19.2 29.8 17.8 32.8 15.9 36.5H7Z", "M7 27.5H22.2C19.8 29.7 18.2 32.8 16.3 36.5H7Z"];
  const line = ([flat, over, awake]) => `<path d="${awake}"><animate attributeName="d" begin="indefinite" dur="1.1s" calcMode="spline" values="${flat};${flat};${over};${awake}" keyTimes="0;0.18;0.72;1" keySplines="0 0 1 1;0.4 0 0.2 1;0.4 0 0.2 1"/></path>`;
  const logo = `<svg class="logo" viewBox="-8.75 1 62 62" width="24" height="24" aria-hidden="true">${line(top)}${line(mid)}${line(low)}</svg>`;
  const wakes = new WeakMap();
  const wake = (mark) => { if (matchMedia("(prefers-reduced-motion: reduce)").matches || performance.now() - (wakes.get(mark) ?? -Infinity) < 1200) return; wakes.set(mark, performance.now()); for (const one of mark.querySelectorAll("animate")) one.beginElement(); };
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
