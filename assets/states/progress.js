// Progress bar, for a long job with a real amount. Load after icons.js.
//   <div class="progress" id="import" data-many="rows">
//     <div class="progress-head"><label for="import-bar">Adding the old list</label><span class="progress-words"></span></div>
//     <progress id="import-bar" value="340" max="1200"></progress>
//     <p class="progress-note">You can leave this page.</p>
//   </div>
// Leave out value when nobody knows how much there is. data-state="done" or "failed" starts it in that state.
//   box.to(520)                      520 of 1,200 rows. A second value is a new note: box.to(520, "About 2 minutes left.")
//   box.unknown("Counting rows")     no amount yet, and no invented one
//   box.done("1,200 tools added.")   the ink runs to the end
//   box.failed("Row 813 has no name. The 812 before it are saved.")   keeps what was reached, and says why
//   inkProgress(box)                 sets up one you made, before it is in the page
// Without data-many the words are a percentage. The ink soaks forward along the strip and rests when the amount does.
(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const TALL = 12, ROWS = 7, BACK = 14; // the front is drawn by this many threads of paper; the plain block starts BACK behind it
  const PARTS = 48, FULL = 0.36; // the ink in the tube is this many columns, and fills this much of it
  const number = (value) => Number(value).toLocaleString("en-GB");

  // Paper is uneven, but always in the same places: each spot along the strip gives the front its own shape
  const grain = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
  const soft = (t) => t * t * (3 - 2 * t);
  const along = (place, row) => { const cell = Math.floor(place), t = soft(place - cell); return grain(cell, row) * (1 - t) + grain(cell + 1, row) * t; };
  const paper = (place, row) => { const cell = Math.floor(row), t = soft(row - cell); return along(place, cell) * (1 - t) + along(place, cell + 1) * t; };
  function edge(lead) {
    const points = Array.from({ length: ROWS }, (_, i) => [lead(i), (TALL * i) / (ROWS - 1)]);
    let d = `M${-BACK - 1} 0L${points[0][0].toFixed(1)} 0`;
    for (let i = 1; i < ROWS - 1; i++) { const [x, y] = points[i], [nextX, nextY] = points[i + 1]; d += `Q${x.toFixed(1)} ${y.toFixed(1)} ${((x + nextX) / 2).toFixed(1)} ${((y + nextY) / 2).toFixed(1)}`; }
    return `${d}L${points[ROWS - 1][0].toFixed(1)} ${TALL}L${-BACK - 1} ${TALL}Z`;
  }

  // Out of sight nothing moves
  const seen = new IntersectionObserver((news) => { for (const { target, isIntersecting } of news) { target.toggleAttribute("data-away", !isIntersecting); target.roll?.(); } }, { rootMargin: "40px" });

  const set = (box) => {
    if (box.to) return box;
    const bar = box.querySelector("progress"), head = box.querySelector(".progress-head");
    const words = box.querySelector(".progress-words") ?? head.appendChild(Object.assign(document.createElement("span"), { className: "progress-words" }));
    const note = box.querySelector(".progress-note") ?? box.appendChild(Object.assign(document.createElement("p"), { className: "progress-note" }));
    const strip = document.createElement("span"), said = document.createElement("span");
    strip.className = "progress-strip";
    strip.innerHTML = `<svg class="progress-tube" preserveAspectRatio="none" viewBox="0 0 ${PARTS - 1} 1" aria-hidden="true"><path class="wet"/><path/></svg><span class="progress-ink" aria-hidden="true"><svg width="1" height="${TALL}"><path class="water"/><path class="water"/><path class="water"/><path/></svg><i></i></span>`;
    bar.before(strip);
    strip.prepend(bar);
    said.className = "visually-hidden";
    said.setAttribute("role", "status");
    box.append(said);
    const ink = strip.lastElementChild, [...waters] = ink.querySelectorAll("path"), wet = waters.pop();

    let w = 0, now = 0, goal = 0, speed = 0, frame = 0, before = 0, quarter = 0, spoke = 0;
    const known = () => bar.hasAttribute("value");
    const share = () => (known() && bar.max ? bar.value / bar.max : 0);
    // A finished one runs a little past the end, so its front leaves the strip
    const aim = () => { const part = share(); goal = part >= 1 ? w + BACK : part * w; };
    function draw() {
      // Ink holds together, so its front is round, with one or two soft tongues. The water runs ahead of it, further the faster it goes
      const at = now / 26, run = Math.min(9, Math.abs(speed) * 0.05);
      const lead = (i) => 1.6 - 5 * (2 * i / (ROWS - 1) - 1) ** 2 + (paper(at, i * 0.45) - 0.5) * 7;
      ink.style.transform = `translateX(${now.toFixed(2)}px)`;
      wet.setAttribute("d", edge(lead));
      waters.forEach((water, k) => { const far = 3 - k; water.setAttribute("d", edge((i) => lead(i) + far * (1.6 + run * 0.7 + paper(at + 40 * far, i * 0.4 + 9) * (2 + run)))); });
      ink.style.visibility = now > 0.5 ? "" : "hidden";
    }
    function tick(time) {
      let left = Math.min(0.05, (time - (before || time)) / 1000);
      before = time;
      for (; left > 0; left -= 1 / 120) { speed += ((goal - now) * 26 - speed * 10.2) / 120; now += speed / 120; }
      const still = Math.abs(goal - now) < 0.2 && Math.abs(speed) < 1.5;
      if (still) { now = goal; speed = 0; }
      draw();
      if (still) { frame = 0; before = 0; } else frame = requestAnimationFrame(tick);
    }
    function move(jump) {
      aim();
      if (jump || calm.matches || strip.hasAttribute("data-away")) { cancelAnimationFrame(frame); frame = 0; before = 0; now = goal; speed = 0; return draw(); }
      if (!frame && now !== goal) frame = requestAnimationFrame(tick);
    }

    // Ink in a tube, for when nobody knows how much there is. The tube tips slowly to and fro. Each column of ink is pushed by
    // the tilt and by its taller neighbours, so it runs, piles up at the end and rolls back, as a liquid does
    const [film, liquid] = strip.querySelectorAll(".progress-tube path");
    const high = new Float32Array(PARTS).fill(FULL), flow = new Float32Array(PARTS + 1), damp = new Float32Array(PARTS).fill(FULL);
    let rolling = 0, last = 0, clock = 0;
    const press = (h) => h + Math.max(0, h - 1) * 3; // a full tube pushes back
    function pour(dt) {
      clock += dt;
      const tilt = Math.sin(clock * 1.9) * 7.5;
      for (let i = 1; i < PARTS; i++) {
        const from = (high[i - 1] + high[i]) / 2;
        flow[i] = (flow[i] + dt * from * (tilt - 3.4 * (press(high[i]) - press(high[i - 1])) * PARTS)) * (1 - 1.1 * dt);
        const most = (flow[i] > 0 ? high[i - 1] : high[i]) / (2 * dt * PARTS); // no column gives more than it has
        flow[i] = Math.max(-most, Math.min(most, flow[i]));
      }
      for (let i = 0; i < PARTS; i++) { high[i] += dt * PARTS * (flow[i] - flow[i + 1]); damp[i] = Math.max(high[i], damp[i] - dt * 0.55); }
    }
    function surface(level) {
      const y = (i) => { const h = (level[Math.max(0, i - 1)] + 2 * level[i] + level[Math.min(PARTS - 1, i + 1)]) / 4; return (1 - Math.min(1, h)).toFixed(3); };
      let d = `M0 1V${y(0)}`;
      for (let i = 1; i < PARTS - 1; i++) d += `Q${i} ${y(i)} ${i + 0.5} ${((+y(i) + +y(i + 1)) / 2).toFixed(3)}`;
      return `${d}L${PARTS - 1} ${y(PARTS - 1)}V1Z`;
    }
    const show = () => { film.setAttribute("d", surface(damp)); liquid.setAttribute("d", surface(high)); };
    const rolls = () => !known() && !box.dataset.state && !calm.matches && !strip.hasAttribute("data-away");
    function roll(time) {
      rolling = 0;
      if (!rolls()) { last = 0; return; }
      for (let left = Math.min(0.05, (time - (last || time)) / 1000); left > 0; left -= 1 / 240) pour(1 / 240);
      last = time;
      show();
      rolling = requestAnimationFrame(roll);
    }
    strip.roll = () => { if (!rolling && rolls()) rolling = requestAnimationFrame(roll); };
    show();

    function write() {
      const amount = !known() ? "" : box.dataset.many ? `${number(bar.value)} of ${number(bar.max)} ${box.dataset.many}` : `${Math.floor(share() * 100)}%`;
      if (known()) { words.textContent = amount; bar.setAttribute("aria-valuetext", amount); } else bar.removeAttribute("aria-valuetext");
    }
    function tell(text, icon) {
      if (text === undefined) return;
      note.textContent = text;
      if (icon) note.insertAdjacentHTML("afterbegin", `<svg class="glyph" aria-hidden="true" data-play><use href="#icon-${icon}"/></svg>`);
    }
    const state = (name) => { if (name) box.dataset.state = name; else delete box.dataset.state; };

    box.to = (value, text) => {
      state("");
      bar.value = Math.max(0, Math.min(bar.max, value));
      write();
      tell(text);
      move();
      // Read aloud at each quarter, and never twice within ten seconds. People can always ask for the amount itself
      const part = Math.floor(share() * 4);
      if (part !== quarter && part && part < 4 && performance.now() - spoke > 10000) { said.textContent = words.textContent; spoke = performance.now(); }
      quarter = part;
    };
    box.unknown = (text = "") => { state(""); bar.removeAttribute("value"); write(); words.textContent = text; move(true); strip.roll(); };
    box.done = (text = "Done.") => { bar.value = bar.max; write(); state("done"); tell(text, "success"); said.textContent = text; move(); };
    box.failed = (text) => { state("failed"); tell(text, "warning"); said.textContent = text; };

    new ResizeObserver(() => { if (strip.offsetWidth !== w) { w = strip.offsetWidth; move(true); } }).observe(strip);
    seen.observe(strip);
    if (known()) write(); else strip.roll();
    quarter = Math.floor(share() * 4);
    if (box.dataset.state === "done") tell(note.textContent, "success");
    if (box.dataset.state === "failed") tell(note.textContent, "warning");
    box.dataset.inked = "";
    return box;
  };
  window.inkProgress = window.inkReady(".progress", set);
})();
