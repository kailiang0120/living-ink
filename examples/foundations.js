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

for (const step of ["0-5", 1, "1-5", 2, "2-5", 3, "3-5", 4, "4-5", 5, "5-5", 6, "6-5", 7, "7-5", 8, 9, 10, 11]) {
  document.querySelector("#spaces").insertAdjacentHTML("beforeend",
    `<div class="space-row"><code>--space-${step}</code><span style="width: var(--space-${step})"></span><small class="quiet">${parseFloat(getComputedStyle(document.documentElement).getPropertyValue(`--space-${step}`)) * 16}px</small></div>`);
}

/* Hero: how much ink follows the pointer */
document.querySelector("#hero-amount").addEventListener("input", ({ target }) => {
  for (const hero of document.querySelectorAll(".hero")) hero.dataset.amount = [0.5, 0.75, 1, 1.6, 2.2, 3][target.value];
});

/* Ink: how fast its drops fall */
document.querySelector("#hero-speed").addEventListener("input", ({ target }) => document.querySelectorAll(".hero").forEach((hero) => { hero.dataset.dropSpeed = [0.3, 0.6, 1, 1.5, 2][target.value]; }));

/* Skip link interactive preview */
const demoSkip = document.querySelector("#demo-skip-link");
const demoMain = document.querySelector("#demo-skip-main");
const demoNote = document.querySelector("#demo-skip-note");
document.querySelector("#sim-skip-tab")?.addEventListener("click", () => {
  demoMain.removeAttribute("data-landed");
  demoSkip.setAttribute("data-shown", "");
  demoNote.textContent = "Skip link is focused and centred inside the top bar. Click it to jump straight to <main>.";
});
document.querySelector("#sim-skip-reset")?.addEventListener("click", () => {
  demoSkip.removeAttribute("data-shown");
  demoMain.removeAttribute("data-landed");
  demoNote.textContent = "Press “Simulate Tab” to slide the centred skip link into the bar, then click it to jump here.";
});
demoSkip?.addEventListener("click", (event) => {
  event.preventDefault();
  demoSkip.removeAttribute("data-shown");
  demoMain.setAttribute("data-landed", "");
  demoMain.focus({ preventScroll: true });
  demoNote.textContent = "Focus landed on <main id=\"main\">, bypassing all top navigation links.";
});
