// Hero. Markup: references/components.md.
//   <h1>Borrow a drill for the <mark>one hole</mark> you need.</h1>
// The ink that marks the key words is alive. It falls onto them, leaves in drops to follow the pointer, and runs back
// when the pointer rests or leaves. Whatever it covers turns over, so every word stays readable. Without this file, with
// reduced motion or in forced colours, the words carry a plain mark.
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce), (forced-colors: active)").matches) return;
  const EDGE = 60; // the ink layer reaches this far past the hero, so its blurred edge is never seen

  function pour(hero) {
    const word = hero.querySelector("mark");
    if (!word) return;
    const layer = document.createElement("div");
    layer.className = "hero-ink";
    layer.setAttribute("aria-hidden", "true");
    let drops = [];
    let goal = null; // the pointer, or null when the ink belongs on the word
    let frame = 0, before = 0, idle = 0, seen = false;

    // At rest the drops stand in a row over the words, close enough to be one shape
    function rest() {
      const box = hero.getBoundingClientRect(), at = word.getBoundingClientRect();
      const high = at.height, r = high * 0.47;
      layer.style.setProperty("--soft", `${(high * 0.11).toFixed(1)}px`); // how readily the drops run together
      const count = Math.max(4, Math.ceil(at.width / (high * 0.34)));
      while (drops.length < count) {
        const dot = document.createElement("i");
        layer.append(dot);
        drops.push({ dot, x: 0, y: 0, r: 0, vx: 0, vy: 0, fresh: true });
      }
      while (drops.length > count) drops.pop().dot.remove();
      const left = at.left - box.left + r * 0.84, wide = at.width - r * 1.68;
      drops.forEach((drop, i) => {
        drop.home = { x: left + (wide * i) / (count - 1), y: at.top - box.top + high / 2, r };
        // As a lens: one big drop and smaller ones that trail behind it
        drop.lens = high * ([0.78, 0.52, 0.38, 0.27, 0.2][i] ?? 0.15);
        if (drop.fresh) Object.assign(drop, { x: drop.home.x, y: -EDGE * 2 - i * 40, r: r * 0.7, fresh: false });
      });
    }
    function draw() {
      for (const { dot, x, y, r } of drops) dot.style.transform = `translate(${(x + EDGE).toFixed(1)}px, ${(y + EDGE).toFixed(1)}px) scale(${(r / 50).toFixed(3)})`;
    }
    function tick(time) {
      let left = Math.min(0.05, (time - (before || time)) / 1000);
      before = time;
      let still = !goal;
      for (; left > 0; left -= 1 / 120) {
        drops.forEach((drop, i) => {
          const to = goal ?? drop.home;
          // The first drop leads and each one after it is lazier
          const pull = goal ? 170 / (1 + Math.min(i, 6) * 1.5) : 90, drag = goal ? 17 / (1 + Math.min(i, 6) * 0.42) : 14;
          drop.vx += ((to.x - drop.x) * pull - drop.vx * drag) / 120;
          drop.vy += ((to.y - drop.y) * pull - drop.vy * drag) / 120;
          drop.x += drop.vx / 120;
          drop.y += drop.vy / 120;
          drop.r += ((goal ? drop.lens : drop.home.r) - drop.r) * (7 / 120);
        });
      }
      draw();
      if (still) still = drops.every((drop) => Math.hypot(drop.x - drop.home.x, drop.y - drop.home.y) < 0.3 && Math.hypot(drop.vx, drop.vy) < 2 && Math.abs(drop.r - drop.home.r) < 0.3);
      if (still) { frame = 0; before = 0; } else frame = requestAnimationFrame(tick);
    }
    const wake = () => { if (seen && !frame) frame = requestAnimationFrame(tick); };
    const home = () => { clearTimeout(idle); goal = null; wake(); };
    function follow(event) {
      const box = hero.getBoundingClientRect();
      goal = { x: event.clientX - box.left, y: event.clientY - box.top };
      clearTimeout(idle);
      idle = setTimeout(home, 1400);
      wake();
    }
    hero.append(layer);
    hero.dataset.ink = "";
    hero.addEventListener("pointermove", follow);
    hero.addEventListener("pointerdown", follow);
    hero.addEventListener("pointerleave", home);
    // A new width or a late font moves the words; the ink goes with them
    let placed = false;
    const place = () => { rest(); if (placed && !goal && !frame) for (const drop of drops) Object.assign(drop, drop.home, { vx: 0, vy: 0 }); if (seen) placed = true; draw(); };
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
