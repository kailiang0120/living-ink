// Ink drops, the morphing loader. Write <p class="loader" data-loader role="status">Loading loans…</p>
// and the drawing is added here, also for loaders added later. Shape and line versions are coming later.
// With reduced motion on, the drawing stays still and the words carry the message.
(() => {
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  let count = 0;

  const EASE = "0.65 0 0.35 1";
  const animate = (attribute, values, { times, seconds }) =>
    `<animate attributeName="${attribute}" values="${values.join(";")}" keyTimes="${times.join(";")}" keySplines="${Array(values.length - 1).fill(EASE).join(";")}" calcMode="spline" dur="${seconds}s" repeatCount="indefinite"/>`;

  const turning = (seconds) => `<animateTransform attributeName="transform" type="rotate" from="0 20 20" to="360 20 20" dur="${seconds}s" repeatCount="indefinite"/>`;

  // Four drops run together into one, then part along the diagonals. The second pair follows a moment
  // after the first, so the ink gathers instead of snapping shut.
  // The whole drawing keeps turning. The drops rest apart for a moment and differ in size, because equal
  // drops look the same after a quarter turn and the turning would not show. Each time they part, the ink
  // is shared out differently: over four splits every drop has every size once.
  function drops(moving, seconds = 10) {
    const id = `loader-ink-${++count}`;
    const splits = [[5.6, 3.4, 4.7, 4], [4.7, 4, 5.6, 3.4], [3.4, 5.6, 4, 4.7], [4, 4.7, 3.4, 5.6]];
    const drop = (quarter) => {
      const late = quarter % 2 ? 0.03 : 0;
      const x = [], y = [], r = [], times = [];
      const add = (time, atX, atY, size) => { times.push(+time.toFixed(4)); x.push(atX); y.push(atY); r.push(size); };
      splits.forEach((sizes, i) => {
        const angle = ((quarter + (i % 2) / 2) * Math.PI) / 2;
        const [apartX, apartY] = [Math.cos(angle), Math.sin(angle)].map((n) => +(20 + 13.5 * n).toFixed(2));
        add(i / 4, apartX, apartY, sizes[quarter]);
        add((i + 0.4) / 4, apartX, apartY, sizes[quarter]);
        add((i + 0.68 + late) / 4, 20, 20, 8.5);
        add((i + 0.76) / 4, 20, 20, 8.5);
      });
      add(1, x[0], y[0], r[0]);
      const timing = { times, seconds };
      return `<circle cx="${x[0]}" cy="${y[0]}" r="${r[0]}">${moving ? animate("cx", x, timing) + animate("cy", y, timing) + animate("r", r, timing) : ""}</circle>`;
    };
    return `<filter id="${id}" filterUnits="userSpaceOnUse" x="-5" y="-5" width="50" height="50" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="1.8"/><feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -8"/></filter>
      <g fill="currentColor" filter="url(#${id})"><g>${[0, 1, 2, 3].map(drop).join("")}${moving ? turning(seconds * 1.2) : ""}</g></g>`;
  }

  function draw(loader) {
    loader.querySelector("svg")?.remove();
    loader.insertAdjacentHTML("afterbegin", `<svg viewBox="0 0 40 40" aria-hidden="true">${drops(!still.matches)}</svg>`);
  }
  const drawAll = (root) => {
    if (root.matches?.("[data-loader]")) draw(root);
    root.querySelectorAll?.("[data-loader]").forEach(draw);
  };

  // A button with aria-busy="true" gets a small, quicker one before its words
  function busy(button) {
    const has = button.querySelector(":scope > .busy-ink");
    if (button.getAttribute("aria-busy") !== "true") return has?.remove();
    if (!has) button.insertAdjacentHTML("afterbegin", `<svg class="busy-ink" viewBox="0 0 40 40" aria-hidden="true">${drops(!still.matches, 5)}</svg>`);
  }

  function start() {
    drawAll(document);
    document.querySelectorAll(".button[aria-busy]").forEach(busy);
    new MutationObserver((changes) => {
      for (const { target, addedNodes } of changes) {
        if (target.matches(".button")) busy(target);
        for (const node of addedNodes) if (node.nodeType === 1) node.querySelectorAll(".button[aria-busy]").forEach(busy);
      }
    }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["aria-busy"] });
    still.addEventListener("change", () => drawAll(document));
    new MutationObserver((changes) => {
      for (const { addedNodes } of changes) for (const node of addedNodes) if (node.namespaceURI !== "http://www.w3.org/2000/svg") drawAll(node);
    }).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
