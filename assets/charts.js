// Charts, drawn from the table inside them. Load after icons.js. No library.
//   <figure class="chart" data-chart="columns">    columns, rows, line or donut
//     <figcaption><h4>Loans each month</h4><p>2026</p></figcaption>
//     <table class="table">…</table>               first column: names. Every other column: one series, its name in the header
//   </figure>
// A cell shows its own text; data-value on it gives the number when the text is not plain. data-unit on the figure
// ("tools") is used in totals. data-mark on one row (columns and rows) keeps it black and turns the others grey.
// Up to 3 series, or 4 parts in a donut. Change the table and the chart redraws; drawChart(figure) does it by hand.
// The ink carries the numbers: columns are tubes of ink filled to the value, rows are brush strokes that end at it, and
// a line swells as its value grows. Every end, level and centre sits exactly on the number.
(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const ease = "cubic-bezier(0.2, 0.8, 0.2, 1)";
  const NS = "http://www.w3.org/2000/svg";
  let ids = 0;

  const make = (name, attributes = {}, text) => {
    const node = document.createElementNS(NS, name);
    for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
    if (text !== undefined) node.textContent = text;
    return node;
  };
  const div = (className, text) => {
    const node = document.createElement("div");
    node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };
  const number = (cell) => Number(cell.dataset.value ?? cell.textContent.replace(/[^\d.-]/g, "")) || 0;
  const short = (value) => (value >= 10000 ? `${+(value / 1000).toFixed(1)}K` : value.toLocaleString("en-US"));

  function read(table) {
    const names = [...table.tHead.rows[0].cells].slice(1).map((cell) => cell.textContent.trim());
    const rows = [...table.tBodies[0].rows].map((row) => ({
      name: row.cells[0].textContent.trim(),
      marked: row.hasAttribute("data-mark"),
      values: [...row.cells].slice(1).map(number),
      texts: [...row.cells].slice(1).map((cell) => cell.textContent.trim()),
    }));
    return { names, rows };
  }
  // 0 and up to 4 clean steps that cover the highest value
  function steps(highest) {
    const rough = (highest || 1) / 4;
    const power = 10 ** Math.floor(Math.log10(rough));
    const step = [1, 2, 2.5, 5, 10].map((n) => n * power).find((n) => n >= rough && (n >= 1 ? Number.isInteger(n) : true));
    const list = [0];
    while (list.at(-1) < highest) list.push(+(list.at(-1) + step).toFixed(6));
    return list;
  }
  const measure = document.createElement("canvas").getContext("2d");
  const widthOf = (text, box) => {
    measure.font = `500 13px ${getComputedStyle(box).fontFamily}`;
    return measure.measureText(text).width;
  };

  // Black, grey, hatched, pale: four fills that stay apart without colour
  function drawing(width, height) {
    const svg = make("svg", { width, height, viewBox: `0 0 ${width} ${height}`, "aria-hidden": "true" });
    const id = `hatch-${++ids}`;
    const pattern = make("pattern", { id, width: 5, height: 5, patternUnits: "userSpaceOnUse", patternTransform: "rotate(45)" });
    pattern.append(make("rect", { width: 5, height: 5, class: "hatch-back" }), make("rect", { width: 2, height: 5, class: "hatch-line" }));
    const defs = make("defs");
    defs.append(pattern);
    svg.append(defs);
    svg.style.setProperty("--hatch", `url(#${id})`);
    return svg;
  }
  const swatch = (tone, line) => {
    const svg = drawing(line ? 18 : 12, 12);
    svg.append(line ? make("path", { d: "M1 6h16", class: `line tone-${tone}` }) : make("rect", { width: 12, height: 12, rx: 3, class: `fill tone-${tone}` }));
    return svg;
  };
  const tube = (x, y, w, h) => { const r = Math.min(4, h, w / 2); return `M${x} ${y + h}v${r - h}a${r} ${r} 0 0 1 ${r} ${-r}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - r}z`; };
  const outline = (upper, lower) => `M${upper.join("L")}L${lower.reverse().join("L")}Z`;

  // Ink in a tube. The level springs to its value while the surface rocks, then lies flat on it
  function pour(path, x, w, bottom, height) {
    let level = height, speed = 0, rock = 0, turn = 0, frame = 0, before = 0;
    const paint = () => {
      const y = bottom - Math.max(0, level), a = Math.max(-level, Math.min(level, rock));
      path.setAttribute("d", `M${x} ${bottom}V${(y + a).toFixed(2)}C${x + w * 0.4} ${(y + a).toFixed(2)} ${x + w * 0.6} ${(y - a).toFixed(2)} ${x + w} ${(y - a).toFixed(2)}V${bottom}Z`);
    };
    const tick = (time) => {
      let left = Math.min(0.05, (time - (before || time)) / 1000);
      before = time;
      for (; left > 0; left -= 1 / 120) {
        speed += ((height - level) * 70 - speed * 13) / 120;
        level += speed / 120;
        turn += (-rock * 260 - turn * 5) / 120;
        rock += turn / 120;
      }
      const still = Math.abs(height - level) < 0.1 && Math.abs(speed) < 1 && Math.abs(rock) < 0.1 && Math.abs(turn) < 2;
      if (still) { level = height; rock = speed = turn = 0; }
      paint();
      if (still || !path.isConnected) { frame = 0; before = 0; } else frame = requestAnimationFrame(tick);
    };
    const wake = () => { if (!frame && !calm.matches) frame = requestAnimationFrame(tick); };
    paint();
    path.fillUp = (delay) => { level = 0; paint(); setTimeout(() => { turn = 60; wake(); }, delay); };
    return () => { turn += turn < 0 ? -48 : 48; wake(); };
  }

  // A brush stroke from left to right. Its edges are a little uneven, and it lifts off at the value
  function brush(x, middle, long, thick, seed) {
    const upper = [], lower = [], tail = Math.min(long * 0.5, thick * 0.95), many = Math.max(12, Math.round(long));
    for (let i = 0; i <= many; i++) {
      const at = (i / many) * long, left = (long - at) / tail;
      const lift = (hard) => (left >= 1 ? 1 : (1 - (1 - left) ** 2) ** hard);
      const rough = Math.sin(at / 17 + seed * 2.3) * 0.5 + Math.sin(at / 7 + seed) * 0.25;
      upper.push(`${(x + at).toFixed(1)} ${(middle - (thick / 2 + rough) * lift(0.42)).toFixed(2)}`);
      lower.push(`${(x + at).toFixed(1)} ${(middle + (thick / 2 + rough * 0.7) * lift(0.75)).toFixed(2)}`);
    }
    return outline(upper, lower);
  }

  // A smooth curve through every point that never rises above or dips below its neighbours
  function curve(points) {
    const slope = points.slice(1).map(([x, y], i) => (y - points[i][1]) / (x - points[i][0]));
    const lean = points.map((_, i) => { const a = slope[i - 1] ?? slope[i], b = slope[i] ?? a; return a === undefined ? 0 : a * b <= 0 ? 0 : (2 * a * b) / (a + b); });
    const dots = [];
    points.forEach(([x, y, v], i) => {
      if (!i) return dots.push([x, y, v]);
      const [px, py, pv] = points[i - 1], w = x - px, parts = Math.max(6, Math.round(w / 4));
      for (let k = 1; k <= parts; k++) {
        const t = k / parts, t2 = t * t, t3 = t2 * t;
        dots.push([px + w * t, (2 * t3 - 3 * t2 + 1) * py + (t3 - 2 * t2 + t) * w * lean[i - 1] + (3 * t2 - 2 * t3) * y + (t3 - t2) * w * lean[i], pv + (v - pv) * t]);
      }
    });
    return dots;
  }
  // The line's thickness follows its value, like the slider's
  function ribbon(dots) {
    const upper = [], lower = [];
    dots.forEach(([x, y, v], i) => {
      const [ax, ay] = dots[Math.max(0, i - 1)], [bx, by] = dots[Math.min(dots.length - 1, i + 1)], size = Math.hypot(bx - ax, by - ay) || 1, half = 0.5 + v * 2.2;
      upper.push(`${(x - ((by - ay) / size) * half).toFixed(2)} ${(y + ((bx - ax) / size) * half).toFixed(2)}`);
      lower.push(`${(x + ((by - ay) / size) * half).toFixed(2)} ${(y - ((bx - ax) / size) * half).toFixed(2)}`);
    });
    return outline(upper, lower);
  }
  // The third series is a row of drops, which also grow with the value
  function beads(dots) {
    const group = make("g", { class: "draws" });
    let since = 9;
    dots.forEach(([x, y, v], i) => {
      if (i) since += Math.hypot(x - dots[i - 1][0], y - dots[i - 1][1]);
      if (since < 8) return;
      since = 0;
      group.append(make("circle", { cx: x.toFixed(1), cy: y.toFixed(1), r: (0.9 + v * 2.4).toFixed(2), class: "fill tone-1" }));
    });
    return group;
  }

  /* Each type returns spots: what can be pointed at, where its note goes, and what the note says */
  const types = {
    columns(plot, { names, rows }, W, H) {
      const svg = drawing(W, H);
      const ticks = steps(Math.max(...rows.flatMap((row) => row.values)));
      const left = Math.max(...ticks.map((tick) => widthOf(short(tick), plot))) + 10;
      const top = 26, bottom = H - 26;
      const y = (value) => bottom - ((bottom - top) * value) / ticks.at(-1);
      for (const tick of ticks) {
        svg.append(make("path", { d: `M${left} ${Math.round(y(tick)) + 0.5}H${W}`, class: tick ? "grid" : "base" }));
        svg.append(make("text", { x: left - 10, y: y(tick), class: "axis", "text-anchor": "end", dy: "0.35em" }, short(tick)));
      }
      const band = (W - left) / rows.length;
      const bar = Math.min(24, (band * 0.68 - 2 * (names.length - 1)) / names.length);
      const group = bar * names.length + 2 * (names.length - 1);
      const marks = rows.some((row) => row.marked);
      const every = Math.ceil((Math.max(...rows.map((row) => widthOf(row.name, plot))) + 8) / band);
      const best = Math.max(...rows.map((row) => row.values[0]));
      let said = false;
      const spots = rows.map((row, i) => {
        const middle = left + band * (i + 0.5);
        const spot = make("g", { class: "spot" }), pokes = [];
        row.values.forEach((value, s) => {
          const h = bottom - y(value);
          const x = middle - group / 2 + s * (bar + 2), rim = top - 4;
          spot.append(make("path", { d: tube(x, rim, bar, bottom - rim), class: "tube" }));
          if (h <= 0) return;
          const ink = make("path", { class: `fill grows tone-${marks && !row.marked ? 2 : s + 1}` });
          spot.append(ink);
          pokes.push(pour(ink, x, bar, bottom, h));
        });
        svg.append(spot);
        if (i % every === 0) svg.append(make("text", { x: middle, y: H - 6, class: "axis", "text-anchor": "middle" }, row.name));
        // One number only: the marked column, or the highest
        if (names.length === 1 && !said && (marks ? row.marked : row.values[0] === best)) {
          said = true;
          svg.append(make("text", { x: middle, y: top - 12, class: "value", "text-anchor": "middle" }, row.texts[0]));
        }
        return { node: spot, from: left + band * i, to: left + band * (i + 1), x: middle, y: y(Math.max(...row.values)), row, poke: () => pokes.forEach((poke) => poke()) };
      });
      return { svg, spots, across: true };
    },

    rows(plot, { rows }, W, H) {
      const svg = drawing(W, H);
      const left = Math.min(W * 0.42, Math.max(...rows.map((row) => widthOf(row.name, plot))) + 14);
      const right = W - Math.max(...rows.map((row) => widthOf(row.texts[0], plot))) - 10;
      const highest = Math.max(...rows.map((row) => row.values[0])) || 1;
      const band = H / rows.length, bar = Math.min(18, band * 0.62);
      const marks = rows.some((row) => row.marked);
      const spots = rows.map((row, i) => {
        const middle = band * (i + 0.5);
        const length = Math.max(2, ((right - left) * row.values[0]) / highest);
        const spot = make("g", { class: "spot" });
        spot.append(make("path", { d: brush(left, middle, length, bar, i), class: `fill reaches tone-${marks && !row.marked ? 2 : 1}` }));
        svg.append(spot);
        svg.append(make("text", { x: 0, y: middle, class: "name", dy: "0.35em" }, row.name));
        svg.append(make("text", { x: left + length + 8, y: middle, class: "value", dy: "0.35em" }, row.texts[0]));
        return { node: spot, top: band * i, bottom: band * (i + 1), x: left + length / 2, y: middle - bar / 2, row };
      });
      svg.append(make("path", { d: `M${Math.round(left) - 0.5} 0V${H}`, class: "base" }));
      return { svg, spots, down: true };
    },

    line(plot, { names, rows }, W, H) {
      const svg = drawing(W, H);
      const ticks = steps(Math.max(...rows.flatMap((row) => row.values)));
      const left = Math.max(...ticks.map((tick) => widthOf(short(tick), plot))) + 10;
      const top = 10, bottom = H - 26;
      const y = (value) => bottom - ((bottom - top) * value) / ticks.at(-1);
      for (const tick of ticks) {
        svg.append(make("path", { d: `M${left} ${Math.round(y(tick)) + 0.5}H${W}`, class: tick ? "grid" : "base" }));
        svg.append(make("text", { x: left - 10, y: y(tick), class: "axis", "text-anchor": "end", dy: "0.35em" }, short(tick)));
      }
      // Names at the line ends, when they have room to sit apart. Otherwise the legend carries them alone
      const last = rows.at(-1).values.map(y);
      const apart = [...last].sort((a, b) => a - b).every((at, i, all) => !i || at - all[i - 1] >= 18);
      const named = names.length > 1 && apart && W > 360;
      const right = W - (named ? Math.max(...names.map((name) => widthOf(name, plot))) + 14 : 8);
      const x = (i) => left + 8 + ((right - left - 8) * i) / Math.max(1, rows.length - 1);
      const every = Math.ceil((Math.max(...rows.map((row) => widthOf(row.name, plot))) + 10) / ((right - left) / rows.length));
      rows.forEach((row, i) => { if (i % every === 0) svg.append(make("text", { x: x(i), y: H - 6, class: "axis", "text-anchor": "middle" }, row.name)); });
      const cross = make("path", { class: "cross" });
      svg.append(cross);
      names.map((_, s) => s).reverse().forEach((s) => {
        const dots = curve(rows.map((row, i) => [x(i), y(row.values[s]), row.values[s] / ticks.at(-1)]));
        svg.append(s === 2 ? beads(dots) : make("path", { d: ribbon(dots), class: `fill draws tone-${s + 1}` }));
      });
      names.forEach((name, s) => {
        svg.append(make("circle", { cx: x(rows.length - 1), cy: last[s], r: 4, class: `dot lands tone-${s + 1}` }));
        if (named) svg.append(make("text", { x: x(rows.length - 1) + 12, y: last[s], class: "name", dy: "0.35em" }, name));
      });
      const spots = rows.map((row, i) => {
        const spot = make("g", { class: "dots" });
        row.values.forEach((value, s) => spot.append(make("circle", { cx: x(i), cy: y(value), r: 4, class: `dot tone-${s + 1}` })));
        svg.append(spot);
        const half = (right - left) / Math.max(1, rows.length - 1) / 2;
        return { node: spot, from: i ? x(i) - half : 0, to: i === rows.length - 1 ? W : x(i) + half, x: x(i), y: Math.min(...row.values.map(y)), row, cross: `M${Math.round(x(i)) + 0.5} ${top}V${bottom}` };
      });
      return { svg, spots, across: true, cross };
    },

    donut(plot, { rows }, W, H, figure) {
      const size = Math.min(H, W);
      const svg = drawing(size, size);
      const c = size / 2, thick = Math.max(20, size * 0.115), r = c - thick / 2 - 3;
      const total = rows.reduce((sum, row) => sum + row.values[0], 0) || 1;
      const gap = rows.length > 1 ? 2.5 / r : 0;
      const at = (angle) => `${(c + r * Math.sin(angle)).toFixed(2)} ${(c - r * Math.cos(angle)).toFixed(2)}`;
      let angle = 0;
      const spots = [];
      rows.forEach((row, i) => {
        const sweep = (row.values[0] / total) * Math.PI * 2;
        if (!sweep) return;
        const start = angle + gap / 2, end = Math.max(start + 0.01, angle + Math.min(sweep, Math.PI * 1.9999) - gap / 2);
        const arc = make("path", { d: `M${at(start)}A${r} ${r} 0 ${end - start > Math.PI ? 1 : 0} 1 ${at(end)}`, class: `arc spot tone-${Math.min(4, i + 1)}`, style: `--thick: ${thick.toFixed(1)}px`, pathLength: 1 });
        arc.dataset.from = angle / (Math.PI * 2);
        arc.dataset.share = sweep / (Math.PI * 2);
        svg.append(arc);
        spots.push({ node: arc, row, share: row.values[0] / total });
        angle += sweep;
      });
      const middle = div("chart-middle");
      const big = document.createElement("strong"), small = document.createElement("span");
      middle.append(big, small);
      const rest = () => { big.textContent = short(total); small.textContent = figure.dataset.unit ?? "in total"; };
      rest();
      const ring = div("chart-ring");
      ring.style.width = ring.style.height = `${size}px`;
      ring.append(svg, middle);
      return { svg, box: ring, spots, rest, show: ({ row, share }) => { big.textContent = `${Math.round(share * 100)}%`; small.textContent = row.name; } };
    },
  };

  function legend(figure, { names, rows }, spots) {
    figure.querySelector(".chart-legend")?.remove();
    const donut = figure.dataset.chart === "donut";
    if (!donut && names.length < 2) return null;
    const list = document.createElement("ul");
    list.className = "chart-legend";
    (donut ? rows : names).forEach((entry, i) => {
      const item = document.createElement("li");
      const name = document.createElement("span");
      name.textContent = donut ? entry.name : entry;
      item.append(swatch(Math.min(4, i + 1), figure.dataset.chart === "line"), name);
      if (donut) {
        const value = document.createElement("strong");
        value.textContent = entry.texts[0];
        item.append(value);
        item.addEventListener("pointerenter", () => figure.point?.(spots.findIndex((spot) => spot.row === entry)));
        item.addEventListener("pointerleave", () => figure.point?.(-1));
      }
      list.append(item);
    });
    return list;
  }

  function enter(svg) {
    if (calm.matches) return;
    const play = (node, frames, options) => node.animate(frames, { duration: 520, easing: ease, fill: "backwards", ...options });
    svg.querySelectorAll(".grows").forEach((node, i) => node.fillUp(i * 45));
    svg.querySelectorAll(".reaches").forEach((node, i) => play(node, [{ clipPath: "inset(-2px 100% -2px 0)" }, { clipPath: "inset(-2px 0 -2px 0)" }], { delay: i * 90, duration: 620, easing: "cubic-bezier(0.5, 0, 0.2, 1)" }));
    svg.querySelectorAll(".draws").forEach((node) => play(node, [{ clipPath: "inset(-4px 100% -4px 0)" }, { clipPath: "inset(-4px 0 -4px 0)" }], { duration: 900, easing: "cubic-bezier(0.5, 0, 0.2, 1)" }));
    svg.querySelectorAll(".lands").forEach((node) => play(node, [{ scale: 0 }, { scale: 1 }], { delay: 820, duration: 200 }));
    // One pen goes round the ring, so each part waits for the one before
    svg.querySelectorAll(".arc").forEach((node) => play(node, [{ strokeDasharray: "0 1.1" }, { strokeDasharray: "1.1 0" }], { delay: node.dataset.from * 800, duration: node.dataset.share * 800, easing: "linear" }));
  }

  function draw(figure, entering) {
    const table = figure.querySelector("table");
    const plot = figure.querySelector(".chart-plot");
    const data = read(table);
    const width = plot.clientWidth;
    if (!width || !data.rows.length) return;
    const chart = types[figure.dataset.chart](plot, data, width, plot.clientHeight, figure);
    const { svg, spots } = chart;
    const note = div("chart-note");
    note.hidden = true;
    plot.removeAttribute("data-pointing");
    plot.replaceChildren(chart.box ?? svg, note);
    const list = legend(figure, data, spots);
    if (list) (figure.dataset.chart === "donut" ? plot.after(list) : plot.before(list));

    let now = -1;
    figure.point = (index, aloud) => {
      if (index === now) return;
      now = index;
      const spot = spots[index];
      spots.forEach((one, i) => one.node.toggleAttribute("data-on", i === index));
      plot.toggleAttribute("data-pointing", Boolean(spot));
      if (!calm.matches) spot?.poke?.();
      if (chart.cross) chart.cross.setAttribute("d", spot?.cross ?? "");
      if (!spot) { note.hidden = true; chart.rest?.(); return; }
      if (aloud) figure.querySelector(".chart-said").textContent = `${spot.row.name}: ${spot.row.texts.map((text, i) => (data.names.length > 1 ? `${data.names[i]} ${text}` : text)).join(", ")}`;
      if (chart.show) return chart.show(spot);
      const title = div("quiet", spot.row.name);
      note.replaceChildren(title, ...spot.row.texts.map((text, i) => {
        const line = div("chart-note-line");
        const value = document.createElement("strong");
        value.textContent = text;
        if (data.names.length > 1) line.append(swatch(i + 1, true));
        line.append(value);
        if (data.names.length > 1) { const name = document.createElement("span"); name.textContent = data.names[i]; line.append(name); }
        return line;
      }));
      note.hidden = false;
      const x = Math.max(0, Math.min(width - note.offsetWidth, spot.x - note.offsetWidth / 2));
      const above = spot.y - note.offsetHeight - 10;
      // Beside the line, so it never covers the points it describes
      const beside = spot.x + 14 + note.offsetWidth > width ? spot.x - 14 - note.offsetWidth : spot.x + 14;
      note.style.translate = chart.cross ? `${Math.max(0, beside)}px 0px` : `${x}px ${above}px`;
    };
    figure.spots = { list: spots, chart, svg };
    figure.dataset.drawn = "";
    if (entering) enter(svg);
  }
  window.drawChart = draw;

  function set(figure) {
    const table = figure.querySelector("table");
    const caption = figure.querySelector("figcaption");
    const title = caption.querySelector("h1, h2, h3, h4, strong")?.textContent.trim() ?? "";
    const plot = div("chart-plot");
    plot.tabIndex = 0;
    plot.setAttribute("role", "group");
    plot.setAttribute("aria-label", `${title}, chart. Arrow keys read each value.`);
    const said = div("chart-said visually-hidden");
    said.setAttribute("aria-live", "polite");
    const view = div("chart-table");
    table.before(plot, said);
    view.append(table);
    view.hidden = true;
    said.after(view);

    const swap = document.createElement("button");
    swap.type = "button";
    swap.className = "button light icon";
    swap.innerHTML = '<svg aria-hidden="true"><use href="#icon-table"/></svg>';
    const label = () => { swap.setAttribute("aria-label", `Show ${title} as a table`); swap.setAttribute("aria-pressed", String(!view.hidden)); };
    swap.addEventListener("click", () => {
      view.hidden = !view.hidden;
      figure.toggleAttribute("data-table", !view.hidden);
      label();
      if (view.hidden) draw(figure, true);
    });
    label();
    caption.append(swap);

    const pointAt = (event) => {
      const { list, chart, svg } = figure.spots ?? {};
      if (!list) return;
      if (chart.show) return figure.point(list.findIndex((spot) => spot.node === event.target));
      const box = svg.getBoundingClientRect();
      const x = event.clientX - box.left, y = event.clientY - box.top;
      figure.point(list.findIndex((spot) => (chart.down ? y >= spot.top && y < spot.bottom : x >= spot.from && x < spot.to)));
    };
    let index = -1;
    plot.addEventListener("pointermove", pointAt);
    plot.addEventListener("pointerdown", pointAt);
    plot.addEventListener("pointerleave", (event) => { if (event.pointerType === "mouse") figure.point?.(-1); });
    plot.addEventListener("blur", () => { index = -1; figure.point?.(-1); });
    plot.addEventListener("keydown", (event) => {
      const many = figure.spots?.list.length;
      const to = { ArrowRight: index + 1, ArrowDown: index + 1, ArrowLeft: index - 1, ArrowUp: index - 1, Home: 0, End: many - 1 }[event.key];
      if (event.key === "Escape") return figure.point?.(-1);
      if (to === undefined || !many) return;
      event.preventDefault();
      index = Math.max(0, Math.min(many - 1, to));
      figure.point(index, true);
    });

    // Draw once it is in sight, so the drawing is seen; after that, again whenever its size or its table changes
    new IntersectionObserver(([entry], watcher) => {
      if (!entry.isIntersecting) return;
      watcher.disconnect();
      draw(figure, true);
      let width = plot.clientWidth;
      new ResizeObserver(() => { if (plot.clientWidth && plot.clientWidth !== width) { width = plot.clientWidth; draw(figure); } }).observe(plot);
      new MutationObserver(() => draw(figure, true)).observe(table, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ["data-value", "data-mark"] });
      document.fonts?.ready.then(() => draw(figure));
    }, { threshold: 0.3 }).observe(plot);
    addEventListener("beforeprint", () => draw(figure)); // also those nobody has scrolled to yet
  }
  document.querySelectorAll(".chart[data-chart]").forEach(set);
})();
