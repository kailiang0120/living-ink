// Loading placeholder: a pen draws one line, a little uneven, where each line of words will be. The fresh ink is dark and dries pale. When the real
// content arrives, the words are written over the scribble, row by row. Load after icons.js.
//   <div class="waiting" data-wait="Loading members">      what people with screen readers hear
//     <p><span data-scribble="14"></span></p>              about as wide as 14 letters; "70%" and "100%" also work
//     <span class="avatar" data-scribble="round"></span>   a photo or an avatar
//     <div class="photo" data-scribble="box"></div>        a picture; give it the size of the real one
//   </div>
//   pen.write(box, html)   puts the real content in (html, or a function that does it)
//   pen.wait(box)          goes back to the scribble, before loading again
// Nothing shows for the first 200ms, so fast answers do not flash. Use the same tags as the real content: rows then keep
// their height and nothing jumps.
(() => {
  const NS = "http://www.w3.org/2000/svg";
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const PACE = 700, WET = 110, REST = 450; // pixels a second, how much of the line is still wet, and the pause between rounds
  const kept = new WeakMap(); // box -> { html, strokes, … }

  // The same scribble every time for the same place, so a page does not look different on each visit
  function dice(seed) { return () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; }

  // A smooth line through points, the way a pen rounds off small changes
  function through(points) {
    let d = `M${points[0].map((n) => n.toFixed(1)).join(" ")}`;
    for (let i = 1; i < points.length - 1; i++) {
      const [x, y] = points[i], [nx, ny] = points[i + 1];
      d += `Q${x.toFixed(1)} ${y.toFixed(1)} ${((x + nx) / 2).toFixed(1)} ${((y + ny) / 2).toFixed(1)}`;
    }
    return `${d}L${points.at(-1).map((n) => n.toFixed(1)).join(" ")}`;
  }
  // One line drawn by hand: long level stretches, a slow drift down or up, and now and then a tiny bump
  function line(width, height, roll) {
    const middle = height * 0.55, end = width - 2;
    const points = [[2, middle]];
    let x = 2, y = middle;
    while (end - x > 16) {
      x = Math.min(end - 6, x + 24 + roll() * 44);
      points.push([x, y + (roll() - 0.5) * 0.25]); // level
      if (end - x < 16) break;
      const kind = roll();
      if (kind < 0.3) { points.push([x + 3, y - 0.8], [x + 6, y + 0.1]); x += 6; }
      else {
        // Drifts away from the middle, then back towards it
        const to = Math.abs(y - middle) > 0.45 ? middle + (roll() - 0.5) * 0.4 : middle + (roll() < 0.6 ? 1 : -1) * (0.6 + roll() * 0.5);
        x = Math.min(end - 4, x + 5 + roll() * 7);
        y = to;
        points.push([x, y]);
      }
    }
    points.push([end, y + (roll() - 0.5) * 0.4]);
    return through(points);
  }
  // A photo and a picture are drawn by the same hand
  function round(size, roll) {
    const middle = size / 2, points = [];
    for (let i = 0; i <= 14; i++) { const a = i / 14 * Math.PI * 2 - Math.PI / 2, r = middle - 2 - roll() * 0.7; points.push([middle + Math.cos(a) * r, middle + Math.sin(a) * r]); }
    points[14] = [points[0][0] + 1, points[0][1] + 0.4];
    return through(points);
  }
  function frame(w, h, roll) {
    const points = [], off = () => 2 + roll() * 0.8, r = 5;
    const side = (from, to, put) => { const n = Math.max(2, Math.round(Math.abs(to - from) / 38)); for (let i = 0; i <= n; i++) points.push(put(from + (to - from) * i / n)); };
    side(r + 2, w - r - 2, (x) => [x, off()]);
    side(r + 2, h - r - 2, (y) => [w - off(), y]);
    side(w - r - 2, r + 2, (x) => [x, h - off()]);
    side(h - r - 2, r + 2, (y) => [off(), y]);
    points.push([...points[0]]);
    return through(points);
  }

  function draw(box) {
    const state = kept.get(box);
    state.strokes = [];
    state.drawings = [];
    let start = 0;
    [...box.querySelectorAll("[data-scribble]")].forEach((spot, i) => {
      const kind = spot.dataset.scribble, roll = dice(7919 * (i + 3) + 11);
      if (!["round", "box"].includes(kind)) { spot.classList.add("scribble"); spot.style.width = kind.endsWith("%") ? kind : `${kind * 0.52}em`; }
      const { clientWidth: w, clientHeight: h } = spot;
      if (!w || !h) return;
      const svg = document.createElementNS(NS, "svg");
      svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
      svg.setAttribute("aria-hidden", "true");
      const d = kind === "round" ? round(Math.min(w, h), roll) : kind === "box" ? frame(w, h, roll) : line(w, h, roll);
      svg.innerHTML = `<path class="dry" d="${d}"/><path class="wet" d="${d}"/>`;
      spot.replaceChildren(svg);
      state.drawings.push(svg);
      const [dry, wet] = svg.children, long = dry.getTotalLength();
      const time = Math.min(0.7, long / PACE);
      state.strokes.push({ dry, wet, long, start, time });
      start += time;
    });
    // Long placeholders are written faster: a round takes four seconds at most
    const fast = Math.max(1, start / 4);
    for (const one of state.strokes) { one.start /= fast; one.time /= fast; }
    state.round = start / fast;
  }
  function paint(state, seconds) {
    const lap = state.round + REST / 1000, first = seconds < lap, now = seconds % lap;
    for (const { dry, wet, long, start, time } of state.strokes) {
      const head = Math.max(0, now - start) / time * long, tail = head - WET * Math.max(1, long / time / PACE);
      dry.style.visibility = !first || head > 0 ? "visible" : "hidden";
      dry.style.strokeDasharray = first ? `${Math.min(long, head).toFixed(1)} ${(long + 1).toFixed(1)}` : "none";
      const from = Math.max(0, tail), to = Math.min(long, head);
      wet.style.visibility = to > from ? "visible" : "hidden";
      wet.style.strokeDasharray = `${Math.max(0, to - from).toFixed(1)} ${(long * 2 + 1).toFixed(1)}`;
      wet.style.strokeDashoffset = (-from).toFixed(1);
    }
  }

  // Out of sight the pen stops, so the page can rest
  const seen = new IntersectionObserver((changes) => { for (const { target, isIntersecting } of changes) { const state = kept.get(target); if (state) { state.away = !isIntersecting; if (isIntersecting) state.go?.(); } } }, { rootMargin: "50px" });

  function wait(box) {
    const state = kept.get(box) ?? { html: box.innerHTML };
    kept.set(box, state);
    if (box.getAttribute("aria-busy") === "true" && state.strokes) return;
    box.querySelectorAll(".scribbles").forEach((one) => one.remove());
    box.innerHTML = state.html;
    box.setAttribute("aria-busy", "true");
    say(box, box.dataset.wait ?? "Loading");
    draw(box);
    if (calm.matches) { for (const { wet } of state.strokes) wet.style.visibility = "hidden"; return; }
    paint(state, 0);
    let began = 0, last = 0;
    const tick = (time) => {
      state.frame = 0;
      if (box.getAttribute("aria-busy") !== "true" || !box.isConnected) { seen.unobserve(box); return; }
      if (state.away) return;
      began ||= time + 200;
      if (last && time - last > 500) began += time - last; // it goes on where it stopped
      last = time;
      if (time >= began) paint(state, (time - began) / 1000);
      state.frame = requestAnimationFrame(tick);
    };
    cancelAnimationFrame(state.frame);
    state.go = () => { if (!state.frame) state.frame = requestAnimationFrame(tick); };
    state.frame = requestAnimationFrame(tick);
    seen.unobserve(box);
    seen.observe(box);
  }
  function say(box, words) {
    let told = box.previousElementSibling?.matches(".waiting-said") ? box.previousElementSibling : null;
    if (!told) { told = document.createElement("span"); told.className = "waiting-said visually-hidden"; told.setAttribute("role", "status"); box.before(told); }
    told.textContent = words;
  }

  // The parts that hold words or pictures, each wiped in on its own
  function parts(box) {
    const found = [];
    const walk = (node) => {
      for (const child of node.children) {
        if (child.matches(".scribbles, .rail, script, style")) continue;
        const text = [...child.childNodes].some((one) => one.nodeType === 3 && one.data.trim());
        if (text || !child.children.length || child.matches("button, a, svg, img, .avatar, .status")) found.push(child);
        else walk(child);
      }
    };
    walk(box);
    return found;
  }
  function write(box, content) {
    const state = kept.get(box);
    if (!state) return;
    cancelAnimationFrame(state.frame);
    const edge = box.getBoundingClientRect(), layer = document.createElement("div");
    layer.className = "scribbles";
    layer.setAttribute("aria-hidden", "true");
    if (!calm.matches) for (const svg of state.drawings ?? []) {
      const at = svg.getBoundingClientRect(), copy = svg.cloneNode(true);
      copy.style.cssText = `left:${at.left - edge.left - box.clientLeft}px;top:${at.top - edge.top - box.clientTop}px;width:${at.width}px;height:${at.height}px`;
      layer.append(copy);
    }
    state.strokes = null;
    const known = new Set(box.querySelectorAll("*")); // what stays, such as column names, is not written again
    if (typeof content === "function") content(box);
    else box.innerHTML = content;
    box.removeAttribute("aria-busy");
    say(box, "Loaded");
    if (calm.matches) return;
    box.append(layer);
    // Rows go one after the other, and in a row the pen goes from left to right
    const sweep = (one, name) => {
      const at = one.getBoundingClientRect();
      one.classList.add(name);
      const run = one.animate([{ maskPosition: "100% 0", webkitMaskPosition: "100% 0" }, { maskPosition: "0 0", webkitMaskPosition: "0 0" }], {
        // One speed across the page, so the words keep up with the scribble they replace
        duration: 60 + at.width * 0.9, delay: Math.min(900, Math.round((at.top + at.height / 2 - edge.top) / 12) * 18) + (at.left - edge.left) * 0.4, fill: "both",
      });
      return run.finished.then(() => { one.classList.remove(name); run.cancel(); if (name === "wiped-out") one.remove(); }, () => {});
    };
    for (const one of [...layer.children]) sweep(one, "wiped-out");
    Promise.all(parts(box).filter((one) => !known.has(one)).map((one) => sweep(one, "wiped-in"))).then(() => layer.remove());
  }

  window.pen = { wait, write };
  const ready = () => window.inkReady("[data-wait]", (box) => { if (!kept.has(box)) wait(box); });
  if (document.fonts?.ready) document.fonts.ready.then(ready); else ready();
})();
