// Statistics, drawn in ink. Load after icons.js and ink.js. Markup: references/components.md.
//   <p class="figure">1,182</p> in a .stat         its digits roll into place the first time it is seen
//   rollTo(figure, "1,183")                        changes it later; only the digits that differ roll
// The tile itself is the drawing. Pick the one that fits the number:
//   data-edge="60,65,89"                           over time: the tile's top edge is the trend. Pointing along it, or the
//     data-edge-names="in Jan|in Feb|in Mar"       arrow keys, rolls the number to that moment. data-edge-texts gives the
//     data-edge-texts="RM 60|RM 65|RM 89"          figures when they are not plain numbers
//   data-level="37/130"                            a share: ink fills the tile to that height, and moves when touched
//     fillTo(stat, "38/130")                       changes it later, with a drop of ink
//   data-tally="6" data-was="8"                    a small count (up to 25): tally marks, with those that went left pale
(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const ease = "cubic-bezier(0.3, 0.9, 0.3, 1)";
  const digit = (letter) => /\d/.test(letter ?? "");
  const svgOf = (className, inside) => {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("class", className);
    svg.setAttribute("aria-hidden", "true"); // the words in the tile say the same
    svg.innerHTML = inside;
    return svg;
  };

  const said = (figure) => figure.querySelector(".visually-hidden")?.textContent ?? figure.textContent.trim();

  // While it rolls the figure is a row of small windows. Afterwards it is plain text again
  function roll(figure, text, before, time = 700) {
    figure.stop?.();
    figure.textContent = text;
    if (calm.matches || !figure.offsetWidth) return;
    const old = before.padStart(text.length).slice(-text.length); // units under units
    const row = document.createElement("span");
    row.className = "rolling";
    row.setAttribute("aria-hidden", "true");
    const moves = [];
    [...text].forEach((letter, i) => {
      const window = document.createElement("span");
      window.textContent = letter;
      row.append(window);
      if (!digit(letter) || letter === old[i]) return;
      const from = digit(old[i]) ? Number(old[i]) : 0, to = Number(letter);
      if (from === to) return;
      const strip = document.createElement("span");
      const step = to > from ? 1 : -1;
      for (let n = from; ; n += step) { const one = document.createElement("span"); one.textContent = n; strip.append(one); if (n === to) break; }
      window.classList.add("reel");
      window.append(strip);
      moves.push({ strip, share: (strip.children.length - 1) / strip.children.length, i });
    });
    if (!moves.length) return;
    const words = document.createElement("span");
    words.className = "visually-hidden";
    words.textContent = text;
    figure.replaceChildren(words, row);
    let done = false;
    figure.stop = () => { done = true; figure.stop = null; figure.textContent = text; const group = figure.closest(".stats"); if (group) fit(group); };
    Promise.all(moves.map(({ strip, share, i }) => strip.animate(
      [{ transform: "none" }, { transform: `translateY(${-share * 100}%)` }],
      { duration: time + i * (time / 8), easing: ease, fill: "forwards" }).finished)).then(() => { if (!done) figure.stop(); }, () => {});
  }
  window.rollTo = (figure, text) => roll(figure, String(text), said(figure));

  /* ---------- The edge ---------- */

  function edge(stat) {
    const values = stat.dataset.edge.split(",").map(Number);
    const names = stat.dataset.edgeNames?.split("|") ?? [];
    const texts = stat.dataset.edgeTexts?.split("|") ?? values.map((value) => value.toLocaleString("en-US"));
    const svg = svgOf("stat-edge", '<path class="shape"/><path class="ink"/><circle r="4"/>');
    const [shape, ink, dot] = svg.children;
    stat.prepend(svg);
    const title = stat.querySelector("h2, h3, h4"), figure = stat.querySelector(".figure"), change = stat.querySelector(".change");
    let points = [];
    let width = 0;
    let at = -1; // the moment being read, or -1
    new ResizeObserver(() => {
      const w = stat.offsetWidth, h = stat.offsetHeight;
      if (!w || (w === width && svg.getAttribute("height") === String(h))) return;
      width = w;
      svg.setAttribute("width", w);
      svg.setAttribute("height", h);
      const low = Math.min(...values), span = Math.max(...values) - low || 1;
      const r = 8, last = values.length - 1;
      points = values.map((value, i) => [1 + ((w - 2) * i) / last, 6 + (1 - (value - low) / span) * 46]);
      const line = points.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join("");
      ink.setAttribute("d", line);
      shape.setAttribute("d", `${line}V${h - r - 0.5}a${r} ${r} 0 0 1 ${-r} ${r}H${r + 1}a${r} ${r} 0 0 1 ${-r} ${-r}Z`);
      if (at < 0) place(last);
    }).observe(stat);
    const place = (i) => { dot.style.translate = `${points[i][0]}px ${points[i][1]}px`; };

    if (!names.length) return;
    const rest = { title: title.textContent, figure: figure.textContent.trim() };
    function show(i) {
      if (i === at || !points.length) return;
      at = i;
      stat.toggleAttribute("data-reading", i >= 0);
      place(i < 0 ? values.length - 1 : i);
      title.textContent = i < 0 ? rest.title : `${stat.dataset.edgeName ?? rest.title} ${names[i]}`;
      change.inert = i >= 0;
      roll(figure, i < 0 ? rest.figure : texts[i], said(figure), 260);
    }
    stat.tabIndex = 0;
    stat.setAttribute("role", "group");
    stat.setAttribute("aria-label", `${rest.title}, ${rest.figure}. Arrow keys go through time.`);
    title.setAttribute("aria-live", "polite");
    const point = (event) => { const box = stat.getBoundingClientRect(); show(Math.max(0, Math.min(values.length - 1, Math.round(((event.clientX - box.left) / box.width) * (values.length - 1))))); };
    stat.addEventListener("pointermove", point);
    stat.addEventListener("pointerdown", point);
    stat.addEventListener("pointerleave", () => show(-1));
    stat.addEventListener("blur", () => show(-1));
    stat.addEventListener("keydown", (event) => {
      const last = values.length - 1, from = at < 0 ? last : at;
      const to = { ArrowLeft: from - 1, ArrowRight: from + 1, Home: 0, End: last }[event.key];
      if (event.key === "Escape") return show(-1);
      if (to === undefined) return;
      event.preventDefault();
      show(Math.max(0, Math.min(last, to)));
    });
  }

  /* ---------- The ink level ---------- */

  const share = (text) => { const [part, whole] = text.split("/").map(Number); return Math.max(0, Math.min(1, part / (whole || 1))); };

  window.fillTo = (stat, text) => { stat.dataset.level = text; stat.fill(share(text), true); };

  /* ---------- The tally ---------- */

  function tally(stat) {
    const count = Number(stat.dataset.tally), was = Math.max(count, Number(stat.dataset.was ?? 0));
    // Even spacing, one top line and one bottom line; the hand shows in under a pixel of wobble, the lean and the pressure.
    // The wobble is the same every time
    const off = (n, size) => { const some = Math.sin(n * 12.9898) * 43758.5453; return (some - Math.floor(some) - 0.5) * 2 * size; };
    // A pen stroke from a to b, bowed a little, pressed hardest near its start and lifted at its end
    const stroke = ([ax, ay], [bx, by], bow, heavy) => {
      const size = Math.hypot(bx - ax, by - ay), nx = -(by - ay) / size, ny = (bx - ax) / size, upper = [], lower = [];
      for (let k = 0; k <= 14; k++) {
        const t = k / 14, bend = 4 * t * (1 - t) * bow, half = heavy * Math.min(1, 0.55 + t * 4) * (1 - 0.6 * t ** 1.6);
        const x = ax + (bx - ax) * t + nx * bend, y = ay + (by - ay) * t + ny * bend;
        upper.push(`${(x + nx * half).toFixed(2)} ${(y + ny * half).toFixed(2)}`);
        lower.push(`${(x - nx * half).toFixed(2)} ${(y - ny * half).toFixed(2)}`);
      }
      return `M${upper.join("L")}L${lower.reverse().join("L")}Z`;
    };
    const inset = was < 5 ? 1 : 4; // the slash, or else the first mark, begins where the words do
    let marks = "";
    for (let n = 0; n < Math.min(25, was); n++) {
      const start = Math.floor(n / 5) * 44, place = n % 5, x = start + inset + place * 7.5;
      const d = place === 4
        ? stroke([start, 27 + off(n, 0.8)], [start + 32, 8 + off(n + 1, 0.8)], 0.9, 1.25)
        : stroke([x + 1.6 + off(n, 0.5), 3 + off(n + 3, 0.8)], [x + off(n + 5, 0.5), 32 + off(n + 9, 0.8)], off(n + 7, 0.7), 1.5);
      const kind = [place === 4 && "slash", n >= count && "gone"].filter(Boolean).join(" ");
      marks += `<path d="${d}"${kind && ` class="${kind}"`}/>`;
    }
    stat.prepend(svgOf("stat-tally", marks));
  }

  document.querySelectorAll(".stat[data-edge]").forEach(edge);
  document.querySelectorAll(".stat[data-level]").forEach((stat) => inkPool(stat, { mark: true }));
  document.querySelectorAll(".stat[data-tally]").forEach(tally);

  // One size for a row of numbers: the largest at which the widest still fits its tile
  function fit(group) {
    const figures = [...group.querySelectorAll(".figure")];
    group.style.removeProperty("--fit");
    const share = Math.min(1, ...figures.map((figure) => figure.clientWidth / Math.max(1, figure.scrollWidth)));
    if (share < 1) group.style.setProperty("--fit", (Math.max(0.5, share * 0.99)).toFixed(3));
  }
  for (const group of document.querySelectorAll(".stats")) {
    let width = 0;
    new ResizeObserver(() => { if (group.clientWidth !== width) { width = group.clientWidth; requestAnimationFrame(() => fit(group)); } }).observe(group);
    document.fonts?.ready.then(() => fit(group));
  }

  // Each statistic plays once, the first time it is in sight
  const watcher = new IntersectionObserver((entries) => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;
      watcher.unobserve(target);
      const figure = target.querySelector(".figure");
      if (figure) roll(figure, figure.textContent.trim(), "");
      if (target.dataset.level) target.fill(share(target.dataset.level));
      if (calm.matches) continue;
      target.querySelector(".stat-edge .ink")?.animate([{ clipPath: "inset(-6px 100% -6px -6px)" }, { clipPath: "inset(-6px -6px -6px -6px)" }], { duration: 1100, easing: "cubic-bezier(0.5, 0, 0.2, 1)" });
      target.querySelector(".stat-edge circle")?.animate([{ scale: 0 }, { scale: 1 }], { duration: 200, delay: 1000, fill: "backwards" });
      // One stroke after another, as a hand would
      target.querySelectorAll(".stat-tally path").forEach((mark, i) => mark.animate([{ clipPath: mark.matches(".slash") ? "inset(0 100% 0 0)" : "inset(0 0 100% 0)" }, { clipPath: "inset(0)" }], { duration: 170, delay: 150 + i * 130, easing: "ease-out", fill: "backwards" }));
    }
  }, { threshold: 0.6 });
  document.querySelectorAll(".stat").forEach((stat) => watcher.observe(stat));
})();
