// Features, told by one line. Markup: references/components.md.
//   <div class="features"><ol><li data-picture="find"><h3>…</h3><p>…</p></li> …</ol></div>
// A single ink line runs across the page and bends itself into the picture for the point being read. The point is the one
// pointed at or focused, or on a narrow screen the first one below the picture. Pictures: find, time, place, idea, chat, heart.
// For another, give data-picture a path from "M" to the end, drawn in one stroke, that starts and ends at y 170 in a
// 320 x 200 space, going from left to right.
(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const NS = "http://www.w3.org/2000/svg";
  const PICTURES = {
    find: "M112 170L142 134A46.9 46.9 0 0 1 202 62A46.9 46.9 0 0 1 142 134L112 170",
    time: "M112 170V68H138V54V68H182V54V68H208V98H112H208V170",
    place: "M105 170V100L160 52L215 100V170H178V132H142V170",
    idea: "M142 170V146C142 128 118 122 118 92A42 42 0 0 1 202 92C202 122 178 128 178 146H142H178V170",
    chat: "M134 170V138H122A16 16 0 0 1 106 122V76A16 16 0 0 1 122 60H198A16 16 0 0 1 214 76V122A16 16 0 0 1 198 138H164L134 170",
    heart: "M160 170C120 140 98 118 98 90A31 31 0 0 1 160 84A31 31 0 0 1 222 90C222 118 200 140 160 170",
  };
  const SIDE = 14, MIDDLE = 150, TIME = 760;
  const ease = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
  const known = new Map();

  // Each picture as the same number of points: the ground before it, the picture, the ground after it
  function pointsOf(name) {
    if (known.has(name)) return known.get(name);
    const d = PICTURES[name] ?? name;
    const path = document.createElementNS(NS, "path");
    path.setAttribute("d", d);
    const all = path.getTotalLength();
    const middle = Array.from({ length: MIDDLE }, (_, i) => { const { x, y } = path.getPointAtLength((all * i) / (MIDDLE - 1)); return [x, y]; });
    const ground = (from, to) => Array.from({ length: SIDE }, (_, i) => [from + ((to - from) * i) / (SIDE - 1), 170]);
    const made = { points: [...ground(0, middle[0][0]), ...middle, ...ground(middle.at(-1)[0], 320)], exact: `M0 170L${d.slice(1)}L320 170` };
    known.set(name, made);
    return made;
  }

  function set(box) {
    const items = [...box.querySelectorAll("li[data-picture]")];
    if (!items.length) return;
    const stage = document.createElement("div");
    stage.className = "features-line";
    stage.setAttribute("aria-hidden", "true"); // the words say it all
    stage.innerHTML = '<svg viewBox="0 0 320 200"><path/></svg>';
    const line = stage.querySelector("path");
    box.append(stage);
    let now = null, points = null, frame = 0, drawn = false;

    function show(item) {
      if (item === now) return;
      now = item;
      for (const one of items) one.toggleAttribute("data-now", one === item);
      const to = pointsOf(item.dataset.picture);
      cancelAnimationFrame(frame);
      if (!points || !drawn || calm.matches) { points = to.points; line.setAttribute("d", to.exact); return; }
      line.getAnimations().forEach((one) => one.finish());
      const from = points, first = performance.now(), count = from.length;
      const step = (time) => {
        const all = Math.min(1, Math.max(0, (time - first) / TIME));
        // The change runs along the line from left to right, like a flick through a rope
        points = from.map(([x, y], i) => {
          const t = ease(Math.max(0, Math.min(1, all * 1.45 - (0.45 * i) / count)));
          return [x + (to.points[i][0] - x) * t, y + (to.points[i][1] - y) * t];
        });
        line.setAttribute("d", points.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(2)} ${y.toFixed(2)}`).join(""));
        if (all < 1) frame = requestAnimationFrame(step);
        else { points = to.points; line.setAttribute("d", to.exact); }
      };
      frame = requestAnimationFrame(step);
    }

    const wide = matchMedia("(min-width: 48.01rem)");
    for (const item of items) {
      item.addEventListener("pointerenter", (event) => { if (event.pointerType !== "touch") show(item); });
      item.addEventListener("pointerdown", () => show(item));
      item.addEventListener("focusin", () => show(item));
    }
    let waiting = false, near = false;
    new IntersectionObserver((news) => { near = news.at(-1).isIntersecting; }).observe(box);
    addEventListener("scroll", () => {
      if (!near || wide.matches || waiting) return;
      waiting = true;
      requestAnimationFrame(() => {
        waiting = false;
        const edge = stage.getBoundingClientRect().bottom - 16;
        show(items.find((item) => item.firstElementChild.getBoundingClientRect().top >= edge) ?? items.at(-1));
      });
    }, { passive: true });

    show(items[0]);
    // The other pictures are worked out while nothing else happens, not in the middle of a scroll
    const spare = window.requestIdleCallback ?? ((job) => setTimeout(job, 200));
    items.slice(1).forEach((item) => spare(() => pointsOf(item.dataset.picture)));
    new IntersectionObserver((news, watcher) => { const { isIntersecting } = news.at(-1);
      if (!isIntersecting) return;
      watcher.disconnect();
      drawn = true;
      if (calm.matches) return;
      const all = line.getTotalLength();
      line.animate([{ strokeDasharray: `${all} ${all}`, strokeDashoffset: all }, { strokeDasharray: `${all} ${all}`, strokeDashoffset: 0 }], { duration: 1400, easing: "cubic-bezier(0.5, 0, 0.2, 1)" });
    }, { threshold: 0.5 }).observe(stage);
  }
  window.inkReady(".features", set);
})();
