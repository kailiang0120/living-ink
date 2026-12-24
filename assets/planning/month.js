// Month calendar: events are brush strokes across their days, and painting over days adds one. Load after icons.js, brush.js and fields.js.
// Drag your own event to move it, or an end to change how long it takes. From the keyboard: Shift with the arrows moves it, Ctrl Shift with
// ← → moves its end. Its card has "Change dates", so a finger can do it too.
//   <section class="month" data-month="2026-12" aria-label="Workshop bookings">
//     <ul class="month-events">
//       <li data-id="7" data-from="2026-12-07" data-to="2026-12-10" data-by="Farid Hassan">Sharpening course</li>
//     </ul>
//   </section>
//   On an event: data-to for more than one day, data-time="14:00", data-by, data-note, data-mine (full ink, and may be deleted),
//   data-tone="warn" or "danger" when its status matters more than whose it is.
//   On the calendar: data-closed="sun 2026-12-25" for days nothing starts on, data-week="sun" to start weeks on Sunday, data-read when nothing may be added.
// Your code saves things. The stroke is wet until it is answered:
//   book      detail.title, .from, .to, .saved(id), .failed("words")      remove, restore   detail.id (Undo was pressed)
//   move      detail.id, .from, .to, .saved(), .failed("words")      one of their own events was moved or made longer
//   month     detail.month, when another month is shown: load it, then box.show([{ id, title, from, to, time, by, note, mine, tone }])
(() => {
  const NS = "http://www.w3.org/2000/svg";
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const LANES = 3;
  const icon = (name) => `<svg class="glyph" aria-hidden="true"><use href="#icon-${name}"/></svg>`;
  const make = (tag, className = "", text = "") => { const one = document.createElement(tag); if (className) one.className = className; one.textContent = text; return one; };
  // Days are words like 2026-12-07, counted in UTC, so no time zone can move one
  const dayOf = (date) => new Date(`${date}T00:00:00Z`);
  const add = (date, n) => { const day = dayOf(date); day.setUTCDate(day.getUTCDate() + n); return day.toISOString().slice(0, 10); };
  const between = (a, b) => Math.round((dayOf(b) - dayOf(a)) / 864e5);
  const lang = document.documentElement.lang === "en" ? "en-GB" : document.documentElement.lang || undefined;
  const formats = new Map(); // making a formatter takes far longer than using it, so each is made once
  const say = (date, how) => { const key = JSON.stringify(how); if (!formats.has(key)) formats.set(key, new Intl.DateTimeFormat(lang, { timeZone: "UTC", ...how })); return formats.get(key).format(dayOf(date)); };
  const long = (date) => say(date, { weekday: "long", day: "numeric", month: "long" });
  const span = (from, to) => (from === to ? long(from) : `${say(from, { day: "numeric", month: from.slice(0, 7) === to.slice(0, 7) ? undefined : "short" })} to ${say(to, { day: "numeric", month: "long" })}`);
  let count = 0;

  const brush = window.brushStroke;

  function set(box) {
    const today = box.dataset.today ?? new Intl.DateTimeFormat("en-CA").format(new Date());
    const first = box.dataset.week === "sun" ? 0 : 1, able = !box.hasAttribute("data-read");
    const closed = (box.dataset.closed ?? "").toLowerCase().split(/\s+/).filter(Boolean);
    const isClosed = (date) => closed.includes(date) || closed.includes(["sun", "mon", "tue", "wed", "thu", "fri", "sat"][dayOf(date).getUTCDay()]);
    const clean = (one) => ({ ...one, id: String(one.id ?? `new-${++count}`), to: one.to && one.to > one.from ? one.to : one.from });
    let events = [...box.querySelectorAll(".month-events > li")].map((item) => clean({ ...item.dataset, title: item.textContent.trim(), mine: "mine" in item.dataset }));
    let month = box.dataset.month ?? today.slice(0, 7), start = "", weeks = 0, cursor = today.startsWith(month) ? today : `${month}-01`, anchor = null, chosen = cursor, draft = "", narrow = false;

    box.innerHTML = `<div class="month-head"><p class="month-title" aria-live="polite"></p><div class="actions"><button class="button light" type="button" data-go="0">Today</button><button class="button light icon" type="button" data-go="-1" aria-label="Previous month">${icon("chevron-left")}</button><button class="button light icon" type="button" data-go="1" aria-label="Next month">${icon("chevron-right")}</button></div></div>
      <div class="month-sheet"><div class="month-grid" role="grid"></div><ul class="month-strokes"></ul></div><div class="month-day"></div><p class="visually-hidden" role="status"></p>`;
    const title = box.querySelector(".month-title"), sheet = box.querySelector(".month-sheet"), grid = box.querySelector(".month-grid"), layer = box.querySelector(".month-strokes"), panel = box.querySelector(".month-day"), said = box.querySelector("[role=status]");
    grid.setAttribute("aria-label", box.getAttribute("aria-label") ?? "Calendar");
    layer.setAttribute("aria-label", "Events this month");
    const card = make("div", "month-card");
    card.popover = "auto";
    box.append(card);

    const on = (date) => events.filter((one) => one.from <= date && one.to >= date).sort(order);
    const order = (a, b) => a.from.localeCompare(b.from) || between(b.from, b.to) - between(a.from, a.to) || (a.time ?? "").localeCompare(b.time ?? "") || a.id.localeCompare(b.id);
    const cellOf = (date) => grid.querySelector(`[data-date="${date}"]`);
    const words = (one) => `${one.time && one.from === one.to ? `${one.time} ` : ""}${one.title}`;

    /* ---------- The page of days ---------- */

    function days(move = 0) {
      const one = `${month}-01`, shift = (dayOf(one).getUTCDay() - first + 7) % 7;
      const last = add(one, 31).startsWith(month) ? add(one, 30) : add(`${add(one, 32).slice(0, 7)}-01`, -1);
      start = add(one, -shift);
      weeks = Math.ceil((between(start, last) + 1) / 7);
      title.textContent = say(one, { month: "long", year: "numeric" });
      grid.replaceChildren();
      const names = make("div", "month-names");
      names.setAttribute("role", "row");
      for (let i = 0; i < 7; i++) { const name = make("span"); name.setAttribute("role", "columnheader"); name.innerHTML = `<span class="visually-hidden">${say(add(start, i), { weekday: "long" })}</span><span aria-hidden="true">${say(add(start, i), { weekday: "short" })}</span>`; names.append(name); }
      grid.append(names);
      for (let w = 0; w < weeks; w++) {
        const row = make("div", "month-week");
        row.setAttribute("role", "row");
        for (let i = 0; i < 7; i++) {
          const date = add(start, w * 7 + i), cell = make("div", "month-cell");
          cell.dataset.date = date;
          cell.setAttribute("role", "gridcell");
          cell.tabIndex = -1;
          cell.toggleAttribute("data-other", !date.startsWith(month));
          cell.toggleAttribute("data-closed", isClosed(date));
          if (date === today) cell.setAttribute("aria-current", "date");
          cell.append(make("span", "month-number", String(Number(date.slice(8)))));
          row.append(cell);
        }
        grid.append(row);
      }
      sheet.querySelectorAll("[data-painting]").forEach((stroke) => stroke.remove());
      if (!cellOf(cursor)) cursor = one;
      if (!cursor.startsWith(month)) cursor = one;
      chosen = cursor;
      point();
      strokes(move !== null);
      if (move && !calm.matches) sheet.animate([{ opacity: 0, translate: `${move * 24}px 0` }, { opacity: 1, translate: "0 0" }], { duration: 260, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" });
    }
    // Which days are chosen, and which one the keyboard is on
    function point() {
      const [a, b] = range();
      for (const cell of grid.querySelectorAll(".month-cell")) {
        const { date } = cell.dataset, many = on(date).length;
        cell.tabIndex = date === cursor ? 0 : -1;
        cell.setAttribute("aria-selected", String(anchor ? date >= a && date <= b : narrow && date === chosen));
        cell.setAttribute("aria-label", `${long(date)}${isClosed(date) ? ", closed" : ""}, ${many ? `${many} ${many === 1 ? "event" : "events"}` : "nothing planned"}`);
      }
    }
    const range = () => (anchor && anchor < cursor ? [anchor, cursor] : [cursor, anchor ?? cursor]);

    /* ---------- Strokes ---------- */

    // The parts of one event, week by week
    function* parts(one) {
      for (let w = 0; w < weeks; w++) {
        const monday = add(start, w * 7), sunday = add(monday, 6);
        if (one.to < monday || one.from > sunday) continue;
        const a = Math.max(0, between(monday, one.from)), b = Math.min(6, between(monday, one.to));
        yield { w, a, b, starts: one.from >= monday, ends: one.to <= sunday };
      }
    }
    let lanes = [];
    function place(node, { w, a, b, lane, starts, ends }, seed) {
      node.style.setProperty("--row", w);
      node.style.setProperty("--lane", lane);
      node.style.left = `calc(${(a / 7) * 100}% + ${starts ? 4 : 0}px)`;
      node.style.width = `calc(${((b - a + 1) / 7) * 100}% - ${(starts ? 4 : 0) + (ends ? 5 : 0)}px)`;
      const wide = node.offsetWidth, high = node.offsetHeight, svg = node.querySelector("svg");
      if (!wide) return;
      svg.setAttribute("viewBox", `0 0 ${wide} ${high}`);
      svg.firstChild.setAttribute("d", brush(wide, high, seed, starts, ends));
    }
    const seedOf = (id) => [...id].reduce((sum, letter) => (sum * 31 + letter.charCodeAt(0)) % 997, 7);
    const inked = '<svg aria-hidden="true" preserveAspectRatio="none"><path/></svg>';
    function strokes(fresh, only) {
      layer.replaceChildren();
      lanes = Array.from({ length: weeks }, () => []); // for each week, the days taken in each lane
      const shown = [], hidden = new Map();
      for (const one of [...events].sort(order)) for (const part of parts(one)) {
        const taken = lanes[part.w];
        let lane = 0;
        while (taken[lane]?.slice(part.a, part.b + 1).some(Boolean)) lane++;
        taken[lane] ??= Array(7).fill(false);
        for (let i = part.a; i <= part.b; i++) taken[lane][i] = one.id;
        shown.push({ one, part: { ...part, lane } });
      }
      const full = lanes.map((week) => Array.from({ length: 7 }, (_, i) => week.slice(LANES).some((lane) => lane[i])));
      let n = 0;
      for (const { one, part } of shown) {
        // A day with too much keeps its last line for "2 more"
        if (part.lane >= LANES || (part.lane === LANES - 1 && full[part.w].slice(part.a, part.b + 1).some(Boolean))) { for (let i = part.a; i <= part.b; i++) { const key = `${part.w} ${i}`; hidden.set(key, (hidden.get(key) ?? 0) + 1); } continue; }
        const item = make("li"), button = make("button", "month-stroke");
        button.type = "button";
        button.dataset.id = one.id;
        button.innerHTML = `${inked}<span></span>`;
        button.lastChild.textContent = words(one);
        button.setAttribute("aria-label", `${words(one)}, ${span(one.from, one.to)}${one.by ? `, ${one.by}` : ""}`);
        button.toggleAttribute("data-mine", Boolean(one.mine));
        if (one.mine && able) { button.setAttribute("aria-keyshortcuts", "Shift+ArrowLeft Shift+ArrowRight Shift+ArrowUp Shift+ArrowDown"); button.toggleAttribute("data-starts", part.starts); button.toggleAttribute("data-ends", part.ends); }
        button.toggleAttribute("data-wet", Boolean(one.wet));
        if (one.tone) button.dataset.tone = one.tone;
        if (narrow) button.tabIndex = -1;
        item.append(button);
        layer.append(item);
        place(button, part, seedOf(one.id) + part.w);
        if ((fresh || only === one.id) && !calm.matches) button.animate([{ clipPath: "inset(-2px 100% -2px 0)" }, { clipPath: "inset(-2px -2px -2px 0)" }], { duration: 240 + (part.b - part.a) * 60, delay: only ? 0 : Math.min(n++, 14) * 28, easing: "cubic-bezier(0.4, 0, 0.3, 1)", fill: "backwards" });
      }
      for (const [key, many] of hidden) {
        const [w, i] = key.split(" ").map(Number), item = make("li"), button = make("button", "month-more", `${many} more`);
        const date = add(start, w * 7 + i);
        button.type = "button";
        button.setAttribute("aria-label", `${many} more on ${long(date)}`);
        button.dataset.date = date;
        button.style.cssText = `--row: ${w}; --lane: ${LANES - 1}; left: calc(${(i / 7) * 100}% + 4px)`;
        if (narrow) button.tabIndex = -1;
        item.append(button);
        layer.append(item);
      }
      layer.setAttribute("aria-hidden", String(narrow)); // on a phone the list below the calendar says it all
      sheet.style.setProperty("--weeks", weeks);
      point();
      list();
    }

    /* ---------- One day, in words ---------- */

    function rows(date) {
      const items = make("ul", "month-list");
      for (const one of on(date)) {
        const item = make("li"), button = make("button");
        button.type = "button";
        button.dataset.id = one.id;
        const dab = make("span", "month-dab");
        dab.toggleAttribute("data-mine", Boolean(one.mine));
        if (one.tone) dab.dataset.tone = one.tone;
        const text = make("span");
        text.append(make("strong", "", words(one)), make("span", "", [one.from === one.to ? "" : span(one.from, one.to), one.by].filter(Boolean).join(", ")));
        button.append(dab, text);
        item.append(button);
        items.append(item);
      }
      return items;
    }
    function list() {
      if (!narrow) return panel.replaceChildren();
      const head = make("div", "month-day-head"), name = make("strong", "", long(chosen));
      head.append(name);
      if (able && !isClosed(chosen)) { const button = make("button", "button light", "Add"); button.type = "button"; button.addEventListener("click", () => ask(chosen, chosen, button)); head.append(button); }
      panel.replaceChildren(head, on(chosen).length ? rows(chosen) : make("p", "quiet", isClosed(chosen) ? "Closed." : "Nothing planned."));
    }

    /* ---------- The card ---------- */

    function open(near, ...content) {
      card.replaceChildren(...content);
      // After the press that asked for it has ended, or that press would close it again
      setTimeout(() => {
        if (!card.matches(":popover-open")) card.showPopover();
        const at = near.getBoundingClientRect(), gap = 6, w = card.offsetWidth, h = card.offsetHeight;
        const up = at.bottom + gap + h > innerHeight - gap && at.top - gap - h > gap;
        card.style.left = `${Math.max(gap, Math.min(at.left, innerWidth - w - gap))}px`;
        card.style.top = `${Math.max(gap, up ? at.top - gap - h : Math.min(at.bottom + gap, innerHeight - h - gap))}px`;
        (card.querySelector("input") ?? card.querySelector("button"))?.focus({ preventScroll: true });
      });
    }
    const shut = () => { if (card.matches(":popover-open")) card.hidePopover(); };

    function about(id, near) {
      const one = events.find((other) => other.id === id);
      if (!one || one.wet) return;
      const facts = make("p", "quiet", [span(one.from, one.to), one.time].filter(Boolean).join(", "));
      const content = [make("strong", "", one.title), facts];
      if (one.by) content.push(make("p", "quiet", one.by));
      if (one.note) content.push(make("p", "", one.note));
      const actions = make("div", "actions"), close = make("button", "button light", "Close");
      close.type = "button";
      close.addEventListener("click", () => { shut(); back(id); });
      actions.append(close);
      if (one.mine && able) {
        const dates = make("button", "button light", "Change dates");
        dates.type = "button";
        dates.addEventListener("click", () => redate(one, near));
        actions.append(dates);
        const button = make("button", "button light", "Delete");
        button.type = "button";
        button.addEventListener("click", () => {
          shut();
          events = events.filter((other) => other !== one);
          clearTimeout(one.timer);
          strokes();
          cellOf(cursor)?.focus({ preventScroll: true });
          box.dispatchEvent(new CustomEvent("remove", { detail: { id } }));
          window.notify?.(`${one.title} deleted.`, { action: "Undo", onAction: () => { events.push(one); strokes(false, id); box.dispatchEvent(new CustomEvent("restore", { detail: { id } })); } });
        });
        actions.append(button);
      }
      content.push(actions);
      open(near, ...content);
    }
    const back = (id) => (box.querySelector(`.month-stroke[data-id="${CSS.escape(id)}"]:not([tabindex="-1"])`) ?? cellOf(cursor))?.focus({ preventScroll: true });

    /* ---------- Painting a new one ---------- */

    let wet = [];
    function paint(from, to, tipX, moved) {
      wet.forEach((one) => one.remove());
      wet = [];
      for (const part of parts({ from, to })) {
        let lane = 0;
        while (lane < LANES - 1 && lanes[part.w][lane]?.slice(part.a, part.b + 1).some((id) => id && id !== moved?.id)) lane++;
        const stroke = make("div", "month-stroke");
        stroke.innerHTML = inked;
        if (moved) { stroke.append(make("span", "", words(moved))); if (moved.tone) stroke.dataset.tone = moved.tone; }
        stroke.toggleAttribute("data-mine", true);
        stroke.toggleAttribute("data-painting", true);
        sheet.append(stroke);
        place(stroke, { ...part, lane }, 3 + part.w);
        // The tip stays under the brush; the days themselves are taken whole when it lifts
        if (tipX !== undefined && (part.ends || part.starts)) { const at = stroke.getBoundingClientRect(); stroke.style.clipPath = tipX.ahead && part.ends ? `inset(-2px ${Math.max(0, at.right - tipX.x)}px -2px -2px)` : !tipX.ahead && part.starts ? `inset(-2px -2px -2px ${Math.max(0, tipX.x - at.left)}px)` : ""; }
        wet.push(stroke);
      }
    }
    function dry() {
      const gone = wet;
      for (const one of layer.querySelectorAll("[data-lifted]")) one.removeAttribute("data-lifted");
      wet = [];
      for (const one of gone) { if (calm.matches) one.remove(); else one.animate([{ clipPath: "inset(-2px 0 -2px 0)" }, { clipPath: "inset(-2px 100% -2px 0)" }], { duration: 180, easing: "ease-in" }).onfinish = () => one.remove(); }
      anchor = null;
      point();
    }

    let asking = false;
    function ask(from, to, near, { wrong, count: counted = narrow } = {}) {
      if (!able) return;
      if (!narrow) paint(from, to);
      const form = make("form"), id = `month-${++count}`, field = make("div", "field"), label = make("label", "", "What is it for?"), input = make("input", "input");
      form.noValidate = true;
      label.htmlFor = input.id = id;
      input.autocomplete = "off";
      input.value = draft;
      field.append(label, input);
      // A finger scrolls instead of painting, so it says how many days
      let many = null;
      if (counted) {
        const box = make("div", "field"), name = make("label", "", "How many days?");
        many = make("input", "input");
        name.htmlFor = many.id = `${id}-days`;
        many.inputMode = "numeric";
        many.autocomplete = "off";
        many.value = String(between(from, to) + 1);
        many.addEventListener("input", () => { window.fieldError?.(many, ""); const n = Number(many.value); if (!Number.isInteger(n) || n < 1 || n > 90) return; to = add(from, n - 1); heading.textContent = span(from, to); if (!narrow) { anchor = from; cursor = to; if (cellOf(to)) point(); paint(from, to); } });
        box.append(name, many);
        form.append(box);
      }
      const heading = make("strong", "", span(from, to));
      const actions = make("div", "actions"), cancel = make("button", "button light", "Cancel"), send = make("button", "button", "Add");
      cancel.type = "button";
      cancel.addEventListener("click", () => { draft = ""; shut(); cellOf(cursor)?.focus({ preventScroll: true }); });
      actions.append(cancel, send);
      form.prepend(heading, field);
      form.append(actions);
      input.addEventListener("input", () => { draft = input.value; window.fieldError?.(input, ""); }); // kept, if a press outside closes the card
      form.addEventListener("submit", (event) => {
        event.preventDefault();
        const name = input.value.trim();
        if (!name) { window.fieldError?.(input, "Give it a name."); return input.focus(); }
        if (many) { const n = Number(many.value); if (!Number.isInteger(n) || n < 1 || n > 90) { window.fieldError?.(many, "Use a number from 1 to 90."); return many.focus(); } }
        asking = false;
        draft = "";
        shut();
        wet.forEach((one) => one.remove());
        wet = [];
        anchor = null;
        const one = clean({ title: name, from, to, mine: true, wet: true });
        events.push(one);
        strokes();
        cellOf(cursor)?.focus({ preventScroll: true });
        said.textContent = "Saving.";
        let over = false;
        const end = () => { if (over) return true; over = true; return false; };
        box.dispatchEvent(new CustomEvent("book", { detail: { title: name, from, to,
          saved: (key) => { if (end()) return; one.wet = false; if (key) { const old = one.id; one.id = String(key); for (const button of box.querySelectorAll(`[data-id="${CSS.escape(old)}"]`)) button.dataset.id = one.id; } for (const button of box.querySelectorAll(`.month-stroke[data-id="${CSS.escape(one.id)}"]`)) button.removeAttribute("data-wet"); said.textContent = `${name} added, ${span(from, to)}.`; },
          failed: (message = "Not saved. Check your connection.") => { if (end()) return; events = events.filter((other) => other !== one); strokes(); draft = name; ask(from, to, narrow ? panel : cellOf(to) ?? grid, { wrong: message, count: Boolean(many) }); } } }));
      });
      asking = true;
      open(near, form);
      if (wrong) setTimeout(() => window.fieldError?.(input, wrong), 20);
    }
    card.addEventListener("toggle", (event) => { if (event.newState === "closed" && asking) { asking = false; dry(); } });

    let brushing = null;
    const dateAt = (event) => { const at = grid.getBoundingClientRect(), top = grid.querySelector(".month-week").getBoundingClientRect().top, high = grid.querySelector(".month-week").offsetHeight; const i = Math.max(0, Math.min(6, Math.floor(((event.clientX - at.left) / at.width) * 7))), w = Math.max(0, Math.min(weeks - 1, Math.floor((event.clientY - top) / high))); return add(start, w * 7 + i); };
    grid.addEventListener("pointerdown", (event) => {
      const cell = event.target.closest(".month-cell");
      if (!cell || event.button || narrow || !able || event.pointerType === "touch" || isClosed(cell.dataset.date)) return;
      event.preventDefault();
      shut();
      grid.setPointerCapture(event.pointerId);
      cursor = anchor = cell.dataset.date;
      cell.focus({ preventScroll: true });
      brushing = { id: event.pointerId, x: event.clientX };
      point();
    });
    grid.addEventListener("pointermove", (event) => {
      if (event.pointerId !== brushing?.id) return;
      cursor = dateAt(event);
      if (Math.abs(event.clientX - brushing.x) > 4 || cursor !== anchor) brushing.moved = true;
      const [from, to] = range();
      if (brushing.moved) paint(from, to, { x: event.clientX, ahead: cursor >= anchor });
      point();
    });
    const lift = (event) => {
      if (event.pointerId !== brushing?.id) return;
      brushing = null;
      if (event.type === "pointercancel") return dry();
      const [from, to] = range();
      ask(from, to, cellOf(cursor));
    };
    grid.addEventListener("pointerup", lift);
    grid.addEventListener("pointercancel", lift);
    // A tap: on a phone it shows the day, and on a wide touch screen it adds to it
    grid.addEventListener("click", (event) => {
      const cell = event.target.closest(".month-cell");
      if (!cell) return;
      if (narrow) { cursor = chosen = cell.dataset.date; point(); return list(); }
      if (event.pointerType === "touch" && !isClosed(cell.dataset.date)) { cursor = anchor = cell.dataset.date; ask(cursor, cursor, cell, { count: true }); }
    });

    /* ---------- Moving one that is there already ---------- */

    // The page shows it at once. Pressing a key many times is one change, sent when the hand rests
    function put(one, from, to, wait = 0) {
      if (from === one.from && to === one.to) return;
      const focus = document.activeElement?.dataset.id === one.id;
      one.was ??= { from: one.from, to: one.to };
      Object.assign(one, { from, to });
      if (from.slice(0, 7) !== month && ![...parts(one)].length) go(from.slice(0, 7)); else strokes();
      said.textContent = `${one.title}, ${span(from, to)}.`;
      if (focus) back(one.id);
      clearTimeout(one.timer);
      one.timer = setTimeout(() => send(one), wait);
    }
    function send(one) {
      const { was } = one, now = { from: one.from, to: one.to }, turn = (one.turn = (one.turn ?? 0) + 1);
      one.was = null;
      if (was.from === now.from && was.to === now.to) return;
      const all = () => box.querySelectorAll(`.month-stroke[data-id="${CSS.escape(one.id)}"]`);
      one.wet = true;
      for (const stroke of all()) stroke.toggleAttribute("data-wet", true);
      const last = () => { if (turn !== one.turn) return false; one.turn++; one.wet = false; for (const stroke of all()) stroke.removeAttribute("data-wet"); return true; };
      box.dispatchEvent(new CustomEvent("move", { detail: { id: one.id, title: one.title, ...now,
        saved: () => { if (last()) said.textContent = "Saved."; },
        failed: (message = "Not saved. Check your connection.") => {
          if (!last()) return;
          const focus = document.activeElement?.dataset.id === one.id;
          Object.assign(one, was);
          strokes();
          if (focus) back(one.id);
          const text = `${one.title} went back to ${span(was.from, was.to)}. ${message}`;
          if (window.notify) window.notify(text, { tone: "danger", action: "Try again", onAction: () => put(one, now.from, now.to) }); else said.textContent = text;
        } } }));
    }
    const mine = (id) => events.find((one) => one.id === id && one.mine && able && !one.wet);
    const lifted = (id) => { for (const stroke of layer.querySelectorAll(`[data-id="${CSS.escape(id)}"]`)) stroke.toggleAttribute("data-lifted", true); };

    let held = null, dragged = false;
    const sideOf = (stroke, x) => { const at = stroke.getBoundingClientRect(), near = Math.min(10, at.width / 4); return stroke.hasAttribute("data-ends") && at.right - x < near ? "to" : stroke.hasAttribute("data-starts") && x - at.left < near ? "from" : "all"; };
    layer.addEventListener("pointerdown", (event) => {
      dragged = false;
      const stroke = event.target.closest(".month-stroke"), one = stroke && mine(stroke.dataset.id);
      if (!one || event.button || narrow || event.pointerType === "touch") return;
      stroke.setPointerCapture(event.pointerId); // now, because a quick hand has left the stroke by the next move
      held = { one, stroke, pointer: event.pointerId, side: sideOf(stroke, event.clientX), grab: dateAt(event), x: event.clientX, y: event.clientY, from: one.from, to: one.to };
    });
    layer.addEventListener("pointermove", (event) => {
      if (!held) { const stroke = event.target.closest(".month-stroke[data-mine]"); if (stroke && able) stroke.dataset.side = sideOf(stroke, event.clientX); return; }
      if (event.pointerId !== held.pointer) return;
      if (!held.moving) {
        if (Math.hypot(event.clientX - held.x, event.clientY - held.y) < 5) return;
        held.moving = true;
        shut();
        sheet.dataset.moving = held.side;
        lifted(held.one.id);
      }
      const { one, side } = held, by = between(held.grab, dateAt(event));
      let from = side === "to" ? one.from : add(one.from, by), to = side === "from" ? one.to : add(one.to, by);
      if (from > to) { if (side === "to") to = from; else from = to; }
      if (isClosed(from) && from !== one.from) { from = held.from; to = held.to; } // nothing starts on a closed day: it waits at the last good one
      if (wet.length && from === held.from && to === held.to) return;
      Object.assign(held, { from, to });
      paint(from, to, undefined, one);
    });
    const letGo = (keep) => {
      if (!held) return;
      const { one, from, to, moving } = held;
      held = null;
      delete sheet.dataset.moving;
      if (!moving) return;
      dragged = true; // the press that ends a drag is not a press on the event
      setTimeout(() => { dragged = false; });
      if (!keep || (from === one.from && to === one.to)) return dry();
      wet.forEach((stroke) => stroke.remove());
      wet = [];
      put(one, from, to);
    };
    layer.addEventListener("pointerup", (event) => { if (event.pointerId === held?.pointer) letGo(true); });
    layer.addEventListener("pointercancel", () => letGo(false));
    layer.addEventListener("lostpointercapture", () => letGo(false));
    document.addEventListener("keydown", (event) => { if (event.key === "Escape" && held?.moving) { event.preventDefault(); letGo(false); } });
    layer.addEventListener("keydown", (event) => {
      const by = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[event.key], one = by && event.shiftKey && mine(event.target.dataset.id);
      if (!one) return;
      event.preventDefault();
      if (event.ctrlKey || event.metaKey) { if (Math.abs(by) === 1 && add(one.to, by) >= one.from) put(one, one.from, add(one.to, by), 600); return; }
      let n = by;
      while (isClosed(add(one.from, n)) && Math.abs(n) < 60) n += Math.sign(by); // past the closed days
      put(one, add(one.from, n), add(one.to, n), 600);
    });

    // The same without dragging
    function redate(one, near) {
      let { from, to } = one;
      const form = make("form"), heading = make("strong", "", span(from, to)), steps = make("div", "month-steps"), actions = make("div", "actions"), cancel = make("button", "button light", "Cancel"), save = make("button", "button", "Save");
      heading.setAttribute("role", "status");
      const step = (name, act) => { const button = make("button", "button secondary icon"); button.type = "button"; button.innerHTML = icon(act[0]); button.setAttribute("aria-label", act[1]); button.addEventListener("click", () => { act[2](); heading.textContent = span(from, to); for (const one of steps.querySelectorAll("button")) if (one.dataset.less !== undefined) one.disabled = from === to; if (!narrow) { lifted(one.id); paint(from, to, undefined, one); } }); if (act[3]) { button.dataset.less = ""; button.disabled = from === to; } return button; };
      const slide = (by) => () => { let n = by; while (isClosed(add(from, n)) && Math.abs(n) < 60) n += by; from = add(from, n); to = add(to, n); };
      for (const [name, ...acts] of [["Move", ["chevron-left", "A day earlier", slide(-1)], ["chevron-right", "A day later", slide(1)]], ["Length", ["minus", "A day shorter", () => { to = add(to, -1); }, true], ["add", "A day longer", () => { to = add(to, 1); }]]]) { const row = make("div"); row.append(make("span", "", name), ...acts.map((act) => step(name, act))); steps.append(row); }
      cancel.type = "button";
      cancel.addEventListener("click", () => { shut(); back(one.id); });
      actions.append(cancel, save);
      form.append(make("p", "quiet", one.title), heading, steps, actions);
      form.addEventListener("submit", (event) => { event.preventDefault(); asking = false; shut(); wet.forEach((stroke) => stroke.remove()); wet = []; if (from === one.from && to === one.to) dry(); else put(one, from, to); back(one.id); });
      asking = true;
      open(near, form);
    }

    /* ---------- Keys and buttons ---------- */

    function go(to, focus) {
      const from = month;
      month = to;
      anchor = null;
      days(to === from ? 0 : to > from ? 1 : -1);
      if (focus) cellOf(cursor).focus({ preventScroll: true });
      if (to !== from) box.dispatchEvent(new CustomEvent("month", { detail: { month } }));
    }
    const next = (n) => add(n > 0 ? add(`${month}-01`, 31) : `${month}-01`, n > 0 ? 0 : -1).slice(0, 7);
    grid.addEventListener("keydown", (event) => {
      const week = (dayOf(cursor).getUTCDay() - first + 7) % 7;
      const by = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 7, ArrowUp: -7, Home: -week, End: 6 - week }[event.key];
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        const [from, to] = range();
        if (narrow) { chosen = cursor; point(); return list(); }
        if (!isClosed(from)) ask(from, to, cellOf(cursor));
      } else if (event.key === "PageDown" || event.key === "PageUp") {
        event.preventDefault();
        const to = next(event.key === "PageDown" ? 1 : -1), same = `${to}-${cursor.slice(8)}`, last = add(`${add(`${to}-01`, 32).slice(0, 7)}-01`, -1);
        cursor = same > last ? last : same;
        go(to, true);
      } else if (event.key === "Escape" && anchor) { event.preventDefault(); dry(); }
      else if (by !== undefined) {
        event.preventDefault();
        if (event.shiftKey && able && !narrow) anchor ??= cursor; else if (anchor) dry();
        cursor = add(cursor, by);
        if (!cellOf(cursor) || (!anchor && !cursor.startsWith(month))) { const kept = anchor; go(cursor.slice(0, 7)); anchor = kept; }
        if (anchor) paint(...range());
        point();
        cellOf(cursor).focus({ preventScroll: true });
      }
    });
    box.addEventListener("click", (event) => {
      const move = event.target.closest("[data-go]"), one = event.target.closest("button[data-id]"), more = event.target.closest(".month-more");
      if (move) { const n = Number(move.dataset.go); if (!n) cursor = today; go(n ? next(n) : today.slice(0, 7)); }
      else if (one) { if (!dragged) about(one.dataset.id, one.closest(".month-card") ? cellOf(cursor) ?? one : one); }
      else if (more) { cursor = more.dataset.date; point(); open(more, make("strong", "", long(cursor)), rows(cursor)); }
    });

    box.show = (list) => { events = list.map(clean); strokes(true); };
    let width = 0;
    new ResizeObserver(() => requestAnimationFrame(() => {
      if (sheet.clientWidth === width || !sheet.clientWidth) return;
      const was = narrow, begun = width;
      width = sheet.clientWidth;
      narrow = width < 560;
      box.toggleAttribute("data-narrow", narrow);
      if (was !== narrow) shut();
      strokes(!begun);
    })).observe(sheet);
    days(null);
  }
  window.inkReady(".month", set);
})();
