// First-time guide: ink draws around one thing at a time, and a note hangs from it. Load after icons.js.
//   const guide = inkGuide([
//     { on: "#lend", title: "Lend a tool", words: "Start here when someone is at the counter." },
//     { on: "#search", title: "Find anything", words: "Press Ctrl K from any page.", press: true },   goes on when people press it
//   ], { once: "loans-guide", done: (finished) => {} });
//   once      shows it to a person a single time in this browser, under that name. Leave it out for a "Show me around" button
//   done      runs at the end. finished is false when they skipped
//   guide.end()   closes it.  inkGuide gives back null when it was shown before, or none of the things are on the page
// The page stays usable all the time. Something that is not on the page is left out.
(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const PAD = 6, GAP = 18, ROOM = 12; // around the thing, from there to the note, and to the edge of the window
  const seen = { get: (key) => { try { return localStorage.getItem(`guide-${key}`); } catch { return null; } }, set: (key) => { try { localStorage.setItem(`guide-${key}`, "seen"); } catch { /* private window */ } } };
  const shown = (thing) => thing && thing.getClientRects().length > 0 && getComputedStyle(thing).visibility !== "hidden";
  let open = null;

  window.inkGuide = (all, { once, done } = {}) => {
    if (once && seen.get(once)) return null;
    const find = ({ on }) => { const thing = typeof on === "string" ? [...document.querySelectorAll(on)].find(shown) : on; return shown(thing) ? thing : null; };
    const steps = all.filter(find);
    if (!steps.length) return null;
    open?.end(false);

    const layer = document.createElement("div"), back = document.activeElement;
    layer.className = "guide";
    layer.popover = "manual";
    layer.innerHTML = `<svg aria-hidden="true"><rect/><path/></svg><section class="guide-note" role="dialog" aria-labelledby="guide-title" aria-describedby="guide-words"><div>
      <div role="status"><h2 id="guide-title"></h2><p id="guide-words"></p></div>
      <div class="guide-foot"><span class="guide-count"></span><button type="button" class="button secondary" data-skip>Skip</button><button type="button" class="button secondary icon" data-back aria-label="Back"><svg class="glyph" aria-hidden="true"><use href="#icon-arrow-left"/></svg></button><button type="button" class="button" data-next></button></div></div></section>`;
    const [ring, neck] = layer.querySelector("svg").children, note = layer.querySelector(".guide-note"), part = (name) => note.querySelector(name);
    const next = part("[data-next]"), before = part("[data-back]"), skip = part("[data-skip]");
    document.body.append(layer);
    layer.showPopover();

    // Every edge of the ring has its own spring, and the one in front leaves first, so the ink stretches as it runs
    const names = ["left", "right", "top", "bottom", "round", "x", "y"], now = {}, goal = {}, speed = {};
    for (const name of names) speed[name] = 0;
    let at = -1, thing = null, frame = 0, last = 0, way = { x: 1, y: 1 }, ended = false;

    function aim() {
      const box = thing.getBoundingClientRect(), radius = parseFloat(getComputedStyle(thing).borderTopLeftRadius) || 0;
      const edge = { left: box.left - PAD, right: box.right + PAD, top: box.top - PAD, bottom: box.bottom + PAD };
      const w = note.offsetWidth, h = note.offsetHeight, W = innerWidth, H = innerHeight;
      const mid = (from, to, size, end) => Math.max(ROOM, Math.min(end - ROOM - size, (from + to) / 2 - size / 2));
      const places = {
        bottom: [edge.bottom + GAP + h < H - ROOM, mid(edge.left, edge.right, w, W), edge.bottom + GAP],
        top: [edge.top - GAP - h > ROOM, mid(edge.left, edge.right, w, W), edge.top - GAP - h],
        right: [edge.right + GAP + w < W - ROOM, edge.right + GAP, mid(edge.top, edge.bottom, h, H)],
        left: [edge.left - GAP - w > ROOM, edge.left - GAP - w, mid(edge.top, edge.bottom, h, H)],
      };
      const order = box.height > box.width * 1.5 ? ["right", "left", "bottom", "top"] : ["bottom", "top", "right", "left"];
      // With no room anywhere, it lies over the thing at the bottom of the window
      const [, x, y] = places[order.find((side) => places[side][0])] ?? [true, mid(edge.left, edge.right, w, W), H - ROOM - h];
      Object.assign(goal, edge, { round: Math.min(radius + PAD, (edge.bottom - edge.top) / 2, (edge.right - edge.left) / 2), x, y });
    }
    function draw() {
      const { left, right, top, bottom, round, x, y } = now, w = note.offsetWidth, h = note.offsetHeight;
      const wide = Math.max(4, right - left), high = Math.max(4, bottom - top);
      for (const [name, value] of Object.entries({ x: left, y: top, width: wide, height: high, rx: Math.max(0, Math.min(round, wide / 2, high / 2)) })) ring.setAttribute(name, value.toFixed(1));
      note.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      // The neck runs from the note to the nearest side of the ring, wide at the note and thin at the end, like a drop letting go
      const below = y >= bottom, above = y + h <= top, beside = x >= right, after = x + w <= left;
      if (!below && !above && !beside && !after) return neck.setAttribute("d", "");
      const flat = below || above, from = flat ? x : y, size = flat ? w : h, near = flat ? left : top, far = flat ? right : bottom;
      const start = flat ? (below ? y : y + h) : beside ? x : x + w, end = flat ? (below ? bottom : top) : beside ? right : left;
      const tip = Math.max(near + 6, Math.min(far - 6, Math.max(from + 24, Math.min(from + size - 24, (near + far) / 2)))), foot = Math.max(from + 24, Math.min(from + size - 24, tip));
      const p = (u, v) => (flat ? `${u.toFixed(1)} ${v.toFixed(1)}` : `${v.toFixed(1)} ${u.toFixed(1)}`), sign = Math.sign(end - start), base = start - sign * 2, half = start + (end - start) * 0.45;
      neck.setAttribute("d", `M${p(foot - 15, base)}C${p(foot - 5, start)} ${p(tip - 2, half)} ${p(tip - 1.5, end)}L${p(tip + 1.5, end)}C${p(tip + 2, half)} ${p(foot + 5, start)} ${p(foot + 15, base)}Z`);
    }
    function tick(time) {
      let left = Math.min(0.05, (time - (last || time)) / 1000);
      last = time;
      const ahead = { left: way.x < 0, right: way.x > 0, top: way.y < 0, bottom: way.y > 0 };
      for (; left > 0; left -= 1 / 240) for (const name of names) {
        const pull = ahead[name] ? 420 : name === "x" || name === "y" ? 230 : 190, drag = 2 * Math.sqrt(pull) * 0.9;
        speed[name] += ((goal[name] - now[name]) * pull - speed[name] * drag) / 240;
        now[name] += speed[name] / 240;
      }
      if (names.every((name) => Math.abs(goal[name] - now[name]) < 0.2 && Math.abs(speed[name]) < 3)) { land(); return; }
      draw();
      frame = requestAnimationFrame(tick);
    }
    function land() {
      cancelAnimationFrame(frame);
      frame = last = 0;
      Object.assign(now, goal);
      for (const name of names) speed[name] = 0;
      draw();
    }
    const run = () => { if (calm.matches) land(); else if (!frame) frame = requestAnimationFrame(tick); };
    // While the page scrolls, the ink stays on its thing and does not trail behind
    function follow() {
      if (ended) return;
      if (!shown(thing)) return go(at + 1);
      const was = { ...goal };
      aim();
      for (const name of names) now[name] += goal[name] - was[name];
      draw();
      run();
    }

    function go(to, first) {
      const by = to < at ? -1 : 1;
      while (steps[to] && !find(steps[to])) to += by; // it may have gone since
      if (to < 0) return;
      if (to >= steps.length) return end(true);
      thing?.removeEventListener("click", pressed);
      at = to;
      const step = steps[at];
      thing = find(step);
      part("h2").textContent = step.title;
      part("p").textContent = step.words;
      part(".guide-count").innerHTML = `<span aria-hidden="true">${at + 1}/${steps.length}</span><span class="visually-hidden">Step ${at + 1} of ${steps.length}</span>`;
      const over = at === steps.length - 1;
      next.textContent = over ? "Done" : "Next";
      before.hidden = at === 0;
      skip.hidden = over;
      if (step.press) thing.addEventListener("click", pressed);
      const { top, bottom } = thing.getBoundingClientRect(), head = 80;
      if (top < head || bottom > innerHeight - note.offsetHeight - GAP - ROOM) thing.scrollIntoView({ block: "center", inline: "nearest", behavior: "instant" });
      const was = { ...goal };
      aim();
      if (first) {
        // It starts as a dot in the middle of the thing and opens
        const x = (goal.left + goal.right) / 2, y = (goal.top + goal.bottom) / 2;
        Object.assign(now, { left: x - 3, right: x + 3, top: y - 3, bottom: y + 3, round: 6, x: goal.x, y: goal.y + 10 });
        draw();
      } else way = { x: Math.sign(goal.left - was.left), y: Math.sign(goal.top - was.top) };
      run();
    }
    const pressed = () => setTimeout(() => { if (!ended) go(at + 1); });
    function end(finished = false) {
      if (ended) return;
      ended = true;
      open = null;
      cancelAnimationFrame(frame);
      thing?.removeEventListener("click", pressed);
      removeEventListener("scroll", follow, true);
      removeEventListener("resize", follow);
      document.removeEventListener("keydown", key, true);
      if (once) seen.set(once);
      const inside = layer.contains(document.activeElement);
      const gone = () => layer.remove();
      if (calm.matches) gone(); else { layer.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: "forwards" }).onfinish = gone; setTimeout(gone, 400); }
      if (inside && back?.isConnected) back.focus({ preventScroll: true });
      done?.(finished);
    }
    const key = (event) => { if (event.key === "Escape" && !document.querySelector("dialog:modal")) { event.preventDefault(); end(false); } };
    next.addEventListener("click", () => go(at + 1));
    before.addEventListener("click", () => { go(at - 1); if (before.hidden) next.focus(); });
    skip.addEventListener("click", () => end(false));
    addEventListener("scroll", follow, true);
    addEventListener("resize", follow);
    document.addEventListener("keydown", key, true);
    go(0, true);
    next.focus({ preventScroll: true });
    open = { end, get step() { return at; } };
    return open;
  };
})();
