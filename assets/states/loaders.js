// The loader: a drop of ink that falls, soaks in and gathers itself again. Write <p class="loader" data-loader role="status">Loading loans…</p>
// and the drawing is added here, also for loaders added later.
// With reduced motion on, the drawing stays still and the words carry the message.
(() => {
  const still = matchMedia("(prefers-reduced-motion: reduce)");

  // Points in time: [when, value, how it gets there]. Gravity pulls a drop down faster and faster; what rises slows down
  const EVEN = [0.45, 0, 0.55, 1], FALL = [0.6, 0, 1, 0.7], RISE = [0.1, 0.5, 0.3, 1], SPREAD = [0.1, 0.8, 0.3, 1], STEADY = [0.3, 0.3, 0.7, 0.7];
  const along = (t, p, q) => 3 * (1 - t) ** 2 * t * p + 3 * (1 - t) * t * t * q + t ** 3;
  function ease([x1, y1, x2, y2], x) {
    let low = 0, high = 1;
    for (let i = 0; i < 18; i++) { const t = (low + high) / 2; if (along(t, x1, x2) < x) low = t; else high = t; }
    return along(low, y1, y2);
  }
  function value(points, t) {
    const i = Math.max(1, points.findIndex(([when]) => when >= t)), [from, start] = points[i - 1], [to, end, how = EVEN] = points[i];
    return start + (end - start) * ease(how, Math.min(1, Math.max(0, (t - from) / (to - from))));
  }

  // A drop hangs, falls and soaks into the paper as an uneven patch. Two specks leap out. Then the patch draws itself together
  // and climbs back up. Each shape is its middle and its two radii over time
  const ball = {
    cx: [[0, 20], [1, 20]],
    cy: [[0, 8], [0.12, 9.5], [0.32, 30, FALL], [0.6, 30], [0.86, 8, RISE], [1, 8]],
    rx: [[0, 4.8], [0.12, 4.6], [0.28, 3.7], [0.34, 5], [0.42, 2], [0.6, 2], [0.72, 3.6], [0.88, 4.9], [1, 4.8]],
    ry: [[0, 4.8], [0.12, 5.4], [0.28, 6.4], [0.34, 3], [0.42, 1.5], [0.6, 1.5], [0.72, 6], [0.88, 4.7], [1, 4.8]],
  };
  // Its patch: lobes that spread by different amounts, so the edge is never even
  const spread = (size, more, late) => [[0, 0], [0.31, 0], [0.42 + late, size * more, SPREAD], [0.53 + late, size], [0.62, size], [0.82, 1.6], [0.9, 0], [1, 0]];
  const lobe = ([x, y, wide, high, late]) => ({
    cx: [[0, 20], [0.31, 20], [0.42 + late, 20 + x * 1.08, SPREAD], [0.62, 20 + x], [0.8, 20], [1, 20]],
    cy: [[0, 31 + y], [1, 31 + y]], rx: spread(wide, 1.12, late), ry: spread(high, 0.8, late),
  });
  const speck = ([x, top, size]) => {
    const r = [[0, 0], [0.33, 0], [0.35, size], [0.52, size], [0.62, 0], [1, 0]];
    return { cx: [[0, 20], [0.33, 20], [0.52, 20 + x, STEADY], [1, 20 + x]], cy: [[0, 29], [0.33, 29], [0.42, top, RISE], [0.52, 31, FALL], [1, 31]], rx: r, ry: r };
  };
  const shapes = [...[[0, 0, 11, 3.4, 0], [-7, 0.8, 6.6, 2.5, 0.02], [8, -0.5, 7, 2.8, 0.01], [-13, -0.4, 2.8, 1.7, 0.03], [3, 1.8, 7, 2.4, 0.04]].map(lobe), ball, ...[[-13, 17, 1.7], [12, 13, 2]].map(speck)];

  // Every moment is drawn once, side by side on one sheet, and the sheet slides past a window of 40 by 40. Sliding is work
  // for the graphics layer alone. Moving the shapes themselves made the browser redraw the whole page, frame after frame.
  // A blur that is sharpened again makes the shapes one liquid.
  const ACROSS = 13, DOWN = 8, MOMENTS = ACROSS * DOWN, SIZE = 40;
  const FINE = 3; // drawn three times as large, for sharp screens
  const place = (i) => `translate(${(-(i % ACROSS) / ACROSS) * 100}%, ${(-Math.floor(i / ACROSS) / DOWN) * 100}%)`;
  let ready;
  function sheet() {
    if (ready) return ready;
    let drawn = "";
    for (let i = 0; i < MOMENTS; i++) for (const shape of shapes) {
      const [cx, cy, rx, ry] = ["cx", "cy", "rx", "ry"].map((key) => value(shape[key], i / MOMENTS));
      if (rx > 0.05) drawn += `<ellipse cx="${(((i % ACROSS) * SIZE + cx) * FINE).toFixed(1)}" cy="${((Math.floor(i / ACROSS) * SIZE + cy) * FINE).toFixed(1)}" rx="${(rx * FINE).toFixed(1)}" ry="${(ry * FINE).toFixed(1)}"/>`;
    }
    const w = ACROSS * SIZE * FINE, h = DOWN * SIZE * FINE;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><filter id="a" filterUnits="userSpaceOnUse" x="0" y="0" width="${w}" height="${h}" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="${1.1 * FINE}"/><feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7.5"/></filter><g filter="url(#a)">${drawn}</g></svg>`;
    // Turned into a plain picture once. As a drawing, Safari gives the sharpened blur jagged edges
    const image = new Image();
    image.src = `data:image/svg+xml,${encodeURIComponent(svg)}`;
    return (ready = image.decode().then(() => {
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      canvas.getContext("2d").drawImage(image, 0, 0, w, h);
      return `url("${canvas.toDataURL()}")`;
    }).catch(() => `url("${image.src}")`));
  }
  const slides = [...Array(MOMENTS + 1).keys()].map((i) => ({ transform: place(Math.min(i, MOMENTS - 1)), easing: "steps(1, end)" }));

  // What nobody can see does not run
  const seen = new IntersectionObserver((changes) => { for (const { target, isIntersecting } of changes) for (const one of target.firstElementChild.getAnimations()) { if (isIntersecting) one.play(); else one.pause(); } }, { rootMargin: "50px" });

  function ink(name, seconds) {
    const window = document.createElement("span"), strip = document.createElement("span");
    window.className = `loader-ink ${name}`.trim();
    window.setAttribute("aria-hidden", "true");
    strip.style.cssText = `width: ${ACROSS * 100}%; height: ${DOWN * 100}%`;
    strip.style.visibility = "hidden"; // until the sheet is drawn, or a solid square would show
    sheet().then((drawing) => { strip.style.webkitMaskImage = strip.style.maskImage = drawing; strip.style.visibility = ""; });
    strip.style.transform = place(Math.round(MOMENTS * 0.7)); // the still picture: a drop above its patch
    window.append(strip);
    if (!still.matches) {
      strip.animate(slides, { duration: seconds * 1000, iterations: Infinity });
      seen.observe(window);
    }
    return window;
  }

  function draw(loader) {
    loader.querySelector(":scope > .loader-ink")?.remove();
    loader.prepend(ink("", 2.6));
  }
  const drawAll = (root) => {
    if (root.matches?.("[data-loader]")) draw(root);
    root.querySelectorAll?.("[data-loader]").forEach(draw);
  };

  // A button with aria-busy="true" gets a small, quicker one before its words
  function busy(button) {
    const has = button.querySelector(":scope > .busy-ink");
    if (button.getAttribute("aria-busy") !== "true") return has?.remove();
    if (has) return;
    button.prepend(ink("busy-ink", 1.9));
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
      for (const { addedNodes } of changes) for (const node of addedNodes) drawAll(node);
    }).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
