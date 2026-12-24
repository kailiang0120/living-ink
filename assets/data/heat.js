// Activity heatmap: every day is a drop of ink, and the more happened the larger the drop. Load after tips.js.
//   <figure class="heat" data-to="2026-12-23" data-unit="loan loans">
//     <figcaption><h4>Loans each day</h4></figcaption>
//     <script type="application/json">{ "2026-12-21": 4, "2026-12-22": 9 }</script>
//   </figure>
//   data-to is the last day (today when left out), data-from the first (a year before), data-week="sun" to start weeks on Sunday,
//   data-top the number that fills a drop (the busiest day when left out). A day that is not named had none.
//   heat.show({ "2026-12-22": 9 })      with new numbers
//   heat.addEventListener("pick", ({ detail }) => …)      detail.date and .count, when people press a day. Add data-pick to allow it
// data-form draws the same numbers another way:
//   "strokes"   one brush stroke for each month, thick on busy days
//   "ring"      the year as a ring of ink. Point at a month and the middle says its number; pick gives detail.month
//   "hours"     when in the week: { "mon": { "9": 4, "10": 12 }, "sun": null }, null for a closed day. data-hours="8-20"; pick gives detail.day and .hour
// It never scrolls sideways: a narrow one shows the newest weeks, with buttons to go back.
(() => {
  const make = (tag, className = "", text = "") => { const one = document.createElement(tag); if (className) one.className = className; one.textContent = text; return one; };
  const icon = (name) => `<svg class="glyph" aria-hidden="true"><use href="#icon-${name}"/></svg>`;
  // Days are words like 2026-12-07, counted in UTC, so no time zone can move one
  const dayOf = (date) => new Date(`${date}T00:00:00Z`);
  const add = (date, n) => { const day = dayOf(date); day.setUTCDate(day.getUTCDate() + n); return day.toISOString().slice(0, 10); };
  const between = (a, b) => Math.round((dayOf(b) - dayOf(a)) / 864e5);
  const lang = document.documentElement.lang === "en" ? "en-GB" : document.documentElement.lang || undefined;
  // Making a formatter takes far longer than using it, and a year has hundreds of labels, so each is made once
  const formats = new Map(), whole = new Intl.NumberFormat("en-US");
  const say = (date, how) => { const key = JSON.stringify(how); if (!formats.has(key)) formats.set(key, new Intl.DateTimeFormat(lang, { timeZone: "UTC", ...how })); return formats.get(key).format(dayOf(date)); };
  const long = (date) => say(date, { weekday: "short", day: "numeric", month: "short", year: "numeric" });
  const some = (n) => { const x = Math.sin(n * 12.9898) * 43758.5453; return x - Math.floor(x); };
  const CELL = 14, SIDE = 34;

  function set(box) {
    const data = box.querySelector('script[type="application/json"]'), first = box.dataset.week === "sun" ? 0 : 1;
    const [one, many = one] = (box.dataset.unit ?? "event events").split(" "), able = box.hasAttribute("data-pick");
    const to = box.dataset.to ?? new Intl.DateTimeFormat("en-CA").format(new Date()), from = box.dataset.from ?? add(to, -364);
    const start = add(from, -((dayOf(from).getUTCDay() - first + 7) % 7)), weeks = Math.floor(between(start, to) / 7) + 1;
    const count = (n) => `${n ? whole.format(n) : "No"} ${n === 1 ? one : many}`;
    let numbers = JSON.parse(data?.textContent || "{}"), shown = 0, last = weeks, cursor = to;

    const head = make("div", "heat-head"), sum = make("p", "quiet"), moves = make("div", "actions"), grid = make("div", "heat-grid"), foot = make("div", "heat-foot");
    sum.setAttribute("role", "status");
    for (const [by, name, label] of [[-1, "chevron-left", "Earlier"], [1, "chevron-right", "Later"]]) { const button = make("button", "button light icon"); button.type = "button"; button.dataset.go = by; button.innerHTML = icon(name); button.setAttribute("aria-label", label); moves.append(button); }
    head.append(box.querySelector("figcaption") ?? make("span"), moves);
    grid.setAttribute("role", "grid");
    grid.setAttribute("aria-label", `${box.querySelector("figcaption :is(h2, h3, h4, h5)")?.textContent ?? "Activity"}, one square for each day`);
    foot.innerHTML = '<span class="heat-key" aria-hidden="true">Fewer<i style="--n: 0"></i><i style="--n: 0.25"></i><i style="--n: 0.55"></i><i style="--n: 1"></i>More</span>';
    foot.prepend(sum);
    box.append(head, grid, foot);

    const cellOf = (date) => grid.querySelector(`[data-date="${date}"]`);
    function draw() {
      const top = Number(box.dataset.top) || Math.max(1, ...Object.entries(numbers).filter(([date]) => date >= from && date <= to).map(([, n]) => n));
      const begin = last - shown, months = make("div", "heat-months"), rows = [months];
      grid.style.setProperty("--weeks", shown);
      months.setAttribute("aria-hidden", "true");
      for (let w = begin, before = "", at = -9; w < last; w++) {
        const day = add(start, w * 7 + 6), month = day.slice(0, 7);
        if (month !== before && Number(day.slice(8)) <= 7 && w - at > 2 && w < last - 1) { const name = make("span", "", say(day, { month: "short" })); name.style.gridColumn = w - begin + 2; months.append(name); at = w; }
        before = month;
      }
      for (let d = 0; d < 7; d++) {
        const row = make("div", "heat-row"), name = make("span", "heat-day");
        row.setAttribute("role", "row");
        name.setAttribute("role", "rowheader");
        name.innerHTML = `<span class="visually-hidden">${say(add(start, d), { weekday: "long" })}</span>${d % 2 ? "" : `<span aria-hidden="true">${say(add(start, d), { weekday: "short" })}</span>`}`;
        row.append(name);
        for (let w = begin; w < last; w++) {
          const date = add(start, w * 7 + d), cell = make("span", "heat-cell"), n = numbers[date] ?? 0;
          cell.setAttribute("role", "gridcell");
          if (date < from || date > to) { cell.setAttribute("aria-hidden", "true"); row.append(cell); continue; }
          cell.dataset.date = date;
          cell.tabIndex = -1;
          cell.dataset.tip = `${count(n)}, ${long(date)}`;
          cell.setAttribute("aria-label", cell.dataset.tip);
          if (date === to) cell.setAttribute("aria-current", "date");
          if (n) {
            // The area of a drop is its number, so twice as many is twice as much ink. No two are quite as round
            const drop = make("i"), s = w * 7 + d, r = (k) => Math.round(42 + some(s + k) * 16);
            if (w >= last - 8) drop.dataset.new = "";
            drop.style.cssText = `--n: ${Math.min(1, n / top).toFixed(3)}; --late: ${w < last - 8 ? 0 : 380 + (w - last + 8) * 45 + Math.round(some(s) * 90)}ms; border-radius: ${r(1)}% ${r(2)}% ${r(3)}% ${r(4)}% / ${r(5)}% ${r(6)}% ${r(7)}% ${r(8)}%`;
            cell.append(drop);
          }
          row.append(cell);
        }
        rows.push(row);
      }
      grid.replaceChildren(...rows);
      const left = [from, add(start, begin * 7)].sort()[1], right = [to, add(start, last * 7 - 1)].sort()[0];
      const seen = Object.entries(numbers).filter(([date]) => date >= left && date <= right), all = seen.reduce((total, [, n]) => total + n, 0), best = seen.sort((a, b) => b[1] - a[1])[0];
      sum.textContent = `${count(all)} since ${say(left, { day: "numeric", month: "short", year: "numeric" })}.${best?.[1] ? ` Busiest: ${say(best[0], { weekday: "long", day: "numeric", month: "short" })}, ${whole.format(best[1])}.` : ""}`;
      moves.hidden = shown >= weeks;
      moves.firstChild.disabled = begin <= 0;
      moves.lastChild.disabled = last >= weeks;
      if (!cellOf(cursor)) cursor = right;
      cellOf(cursor).tabIndex = 0;
    }
    moves.addEventListener("click", (event) => { const by = Number(event.target.closest("[data-go]")?.dataset.go); if (!by) return; last = Math.max(shown, Math.min(weeks, last + by * Math.max(1, shown - 2))); draw(); });
    grid.addEventListener("keydown", (event) => {
      const day = (dayOf(cursor).getUTCDay() - first + 7) % 7, by = { ArrowLeft: -7, ArrowRight: 7, ArrowUp: day ? -1 : 0, ArrowDown: day < 6 ? 1 : 0, Home: between(cursor, from), End: between(cursor, to) }[event.key];
      if (event.key === "Enter" || event.key === " ") { event.preventDefault(); return pick(cursor); }
      if (by === undefined) return;
      event.preventDefault();
      const next = add(cursor, by);
      if (next < from || next > to) return;
      cellOf(cursor).tabIndex = -1;
      cursor = next;
      const week = Math.floor(between(start, cursor) / 7);
      if (week < last - shown) { last = week + shown; draw(); } else if (week >= last) { last = week + 1; draw(); }
      cellOf(cursor).tabIndex = 0;
      cellOf(cursor).focus({ preventScroll: true });
    });
    const pick = (date) => { if (able) box.dispatchEvent(new CustomEvent("pick", { detail: { date, count: numbers[date] ?? 0 } })); };
    grid.addEventListener("click", (event) => { const cell = event.target.closest("[data-date]"); if (!cell) return; if (cellOf(cursor)) cellOf(cursor).tabIndex = -1; cursor = cell.dataset.date; cell.tabIndex = 0; pick(cursor); });
    box.show = (next) => { numbers = next; draw(); };
    new ResizeObserver(() => requestAnimationFrame(() => {
      const fits = Math.max(4, Math.min(weeks, Math.floor((box.clientWidth - SIDE) / CELL)));
      if (!box.clientWidth || fits === shown) return;
      shown = fits;
      last = Math.max(shown, Math.min(weeks, last));
      draw();
    })).observe(box);
    // The year is wiped in and its last weeks land drop by drop, once, when they are first seen. A year of drops that each
    // move by themselves is more than a phone can follow
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    box.toggleAttribute("data-waiting", true);
    new IntersectionObserver((news, watch) => { const { isIntersecting } = news.at(-1); if (!isIntersecting) return; watch.disconnect(); box.removeAttribute("data-waiting"); box.toggleAttribute("data-landing", true); setTimeout(() => box.removeAttribute("data-landing"), 1400); }, { threshold: 0.4 }).observe(grid);
  }
  /* ---------- Strokes, hours and ring: the same numbers, drawn with a brush ---------- */

  const NS = "http://www.w3.org/2000/svg", calm = matchMedia("(prefers-reduced-motion: reduce)");
  const svg = (name, view, html) => { const one = document.createElementNS(NS, "svg"); one.setAttribute("class", name); one.setAttribute("viewBox", view); one.setAttribute("aria-hidden", "true"); one.innerHTML = html; return one; };
  const through = (dots) => dots.slice(1).map(([x, y], i) => { const [a, b] = dots[i], m = (a + x) / 2; return `C${m.toFixed(1)} ${b.toFixed(2)} ${m.toFixed(1)} ${y.toFixed(2)} ${x.toFixed(1)} ${y.toFixed(2)}`; }).join("");
  const key = '<span class="heat-key" aria-hidden="true">Fewer<svg viewBox="0 0 48 12"><path d="M0 5.6C16 5.2 30 2.2 45 .8Q48.6 6 45 11.2C30 9.8 16 6.6 0 6.2Z"/></svg>More</span>';
  // Drawn once, when it is first seen
  function arrive(box, time) {
    if (calm.matches) return;
    box.toggleAttribute("data-waiting", true);
    new IntersectionObserver((news, watch) => { const { isIntersecting } = news.at(-1); if (!isIntersecting) return; watch.disconnect(); box.removeAttribute("data-waiting"); box.toggleAttribute("data-landing", true); setTimeout(() => box.removeAttribute("data-landing"), time); }, { threshold: 0.2 }).observe(box);
  }
  function frame(box) {
    const head = make("div", "heat-head"), body = make("div"), foot = make("div", "heat-foot"), sum = make("p", "quiet");
    sum.setAttribute("role", "status");
    head.append(box.querySelector("figcaption") ?? make("span"));
    foot.innerHTML = key;
    foot.prepend(sum);
    body.setAttribute("role", "grid");
    body.setAttribute("aria-label", box.querySelector("figcaption :is(h2, h3, h4, h5)")?.textContent ?? "Activity");
    box.append(head, body, foot);
    return { body, sum };
  }
  // Arrow keys go from cell to cell, and one cell at a time is in the Tab order
  function walk(body, rows, press) {
    let at = null;
    const all = () => rows().flat().filter(Boolean);
    const go = (cell, focus) => { if (!cell) return; if (at) at.tabIndex = -1; at = cell; at.tabIndex = 0; if (focus) at.focus({ preventScroll: true }); };
    body.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") { event.preventDefault(); return press(at); }
      const lines = rows(), r = lines.findIndex((line) => line.includes(at)), c = lines[r]?.indexOf(at);
      if (r < 0) return;
      const near = (line) => line && (line[c] ?? [...line].reverse().find(Boolean));
      const next = { ArrowLeft: () => lines[r].slice(0, c).reverse().find(Boolean), ArrowRight: () => lines[r].slice(c + 1).find(Boolean), ArrowUp: () => lines.slice(0, r).reverse().map(near).find(Boolean), ArrowDown: () => lines.slice(r + 1).map(near).find(Boolean), Home: () => all()[0], End: () => all().at(-1) }[event.key];
      if (!next) return;
      event.preventDefault();
      go(next(), true);
    });
    body.addEventListener("click", (event) => { const cell = event.target.closest("[role=gridcell]"); if (cell && all().includes(cell)) { go(cell); press(cell); } });
    return go;
  }
  const units = (box) => { const [one, many = one] = (box.dataset.unit ?? "event events").split(" "); return (n) => `${n ? whole.format(n) : "No"} ${n === 1 ? one : many}`; };

  // One stroke for each row, pressed harder where more happened. rows: [{ name, long, off, cells: [{ n, tip, detail } or null] }]
  function strokes(box, read) {
    const { body, sum } = frame(box), able = box.hasAttribute("data-pick");
    let cells = [];
    body.className = "heat-lines";
    const go = walk(body, () => cells, (cell) => { if (able && cell) box.dispatchEvent(new CustomEvent("pick", { detail: cell.detail })); });
    box.show = (numbers) => {
      const { rows, names, words } = read(numbers), flat = rows.flatMap((row) => row.cells.filter(Boolean)), wide = rows[0].cells.length;
      const top = Number(box.dataset.top) || Math.max(1, ...flat.map((one) => one.n)), best = flat.reduce((a, b) => (b.n > (a?.n ?? 0) ? b : a), null);
      body.style.setProperty("--cells", wide);
      const dab = wide > 20 ? 4 : 1; // how far the marker goes past its cell
      body.style.setProperty("--dab", dab / 10);
      const heads = make("div", "heat-names");
      heads.setAttribute("aria-hidden", "true");
      for (const [at, text] of names) { const one = make("span", "", text); one.style.gridColumn = at + 2; heads.append(one); }
      cells = rows.map(() => []);
      body.replaceChildren(heads, ...rows.map(({ name, long, off, cells: line }, r) => {
        const row = make("div", "heat-line"), title = make("span", "heat-day"), total = make("span", "heat-total", off ? "" : line.reduce((all, one) => all + (one?.n ?? 0), 0).toLocaleString("en-US"));
        row.setAttribute("role", "row");
        row.style.setProperty("--late", `${r * 45}ms`);
        title.setAttribute("role", "rowheader");
        title.setAttribute("aria-label", long);
        title.textContent = name;
        total.setAttribute("role", "gridcell");
        total.setAttribute("aria-label", off ? off : `${long}: ${words(line.reduce((all, one) => all + (one?.n ?? 0), 0))} in all`);
        row.append(title);
        if (off) { const closed = make("span", "heat-off", off); closed.setAttribute("role", "gridcell"); row.append(closed, total); return row; }
        const up = [], low = [];
        line.forEach((one, c) => {
          const cell = make("span", "heat-spot");
          cells[r].push(one ? cell : null);
          row.append(cell);
          if (!one) { cell.setAttribute("aria-hidden", "true"); return; }
          cell.setAttribute("role", "gridcell");
          cell.tabIndex = -1;
          cell.dataset.tip = one.tip;
          cell.setAttribute("aria-label", one.tip);
          cell.detail = { ...one.detail, count: one.n };
          if (one.now) cell.setAttribute("aria-current", "date");
          if (one === best) cell.toggleAttribute("data-best", true);
          const x = c * 10 + 5, h = 0.6 + Math.min(1, one.n / top) * 11, off = (some(r * 40 + c) - 0.5) * 0.7;
          if (!up.length) { up.push([x - 5, 14]); low.push([x - 5, 14.4]); }
          up.push([x, 14 - h * 1.04 + off]);
          low.push([x, 14 + h * 0.96 + off]);
        });
        if (up.length) {
          const end = up.at(-1)[0] + 5, bx = line.indexOf(best);
          up.push([end, 14]);
          low.push([end, 14.3]);
          const d = `M${up[0].join(" ")}${through(up)}L${low.at(-1).join(" ")}${through([...low].reverse())}Z`;
          const ink = svg("heat-ink", `0 0 ${wide * 10} 28`, `<path d="${d}"/>${bx < 0 ? "" : `<svg x="${bx * 10 - dab}" width="${10 + dab * 2}" height="28" viewBox="${bx * 10 - dab} 0 ${10 + dab * 2} 28" preserveAspectRatio="none"><path class="heat-over" d="${d}"/></svg>`}`);
          ink.setAttribute("preserveAspectRatio", "none");
          row.append(ink);
        }
        row.append(total);
        return row;
      }));
      const all = flat.reduce((total, one) => total + one.n, 0);
      sum.textContent = `${words(all)}.${best ? ` Busiest: ${best.said}, ${whole.format(best.n)}.` : ""}`;
      go(flat.length ? cells.flat().filter(Boolean).at(box.dataset.form === "hours" ? 0 : -1) : null);
    };
    arrive(box, 1600);
  }
  // Twelve whole months, the last one up to data-to
  const range = (box) => { const to = box.dataset.to ?? new Intl.DateTimeFormat("en-CA").format(new Date()), day = dayOf(`${to.slice(0, 7)}-01`); day.setUTCMonth(day.getUTCMonth() - 11); return { to, from: box.dataset.from ?? day.toISOString().slice(0, 10) }; };
  function monthsOf({ from, to }) { const found = []; for (const day = dayOf(`${from.slice(0, 7)}-01`); day.toISOString().slice(0, 10) <= to; day.setUTCMonth(day.getUTCMonth() + 1)) found.push(day.toISOString().slice(0, 7)); return found; }

  const forms = {
    strokes: (box) => strokes(box, (numbers) => {
      const words = units(box), { from, to } = range(box), months = monthsOf({ from, to }), years = new Set(months.map((one) => one.slice(0, 4))).size > 1;
      return { words, names: [1, 8, 15, 22, 29].map((day) => [day - 1, String(day)]), rows: months.map((month) => ({
        name: say(`${month}-01`, { month: "short" }), long: say(`${month}-01`, { month: "long", ...(years && { year: "numeric" }) }),
        cells: Array.from({ length: 31 }, (_, i) => {
          const date = `${month}-${String(i + 1).padStart(2, "0")}`;
          if (date < from || date > to || add(`${month}-01`, i).slice(0, 7) !== month) return null;
          const n = numbers[date] ?? 0;
          return { n, now: date === to, detail: { date }, tip: `${words(n)}, ${long(date)}`, said: say(date, { weekday: "long", day: "numeric", month: "short" }) };
        }),
      })) };
    }),
    // { "mon": { "9": 4, "10": 12 }, …, "sun": null }     null is a day that is closed
    hours: (box) => strokes(box, (numbers) => {
      const words = units(box), [open, shut] = (box.dataset.hours ?? "8-20").split("-").map(Number), first = box.dataset.week === "sun" ? 6 : 0, days = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
      const time = (hour) => `${String(hour).padStart(2, "0")}:00`, step = shut - open > 14 ? 4 : 2;
      return { words, names: Array.from({ length: shut - open }, (_, i) => i).filter((i) => i % step === 0).map((i) => [i, time(open + i)]), rows: days.map((_, i) => (i + first) % 7).map((i) => {
        const day = days[i], date = add("2026-12-07", i), name = say(date, { weekday: "long" }); // a Monday
        return { name: say(date, { weekday: "short" }), long: name, off: numbers[day] === null ? box.dataset.closed ?? "Closed" : "", cells: Array.from({ length: shut - open }, (_, c) => {
          const hour = open + c, n = numbers[day]?.[hour] ?? 0, when = `${name} ${time(hour)} to ${time(hour + 1)}`;
          return { n, detail: { day, hour }, tip: `${words(n)}, ${when}`, said: when };
        }) };
      }) };
    }),
    // A year as one ring. Point at a month and the middle says its number
    ring: (box) => {
      const { body, sum } = frame(box), words = units(box), { from, to } = range(box), able = box.hasAttribute("data-pick"), days = between(from, to) + 1, months = monthsOf({ from, to });
      const R = 92, ROOM = 180, turn = (i) => (i / days) * Math.PI * 1.95 - Math.PI / 2 + 0.08, spot = (angle, r) => [ROOM + Math.cos(angle) * r, ROOM + Math.sin(angle) * r];
      let cells = [];
      body.className = "heat-ring";
      const go = walk(body, () => [cells], (cell) => { if (able && cell) box.dispatchEvent(new CustomEvent("pick", { detail: cell.detail })); });
      box.show = (numbers) => {
        const list = Array.from({ length: days }, (_, i) => numbers[add(from, i)] ?? 0), all = list.reduce((a, b) => a + b, 0);
        // The weight of about a week and a half around each day
        const soft = list.map((_, i) => { let total = 0, weight = 0; for (let k = -9; k <= 9; k++) if (list[i + k] !== undefined) { const w = 10 - Math.abs(k); total += list[i + k] * w; weight += w; } return total / weight; });
        const top = Number(box.dataset.top) || Math.max(...soft) || 1, out = [], inner = [], thick = (i) => 1.4 + Math.min(1, soft[i] / top) * 52;
        for (let i = 0; i < days; i += i + 3 < days || i === days - 1 ? 3 : days - 1 - i) { const w = (some(i) - 0.5) * 1.2; out.push(spot(turn(i), R + thick(i) + w)); inner.push(spot(turn(i), R - 1 - thick(i) * 0.08 + w)); }
        const round = (dots) => dots.slice(1).map((q, i) => { const p = dots[i], o = dots[i - 1] ?? p, e = dots[i + 2] ?? q; return `C${[p[0] + (q[0] - o[0]) / 6, p[1] + (q[1] - o[1]) / 6, q[0] - (e[0] - p[0]) / 6, q[1] - (e[1] - p[1]) / 6, q[0], q[1]].map((n) => n.toFixed(1)).join(" ")}`; }).join("");
        const tip = (at, r1, r2) => { const [x, y] = spot(turn(at) + (at ? 0.03 : -0.03), (r1 + r2) / 2), [ex, ey] = spot(turn(at), at ? r2 : r1); return `Q${x.toFixed(1)} ${y.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`; };
        const d = `M${out[0].map((n) => n.toFixed(1)).join(" ")}${round(out)}${tip(days - 1, R + thick(days - 1), R - 1 - thick(days - 1) * 0.08)}${round([...inner].reverse())}${tip(0, R + thick(0), R)}Z`;
        const row = make("div"), middle = make("div", "heat-middle"), figure = make("strong"), unit = make("span");
        row.setAttribute("role", "row");
        const wedge = (a, b) => { const ends = [a, (a + b) / 2, b].map((i) => spot(turn(i), 260).map((n) => n.toFixed(1)).join(" ")); return `M${ROOM} ${ROOM}L${ends.join("L")}Z`; };
        const id = `heat-${(box.heatId ??= Math.random().toString(36).slice(2, 8))}`;
        const drawn = svg("heat-ink", "0 0 360 360", `<defs><clipPath id="${id}"><path/></clipPath><mask id="${id}-pen" maskUnits="userSpaceOnUse" x="0" y="0" width="360" height="360"><circle cx="180" cy="180" r="${R + 24}" pathLength="1" transform="rotate(-92 180 180)"/></mask></defs><g class="heat-whole"><path d="${d}"/></g><path class="heat-part" clip-path="url(#${id})" d="${d}"/>`);
        drawn.style.setProperty("--pen", `url(#${id}-pen)`);
        const part = drawn.querySelector("clipPath path");
        cells = months.map((month) => {
          const a = Math.max(0, between(from, `${month}-01`)), next = dayOf(`${month}-01`);
          next.setUTCMonth(next.getUTCMonth() + 1);
          const b = Math.min(days, between(from, next.toISOString().slice(0, 10))), n = list.slice(a, b).reduce((x, y) => x + y, 0), mid = Math.min(days - 1, Math.round((a + b) / 2));
          const cell = make("span", "heat-month", say(`${month}-01`, { month: "short" })), [x, y] = spot(turn(mid), R + thick(mid) + 27);
          cell.setAttribute("role", "gridcell");
          cell.tabIndex = -1;
          cell.style.cssText = `left: ${(x / 3.6).toFixed(2)}%; top: ${(y / 3.6).toFixed(2)}%`;
          cell.setAttribute("aria-label", `${words(n)} in ${say(`${month}-01`, { month: "long", year: "numeric" })}`);
          cell.detail = { month, count: n };
          const area = document.createElementNS(NS, "path");
          area.setAttribute("class", "heat-area");
          area.setAttribute("d", wedge(a, b));
          area.addEventListener("pointerenter", () => tell(cell));
          area.addEventListener("click", () => cell.click());
          drawn.append(area);
          cell.wedge = wedge(a, b);
          for (const type of ["pointerenter", "focus"]) cell.addEventListener(type, () => tell(cell));
          return cell;
        });
        const tell = (cell) => {
          body.toggleAttribute("data-one", Boolean(cell));
          cells.forEach((one) => one.toggleAttribute("data-on", one === cell));
          if (cell) part.setAttribute("d", cell.wedge);
          const n = cell ? cell.detail.count : all;
          figure.textContent = whole.format(n);
          unit.textContent = `${words(n || 2).split(" ").slice(1).join(" ")} ${cell ? `in ${say(`${cell.detail.month}-01`, { month: "long" })}` : "in 12 months"}`;
          if (!cell && months.length !== 12) unit.textContent = words(n || 2).split(" ").slice(1).join(" ");
        };
        body.onpointerleave = () => tell(cells.find((cell) => cell === document.activeElement));
        body.onfocusout = (event) => { if (!body.contains(event.relatedTarget)) tell(null); };
        middle.setAttribute("aria-hidden", "true");
        middle.append(figure, unit);
        row.append(...cells);
        body.replaceChildren(drawn, middle, row);
        tell(null);
        const best = [...cells].sort((a, b) => b.detail.count - a.detail.count)[0].detail;
        sum.textContent = `${words(all)}.${best.count ? ` Busiest: ${say(`${best.month}-01`, { month: "long" })}, ${whole.format(best.count)}.` : ""}`;
        go(cells[0]);
      };
      arrive(box, 1500);
    },
  };

  window.inkReady(".heat", (box) => { const form = forms[box.dataset.form]; if (!form) return set(box); form(box); box.show(JSON.parse(box.querySelector('script[type="application/json"]')?.textContent || "{}")); });
})();
