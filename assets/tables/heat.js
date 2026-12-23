// Activity heatmap: every day is a drop of ink, and the more happened the larger the drop. Load after tips.js.
//   <figure class="heat" data-to="2026-12-23" data-unit="loan loans">
//     <figcaption><h4>Loans each day</h4></figcaption>
//     <script type="application/json">{ "2026-12-21": 4, "2026-12-22": 9 }</script>
//   </figure>
//   data-to is the last day (today when left out), data-from the first (a year before), data-week="sun" to start weeks on Sunday,
//   data-top the number that fills a drop (the busiest day when left out). A day that is not named had none.
//   heat.show({ "2026-12-22": 9 })      with new numbers
//   heat.addEventListener("pick", ({ detail }) => …)      detail.date and .count, when people press a day. Add data-pick to allow it
// It never scrolls sideways: a narrow one shows the newest weeks, with buttons to go back.
(() => {
  const make = (tag, className = "", text = "") => { const one = document.createElement(tag); if (className) one.className = className; one.textContent = text; return one; };
  const icon = (name) => `<svg class="glyph" aria-hidden="true"><use href="#icon-${name}"/></svg>`;
  // Days are words like 2026-12-07, counted in UTC, so no time zone can move one
  const dayOf = (date) => new Date(`${date}T00:00:00Z`);
  const add = (date, n) => { const day = dayOf(date); day.setUTCDate(day.getUTCDate() + n); return day.toISOString().slice(0, 10); };
  const between = (a, b) => Math.round((dayOf(b) - dayOf(a)) / 864e5);
  const lang = document.documentElement.lang === "en" ? "en-GB" : document.documentElement.lang || undefined;
  const say = (date, how) => dayOf(date).toLocaleDateString(lang, { timeZone: "UTC", ...how });
  const long = (date) => say(date, { weekday: "short", day: "numeric", month: "short", year: "numeric" });
  const some = (n) => { const x = Math.sin(n * 12.9898) * 43758.5453; return x - Math.floor(x); };
  const CELL = 14, SIDE = 34;

  function set(box) {
    const data = box.querySelector('script[type="application/json"]'), first = box.dataset.week === "sun" ? 0 : 1;
    const [one, many = one] = (box.dataset.unit ?? "event events").split(" "), able = box.hasAttribute("data-pick");
    const to = box.dataset.to ?? new Intl.DateTimeFormat("en-CA").format(new Date()), from = box.dataset.from ?? add(to, -364);
    const start = add(from, -((dayOf(from).getUTCDay() - first + 7) % 7)), weeks = Math.floor(between(start, to) / 7) + 1;
    const count = (n) => `${n ? n.toLocaleString("en-US") : "No"} ${n === 1 ? one : many}`;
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
            drop.style.cssText = `--n: ${Math.min(1, n / top).toFixed(3)}; --late: ${(w - begin) * 9 + Math.round(some(s) * 90)}ms; border-radius: ${r(1)}% ${r(2)}% ${r(3)}% ${r(4)}% / ${r(5)}% ${r(6)}% ${r(7)}% ${r(8)}%`;
            cell.append(drop);
          }
          row.append(cell);
        }
        rows.push(row);
      }
      grid.replaceChildren(...rows);
      const left = [from, add(start, begin * 7)].sort()[1], right = [to, add(start, last * 7 - 1)].sort()[0];
      const seen = Object.entries(numbers).filter(([date]) => date >= left && date <= right), all = seen.reduce((total, [, n]) => total + n, 0), best = seen.sort((a, b) => b[1] - a[1])[0];
      sum.textContent = `${count(all)} since ${say(left, { day: "numeric", month: "short", year: "numeric" })}.${best?.[1] ? ` Busiest: ${say(best[0], { weekday: "long", day: "numeric", month: "short" })}, ${best[1].toLocaleString("en-US")}.` : ""}`;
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
    new ResizeObserver(() => {
      const fits = Math.max(4, Math.min(weeks, Math.floor((box.clientWidth - SIDE) / CELL)));
      if (!box.clientWidth || fits === shown) return;
      shown = fits;
      last = Math.max(shown, Math.min(weeks, last));
      draw();
    }).observe(box);
    // The drops fall in once, when they are first seen
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    box.toggleAttribute("data-waiting", true);
    new IntersectionObserver(([{ isIntersecting }], watch) => { if (!isIntersecting) return; watch.disconnect(); box.removeAttribute("data-waiting"); box.toggleAttribute("data-landing", true); setTimeout(() => box.removeAttribute("data-landing"), 1400); }, { threshold: 0.4 }).observe(grid);
  }
  document.querySelectorAll(".heat").forEach(set);
})();
