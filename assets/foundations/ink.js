// Ink that fills an element and moves like a liquid. Load before stats.js and footer.js.
//   inkPool(host)               puts the ink behind the host's content. The host needs position, isolation and overflow: hidden
//   inkPool(host, { mark: true })   the page's big ink: in the colour of the mark, over the words, which stay readable
//   host.fill(0.4)              lets it rise or sink to 40% of the height
//   host.fill(0.4, true, x)     the same, with a drop falling in at x
//   host.poke(x, 20)            lifts the surface a little at x
(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)");

  // The surface is a row of small springs, each pulling on its neighbours. It stops computing once it is still
  window.inkPool = (host, { mark = false } = {}) => {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("class", "ink-pool");
    svg.setAttribute("aria-hidden", "true");
    svg.innerHTML = '<path/><circle r="5" cx="0" cy="0"/>';
    const [path, drop] = svg.children;
    host.prepend(svg);
    // Over words it takes two layers: one turns the words over where that is needed, the other brings the colour
    const twin = mark ? svg.cloneNode(true) : null;
    if (mark) { svg.classList.add("ink-flip"); twin.classList.add("ink-tone"); host.append(svg, twin); }
    let w = 0, h = 0, now = 0, goal = 0, speed = 0, frame = 0, before = 0, falling = null;
    let up = [], going = [];
    const draw = () => {
      // It reaches a little past the sides and the bottom, so no seam shows at part-pixel sizes
      const base = h * (1 - now), step = w / (up.length - 1);
      path.setAttribute("d", `M-3 ${h + 3}V${(base - up[0]).toFixed(2)}${up.map((lift, i) => `L${(i * step).toFixed(1)} ${(base - lift).toFixed(2)}`).join("")}H${w + 3}V${h + 3}Z`);
      twin?.firstElementChild.setAttribute("d", path.getAttribute("d"));
    };
    function tick(time) {
      let left = Math.min(0.05, (time - (before || time)) / 1000);
      before = time;
      for (; left > 0; left -= 1 / 120) {
        speed += ((goal - now) * 26 - speed * 8) / 120;
        now += speed / 120;
        const pull = up.map((lift, i) => ((up[i - 1] ?? lift) + (up[i + 1] ?? lift) - 2 * lift) * 900 - lift * 22);
        up.forEach((_, i) => { going[i] = (going[i] + pull[i] / 120) * 0.985; });
        up.forEach((_, i) => { up[i] += going[i] / 120; });
        if (falling) {
          falling.speed += 1800 / 120;
          falling.y += falling.speed / 120;
          if (falling.y >= h * (1 - now)) { push(falling.x, -170, 2); falling = null; }
        }
      }
      drop.style.visibility = falling ? "visible" : "hidden";
      if (falling) drop.style.translate = `${falling.x}px ${falling.y}px`;
      if (twin) twin.lastElementChild.style.cssText = drop.style.cssText;
      draw();
      const still = !falling && Math.abs(goal - now) < 0.0005 && Math.abs(speed) < 0.001 && up.every((lift, i) => Math.abs(lift) < 0.08 && Math.abs(going[i]) < 1);
      if (still) { now = goal; up.fill(0); going.fill(0); draw(); frame = 0; before = 0; } else frame = requestAnimationFrame(tick);
    }
    const wake = () => { if (!frame) frame = requestAnimationFrame(tick); };
    function push(x, force, spread = 1) {
      const middle = Math.round((x / w) * (up.length - 1));
      for (let i = middle - spread; i <= middle + spread; i++) if (i in going) going[i] += force / (1 + Math.abs(i - middle));
    }
    host.fill = (value, dropped, x = w * (0.62 + 0.28 * Math.random())) => {
      goal = value;
      if (calm.matches) { now = goal; return draw(); }
      if (dropped) falling = { x, y: -8, speed: 0 };
      wake();
    };
    host.poke = (x, force) => { if (!calm.matches && w) { push(x, force, 2); wake(); } };
    new ResizeObserver(() => {
      if (host.offsetWidth === w && host.offsetHeight === h) return;
      w = host.offsetWidth; h = host.offsetHeight;
      for (const one of twin ? [svg, twin] : [svg]) { one.setAttribute("width", w); one.setAttribute("height", h); }
      const many = Math.max(12, Math.round(w / 9));
      up = Array(many).fill(0);
      going = Array(many).fill(0);
      draw();
    }).observe(host);
    host.addEventListener("pointermove", (event) => {
      if (calm.matches || !now) return;
      const box = host.getBoundingClientRect();
      const under = Math.abs(event.clientY - box.top - h * (1 - now));
      if (under > 48) return; // only near the surface
      push(event.clientX - box.left, Math.max(-60, Math.min(60, event.movementY * 5 + Math.abs(event.movementX) * 2)) * (1 - under / 60));
      wake();
    });
  };
})();
