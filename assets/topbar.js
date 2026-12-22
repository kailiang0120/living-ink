// Top bar. Load after icons.js and flow.js, with dialogs.js for its menus. Markup: references/components.md.
//   .topbar nav            the ink flows to the link pointed at, then back to the current page
//   .bar-search            a square button that opens into a search field; "/" jumps to it
//   .menu.news             notifications: opening it takes the number off the bell; new ones lose their dot when it closes
(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)");

  for (const nav of document.querySelectorAll(".topbar nav")) {
    const rest = () => nav.querySelector("[aria-current]");
    const flow = window.inkFlow(nav, { across: true });
    const move = (link, how) => flow.to(link, how);
    nav.addEventListener("pointerover", (event) => {
      const link = event.target.closest("a");
      if (link && event.pointerType === "mouse" && rest()) move(link);
    });
    nav.addEventListener("pointerleave", () => move(rest()));
    nav.addEventListener("focusin", (event) => { if (event.target.matches(":focus-visible")) move(event.target.closest("a")); });
    nav.addEventListener("focusout", (event) => { if (!nav.contains(event.relatedTarget)) move(rest()); });
    move(rest(), { jump: true });
    document.fonts?.ready.then(() => move(rest(), { jump: true }));
    // Pages that change without reloading move aria-current themselves
    new MutationObserver(() => move(rest())).observe(nav, { subtree: true, attributes: true, attributeFilter: ["aria-current"] });
  }

  document.addEventListener("keydown", (event) => {
    if (event.key !== "/" || event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.target.closest?.("input, textarea, select, [contenteditable], dialog, [popover]")) return;
    const input = document.querySelector(".bar-search input");
    const box = input?.getBoundingClientRect();
    if (!box?.width || box.bottom < 0 || box.top > innerHeight) return;
    event.preventDefault();
    input.focus();
  });

  document.addEventListener("toggle", (event) => {
    const news = event.target;
    if (!news.matches?.(".news")) return;
    if (event.newState === "closed") return news.querySelectorAll("[data-new]").forEach((item) => item.removeAttribute("data-new"));
    const bell = document.querySelector(`[popovertarget="${CSS.escape(news.id)}"]`);
    const badge = bell.querySelector(".badge");
    if (!badge) return;
    bell.setAttribute("aria-label", bell.getAttribute("aria-label").replace(/,.*/, "")); // "Notifications, 2 new"
    if (calm.matches) return badge.remove();
    badge.animate([{ scale: 1 }, { scale: 1.2, offset: 0.3 }, { scale: 0 }], { duration: 260, easing: "ease-in-out", fill: "forwards" }).finished.then(() => badge.remove());
  }, true);
})();
