// First-time guide. Ink draws a line all the way round one thing. Where the line ends, a note pours out of it. Going on, both
// run back into that point, and the ink flies to the next thing. Load after icons.js.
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
  const PAD = 6, GAP = 9, REACH = 15, ROOM = 12; // around the thing, from there to the note, and to the edge of the window. REACH is half the width of the swell between them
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
    layer.innerHTML = `<svg aria-hidden="true"><path class="guide-line" pathLength="1"/><path class="guide-neck"/><path class="guide-bead"/></svg><section class="guide-note" role="dialog" aria-labelledby="guide-title" aria-describedby="guide-words"><div>
      <div role="status"><h2 id="guide-title"></h2><p id="guide-words"></p></div>
      <div class="guide-foot"><span class="guide-count"></span><button type="button" class="button secondary" data-skip>Skip</button><button type="button" class="button secondary icon" data-back aria-label="Back"><svg class="glyph" aria-hidden="true"><use href="#icon-arrow-left"/></svg></button><button type="button" class="button" data-next></button></div></div></section>`;
    const [line, neck, bead] = layer.querySelector("svg").children, note = layer.querySelector(".guide-note"), part = (name) => note.querySelector(name);
    const next = part("[data-next]"), before = part("[data-back]"), skip = part("[data-skip]");
    document.body.append(layer);
    layer.showPopover();

    // stage: "leave", "fly", "draw", "pour", or null when it rests. drawn and poured, 0 to 1, are how much line and note there is
    let at = -1, thing = null, frame = 0, ended = false, stage = null, began = 0, drawn = 0, poured = 0, had = [0, 0], from = null, spot = null;
    const goal = {};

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
      const found = order.find((one) => places[one][0]), side = found ?? "bottom";
      const [, x, y] = places[found] ?? [true, mid(edge.left, edge.right, w, W), H - ROOM - h];
      const round = Math.min(radius + PAD, (edge.bottom - edge.top) / 2, (edge.right - edge.left) / 2), flat = side === "bottom" || side === "top";
      // The point where the line starts and ends, and where the note comes out: on the side of the note, as near its middle as can be
      const [near, far, start, size] = flat ? [edge.left, edge.right, x, w] : [edge.top, edge.bottom, y, h];
      const tip = Math.max(near + round, Math.min(far - round, Math.max(start + 24, Math.min(start + size - 24, (near + far) / 2))));
      Object.assign(goal, edge, { round, x, y, w, h, side, flat, hangs: Boolean(found), foot: Math.max(start + 24, Math.min(start + size - 24, tip)), tip: flat ? { x: tip, y: edge[side] } : { x: edge[side], y: tip } });
      line.setAttribute("d", outline());
      neck.setAttribute("d", goal.hangs ? drop() : "");
    }
    // Once round the thing, clockwise, from the point and back to it
    function outline() {
      const { left, right, top, bottom, round, side, tip } = goal;
      const sides = [["top", [right - round, top], [right, top + round]], ["right", [right, bottom - round], [right - round, bottom]], ["bottom", [left + round, bottom], [left, bottom - round]], ["left", [left, top + round], [left + round, top]]];
      const first = sides.findIndex(([name]) => name === side);
      let path = `M${tip.x} ${tip.y}`;
      for (let i = 0; i < 4; i++) { const [, to, corner] = sides[(first + i) % 4]; path += `L${to.join(" ")}A${round} ${round} 0 0 1 ${corner.join(" ")}`; }
      return `${path}L${tip.x} ${tip.y}`;
    }
    // From the note to the point: the same full swell as a tooltip has, half as large again
    function drop() {
      const { side, flat, tip, foot, x, y, w, h } = goal, sign = side === "bottom" || side === "right" ? 1 : -1;
      const end = flat ? tip.y : tip.x, at = flat ? tip.x : tip.y, start = { bottom: y, top: y + h, right: x, left: x + w }[side], base = start + sign * 2;
      const p = (u, v) => (flat ? `${u.toFixed(1)} ${v.toFixed(1)}` : `${v.toFixed(1)} ${u.toFixed(1)}`);
      return `M${p(foot - REACH, base)}L${p(foot - REACH, start)}C${p(foot - REACH * 0.45, start)} ${p(at - REACH * 0.4, end)} ${p(at, end)}C${p(at + REACH * 0.4, end)} ${p(foot + REACH * 0.45, start)} ${p(foot + REACH, start)}L${p(foot + REACH, base)}Z`;
    }
    // A drop of ink with its tail behind it
    function blob(head, tail, r) {
      const long = Math.hypot(head.x - tail.x, head.y - tail.y);
      if (long < 1) return `M${head.x - r} ${head.y}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0Z`;
      const nx = (-(head.y - tail.y) / long) * r, ny = ((head.x - tail.x) / long) * r;
      return `M${tail.x} ${tail.y}L${head.x + nx} ${head.y + ny}A${r} ${r} 0 0 0 ${head.x - nx} ${head.y - ny}Z`;
    }

    const soft = (t) => (t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) ** 2), over = (t) => 1 + 2.1 * (t - 1) ** 3 + 1.1 * (t - 1) ** 2; // over: a little too far, then back
    function draw(ink) {
      const { tip, flat, x, y } = goal;
      line.style.display = drawn > 0 ? "" : "none";
      line.style.strokeDasharray = drawn < 1 ? `${drawn} 2` : "none";
      // It shoots out along the neck first and widens after that. Everything grows from the point
      const long = poured >= 1 ? 1 : Math.max(0.001, over(Math.min(1, poured * 1.2))), wide = poured >= 1 ? 1 : Math.max(0.001, over(poured) * Math.min(1, 0.1 + poured * 1.5));
      const [sx, sy] = flat ? [wide, long] : [long, wide];
      note.style.transformOrigin = `${tip.x - x}px ${tip.y - y}px`;
      note.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)${poured < 1 ? ` scale(${sx.toFixed(4)}, ${sy.toFixed(4)})` : ""}`;
      note.style.opacity = neck.style.opacity = poured > 0 ? 1 : 0;
      note.firstElementChild.style.opacity = Math.max(0, Math.min(1, poured * 2.5 - 1.5)); // the words, once there is room for them
      neck.setAttribute("transform", `translate(${tip.x} ${tip.y}) scale(${sx.toFixed(4)} ${sy.toFixed(4)}) translate(${-tip.x} ${-tip.y})`);
      bead.setAttribute("d", ink ?? "");
    }
    const set = (name) => { stage = name; began = 0; };
    const LEAVE = 170, POUR = 360;
    function tick(time) {
      began ||= time;
      const past = time - began;
      if (stage === "leave") {
        const t = Math.min(1, past / LEAVE), left = 1 - t * t;
        [drawn, poured] = had.map((one) => one * left);
        draw();
        if (t === 1) { from = { ...goal.tip }; arrive(); set("fly"); }
      } else if (stage === "fly") {
        const { tip } = goal, far = from ? Math.hypot(tip.x - from.x, tip.y - from.y) : 0, t = far < 2 ? 1 : Math.min(1, past / Math.min(300, 140 + far * 0.25));
        const on = (k) => ({ x: from.x + (tip.x - from.x) * k, y: from.y + (tip.y - from.y) * k });
        if (t < 1) { spot = on(soft(t)); draw(blob(spot, on(soft(Math.max(0, t - 0.22))), 5)); } else { from = spot = null; set("draw"); }
      } else if (stage === "draw") {
        const t = Math.min(1, past / Math.max(340, Math.min(650, line.getTotalLength() * 0.5)));
        drawn = soft(t);
        // The pen carries a bead of ink. It gathers at the end and becomes the note
        const pen = line.getPointAtLength(line.getTotalLength() * drawn);
        draw(blob(pen, pen, 3 + 2.5 * t));
        if (t === 1) set("pour");
      } else if (stage === "pour") {
        poured = Math.min(1, past / POUR);
        draw(blob(goal.tip, goal.tip, 5.5 * Math.max(0.01, 1 - poured * 1.6)));
        if (poured === 1) { draw(); stage = null; }
      }
      frame = stage ? requestAnimationFrame(tick) : 0;
    }
    // While the page scrolls, the ink stays on its thing and does not trail behind
    function follow() {
      if (ended) return;
      if (!shown(thing)) return go(at + 1);
      if (stage === "leave") return;
      aim();
      draw();
    }

    function go(to) {
      const by = to < at ? -1 : 1;
      while (steps[to] && !find(steps[to])) to += by; // it may have gone since
      if (to < 0) return;
      if (to >= steps.length) return end(true);
      thing?.removeEventListener("click", pressed);
      at = to;
      thing = find(steps[at]);
      if (steps[at].press) thing.addEventListener("click", pressed);
      if (calm.matches) { arrive(); drawn = poured = 1; draw(); return; }
      if (stage === "leave") return; // it goes to the new one when it is back in its point
      had = [drawn, poured];
      if (drawn) set("leave"); else { from = spot; arrive(); set("fly"); }
      if (!frame) frame = requestAnimationFrame(tick);
    }
    // The next words, and where the ink goes. Nothing of the last step is left to see by now
    function arrive() {
      const step = steps[at], last = at === steps.length - 1;
      part("h2").textContent = step.title;
      part("p").textContent = step.words;
      part(".guide-count").innerHTML = `<span aria-hidden="true">${at + 1}/${steps.length}</span><span class="visually-hidden">Step ${at + 1} of ${steps.length}</span>`;
      next.textContent = last ? "Done" : "Next";
      if (at === 0 && document.activeElement === before) next.focus({ preventScroll: true });
      before.hidden = at === 0;
      skip.hidden = last;
      const { top, bottom } = thing.getBoundingClientRect(), head = 80;
      if (top < head || bottom > innerHeight - note.offsetHeight - GAP - ROOM) thing.scrollIntoView({ block: "center", inline: "nearest", behavior: "instant" });
      aim();
      draw();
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
    before.addEventListener("click", () => go(at - 1));
    skip.addEventListener("click", () => end(false));
    addEventListener("scroll", follow, true);
    addEventListener("resize", follow);
    document.addEventListener("keydown", key, true);
    go(0);
    next.focus({ preventScroll: true });
    open = { end, get step() { return at; } };
    return open;
  };
})();
