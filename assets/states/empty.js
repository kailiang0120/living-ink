// Empty state: a pen draws its frame once, when it is first seen, and stops 8px short of where it began. Something is
// still missing.
// Works for .empty boxes added or shown later. Without this script they keep a plain thin border.
(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const NS = "http://www.w3.org/2000/svg";

  function set(box) {
    if (box.querySelector(":scope > .empty-line")) return;
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("class", "empty-line");
    svg.setAttribute("aria-hidden", "true");
    svg.innerHTML = "<path/>";
    box.prepend(svg);
    let dots = [], drawn = 0, seen = false;

    // Thick going down and thin going up, like all our handwriting
    function plan() {
      const w = box.offsetWidth, h = box.offsetHeight, r = 8, e = 1.5;
      svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
      // Along the top, down the right, back along the bottom and up the left, with round corners
      const points = [];
      const straight = (ax, ay, bx, by) => { const parts = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / 6)); for (let i = 0; i <= parts; i++) points.push({ x: ax + ((bx - ax) * i) / parts, y: ay + ((by - ay) * i) / parts }); };
      const round = (cx, cy, from) => { for (let i = 1; i < 6; i++) { const turn = from + (i / 6) * (Math.PI / 2); points.push({ x: cx + r * Math.cos(turn), y: cy + r * Math.sin(turn) }); } };
      straight(r + e + 14, e, w - r - e, e); round(w - r - e, r + e, -Math.PI / 2);
      straight(w - e, r + e, w - e, h - r - e); round(w - r - e, h - r - e, 0);
      straight(w - r - e, h - e, r + e, h - e); round(r + e, h - r - e, Math.PI / 2);
      straight(e, h - r - e, e, r + e); round(r + e, r + e, Math.PI);
      straight(r + e, e, r + e + 6, e);
      const many = points.length - 1, far = [0];
      for (let i = 1; i <= many; i++) far.push(far[i - 1] + Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y));
      const long = far[many];
      dots = points.map(({ x, y }, i) => {
        const a = points[Math.max(0, i - 2)], b = points[Math.min(many, i + 2)], size = Math.hypot(b.x - a.x, b.y - a.y) || 1, at = far[i];
        const half = (0.35 + 0.3 * (1 + (b.y - a.y) / size)) * Math.min(1, 0.4 + at / 24, 0.45 + (long - at) / 70);
        return [x, y, (-(b.y - a.y) / size) * half, ((b.x - a.x) / size) * half];
      });
    }
    function draw() {
      const some = dots.slice(0, Math.round(dots.length * drawn));
      svg.firstChild.setAttribute("d", some.length < 2 ? "" : `M${some.map(([x, y, nx, ny]) => `${(x + nx).toFixed(2)} ${(y + ny).toFixed(2)}`).join("L")}L${some.reverse().map(([x, y, nx, ny]) => `${(x - nx).toFixed(2)} ${(y - ny).toFixed(2)}`).join("L")}Z`);
    }
    box.dataset.inked = "";
    new ResizeObserver(() => { if (box.offsetWidth) { plan(); draw(); } }).observe(box);
    new IntersectionObserver((news, watch) => { const entry = news.at(-1);
      if (!entry.isIntersecting || seen) return;
      seen = true;
      watch.disconnect();
      if (calm.matches) { drawn = 1; return draw(); }
      let from = 0;
      const step = (time) => {
        from ||= time;
        const part = Math.min(1, (time - from) / 1100);
        drawn = part < 0.5 ? 2 * part * part : 1 - (2 - 2 * part) ** 2 / 2;
        draw();
        if (part < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }, { threshold: 0.3 }).observe(box);
  }
  document.querySelectorAll(".empty").forEach(set);
  new MutationObserver((changes) => {
    for (const { addedNodes } of changes) for (const node of addedNodes) if (node.nodeType === 1) { if (node.matches(".empty")) set(node); node.querySelectorAll(".empty").forEach(set); }
  }).observe(document.body, { childList: true, subtree: true });
})();
