// Folding sections. Works as plain <details> without this file.
//   <div class="folds">
//     <details open><summary><svg class="glyph" aria-hidden="true"><use href="#icon-chevron-right"/></svg><span>Reminders</span><small>2 of 4 on</small></summary><div>…</div></details>
//   </div>
// The arrow unrolls into a line of ink beside what you opened, and rolls up again when it closes.
// The same name="…" on each <details> lets only one be open. foldSections(container) sets up those not in the page yet
(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const ease = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
  // The arrow, as points along its line in a box of 16
  const COUNT = 24;
  const arrow = Array.from({ length: COUNT + 1 }, (_, i) => { const t = (i / COUNT) * 2; return { x: t < 1 ? 6 + 4 * t : 14 - 4 * t, y: 4 + 4 * t }; });
  const folds = new WeakMap();

  function set(item) {
    if (folds.has(item)) return;
    const summary = item.querySelector(":scope > summary"), inside = summary.nextElementSibling;
    if (!inside) return;
    const mark = document.createElementNS("http://www.w3.org/2000/svg", "svg"), line = mark.appendChild(document.createElementNS(mark.namespaceURI, "path"));
    mark.setAttribute("class", "fold-mark");
    mark.setAttribute("aria-hidden", "true");
    summary.querySelector(":scope > .glyph")?.remove();
    summary.prepend(mark);
    // The browser would shut the others of this name at once. Here they roll up instead
    const group = item.getAttribute("name");
    item.removeAttribute("name");

    let open = item.open ? 1 : 0, goal = open, frame = 0;
    function draw() {
      const top = (summary.offsetHeight - 16) / 2, end = summary.offsetHeight + inside.offsetHeight - top - parseFloat(getComputedStyle(inside).paddingBottom);
      line.setAttribute("d", arrow.map(({ x, y }, i) => {
        const place = i / COUNT, t = Math.max(0, Math.min(1, open * 1.3 - place * 0.3)); // the top lets go first
        return `${i ? "L" : "M"}${(x + (8 - x) * t).toFixed(2)} ${(y + (1 + (end - 1) * place - y) * t).toFixed(2)}`;
      }).join(""));
    }
    function to(next) {
      cancelAnimationFrame(frame);
      goal = next;
      if (goal) { item.open = true; shutOthers(); }
      item.toggleAttribute("data-closing", !goal);
      const finish = () => { open = goal; item.style.height = ""; item.removeAttribute("data-moving"); item.removeAttribute("data-closing"); if (!goal) item.open = false; draw(); };
      if (calm.matches) return finish();
      const from = open, first = performance.now(), time = 340 * Math.abs(goal - from), low = summary.offsetHeight, high = low + inside.offsetHeight, border = item.offsetHeight - item.clientHeight;
      item.setAttribute("data-moving", "");
      const step = (now) => {
        const t = time ? Math.min(1, Math.max(0, (now - first) / time)) : 1;
        open = from + (goal - from) * ease(t);
        item.style.height = `${low + (high - low) * open + border}px`;
        draw();
        if (t < 1) frame = requestAnimationFrame(step); else finish();
      };
      step(first);
    }
    const shutOthers = () => { if (group) for (const other of item.parentElement.children) if (other !== item) { const fold = folds.get(other); if (fold?.group === group) fold.shut(); } };
    folds.set(item, { group, shut: () => { if (goal) to(0); } });
    summary.addEventListener("click", (event) => {
      if (event.target.closest("a, button, input, select, label")) return;
      event.preventDefault();
      to(goal ? 0 : 1);
    });
    // Opened or closed by something else: a search on the page, a mistake in a form, or your own script
    item.addEventListener("toggle", () => { if (item.hasAttribute("data-moving") || item.open === Boolean(goal)) return; open = goal = item.open ? 1 : 0; if (goal) shutOthers(); draw(); });
    new ResizeObserver(() => { if (!item.hasAttribute("data-moving")) requestAnimationFrame(draw); }).observe(item);
    draw();
  }
  const ready = window.inkReady(".folds > details", set);
  window.foldSections = (root = document) => root.querySelectorAll(".folds > details").forEach(ready);
})();
