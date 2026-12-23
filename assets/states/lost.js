// Error pages: the zero is a well, and its ink shows what is wrong. Load after ink.js.
//   <div class="lost" data-lost="missing"> <p class="lost-code" aria-hidden="true">4<span class="well"></span>4</p> … </div>
//   missing   (404) the ink is there and calm. It moves when people touch it
//   broken    (500) one well leaks until it is empty.  box.mend() fills it again, for "Try again"
//   locked    (403) the well is full and has a keyhole. A form[data-ask] inside sends "ask", so people can ask for access:
//             box.addEventListener("ask", (event) => { …event.detail.reason… })   then event.detail.saved() shows [data-asked],
//             and event.detail.failed("words") keeps what they wrote.  box.open() drains the well, and [data-open]
//             replaces [data-locked], also inside the heading. Keep a text field in the form: it shows the message when asking fails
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
      if (kind === "locked") pools.forEach((pool) => pool.fill(1, true, pool.offsetWidth * 0.5));
      if (kind === "offline") show(navigator.onLine === false);
    }
    function lock() {
      const hole = '<svg class="well-key" viewBox="0 0 20 30" aria-hidden="true"><path d="M10 1a8 8 0 0 1 4.6 14.5L17.5 29h-15L5.4 15.5A8 8 0 0 1 10 1z"/></svg>';
      box.querySelector(".well").insertAdjacentHTML("beforeend", hole);
      const form = box.querySelector("form[data-ask]"), asked = box.querySelector("[data-asked]"), opened = box.querySelector(":scope > [data-open]"), all = (name) => box.querySelectorAll(`[${name}]`);
      for (const one of all("data-open")) one.hidden = true;
      for (const one of [asked, opened]) if (one) { one.hidden = true; one.tabIndex = -1; }
      const swap = (from, to) => { const here = from.some((one) => one?.contains(document.activeElement)); for (const one of from) if (one) one.hidden = true; if (to) { to.hidden = false; if (here) to.focus({ preventScroll: true }); } };
      const said = document.createElement("span");
      said.className = "visually-hidden";
      said.setAttribute("role", "status");
      box.append(said);
      form?.addEventListener("submit", (event) => {
        event.preventDefault();
        const button = form.querySelector(".button:not(.secondary)"), text = form.querySelector("textarea, input");
        if (button.getAttribute("aria-busy") === "true") return;
        button.setAttribute("aria-busy", "true");
        if (text) window.fieldError?.(text, "");
        let over = false;
        const answer = () => { if (over) return false; over = true; button.removeAttribute("aria-busy"); return true; };
        box.dispatchEvent(new CustomEvent("ask", { detail: { reason: text?.value.trim() ?? "",
          saved: () => { if (!answer()) return; swap([form], asked); said.textContent = (asked?.querySelector("p") ?? asked)?.textContent.trim() ?? "Asked."; pools[0].poke(pools[0].offsetWidth / 2, 200); },
          failed: (words = "Not sent. Check your connection and try again.") => { if (!answer()) return; if (text) window.fieldError?.(text, words); said.textContent = words; } } }));
      });
      // The keyhole turns, and the ink runs out
      box.open = () => { stop(); box.toggleAttribute("data-opened", true); later(() => pools[0].fill(0), calm.matches ? 0 : 420); for (const one of all("data-locked")) one.hidden = true;
        for (const one of all("data-open")) if (one !== opened) one.hidden = false;
        swap([form, asked], opened); said.textContent = (opened?.querySelector("p") ?? opened)?.textContent.trim() ?? "Open now."; };
    }
    function show(gone) {
      told = true;
      for (const one of box.querySelectorAll("[data-gone]")) one.hidden = !gone;
      for (const one of box.querySelectorAll("[data-back]")) one.hidden = gone;
      pools.forEach((pool) => pool.fill(gone ? 0 : 1, !gone));
    }
    box.mend = () => { stop(); pools.forEach((pool, i) => pool.fill(1, true, pool.offsetWidth * (0.4 + i * 0.2))); };
    box.again = start;
    if (kind === "locked") lock();

    box.show = show; // for trying it out
    if (kind === "offline") {
      addEventListener("offline", () => show(true));
      addEventListener("online", () => { show(false); box.dispatchEvent(new CustomEvent("back")); });
    }
    // It begins when it is seen
    new IntersectionObserver((news, watch) => { const seen = news.at(-1); if (seen.isIntersecting) { watch.disconnect(); if (!told) start(); } }, { threshold: 0.4 }).observe(box);
  }
  window.inkReady(".lost", set);
})();
