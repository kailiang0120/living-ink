// Light and dark, and the colour of the ink. Load in <head> without defer, so a saved choice applies before the page
// shows. Add an empty button where the switch should go: <button type="button" data-theme-toggle></button>
// Needs icons.js and icons.css. Fires "themechange" on document.
// To let people choose the ink, load the ink-….css files and add
//   <div data-inks="graphite:Graphite, copying-pencil:Copying pencil, verdigris:Verdigris, black:Black and white" aria-label="Ink"></div>
// The new ink spreads over the page from where it was chosen. chooseInk("verdigris") does it from code.
// It also tells the CSS how words turn over under the mark's colour, on <html>: data-mark-dark when the mark is dark, and
// data-flip when the page's words would be lost on it.
(() => {
  const page = document.documentElement;
  const system = matchMedia("(prefers-color-scheme: dark)");
  const saved = { get() { try { return localStorage.getItem("theme"); } catch { return null; } }, set(value) { try { localStorage.setItem("theme", value); } catch { /* private window */ } } };
  const mode = () => page.dataset.theme ?? (system.matches ? "dark" : "light");
  if (["light", "dark"].includes(saved.get())) page.dataset.theme = saved.get();
  const inkSaved = { get() { try { return localStorage.getItem("ink"); } catch { return null; } }, set(value) { try { localStorage.setItem("ink", value); } catch { /* private window */ } } };
  if (/^[\w-]+$/.test(inkSaved.get() ?? "")) page.dataset.ink = inkSaved.get();

  // A colour token can only be read from an element that uses it
  function measure() {
    const probe = document.createElement("i");
    page.append(probe);
    const [mark, ink] = ["--mark", "--ink"].map((name) => {
      probe.style.color = `var(${name})`;
      const [r, g, b] = getComputedStyle(probe).color.match(/[\d.]+/g).map(Number);
      return (r * 0.299 + g * 0.587 + b * 0.114) / 255 > 0.5;
    });
    probe.remove();
    page.toggleAttribute("data-mark-dark", !mark);
    page.toggleAttribute("data-flip", mark === ink); // light words on a light mark, or dark on dark
  }
  measure();

  document.addEventListener("DOMContentLoaded", () => {
    const buttons = document.querySelectorAll("[data-theme-toggle]");
    function refresh() {
      for (const button of buttons) {
        button.dataset.mode = mode();
        button.setAttribute("aria-label", mode() === "dark" ? "Use light theme" : "Use dark theme");
        const label = button.querySelector("span");
        if (label) label.textContent = mode() === "dark" ? "Dark theme" : "Light theme";
      }
      measure();
      document.dispatchEvent(new Event("themechange"));
    }
    window.chooseInk = (name, from) => {
      const change = () => {
        page.dataset.ink = name;
        inkSaved.set(name);
        for (const input of document.querySelectorAll("[data-inks] input")) input.checked = input.value === name;
        refresh();
      };
      if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return change();
      const box = from?.getBoundingClientRect(), x = box ? box.left + box.width / 2 : innerWidth / 2, y = box ? box.top + box.height / 2 : 0;
      const far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      page.toggleAttribute("data-inking", true);
      const moving = document.startViewTransition(change);
      moving.ready.then(() => page.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${far}px at ${x}px ${y}px)`] }, { duration: 620, easing: "cubic-bezier(0.4, 0, 0.2, 1)", pseudoElement: "::view-transition-new(root)" })).catch(() => {});
      moving.finished.finally(() => page.removeAttribute("data-inking"));
    };
    document.querySelectorAll("[data-inks]").forEach((box, i) => {
      box.classList.add("inks");
      box.setAttribute("role", "radiogroup");
      for (const [name, label] of box.dataset.inks.split(",").map((one) => one.split(":").map((word) => word.trim()))) {
        const choice = document.createElement("label"), input = document.createElement("input"), drop = document.createElement("span");
        choice.className = "ink-choice";
        Object.assign(input, { type: "radio", name: `ink-${i}`, value: name, className: "visually-hidden", checked: (page.dataset.ink ?? "graphite") === name });
        drop.className = "ink-drop";
        drop.dataset.ink = name; // it wears its own palette
        choice.append(input, drop, label);
        input.addEventListener("change", () => window.chooseInk(name, drop));
        box.append(choice);
      }
    });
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
    // Paper is always light, so the ink has to be ready for light words and marks too
    let was;
    addEventListener("beforeprint", () => { was = page.dataset.theme; page.dataset.theme = "light"; measure(); });
    addEventListener("afterprint", () => { if (was) page.dataset.theme = was; else delete page.dataset.theme; measure(); });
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
