// Collapsing sidebar. Load in <head> without defer, so a saved state applies before the page shows.
// Markup: references/components.md. On small screens the sidebar is a slide-in menu and never collapses.
(() => {
  const page = document.documentElement;
  const store = { get() { try { return localStorage.getItem("sidebar"); } catch { return null; } }, set(value) { try { localStorage.setItem("sidebar", value); } catch { /* private window */ } } };
  if (store.get() === "collapsed") page.dataset.sidebar = "collapsed";

  document.addEventListener("DOMContentLoaded", () => {
    const sidebar = document.querySelector(".sidebar");
    if (!sidebar) return;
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
    new MutationObserver(() => move()).observe(host, { subtree: true, attributes: true, attributeFilter: ["aria-current"] });
  });
})();
