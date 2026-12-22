// Hero. Markup: references/components.md.
//   <h1>Borrow a drill for the <mark>one hole</mark> you need.</h1>
// The ink that marks the key words is alive. It falls onto them, leaves in drops to follow the pointer, and runs back
// when the pointer rests or leaves. Near a button, a link or the .hero-side it wraps itself around that instead, and so it
// does for the keyboard. Whatever it covers turns over, so every word stays readable in any palette. Without this file, with
// reduced motion or in forced colours, the words carry a plain mark.
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce), (forced-colors: active)").matches) return;
  const COAT = 9; // how thick the ink lies around a button
  const EDGE = 60; // the ink layer reaches this far past the hero, so its blurred edge is never seen

  function pour(hero) {
    const word = hero.querySelector("mark");
    if (!word) return;
    const layer = document.createElement("div");
    layer.className = "hero-ink";
    layer.setAttribute("aria-hidden", "true");
    // The same drops twice: the first layer turns words over where the palette needs it, the second brings the colour
    const tone = layer.cloneNode(), goo = document.createElement("div");
    tone.className = "hero-tone";
    tone.append(goo);
    let drops = [];
    let goal = null; // the pointer, or null when the ink belongs on the word
    let held = null; // the button the ink is wrapped around
    let frame = 0, before = 0, idle = 0, seen = false;

    // At rest the drops stand in a row over the words, close enough to be one shape
    function rest() {
      const box = hero.getBoundingClientRect(), at = word.getBoundingClientRect();
      const high = at.height, r = high * 0.47;
      for (const one of [layer, tone]) one.style.setProperty("--soft", `${(high * 0.11).toFixed(1)}px`); // how readily the drops run together
      const count = Math.max(4, Math.ceil(at.width / (high * 0.34)));
      while (drops.length < count) {
        const dots = [layer, goo].map((one) => one.appendChild(document.createElement("i")));
        drops.push({ dots, x: 0, y: 0, r: 0, vx: 0, vy: 0, fresh: true });
        if (drops.length === 1) Object.assign(drops[0], { w: 0, h: 0, c: 0, vw: 0, vh: 0 }); // the first one can change shape: half its width and height, and its corner
      }
      while (drops.length > count) drops.pop().dots.forEach((dot) => dot.remove());
      const left = at.left - box.left + r * 0.84, wide = at.width - r * 1.68;
      drops.forEach((drop, i) => {
        drop.home = { x: left + (wide * i) / (count - 1), y: at.top - box.top + high / 2, r };
        // As a lens: one big drop and smaller ones that trail behind it
        drop.lens = high * ([0.78, 0.52, 0.38, 0.27, 0.2][i] ?? 0.15);
        if (drop.fresh) Object.assign(drop, { x: drop.home.x, y: -EDGE * 2 - i * 40, r: r * 0.7, fresh: false }, i ? null : { w: r * 0.7, h: r * 0.7, c: r * 0.7 });
      });
    }
    function draw() {
      const { dots, x, y, w, h, c } = drops[0];
      for (const skin of dots) Object.assign(skin.style, { width: `${(w * 2).toFixed(1)}px`, height: `${(h * 2).toFixed(1)}px`, borderRadius: `${Math.min(c, w, h).toFixed(1)}px`, transform: `translate(${(x + EDGE + 50 - w).toFixed(1)}px, ${(y + EDGE + 50 - h).toFixed(1)}px)` });
      for (const { dots, x, y, r } of drops.slice(1)) for (const dot of dots) dot.style.transform = `translate(${(x + EDGE).toFixed(1)}px, ${(y + EDGE).toFixed(1)}px) scale(${(r / 50).toFixed(3)})`;
    }
    /* ---------- Around a button ---------- */

    const things = () => [...hero.querySelectorAll("a, button, .hero-side")].filter((one) => one.offsetWidth && !one.disabled && !(one.closest(".hero-side") ?? one).contains(one.parentElement));
    // The nearest one within reach. The one already held has a longer reach, so the ink does not dither at the edge
    function near(event) {
      let best = null, least = Infinity;
      for (const one of things()) {
        const { left, right, top, bottom } = one.getBoundingClientRect();
        const far = Math.hypot(Math.max(left - event.clientX, 0, event.clientX - right), Math.max(top - event.clientY, 0, event.clientY - bottom));
        if (far < (one === held ? 40 : 24) && far < least) { best = one; least = far; }
      }
      return best;
    }
    function hold(thing) {
      if (thing === held) return;
      held?.removeAttribute("data-inked");
      held = thing;
    }
    // A point on the edge of a box, a share of the way round from its top left corner
    function around({ x, y, w, h }, share, inset) {
      const a = w - inset, b = h - inset;
      let far = share * 4 * (a + b);
      if (far < 2 * a) return { x: x - a + far, y: y - b };
      far -= 2 * a;
      if (far < 2 * b) return { x: x + a, y: y - b + far };
      far -= 2 * b;
      if (far < 2 * a) return { x: x + a - far, y: y + b };
      return { x: x - a, y: y + b - (far - 2 * a) };
    }
    const shapeOf = (thing) => { const box = hero.getBoundingClientRect(), at = thing.getBoundingClientRect(); return { x: at.left - box.left + at.width / 2, y: at.top - box.top + at.height / 2, w: at.width / 2 + COAT, h: at.height / 2 + COAT, c: (parseFloat(getComputedStyle(thing).borderTopLeftRadius) || 4) + COAT }; };

    function tick(time) {
      let left = Math.min(0.05, (time - (before || time)) / 1000);
      before = time;
      let still = !goal || Boolean(held);
      const wrap = held?.isConnected ? shapeOf(held) : null;
      for (; left > 0; left -= 1 / 120) {
        drops.forEach((drop, i) => {
          let to = goal ?? drop.home, size = goal ? drop.lens : drop.home.r;
          if (wrap) {
            // Small drops lie along its edge, and swell a little under the pointer
            const r = COAT * 1.15, spot = i && around(wrap, (i - 0.5) / (drops.length - 1), r - 1), close = i && goal ? Math.max(0, 1 - Math.hypot(goal.x - spot.x, goal.y - spot.y) / 60) : 0;
            to = i ? spot : wrap;
            size = r + close * 5;
          }
          // The first drop leads and each one after it is lazier
          const pull = wrap ? 150 - Math.min(i, 6) * 9 : goal ? 170 / (1 + Math.min(i, 6) * 1.5) : 90, drag = wrap ? 15 : goal ? 17 / (1 + Math.min(i, 6) * 0.42) : 14;
          drop.vx += ((to.x - drop.x) * pull - drop.vx * drag) / 120;
          drop.vy += ((to.y - drop.y) * pull - drop.vy * drag) / 120;
          drop.x += drop.vx / 120;
          drop.y += drop.vy / 120;
          drop.r += (size - drop.r) * ((wrap ? 10 : 7) / 120);
          if (i) return;
          // Spreading out goes a little too far and settles, as a liquid does. Around something large it is calmer
          const thick = wrap && wrap.w > 110 ? 27 : 17;
          drop.vw += (((wrap?.w ?? size) - drop.w) * 210 - drop.vw * thick) / 120;
          drop.vh += (((wrap?.h ?? size) - drop.h) * 210 - drop.vh * thick) / 120;
          drop.w = Math.max(2, drop.w + drop.vw / 120);
          drop.h = Math.max(2, drop.h + drop.vh / 120);
          drop.c += ((wrap?.c ?? Math.max(size, drop.w, drop.h)) - drop.c) * (9 / 120);

        });
      }
      draw();
      const [first] = drops;
      // Once it is covered, the button turns over like everything else under the ink
      if (wrap) held.toggleAttribute("data-inked", Math.abs(first.x - wrap.x) < wrap.w * 0.3 && Math.abs(first.y - wrap.y) < wrap.h * 0.4 && first.w > wrap.w * 0.75);
      if (still) still = drops.every((drop) => Math.hypot(drop.vx, drop.vy) < 2 && (wrap || (Math.hypot(drop.x - drop.home.x, drop.y - drop.home.y) < 0.3 && Math.abs(drop.r - drop.home.r) < 0.3)));
      if (still) still = Math.abs(first.vw) + Math.abs(first.vh) < 2 && Math.abs(first.w - (wrap?.w ?? first.home.r)) < 0.4 && Math.abs(first.h - (wrap?.h ?? first.home.r)) < 0.4;
      if (still) { frame = 0; before = 0; } else frame = requestAnimationFrame(tick);
    }
    const wake = () => { if (seen && !frame) frame = requestAnimationFrame(tick); };
    const focused = () => { const one = document.activeElement; return hero.contains(one) && one.matches(":focus-visible") ? things().find((thing) => thing.contains(one)) ?? null : null; };
    const home = () => { clearTimeout(idle); goal = null; hold(focused()); wake(); };
    function follow(event) {
      const box = hero.getBoundingClientRect();
      goal = { x: event.clientX - box.left, y: event.clientY - box.top };
      hold(near(event));
      clearTimeout(idle);
      if (!held) idle = setTimeout(home, 1400); // around a button it stays for as long as the pointer does
      wake();
    }
    hero.append(layer, tone);
    hero.dataset.ink = "";
    hero.addEventListener("pointermove", follow);
    hero.addEventListener("pointerdown", follow);
    hero.addEventListener("pointerleave", home);
    hero.addEventListener("focusin", () => { if (!goal) home(); });
    hero.addEventListener("focusout", () => setTimeout(() => { if (!goal) home(); }));
    // A new width or a late font moves the words; the ink goes with them
    let placed = false;
    const place = () => { rest(); if (placed && !goal && !held && !frame) { for (const drop of drops) Object.assign(drop, drop.home, { vx: 0, vy: 0 }); const { r } = drops[0].home; Object.assign(drops[0], { w: r, h: r, c: r, vw: 0, vh: 0 }); } if (seen) placed = true; draw(); };
    new ResizeObserver(place).observe(hero);
    document.fonts?.ready.then(place);
    const watcher = new IntersectionObserver(([{ isIntersecting }]) => {
      if (!isIntersecting) return;
      watcher.disconnect();
      rest();
      seen = placed = true;
      wake();
    }, { threshold: 0.5 });
    watcher.observe(word);
  }
  document.querySelectorAll(".hero").forEach(pour);
})();
