// Light and dark switch. Load in <head> without defer, so a saved choice applies before the page
// shows. Add an empty button where the switch should go: <button type="button" data-theme-toggle></button>
// Needs icons.js and icons.css. Fires "themechange" on document.
(() => {
  const page = document.documentElement;
  const system = matchMedia("(prefers-color-scheme: dark)");
  const saved = { get() { try { return localStorage.getItem("theme"); } catch { return null; } }, set(value) { try { localStorage.setItem("theme", value); } catch { /* private window */ } } };
  const mode = () => page.dataset.theme ?? (system.matches ? "dark" : "light");
  if (["light", "dark"].includes(saved.get())) page.dataset.theme = saved.get();

  document.addEventListener("DOMContentLoaded", () => {
    const buttons = document.querySelectorAll("[data-theme-toggle]");
    function refresh() {
      for (const button of buttons) {
        button.dataset.mode = mode();
        button.setAttribute("aria-label", mode() === "dark" ? "Use light theme" : "Use dark theme");
        const label = button.querySelector("span");
        if (label) label.textContent = mode() === "dark" ? "Dark theme" : "Light theme";
      }
      document.dispatchEvent(new Event("themechange"));
    }
    for (const button of buttons) {
      const inSidebar = button.closest(".sidebar");
      button.classList.add(...(inSidebar ? ["sidebar-item"] : ["button", "light", "icon"]));
      button.innerHTML = '<svg class="glyph" aria-hidden="true"><use href="#icon-theme"/></svg>' + (inSidebar ? "<span></span>" : "");
      button.addEventListener("click", () => {
        page.dataset.theme = mode() === "dark" ? "light" : "dark";
        saved.set(page.dataset.theme);
        refresh();
      });
    }
    system.addEventListener("change", refresh);
    refresh();
  });
})();

// Safari, and Firefox on a Mac, do not give a button focus when it is clicked. Lists then close too early, and focus is lost
// after a dialog. Here a pressed button always takes focus, unless its part keeps focus somewhere else on purpose
if (!navigator.userAgentData) addEventListener("mousedown", (event) => {
  const button = event.button === 0 && !event.defaultPrevented && event.target.closest?.("button, summary");
  if (!button || button.disabled || button.draggable) return;
  button.focus({ preventScroll: true });
  if (document.activeElement === button) event.preventDefault(); // or the browser takes it away again
});
