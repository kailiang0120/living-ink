// Call to action. Markup: references/components.md.
//   <section class="action"> … <button class="button" data-flood>Get a card</button></section>
// The ink lives in the button. Pointing at it, reaching it with the keyboard or touching it pours the ink out until it
// fills the section, and everything it covers turns over. Leaving draws it back in. With reduced motion nothing pours.
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce), (forced-colors: active)").matches) return;
  const NS = "http://www.w3.org/2000/svg";
  const COUNT = 96; // points round the edge of the ink

  function pour(section) {
    const button = section.querySelector("[data-flood]");
    if (!button) return;
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("class", "action-ink");
    svg.setAttribute("aria-hidden", "true");
    svg.innerHTML = "<path/>";
    const path = svg.firstElementChild;
    section.append(svg);

    const far = Array(COUNT).fill(0), speed = Array(COUNT).fill(0);
    let pull = [], out = false, goal = 0, frame = 0, before = 0, x = 0, y = 0;

    function draw() {
      if (far.every((r) => r < 0.5)) return path.removeAttribute("d");
      const at = far.map((r, i) => { const turn = (i / COUNT) * 2 * Math.PI; return [x + Math.cos(turn) * r, y + Math.sin(turn) * r]; });
      const half = (i) => { const a = at[i % COUNT], b = at[(i + 1) % COUNT]; return `${((a[0] + b[0]) / 2).toFixed(1)} ${((a[1] + b[1]) / 2).toFixed(1)}`; };
      path.setAttribute("d", `M${half(COUNT - 1)}${at.map(([px, py], i) => `Q${px.toFixed(1)} ${py.toFixed(1)} ${half(i)}`).join("")}Z`);
    }
    function tick(time) {
      let left = Math.min(0.05, (time - (before || time)) / 1000);
      before = time;
      for (; left > 0; left -= 1 / 120) {
        for (let i = 0; i < COUNT; i++) {
          const beside = (far[(i + 1) % COUNT] + far[(i + COUNT - 1) % COUNT]) / 2 - far[i]; // holds the edge together
          speed[i] += ((goal - far[i]) * pull[i] + beside * 160 - speed[i] * 13) / 120;
        }
        for (let i = 0; i < COUNT; i++) {
          far[i] = Math.max(0, far[i] + speed[i] / 120);
          if (!far[i] && speed[i] < 0) speed[i] = 0;
        }
      }
      draw();
      // Smaller than a fingertip it is only a splinter over the button's words, so it ends there
      const still = out ? far.every((r, i) => r >= goal * 0.98 && Math.abs(speed[i]) < 40) : far.reduce((sum, r) => sum + r, 0) < 18 * COUNT;
      if (still) {
        far.fill(goal); speed.fill(0); draw();
        frame = 0; before = 0;
      } else frame = requestAnimationFrame(tick);
    }
    function set(now) {
      if (now === out) return;
      out = now;
      const box = section.getBoundingClientRect(), from = button.getBoundingClientRect();
      x = from.left + from.width / 2 - box.left - section.clientLeft;
      y = from.top + from.height / 2 - box.top - section.clientTop;
      goal = out ? 1.12 * Math.hypot(Math.max(x, box.width - x), Math.max(y, box.height - y)) : 0;
      // Some sides run ahead of others, differently each time. Going back they stay closer, so the ink keeps in one piece
      const uneven = out ? 1 : 0.2, one = Math.random() * 7, two = Math.random() * 7;
      pull = far.map((_, i) => { const turn = (i / COUNT) * 2 * Math.PI; return (out ? 42 : 90) * (1 + uneven * (0.34 * Math.sin(3 * turn + one) + 0.22 * Math.sin(5 * turn + two))); });
      if (!frame) frame = requestAnimationFrame(tick);
    }
    button.addEventListener("pointerenter", () => set(true));
    button.addEventListener("pointerleave", () => set(button.matches(":focus-visible")));
    button.addEventListener("pointercancel", () => set(false));
    button.addEventListener("focus", () => { if (button.matches(":focus-visible")) set(true); });
    button.addEventListener("blur", () => set(button.matches(":hover")));
    new ResizeObserver(() => { if (out && !frame) { out = false; set(true); } }).observe(section);
  }
  document.querySelectorAll(".action").forEach(pour);
})();
