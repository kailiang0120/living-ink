// Error pages: the zero is a well, and its ink shows what is wrong. Load after ink.js.
//   <div class="lost" data-lost="missing"> <p class="lost-code" aria-hidden="true">4<span class="well"></span>4</p> … </div>
//   missing   (404) the ink is there and calm. It moves when people touch it
//   broken    (500) one well leaks until it is empty.  box.mend() fills it again, for "Try again"
//   offline   the well is empty, and fills by itself when the connection is back. The words in [data-back] then replace
//             those in [data-gone], and "back" is sent, so a page can load again
(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)");

  function set(box) {
    const kind = box.dataset.lost;
    const pools = [...box.querySelectorAll(".well")].map((well) => { const pool = document.createElement("span"); pool.className = "well-ink"; well.append(pool); window.inkPool(pool); return pool; });
    let timers = [], told = false;
    const later = (run, ms) => timers.push(setTimeout(run, ms));
    const stop = () => { timers.forEach(clearTimeout); timers = []; };

    function drip(well) {
      const drop = document.createElement("i");
      drop.className = "well-drop";
      well.append(drop);
      drop.animate([{ transform: "translate(-50%, 0) scale(0.2)", opacity: 1 }, { transform: "translate(-50%, 0.03em) scale(1)", opacity: 1, offset: 0.35, easing: "cubic-bezier(0.5, 0, 1, 1)" }, { transform: "translate(-50%, 0.42em) scale(0.8, 1.15)", opacity: 1, offset: 0.92 }, { transform: "translate(-50%, 0.44em) scale(1.6, 0.2)", opacity: 0 }], { duration: 850 }).finished.then(() => drop.remove(), () => {});
    }
    function leak() {
      const pool = pools.at(-1), steps = 9;
      if (calm.matches) return pool.fill(0);
      for (let i = 1; i <= steps; i++) later(() => { pool.fill(0.62 * (1 - i / steps)); drip(pool.parentElement); }, 700 + i * 620);
    }
    function start() {
      stop();
      if (kind === "missing") pools.forEach((pool) => { pool.fill(0.5); later(() => pool.poke(pool.offsetWidth * 0.3, 160), 500); });
      if (kind === "broken") { pools.forEach((pool) => pool.fill(0.62)); leak(); }
      if (kind === "offline") show(navigator.onLine === false);
    }
    function show(gone) {
      told = true;
      for (const one of box.querySelectorAll("[data-gone]")) one.hidden = !gone;
      for (const one of box.querySelectorAll("[data-back]")) one.hidden = gone;
      pools.forEach((pool) => pool.fill(gone ? 0 : 1, !gone));
    }
    box.mend = () => { stop(); pools.forEach((pool, i) => pool.fill(1, true, pool.offsetWidth * (0.4 + i * 0.2))); };
    box.again = start;
    box.show = show; // for trying it out
    if (kind === "offline") {
      addEventListener("offline", () => show(true));
      addEventListener("online", () => { show(false); box.dispatchEvent(new CustomEvent("back")); });
    }
    // It begins when it is seen
    new IntersectionObserver(([seen], watch) => { if (seen.isIntersecting) { watch.disconnect(); if (!told) start(); } }, { threshold: 0.4 }).observe(box);
  }
  document.querySelectorAll(".lost").forEach(set);
})();
