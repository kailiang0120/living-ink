// Collapsing sidebar. Load in <head> without defer, so a saved state applies before the page shows.
// data-folds on .sidebar-scroll lets each group under a heading fold: data-folds="closed" starts with only the group you are in
// open. What people fold is remembered. foldSidebar() in a script right after the sidebar folds it before it is seen.
// Markup: references/components.md. On small screens the sidebar is a slide-in menu and never collapses.
(() => {
  const page = document.documentElement;
  const store = { get() { try { return localStorage.getItem("sidebar"); } catch { return null; } }, set(value) { try { localStorage.setItem("sidebar", value); } catch { /* private window */ } } };
  const folds = { get() { try { return JSON.parse(localStorage.getItem("sidebar-folds")) ?? {}; } catch { return {}; } }, set(value) { try { localStorage.setItem("sidebar-folds", JSON.stringify(value)); } catch { /* private window */ } } };
  let settle = () => {}; // keeps the ink on its item while the list moves
  window.foldSidebar = () => {
    const host = document.querySelector(".sidebar-scroll[data-folds]");
    if (!host || host.dataset.folds === "ready") return;
    const closed = host.dataset.folds === "closed", chosen = folds.get();
    host.dataset.folds = "ready";
    host.querySelectorAll("h2 + ul").forEach((list, i) => {
      const heading = list.previousElementSibling, name = heading.textContent.trim(), button = document.createElement("button");
      list.id ||= `sidebar-group-${i + 1}`;
      button.type = "button";
      button.innerHTML = '<span></span><svg class="glyph" aria-hidden="true"><use href="#icon-chevron-down"/></svg>';
      button.firstChild.textContent = name;
      button.setAttribute("aria-controls", list.id);
      heading.replaceChildren(button);
      const show = (open) => { button.setAttribute("aria-expanded", String(open)); list.toggleAttribute("data-folded", !open); };
      show(Boolean(list.querySelector("[aria-current]")) || (chosen[name] ?? !closed));
      let moving;
      button.addEventListener("click", () => {
        const open = list.hasAttribute("data-folded"), was = list.offsetHeight; // part of the way, when it is pressed again while moving
        moving?.cancel();
        folds.set({ ...folds.get(), [name]: open });
        list.removeAttribute("data-folded");
        button.setAttribute("aria-expanded", String(open));
        const end = () => { moving = null; show(open); settle(); };
        if (matchMedia("(prefers-reduced-motion: reduce)").matches) return end();
        const one = moving = list.animate({ height: [`${was}px`, `${open ? list.offsetHeight : 0}px`], overflow: ["clip", "clip"] }, { duration: 220, easing: "cubic-bezier(0.3, 0, 0.1, 1)" });
        one.onfinish = end;
        const follow = () => { if (moving !== one) return; settle(); requestAnimationFrame(follow); };
        requestAnimationFrame(follow);
      });
    });
  };
  if (store.get() === "collapsed") page.dataset.sidebar = "collapsed";

  document.addEventListener("DOMContentLoaded", () => {
    const sidebar = document.querySelector(".sidebar");
    if (!sidebar) return;
    window.foldSidebar();
    const toggles = [...document.querySelectorAll("[data-sidebar-toggle]")]; // the one in the sidebar, and any in the page

    function refresh() {
      const closed = page.dataset.sidebar === "collapsed";
      for (const toggle of toggles) {
        toggle.setAttribute("aria-expanded", String(!closed));
        toggle.setAttribute("aria-label", closed ? "Expand sidebar" : "Collapse sidebar");
      }
    }
    for (const toggle of toggles) toggle.addEventListener("click", () => {
      if (page.dataset.sidebar === "collapsed") delete page.dataset.sidebar;
      else page.dataset.sidebar = "collapsed";
      store.set(page.dataset.sidebar ?? "open");
      refresh();
      // Folded groups show their icons in the narrow one, so the list is longer there: keep the current page in view
      const host = sidebar.querySelector(".sidebar-scroll"), here = host.querySelector("[aria-current]");
      if (here?.offsetHeight) { const box = here.getBoundingClientRect(), frame = host.getBoundingClientRect(); if (box.top < frame.top || box.bottom > frame.bottom) host.scrollTop += box.top - frame.top - frame.height / 2; }
      settle();
    });

    // Titles are removed from the finished squares, so each item keeps its name here. tips.js shows it beside the square
    for (const item of sidebar.querySelectorAll(".sidebar-scroll a")) {
      const [name, count] = [...item.querySelectorAll("span")].map((part) => part.textContent.trim());
      item.setAttribute("aria-label", count ? `${name}, ${count}` : name);
    }

    refresh();

    // The ink sits on the current page, and flows when that changes
    const host = sidebar.querySelector(".sidebar-scroll"), flow = window.inkFlow?.(host);
    if (!flow) return;
    const move = (how) => flow.to(host.querySelector("[aria-current]"), how);
    move({ jump: true });
    settle = () => move({ jump: true });
    new MutationObserver(() => move()).observe(host, { subtree: true, attributes: true, attributeFilter: ["aria-current"] });
  });
})();
