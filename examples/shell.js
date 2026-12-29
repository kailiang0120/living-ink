// The frame around every page of the display: the bar on a phone, and the sidebar. It runs where it stands, before the page is shown.
// This list is the only place that says which part is on which page: [id, icon, name, what other libraries call it].
(() => {
  const groups = [
    { page: "foundations", icon: "palette", title: "Foundations", parts: [
      ["ink", "ink", "Ink", "cursor pointer follow motion hero"],
      ["colour", "colour", "Colour", "theme palette ink dark"],
      ["type", "type", "Type", "font typography text"],
      ["prose", "quote", "Prose and skip link", "blockquote hr divider kbd keycap figure list skip link keyboard"],
      ["sizes", "ruler", "Sizes", "small medium large scale height"],
      ["space", "space", "Space", "spacing"],
      ["cursor", "pointer", "Cursor", "mouse pointer arrow hand"],
      ["row-height", "rows", "Row height", "same row align"],
      ["bento", "tiles", "Bento tiles", "cards panel layout grid"],
    ] },
    { page: "icons", icon: "shapes", title: "Icons", parts: [
      ["icons", "search", "Icon library", "icons glyph symbol svg pictogram"],
      ["icon-morph", "swap", "Icon morph", "change animate transform switch toggle"],
      ["icons-alone", "box", "Icons by themselves", "standalone import lazy load on demand tree shaking"],
    ] },
    { page: "actions", icon: "play", title: "Actions", parts: [
      ["buttons", "button", "Buttons", ""],
      ["joined", "columns", "Joined buttons", "split button group dropdown toolbar"],
      ["links", "link", "Link", "anchor"],
      ["menu-part", "more", "Menu", "dropdown actions popover right click context menu contextmenu long press"],
    ] },
    { page: "inputs", icon: "keyboard", title: "Inputs", parts: [
      ["text-field", "text-field", "Text field", "input textarea password form"],
      ["error-summary", "error", "Error summary", "validation form errors alert banner"],
      ["writing", "note", "Writing editor", "rich text wysiwyg markdown bold format notes"],
      ["small-fields", "tag", "Small fields", "number tags code stepper chips otp quantity"],
      ["duration", "timer", "Duration", "length of time hours minutes timesheet effort spent"],
      ["shortcut", "command-key", "Shortcut", "hotkey keybinding key combination keyboard recorder"],
      ["copy-field", "copy", "Copy field", "clipboard secret api key token share link reveal"],
      ["edit-in-place", "edit", "Edit in place", "inline"],
      ["save-bar", "save", "Save bar", "unsaved changes dirty form draft autosave"],
      ["upload", "upload", "File upload", "attach dropzone file"],
      ["steps", "clipboard", "Steps", "wizard stepper form"],
    ] },
    { page: "selection", icon: "checklist", title: "Selection", parts: [
      ["dropdown", "dropdown", "Dropdown", "select combobox picker"],
      ["date-time", "calendar", "Date and time", "calendar clock picker"],
      ["checkbox", "checkbox", "Checkbox", "tick"],
      ["radio", "radio", "Radio", "option"],
      ["switch", "switch", "Switch", "toggle"],
      ["slider", "settings", "Slider", "range"],
      ["rating", "star", "Rating", "stars review score feedback"],
      ["helpful", "thumbs-up", "Quick feedback", "helpful yes no thumbs vote"],
      ["colour-picker", "colour", "Colour picker", "color swatch hex eyedropper label brand"],
      ["permissions", "key", "Permission table", "roles access matrix rights grid channels notifications settings inherit rbac"],
    ] },
    { page: "navigation", icon: "map", title: "Navigation", parts: [
      ["top-bar", "window", "Top bar", "navbar header notifications"],
      ["bottom-bar", "mobile", "Bottom bar", "mobile navigation tabbar app bar"],
      ["side-bar", "sidebar", "Sidebar", "navigation nav drawer"],
      ["page-header", "window", "Page header", "breadcrumb title trail"],
      ["tabs", "tabs", "Tabs", ""],
      ["folds", "unfold", "Folding section", "accordion collapsible collapse expand disclosure details settings"],
      ["on-this-page", "list", "On this page", "table of contents toc scrollspy headings anchor"],
      ["filter", "filter", "Filter", "segmented"],
      ["quick-search", "search", "Quick search", "command palette"],
      ["folder-tree", "folder", "Folder tree", "tree view explorer directory files nested"],
      ["side-folders", "folder-open", "Folders in a sidebar", "file explorer workspace mixed navigation icon slot alignment"],
    ] },
    { page: "data", icon: "database", title: "Data", parts: [
      ["table", "table", "Table", "grid list sort"],
      ["table-filter", "filter", "Table filter", "table with filter search"],
      ["table-columns", "table", "Many filters", "table with many filters columns"],
      ["long-table", "rows", "Long table", "virtual scroll thousands big data rows"],
      ["sortable", "drag", "Sortable list", "drag drop reorder order rank priority"],
      ["rules", "branch", "Rules", "query builder conditions filter segment and or automation"],
      ["pages", "book", "Page numbers", "pagination"],
      ["record", "list", "Record list", "description list dl key value details metadata"],
      ["statistics", "trend-up", "Statistics", "kpi metric stat progress"],
      ["charts", "chart-bar", "Charts", "graph bar line donut pie"],
      ["code-block", "code", "Code block", "snippet syntax highlight terminal log diff pre"],
      ["activity", "calendar-check", "Activity heatmap", "contribution github calendar graph year"],
    ] },
    { page: "planning", icon: "clock", title: "Planning", parts: [
      ["board", "board", "Board", "kanban cards drag"],
      ["month", "calendar", "Month calendar", "calendar events booking"],
      ["week", "clock", "Week", "calendar schedule agenda hours day booking events"],
      ["hours", "shop-sign", "Weekly hours", "opening business availability schedule shift working recurring"],
      ["slots", "calendar-add", "Booking a time", "appointment booking slots availability schedule reserve reschedule visit"],
      ["timeline", "timeline", "Timeline", "gantt schedule plan project"],
    ] },
    { page: "people", icon: "users", title: "People", parts: [
      ["sign-in", "edit", "Sign in", "login password"],
      ["avatar", "user", "Avatar", "profile photo"],
      ["comments", "comment", "Comments", "activity feed history thread mention at"],
      ["bubbles", "chats", "Bubble chat", "direct messages messaging dm chat bubbles"],
      ["approval", "signature", "Approval", "signature sign"],
    ] },
    { page: "ai", icon: "bot", title: "AI", parts: [
      ["chat", "chat", "Chat", "ai assistant bot gpt llm ask stream copilot"],
      ["voice", "voice", "Voice", "talk speak call realtime microphone assistant speech"],
      ["agent", "bolt", "Agent steps", "ai trace tool call reasoning plan permission approve confirm question"],
      ["agent-card", "bot", "Agent card", "coding agent live card steps tool preview"],
      ["sources", "citation", "Sources", "ai citation cite reference footnote evidence link rag"],
      ["conversations", "chats", "Conversations", "ai chat history list threads sidebar pin rename delete search"],
      ["composer", "edit", "Composer", "ai prompt input box model picker context attachment files send stop"],
      ["versus", "ab-test", "Two answers", "ai compare choose versions side by side prefer model ab test evaluation"],
      ["revise", "spellcheck", "Suggested changes", "ai track changes accept reject review diff suggestion edit rewrite redline"],
      ["prompt", "braces", "Prompt template", "ai variables placeholder reusable saved prompts fill in form library"],
    ] },
    { page: "feedback", icon: "thumbs-up", title: "Feedback", parts: [
      ["status", "status", "Status", "badge tag pill"],
      ["notice", "info", "Notice", "alert banner"],
      ["pop-up", "bell", "Pop-up notice", "toast snackbar popup message"],
      ["mark", "mark", "Mark", "highlight"],
      ["tooltip", "chat", "Tooltip", "hint help info"],
      ["guide", "compass", "First-time guide", "onboarding tour"],
    ] },
    { page: "overlays", icon: "copy", title: "Overlays", parts: [
      ["dialog-part", "window", "Dialog", "modal confirm"],
      ["side-panel", "window", "Side panel", "drawer detail record"],
      ["resize", "columns", "Resizable panels", "split pane splitter resizer divider drag columns"],
      ["peek", "id-card", "Hover card", "hovercard popover preview profile"],
      ["viewer", "image", "Photo viewer", "lightbox gallery image file"],
      ["compare", "compare", "Before and after", "image picture slider comparison retouch design diff"],
      ["player", "play", "Sound and video", "audio player media recording podcast captions waveform"],
    ] },
    { page: "states", icon: "hourglass", title: "States", parts: [
      ["loader", "refresh", "Loader", "spinner busy"],
      ["progress", "gauge", "Progress bar", "percentage import job loading meter"],
      ["loading", "edit", "Placeholder", "loading skeleton"],
      ["empty", "folder", "Empty state", "blank nothing"],
      ["errors", "warning", "Error pages", "404 403 offline access"],
    ] },
    { page: "website", icon: "globe", title: "Website", parts: [
      ["announcement", "megaphone", "Announcement bar", "banner release notice top bar"],
      ["hero", "megaphone", "Hero", "landing headline"],
      ["features", "star", "Features", "benefits"],
      ["pricing", "tag", "Pricing", "plans tiers billing subscription"],
      ["testimonials", "quote", "Testimonials", "quotes reviews social proof"],
      ["questions", "help", "Questions", "answers faq accordion"],
      ["action", "bolt", "Call to action", "cta banner"],
      ["footer", "layers", "Footer", ""],
    ] },
  ];
  // The logo: "li" for Living Ink, written in one line, and dotted last with a tap of the pen. It writes itself again when people point at it.
  // The pen starts firmly and leaves the paper lightly. A mask as wide as the line lets it be written; each logo needs its own
  let logos = 0;
  const logo = () => `<svg class="logo" viewBox="2.6 5.6 34 25.5" width="32" height="24" aria-hidden="true"><mask id="logo-${++logos}" maskUnits="userSpaceOnUse" x="0" y="0" width="40" height="40"><path class="logo-pen" pathLength="1" d="M5 24.2C11 24.8 18.6 20.4 18.6 13.8C18.6 11 17 9.4 14.9 9.4C11.6 9.4 9.6 13.6 9.6 18.4C9.6 24.2 12.2 27.8 16.2 27.8C20.4 27.8 23.6 23.4 25.2 18.2C24.5 21.2 23.5 23.8 23.9 25.8C24.2 27.2 25.4 27.9 27 27.8C30.2 27.6 32.8 25.4 34.8 22.2"/></mask><path class="logo-word" mask="url(#logo-${logos})" d="M4.81 26.08C5.32 26.07 6.86 26.15 7.87 26.02C8.89 25.89 9.92 25.64 10.9 25.3C11.87 24.96 12.85 24.52 13.74 24C14.64 23.47 15.51 22.85 16.27 22.15C17.03 21.45 17.74 20.66 18.31 19.8C18.88 18.94 19.37 17.99 19.67 16.99C19.98 15.99 20.09 14.56 20.14 13.8C20.2 13.04 20.09 12.85 20.01 12.41C19.92 11.97 19.8 11.54 19.64 11.15C19.48 10.75 19.28 10.37 19.05 10.04C18.81 9.7 18.53 9.39 18.23 9.12C17.93 8.86 17.59 8.63 17.23 8.45C16.88 8.27 16.49 8.13 16.11 8.04C15.72 7.94 15.41 7.86 14.9 7.9C14.39 7.94 13.6 8.03 13.03 8.25C12.45 8.46 11.91 8.81 11.44 9.2C10.97 9.58 10.56 10.06 10.2 10.57C9.84 11.08 9.54 11.65 9.27 12.24C9.01 12.84 8.8 13.48 8.62 14.14C8.45 14.8 8.32 15.5 8.23 16.21C8.14 16.92 8.09 17.61 8.1 18.4C8.11 19.19 8.16 20.15 8.27 20.95C8.38 21.76 8.55 22.53 8.78 23.25C9 23.97 9.28 24.64 9.62 25.26C9.96 25.87 10.36 26.44 10.81 26.94C11.27 27.43 11.79 27.87 12.35 28.22C12.91 28.57 13.53 28.85 14.17 29.03C14.81 29.21 15.5 29.31 16.2 29.3C16.9 29.29 17.68 29.18 18.37 28.98C19.06 28.77 19.72 28.45 20.33 28.08C20.94 27.71 21.51 27.24 22.04 26.74C22.57 26.24 23.06 25.66 23.51 25.06C23.97 24.45 24.38 23.79 24.76 23.1C25.14 22.42 25.49 21.69 25.8 20.95C26.11 20.2 26.49 19.03 26.63 18.64A1.5 1.5 0 0 0 23.77 17.76C23.65 18.1 23.31 19.14 23.03 19.79C22.76 20.44 22.46 21.07 22.14 21.65C21.82 22.23 21.47 22.78 21.1 23.27C20.74 23.76 20.35 24.2 19.96 24.58C19.57 24.96 19.16 25.28 18.75 25.53C18.34 25.79 17.93 25.98 17.5 26.11C17.08 26.23 16.62 26.29 16.2 26.3C15.78 26.31 15.36 26.24 14.98 26.14C14.6 26.04 14.26 25.88 13.94 25.68C13.61 25.48 13.31 25.23 13.03 24.92C12.75 24.6 12.48 24.24 12.25 23.81C12.02 23.39 11.81 22.9 11.64 22.35C11.47 21.81 11.33 21.2 11.24 20.54C11.15 19.88 11.11 19.06 11.1 18.4C11.09 17.74 11.14 17.16 11.21 16.57C11.28 15.99 11.39 15.42 11.52 14.9C11.66 14.37 11.83 13.88 12.02 13.44C12.21 13.01 12.43 12.62 12.66 12.29C12.88 11.97 13.13 11.7 13.37 11.49C13.61 11.28 13.85 11.14 14.11 11.05C14.36 10.95 14.68 10.91 14.9 10.9C15.12 10.89 15.27 10.92 15.43 10.96C15.59 10.99 15.73 11.05 15.87 11.12C16.01 11.19 16.13 11.27 16.24 11.38C16.36 11.48 16.47 11.6 16.56 11.75C16.66 11.89 16.75 12.06 16.83 12.26C16.9 12.46 16.96 12.68 17 12.94C17.04 13.2 17.12 13.29 17.06 13.8C17 14.31 16.89 15.3 16.65 15.98C16.41 16.66 16.04 17.31 15.6 17.9C15.16 18.5 14.61 19.06 14.01 19.56C13.41 20.05 12.71 20.5 12 20.88C11.29 21.25 10.51 21.57 9.74 21.81C8.98 22.04 8.17 22.21 7.41 22.3C6.65 22.38 5.56 22.32 5.19 22.32A1.89 1.89 0 0 0 4.81 26.08ZM23.74 17.86C23.69 18.06 23.55 18.68 23.45 19.09C23.36 19.49 23.26 19.9 23.16 20.3C23.07 20.7 22.98 21.09 22.9 21.48C22.82 21.88 22.75 22.27 22.69 22.65C22.64 23.04 22.59 23.42 22.56 23.8C22.54 24.18 22.53 24.55 22.56 24.93C22.59 25.3 22.65 25.72 22.73 26.03C22.81 26.35 22.9 26.59 23.03 26.84C23.15 27.08 23.31 27.31 23.48 27.52C23.65 27.72 23.85 27.9 24.06 28.06C24.27 28.21 24.51 28.34 24.74 28.44C24.98 28.54 25.23 28.62 25.48 28.67C25.73 28.73 25.99 28.75 26.26 28.76C26.52 28.77 26.68 28.79 27.06 28.73C27.44 28.67 28.06 28.56 28.54 28.41C29.01 28.27 29.47 28.08 29.9 27.86C30.34 27.64 30.75 27.38 31.15 27.09C31.55 26.81 31.93 26.49 32.3 26.15C32.67 25.81 33.02 25.44 33.35 25.06C33.69 24.67 34.01 24.25 34.33 23.82C34.64 23.39 35.08 22.7 35.23 22.47A0.51 0.51 0 0 0 34.37 21.93C34.22 22.14 33.79 22.8 33.49 23.19C33.18 23.59 32.86 23.96 32.52 24.29C32.19 24.63 31.85 24.94 31.5 25.22C31.14 25.49 30.78 25.74 30.41 25.94C30.05 26.15 29.67 26.33 29.29 26.47C28.91 26.61 28.52 26.71 28.13 26.78C27.74 26.85 27.23 26.87 26.94 26.87C26.66 26.88 26.58 26.85 26.42 26.83C26.27 26.8 26.12 26.76 26 26.71C25.87 26.67 25.76 26.61 25.66 26.55C25.57 26.49 25.49 26.43 25.42 26.36C25.35 26.29 25.3 26.22 25.25 26.14C25.2 26.06 25.16 25.97 25.14 25.88C25.11 25.78 25.08 25.73 25.07 25.57C25.06 25.4 25.04 25.13 25.06 24.89C25.07 24.64 25.11 24.37 25.16 24.09C25.21 23.8 25.28 23.5 25.36 23.18C25.44 22.85 25.53 22.51 25.64 22.16C25.74 21.8 25.85 21.43 25.97 21.04C26.08 20.65 26.21 20.25 26.32 19.83C26.44 19.42 26.6 18.76 26.66 18.54A1.5 1.5 0 0 0 23.74 17.86Z"/><path class="logo-dot" pathLength="1" d="M27.35 10.7C27.2 11.4 26.75 11.85 26.6 12.5"/></svg>`;
  const wakes = new WeakMap();
  const wake = (mark) => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || performance.now() - (wakes.get(mark) ?? -Infinity) < 1200) return;
    wakes.set(mark, performance.now());
    const word = mark.querySelector(".logo-pen"), dot = mark.querySelector(".logo-dot");
    word.animate([{ strokeDasharray: "1 1.2", strokeDashoffset: 1.05 }, { strokeDasharray: "1 1.2", strokeDashoffset: 0 }], { duration: 760, easing: "cubic-bezier(0.5, 0, 0.3, 1)" });
    // The pen lifts, moves over, and taps
    dot.animate([{ opacity: 0, strokeDasharray: "1 2", strokeDashoffset: 1 }, { opacity: 1, strokeDasharray: "1 2", strokeDashoffset: 1, offset: 0.05 }, { opacity: 1, strokeDasharray: "1 2", strokeDashoffset: 0 }], { duration: 130, delay: 880, easing: "ease-out", fill: "backwards" });
  };
  const icon = (name) => `<svg class="glyph" aria-hidden="true"><use href="#icon-${name}"/></svg>`;
  const here = location.pathname.split("/").pop().replace(/\.html$/, "") || "index"; // some hosts leave out .html
  const address = (page, id) => (page === here ? `#${id}` : `${page}.html#${id}`);

  // Parts have moved to other pages, so an old address still arrives
  if (location.hash) { const now = groups.find(({ parts }) => parts.some(([id]) => `#${id}` === location.hash)); if (now && now.page !== here && (here === "index" || groups.some(({ page }) => page === here))) location.replace(`${now.page}.html${location.hash}`); }

  const item = (href, name, label, also = "") => `<li data-also="${also}"><a class="sidebar-item" href="${href}">${icon(name)}<span>${label}</span></a></li>`;
  const list = groups.map(({ page, icon: sign, title, parts }) => `<h2 data-icon-name="${sign}">${title}</h2><ul>${parts.map(([id, name, label, also]) => item(address(page, id), name, label, also)).join("")}</ul>`).join("");
  const shell = document.currentScript.parentElement;
  shell.insertAdjacentHTML("beforebegin", `<a class="skip-link" href="#main">Skip to main content${icon("arrow-down")}</a><div class="menu-bar">
    <button class="button light icon" type="button" popovertarget="menu" aria-label="Menu"><svg aria-hidden="true"><use href="#icon-menu"/></svg></button>
    <a class="menu-home" href="index.html">${logo()}Living Ink</a><button type="button" data-theme-toggle></button></div>`);
  document.currentScript.insertAdjacentHTML("beforebegin", `<nav class="sidebar" id="menu" popover aria-label="Components">
    <div class="sidebar-head"><a class="brand" href="index.html"${here === "index" ? ' aria-current="page"' : ""}>${logo()}Living Ink</a><button class="button light icon" type="button" data-sidebar-toggle><svg aria-hidden="true"><use href="#icon-sidebar"/></svg></button></div>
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
    main.id ||= "main";
    // The start page opens with the logo waking up
    const words = main.querySelector(".intro .hero-text");
    if (words) { words.insertAdjacentHTML("afterbegin", logo()); wake(words.firstElementChild); }
    // The start page shows every group
    main.querySelector("[data-all-parts]")?.insertAdjacentHTML("beforeend", groups.map(({ page, title, parts }) => `<section class="panel"><h3><a href="${page}.html">${title}</a></h3><ul>${parts.map(([id, name, label]) => `<li><a href="${page}.html#${id}">${icon(name)}<span>${label}</span></a></li>`).join("")}</ul></section>`).join(""));
    if (at < 0) return;
    const [before, after] = [groups[at - 1], groups[at + 1]];
    main.insertAdjacentHTML("beforeend", `<nav class="page-turn" aria-label="More parts">${before ? `<a class="button secondary" href="${before.page}.html">${icon("arrow-left")}${before.title}</a>` : ""}${after ? `<a class="button secondary" href="${after.page}.html">${after.title}${icon("arrow-right")}</a>` : ""}</nav>`);
  });
})();
