// Questions and answers. Load after icons.js. Works as plain <details> without this file.
//   <div class="questions">
//     <details><summary>How long can I keep a tool?</summary><div><p>Up to <mark class="mark">14 days</mark>.</p></div></details>
//   </div>
// The question mark uncurls into a line beside the answer, and curls up again when it closes. The key words in
// <mark class="mark"> are then inked over, from left to right.
(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const NS = "http://www.w3.org/2000/svg";
  const ease = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

  // The hook of the question mark, as points along the stroke
  const hook = document.createElementNS(NS, "path");
  hook.setAttribute("d", "M5.5 7.2A6.5 6.5 0 1 1 14.6 13.2C12.8 14.1 12 15 12 17.2");
  const COUNT = 48;
  const curl = Array.from({ length: COUNT }, (_, i) => hook.getPointAtLength((hook.getTotalLength() * i) / (COUNT - 1)));

  function set(item) {
    const summary = item.querySelector("summary");
    const answer = summary.nextElementSibling;
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("class", "qa-mark");
    svg.setAttribute("aria-hidden", "true");
    svg.innerHTML = '<path/><circle r="1.6"/>';
    const [line, dot] = svg.children;
    summary.prepend(svg);

    let open = item.open ? 1 : 0; // 0 curled up, 1 a straight line
    let frame = 0;
    // The top of the mark uncurls first and the rest follows, like letting go of a paper strip
    function draw() {
      const full = summary.offsetHeight + answer.offsetHeight - 2 * parseFloat(getComputedStyle(summary).paddingTop);
      const end = full - 9;
      line.setAttribute("d", curl.map(({ x, y }, i) => {
        const place = i / (COUNT - 1);
        const t = Math.max(0, Math.min(1, open * 1.35 - place * 0.35));
        return `${i ? "L" : "M"}${(x + (12 - x) * t).toFixed(2)} ${(y + (4 + (end - 4) * place - y) * t).toFixed(2)}`;
      }).join(""));
      dot.setAttribute("cx", 12);
      dot.setAttribute("cy", (22.4 + (full - 3.6 - 22.4) * open).toFixed(2));
    }
    function to(goal) {
      cancelAnimationFrame(frame);
      if (goal) item.open = true;
      item.toggleAttribute("data-closing", !goal);
      const finish = () => { open = goal; item.style.height = ""; item.removeAttribute("data-closing"); if (!goal) item.open = false; draw(); };
      if (calm.matches) return finish();
      const from = open, first = performance.now(), time = 460 * Math.abs(goal - from);
      const low = summary.offsetHeight, high = low + answer.offsetHeight;
      const border = item.offsetHeight - item.clientHeight;
      const step = (now) => {
        const t = time ? Math.min(1, Math.max(0, (now - first) / time)) : 1;
        open = from + (goal - from) * ease(t);
        item.style.height = `${low + (high - low) * open + border}px`;
        draw();
        if (t < 1) frame = requestAnimationFrame(step);
        else finish();
      };
      step(first);
      if (goal) answer.querySelectorAll(".mark").forEach((mark, i) => {
        if (!mark.querySelector(".mark-words")) { const words = document.createElement("span"); words.className = "mark-words"; words.append(...mark.childNodes); mark.append(words); }
        mark.classList.remove("inking");
        mark.offsetWidth; // so it starts again
        mark.style.setProperty("--wait", `${300 + i * 220}ms`);
        mark.classList.add("inking");
        Promise.allSettled(mark.getAnimations().map((one) => one.finished)).then(([one]) => { if (one?.status !== "rejected") mark.classList.remove("inking"); });
      });
    }
    summary.addEventListener("click", (event) => {
      event.preventDefault();
      to(item.open && !item.hasAttribute("data-closing") ? 0 : 1);
    });
    // Opened by the browser itself, such as when a search on the page finds words inside
    item.addEventListener("toggle", () => { if (item.open && open === 0 && !item.style.height) { open = 1; draw(); } });
    new ResizeObserver(() => { if (!item.style.height) requestAnimationFrame(draw); }).observe(item);
    draw();
  }
  document.querySelectorAll(".questions details").forEach(set);
})();
