// Charts, drawn from the table inside them. Load after icons.js. No library.
//   <figure class="chart" data-chart="columns">    columns, rows, line or donut
//     <figcaption><h4>Loans each month</h4><p>2026</p></figcaption>
//     <table class="table">…</table>               first column: names. Every other column: one series, its name in the header
//   </figure>
// A cell shows its own text; data-value on it gives the number when the text is not plain. data-unit on the figure
// ("tools") is used in totals. data-mark on one row (columns and rows) keeps it black and turns the others grey.
// Up to 3 series, or 4 parts in a donut. Change the table and the chart redraws; drawChart(figure) does it by hand.
// The ink carries the numbers: columns and rows are strokes of a brush that runs dry at the value, and a line
// swells as its value grows. Every end, level and centre sits exactly on the number.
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
  const outline = (upper, lower) => `M${upper.join("L")}L${lower.reverse().join("L")}Z`;

  // The same seed always gives the same hand
  const hand = (seed) => (n) => { const some = Math.sin((n + seed * 7.3) * 12.9898) * 43758.5453; return some - Math.floor(some); };

  // A stroke of a flat brush, painted upwards. It runs dry on the way: hairs part, and the longest one ends at the value
  function upright(x, w, bottom, long, seed) {
    const some = hand(seed), dry = Math.min(1, long / 60), top = bottom - long, hairs = Math.max(3, Math.round(w / 4.5)), wide = w / hairs;
    const lead = Math.floor(some(1) * hairs), d = [];
    const side = (at, n) => (Math.sin(at / 19 + n + seed * 2.3) * 0.55 + Math.sin(at / 7 + n * 3 + seed) * 0.3) * dry;
    const many = Math.max(2, Math.round(long / 6)), low = Math.min(long * 0.5, 9 * dry);
    for (let i = 0; i <= many; i++) { const at = ((long - low) * i) / many; d.push(`${(x + side(at, 0)).toFixed(2)} ${(bottom - at).toFixed(2)}`); }
    let path = `M${d.join("L")}`;
    for (let k = 0; k < hairs; k++) {
      const from = x + k * wide, y = top + (k === lead ? 0 : (0.8 + some(k + 10) * 3.6) * dry), soft = 2 * dry;
      if (k) path += `L${from.toFixed(2)} ${(y + (1.6 + some(k + 20) * 2.6) * dry).toFixed(2)}`;
      path += `L${(from + 0.3).toFixed(2)} ${(y + soft).toFixed(2)}Q${(from + wide / 2).toFixed(2)} ${(y - soft).toFixed(2)} ${(from + wide - 0.3).toFixed(2)} ${(y + soft).toFixed(2)}`;
    }
    for (let i = many; i >= 0; i--) { const at = ((long - low) * i) / many; path += `L${(x + w + side(at, 5)).toFixed(2)} ${(bottom - at).toFixed(2)}`; }
    path += "Z";
    // Where the paper shows through
    if (long > 24) for (let k = 1; k < hairs; k++) {
      if (some(k + 30) < 0.35) continue;
      const at = x + k * wide + (some(k + 40) - 0.5), high = top + (9 + some(k + 50) * 14) * dry, deep = high + long * (0.12 + some(k + 60) * 0.3), half = 0.35 + some(k + 70) * 0.4;
      path += `M${at.toFixed(2)} ${high.toFixed(2)}Q${(at + half * 2).toFixed(2)} ${(high + (deep - high) * 0.3).toFixed(2)} ${at.toFixed(2)} ${deep.toFixed(2)}Q${(at - half * 2).toFixed(2)} ${(high + (deep - high) * 0.3).toFixed(2)} ${at.toFixed(2)} ${high.toFixed(2)}Z`;
    }
    return path;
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
    let path = outline(upper, lower);
    // The brush runs dry towards its end, so the paper shows through
    const some = hand(seed + 3);
    if (long > 40) for (let k = 0; k < 3; k++) {
      const y = middle + (k - 1) * thick * 0.24 + some(k) - 0.5, to = x + long - tail * (0.7 + some(k + 5) * 0.6), from = to - long * (0.15 + some(k + 10) * 0.25), half = 0.4 + some(k + 15) * 0.4, m = from + (to - from) * 0.7;
      path += `M${from.toFixed(2)} ${y.toFixed(2)}Q${m.toFixed(2)} ${(y - half * 2).toFixed(2)} ${to.toFixed(2)} ${y.toFixed(2)}Q${m.toFixed(2)} ${(y + half * 2).toFixed(2)} ${from.toFixed(2)} ${y.toFixed(2)}Z`;
    }
    return path;
  }

  // The same stroke bent round a ring, between two angles
  function bent(c, r, thick, from, to, seed) {
    const outer = [], inner = [], many = Math.max(4, Math.round((to - from) * r / 5)), some = hand(seed + 5);
    const at = (angle, far) => `${(c + far * Math.sin(angle)).toFixed(2)} ${(c - far * Math.cos(angle)).toFixed(2)}`;
    for (let i = 0; i <= many; i++) {
      const angle = from + ((to - from) * i) / many, along = angle * r, end = Math.min(1, Math.min(i, many - i) / 2);
      outer.push(at(angle, r + thick / 2 - 1.5 * (1 - end) + (Math.sin(along / 17 + seed * 2.3) * 0.5 + Math.sin(along / 6 + seed) * 0.35) * end));
      inner.push(at(angle, r - thick / 2 + 1.5 * (1 - end) + (Math.sin(along / 13 + seed * 1.7) * 0.5 + Math.sin(along / 5 + seed) * 0.35) * end));
    }
    let path = outline(outer, inner);
    const long = to - from;
    if (long > 0.7) for (let k = 0; k < 4; k++) {
      const far = r + (k - 1.5) * thick * 0.2 + some(k) - 0.5, last = to - (0.03 + some(k + 5) * 0.1), first = last - long * (0.12 + some(k + 10) * 0.22), half = 0.5 + some(k + 15) * 0.5, up = [], down = [];
      for (let i = 0; i <= 16; i++) { const t = i / 16, fat = half * Math.sin(Math.PI * t ** 1.6); up.push(at(first + (last - first) * t, far + fat)); down.push(at(first + (last - first) * t, far - fat)); }
      path += outline(up, down);
    }
    return path;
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
        const spot = make("g", { class: "spot" });
        row.values.forEach((value, s) => {
          const h = bottom - y(value);
          if (h > 0) spot.append(make("path", { d: upright(middle - group / 2 + s * (bar + 2), bar, bottom, h, i * 3 + s), class: `fill grows tone-${marks && !row.marked ? 2 : s + 1}` }));
        });
        svg.append(spot);
        if (i % every === 0) svg.append(make("text", { x: middle, y: H - 6, class: "axis", "text-anchor": "middle" }, row.name));
        // One number only: the marked column, or the highest
        if (names.length === 1 && !said && (marks ? row.marked : row.values[0] === best)) {
          said = true;
          svg.append(make("text", { x: middle, y: y(row.values[0]) - 9, class: "value", "text-anchor": "middle" }, row.texts[0]));
        }
        return { node: spot, from: left + band * i, to: left + band * (i + 1), x: middle, y: y(Math.max(...row.values)), row };
      });
      return { svg, spots, across: true };
    },

    stacked(plot, { names, rows }, W, H) {
      const svg = drawing(W, H);
      const totals = rows.map((row) => row.values.reduce((sum, v) => sum + v, 0));
      const ticks = steps(Math.max(...totals));
      const left = Math.max(...ticks.map((tick) => widthOf(short(tick), plot))) + 10;
      const top = 26, bottom = H - 26;
      const y = (value) => bottom - ((bottom - top) * value) / ticks.at(-1);
      for (const tick of ticks) {
        svg.append(make("path", { d: `M${left} ${Math.round(y(tick)) + 0.5}H${W}`, class: tick ? "grid" : "base" }));
        svg.append(make("text", { x: left - 10, y: y(tick), class: "axis", "text-anchor": "end", dy: "0.35em" }, short(tick)));
      }
      const band = (W - left) / rows.length;
      const bar = Math.min(28, band * 0.6);
      const every = Math.ceil((Math.max(...rows.map((row) => widthOf(row.name, plot))) + 8) / band);
      const best = Math.max(...totals);
      const marks = rows.some((row) => row.marked);
      let said = false;
      const spots = rows.map((row, i) => {
        const middle = left + band * (i + 0.5);
        const spot = make("g", { class: "spot" });
        let acc = 0;
        row.values.forEach((value, s) => {
          if (value <= 0) return;
          const yBot = y(acc) - (s > 0 ? 1.5 : 0);
          acc += value;
          const h = Math.max(2, yBot - y(acc));
          spot.append(make("path", { d: upright(middle - bar / 2, bar, yBot, h, i * 3 + s), class: `fill grows tone-${Math.min(4, s + 1)}` }));
        });
        svg.append(spot);
        if (i % every === 0) svg.append(make("text", { x: middle, y: H - 6, class: "axis", "text-anchor": "middle" }, row.name));
        if (!said && (marks ? row.marked : totals[i] === best)) {
          said = true;
          svg.append(make("text", { x: middle, y: y(totals[i]) - 9, class: "value", "text-anchor": "middle" }, short(totals[i])));
        }
        return { node: spot, from: left + band * i, to: left + band * (i + 1), x: middle, y: y(totals[i]), row };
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
      let angle = 0;
      const spots = [];
      rows.forEach((row, i) => {
        const sweep = (row.values[0] / total) * Math.PI * 2;
        if (!sweep) return;
        const start = angle + gap / 2, end = Math.max(start + 0.01, angle + Math.min(sweep, Math.PI * 1.9999) - gap / 2);
        const arc = make("path", { d: bent(c, r, thick, start, end, i), class: `arc fill spot tone-${Math.min(4, i + 1)}` });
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
    svg.querySelectorAll(".grows").forEach((node, i) => play(node, [{ clipPath: "inset(100% -2px 0 -2px)" }, { clipPath: "inset(-2px -2px 0 -2px)" }], { delay: i * 45, duration: 560, easing: "cubic-bezier(0.5, 0, 0.2, 1)" }));
    svg.querySelectorAll(".reaches").forEach((node, i) => play(node, [{ clipPath: "inset(-2px 100% -2px 0)" }, { clipPath: "inset(-2px 0 -2px 0)" }], { delay: i * 90, duration: 620, easing: "cubic-bezier(0.5, 0, 0.2, 1)" }));
    svg.querySelectorAll(".draws").forEach((node) => play(node, [{ clipPath: "inset(-4px 100% -4px 0)" }, { clipPath: "inset(-4px 0 -4px 0)" }], { duration: 900, easing: "cubic-bezier(0.5, 0, 0.2, 1)" }));
    svg.querySelectorAll(".lands").forEach((node) => play(node, [{ scale: 0 }, { scale: 1 }], { delay: 820, duration: 200 }));
    // One brush goes round the ring, and what it has passed shows
    if (svg.querySelector(".arc")) {
      const size = svg.width.baseVal.value, id = `ring-${++ids}`, mask = make("mask", { id, maskUnits: "userSpaceOnUse", x: -9, y: -9, width: size + 18, height: size + 18 });
      const pen = make("circle", { cx: size / 2, cy: size / 2, r: size * 0.42, fill: "none", stroke: "white", "stroke-width": size * 0.3, pathLength: 1, transform: `rotate(-90 ${size / 2} ${size / 2})` });
      const ring = make("g", { mask: `url(#${id})` });
      mask.append(pen);
      ring.append(...svg.querySelectorAll(".arc"));
      svg.append(mask, ring);
      play(pen, [{ strokeDasharray: "0 1.1" }, { strokeDasharray: "1.1 0" }], { duration: 900, easing: "cubic-bezier(0.5, 0, 0.2, 1)" }).finished.then(() => { ring.removeAttribute("mask"); mask.remove(); }, () => {});
    }
  }

  const queue = [];
  function inTurn(job) {
    if (queue.push(job) > 1) return;
    requestAnimationFrame(function next() { queue[0](); queue.shift(); if (queue.length) requestAnimationFrame(next); });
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

    // Draw once it is in sight, one chart in a frame, so the drawing is seen and the scroll is not held up; after that, again whenever its size or its table changes
    new IntersectionObserver((news, watcher) => { const entry = news.at(-1);
      if (!entry.isIntersecting) return;
      watcher.disconnect();
      inTurn(() => {
        draw(figure, true);
        let width = plot.clientWidth;
        new ResizeObserver(() => { if (plot.clientWidth && plot.clientWidth !== width) { width = plot.clientWidth; draw(figure); } }).observe(plot);
        new MutationObserver(() => draw(figure, true)).observe(table, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ["data-value", "data-mark"] });
        if (document.fonts && document.fonts.status !== "loaded") document.fonts.ready.then(() => draw(figure));
      });
    }, { threshold: 0.3 }).observe(plot);
    addEventListener("beforeprint", () => draw(figure)); // also those nobody has scrolled to yet
  }
  window.inkReady(".chart[data-chart]", set);

  /* ---------- Inline sparklines (.spark[data-spark]) ---------- */

  function spark(el) {
    const values = (el.dataset.spark || "").split(",").map(Number).filter(Number.isFinite);
    if (values.length < 2) return;
    const W = Number(el.dataset.width) || 72, H = Number(el.dataset.height) || 22, pad = 3.5;
    const min = Math.min(...values), max = Math.max(...values), span = max - min || 1;
    const pts = values.map((v, i) => [
      pad + ((W - pad * 2) * i) / (values.length - 1),
      H - pad - ((H - pad * 2) * (v - min)) / span,
      0.15 + ((v - min) / span) * 0.45,
    ]);
    const dots = curve(pts);
    const svg = make("svg", { width: W, height: H, viewBox: `0 0 ${W} ${H}`, "aria-hidden": "true" });
    svg.append(
      make("path", { d: ribbon(dots), class: "spark-ink" }),
      make("circle", { cx: pts.at(-1)[0].toFixed(1), cy: pts.at(-1)[1].toFixed(1), r: 2.5, class: "spark-end" }),
    );
    el.prepend(svg);
  }
  window.inkReady(".spark[data-spark]", spark);
})();
