// Fills the palette comparison from palettes.data.js. Each sheet sets the tokens on itself, so the
// components inside are the real ones. Load after the component scripts.
(() => {
  const sheets = document.querySelector("#sheets");
  const model = document.querySelector("#sheet").content;
  const shown = [["Paper", "ground"], ["Ink", "accent"], ["Mark", "mark"], ["Live", "live"]];
  const value = ([light, dark]) => `light-dark(#${light}, #${dark})`;
  const { palettes } = window;

  function fillTile(tile) {
    const words = tile.querySelector(".tile-words");
    const over = document.createElement("div");
    over.className = "tile-over";
    over.setAttribute("aria-hidden", "true");
    over.append(words.cloneNode(true));
    tile.append(over);
    inkPool(tile);
    const surface = tile.querySelector(".ink-pool path");
    const cut = () => { over.style.clipPath = `path("${surface.getAttribute("d")}")`; };
    new MutationObserver(cut).observe(surface, { attributes: true, attributeFilter: ["d"] });
    new IntersectionObserver((entries, watcher) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      watcher.disconnect();
      tile.fill(1182 / 1900);
    }, { threshold: 0.6 }).observe(tile);
  }

  for (const palette of palettes) {
    const sheet = model.cloneNode(true).firstElementChild;
    for (const [name, pair] of Object.entries(palette.tokens)) sheet.style.setProperty(name, value(pair));
    sheet.id = palette.id;
    for (const part of ["name", "character", "use"]) sheet.querySelector(`[data-${part}]`).textContent = palette[part];
    for (const part of sheet.querySelectorAll("[data-id]")) part.id = `${palette.id}-${part.dataset.id}`;
    for (const label of sheet.querySelectorAll("[data-for]")) label.htmlFor = `${palette.id}-${label.dataset.for}`;
    sheet.querySelector(".inks").innerHTML = shown.map(([name, token]) => `<li style="--swatch: var(--${token})"><i></i><span>${name}</span><code data-token="--${token}"></code></li>`).join("");
    sheet.querySelector("[data-copy]").addEventListener("click", async () => {
      const lines = Object.entries(palette.tokens).map(([name, pair]) => `  ${name}: ${value(pair)};`).join("\n");
      try {
        await navigator.clipboard.writeText(lines);
        notify(`${palette.name} values copied.`);
      } catch {
        notify("The values couldn't be copied. They are in examples/palettes.data.js.", { tone: "danger" });
      }
    });
    sheets.append(sheet);
    fillTile(sheet.querySelector(".tile"));
  }
  window.enhanceControls(sheets);

  // The codes under the swatches follow the theme
  function codes() {
    const dark = document.querySelector("[data-theme-toggle]").dataset.mode === "dark";
    for (const palette of palettes) for (const code of document.querySelectorAll(`#${palette.id} [data-token]`)) code.textContent = "#" + palette.tokens[code.dataset.token][Number(dark)];
  }
  document.addEventListener("themechange", codes);
  codes();
})();
