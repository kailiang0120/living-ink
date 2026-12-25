// Week: days by the hour. An event is one stroke of the brush, pulled down from its start to its end. Load after icons.js, brush.js, controls.js and fields.js.
//   <section class="week" data-from="2026-12-21" data-hours="8-19" aria-label="Workshop">
//     <ul class="week-events">
//       <li data-id="7" data-date="2026-12-22" data-start="09:00" data-end="10:30" data-by="Farid Hassan">Drill lesson</li>
//       <li data-id="8" data-date="2026-12-23" data-to="2026-12-24">Priya is away</li>      without data-start it lasts all day
//     </ul>
//   </section>
//   On an event: data-by, data-note, data-mine (full ink, and may be moved and deleted), data-tone="warn" or "danger"
//   On the week: data-hours, the first and the last hour; data-step="15", the shortest time, 30 when left out; data-days="5" for Monday to
//   Friday; data-closed="sun 2026-12-25"; data-week="sun" to start on Sunday; data-read when nothing may be changed.
// Paint down a day to add something. Drag your own to move it, or its lower edge to make it longer. With the keyboard: arrows, Shift with
// ↑ ↓ to take a longer time, Enter. On an event Shift with the arrows moves it, Ctrl Shift with ↑ ↓ moves its end. A phone shows one day.
// Your code saves things. The stroke is wet until it is answered:
//   book      detail.title, .date, .start, .end, .saved(id), .failed("words")      move   detail.id, .date, .start, .end, .saved(), .failed("words")
//   remove, restore   detail.id (Undo was pressed)      week   detail.from, .to: load it, then box.show([{ id, title, date, start, end, to, by, note, mine, tone }])
(() => {
  const NS = "http://www.w3.org/2000/svg";
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const icon = (name) => `<svg class="glyph" aria-hidden="true"><use href="#icon-${name}"/></svg>`;
  const make = (tag, className = "", text = "") => { const one = document.createElement(tag); if (className) one.className = className; one.textContent = text; return one; };
  const press = (className, words) => { const one = make("button", className, words); one.type = "button"; return one; };
  // Days are words like 2026-12-07, counted in UTC, and times are minutes since midnight, so no time zone can move one
  const dayOf = (date) => new Date(`${date}T00:00:00Z`);
  const add = (date, n) => { const day = dayOf(date); day.setUTCDate(day.getUTCDate() + n); return day.toISOString().slice(0, 10); };
  const between = (a, b) => Math.round((dayOf(b) - dayOf(a)) / 864e5);
  const minutes = (time) => { const [h, m = 0] = time.split(":").map(Number); return h * 60 + m; };
  const clock = (n) => `${String(Math.floor(n / 60)).padStart(2, "0")}:${String(n % 60).padStart(2, "0")}`;
  const lang = document.documentElement.lang === "en" ? "en-GB" : document.documentElement.lang || undefined;
  const formats = new Map();
  const say = (date, how) => { const key = JSON.stringify(how); if (!formats.has(key)) formats.set(key, new Intl.DateTimeFormat(lang, { timeZone: "UTC", ...how })); return formats.get(key).format(dayOf(date)); };
  const long = (date) => say(date, { weekday: "long", day: "numeric", month: "long" });
  const inked = '<svg aria-hidden="true" preserveAspectRatio="none"><path/></svg>';
  const seedOf = (id) => [...id].reduce((sum, letter) => (sum * 31 + letter.charCodeAt(0)) % 997, 7);
  let count = 0;

  function set(box) {
    const today = box.dataset.today ?? new Intl.DateTimeFormat("en-CA").format(new Date()), able = !box.hasAttribute("data-read"), step = Number(box.dataset.step) || 30, many = Number(box.dataset.days) || 7;
    const [open, shut] = (box.dataset.hours ?? "8-19").split("-").map((hour) => Number(hour) * 60), slots = Math.round((shut - open) / step);
    const closed = (box.dataset.closed ?? "").toLowerCase().split(/\s+/).filter(Boolean), isClosed = (date) => closed.includes(date) || closed.includes(["sun", "mon", "tue", "wed", "thu", "fri", "sat"][dayOf(date).getUTCDay()]);
    const monday = (date) => add(date, -((dayOf(date).getUTCDay() - (box.dataset.week === "sun" ? 0 : 1) + 7) % 7));
    const clean = (one) => ({ ...one, id: String(one.id ?? `new-${++count}`), start: one.start ? (typeof one.start === "number" ? one.start : minutes(one.start)) : null, end: one.start ? (typeof one.end === "number" ? one.end : minutes(one.end ?? clock(minutes(one.start) + 60))) : null, to: one.to && one.to > one.date ? one.to : one.date });
    let events = [...box.querySelectorAll(".week-events > li")].map((item) => clean({ ...item.dataset, title: item.textContent.trim(), mine: "mine" in item.dataset }));
    let from = monday(box.dataset.from ?? today), shown = [], narrow = false, day = today >= from && today < add(from, many) ? today : from; // day: the one a phone shows
    let cursor = { date: day, slot: 0 }, anchor = null, draft = "";

    box.innerHTML = `<div class="week-head"><p class="week-title" aria-live="polite"></p><div class="actions"><button class="button light" type="button" data-go="0">Today</button><button class="button light icon" type="button" data-go="-1" aria-label="Previous week">${icon("chevron-left")}</button><button class="button light icon" type="button" data-go="1" aria-label="Next week">${icon("chevron-right")}</button></div></div>
      <div class="week-strip" role="group" aria-label="Day"></div><div class="week-sheet"><div class="week-grid" role="grid"></div><ul class="week-all" aria-label="All day"></ul><div class="week-hours" aria-hidden="true"></div><ul class="week-strokes"></ul><div class="week-wet" aria-hidden="true"></div><div class="week-now" aria-hidden="true"><svg viewBox="0 0 100 6" preserveAspectRatio="none"><path d="M0 3.2C14 2.5 26 3.6 41 3S70 2.6 82 3.3 95 3 100 2.9"/></svg><span></span></div></div><p class="visually-hidden" role="status"></p>`;
    const [title, strip, sheet, grid, whole, hours, layer, paper, nowLine, said] = [".week-title", ".week-strip", ".week-sheet", ".week-grid", ".week-all", ".week-hours", ".week-strokes", ".week-wet", ".week-now", "[role=status]"].map((part) => box.querySelector(part));
    const card = make("div", "week-card");
    card.popover = "auto";
    box.append(card);
    grid.setAttribute("aria-label", box.getAttribute("aria-label") ?? "Week");
    layer.setAttribute("aria-label", "Events");
    sheet.style.setProperty("--slots", slots);
    sheet.style.setProperty("--slot", `${(3 * step) / 60}rem`);
    for (let at = open; at < shut; at += 60) { const one = make("span", "", clock(at)); one.style.top = `${((at - open) / (shut - open)) * 100}%`; hours.append(one); }

    const timeOf = (slot) => open + slot * step, cellOf = ({ date, slot }) => grid.querySelector(`[data-date="${date}"][data-slot="${slot}"]`);
    const span = (one) => (one.start === null ? (one.to === one.date ? `${long(one.date)}, all day` : `${long(one.date)} to ${long(one.to)}`) : `${long(one.date)}, ${clock(one.start)} to ${clock(one.end)}`);
    const range = () => { const a = Math.min(cursor.slot, anchor ?? cursor.slot), b = Math.max(cursor.slot, anchor ?? cursor.slot); return { date: cursor.date, start: timeOf(a), end: timeOf(b + 1) }; };

    /* ---------- The page ---------- */

    function days(move = 0) {
      const last = add(from, many - 1), same = from.slice(0, 7) === last.slice(0, 7);
      title.textContent = `${say(from, same ? { day: "numeric" } : { day: "numeric", month: "long" })} to ${say(last, { day: "numeric", month: "long", year: "numeric" })}`;
      if (day < from || day > last) day = today >= from && today <= last ? today : from;
      const all = Array.from({ length: many }, (_, i) => add(from, i));
      shown = narrow ? [day] : all;
      if (!shown.includes(cursor.date)) cursor = { date: shown.includes(today) ? today : shown[0], slot: cursor.slot };
      sheet.style.setProperty("--days", shown.length);
      strip.replaceChildren(...(narrow ? all.map((date) => {
        const one = press(""), busy = events.some((each) => each.date <= date && each.to >= date);
        one.dataset.date = date;
        one.setAttribute("aria-pressed", String(date === day));
        one.setAttribute("aria-label", `${long(date)}${busy ? "" : ", nothing planned"}`);
        one.append(make("span", "", say(date, { weekday: "narrow" })), make("strong", "", String(Number(date.slice(8)))));
        one.toggleAttribute("data-busy", busy);
        one.toggleAttribute("data-today", date === today);
        return one;
      }) : []));
      const names = make("div", "week-names");
      names.setAttribute("role", "row");
      for (const date of shown) {
        const name = make("span");
        name.setAttribute("role", "columnheader");
        if (date === today) name.setAttribute("aria-current", "date");
        name.innerHTML = `<span class="visually-hidden">${long(date)}</span><span aria-hidden="true">${say(date, { weekday: narrow ? "long" : "short" })} <strong>${Number(date.slice(8))}</strong></span>`;
        names.append(name);
      }
      grid.replaceChildren(names);
      for (let slot = 0; slot < slots; slot++) {
        const row = make("div", "week-row");
        row.setAttribute("role", "row");
        row.toggleAttribute("data-hour", timeOf(slot) % 60 === 0);
        for (const date of shown) {
          const cell = make("div", "week-cell");
          Object.assign(cell.dataset, { date, slot });
          cell.setAttribute("role", "gridcell");
          cell.tabIndex = -1;
          cell.toggleAttribute("data-closed", isClosed(date));
          row.append(cell);
        }
        grid.append(row);
      }
      wet?.remove();
      wet = null;
      strokes(true);
      if (move && !calm.matches) sheet.animate([{ opacity: 0, translate: `${move * 24}px 0` }, { opacity: 1, translate: "0 0" }], { duration: 260, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" });
    }
    function point() {
      const { date, start, end } = range();
      for (const cell of grid.querySelectorAll(".week-cell")) {
        const slot = Number(cell.dataset.slot), at = timeOf(slot), here = cell.dataset.date === cursor.date, busy = events.filter((one) => one.start !== null && one.date === cell.dataset.date && one.start < at + step && one.end > at);
        cell.tabIndex = here && slot === cursor.slot ? 0 : -1;
        cell.setAttribute("aria-selected", String(anchor !== null && cell.dataset.date === date && at >= start && at < end));
        cell.setAttribute("aria-label", `${long(cell.dataset.date)}, ${clock(at)}, ${isClosed(cell.dataset.date) ? "closed" : busy.length ? busy.map((one) => one.title).join(", ") : "free"}`);
      }
    }
    function tell() {
      const inside = shown.indexOf(today), at = box.dataset.now ? minutes(box.dataset.now) : new Date().getHours() * 60 + new Date().getMinutes();
      nowLine.hidden = inside < 0 || at < open || at > shut;
      if (nowLine.hidden) return;
      nowLine.style.setProperty("--at", (at - open) / (shut - open));
      nowLine.style.setProperty("--in", inside);
      nowLine.lastChild.textContent = clock(at);
    }

    /* ---------- Strokes ---------- */

    // Events that share a time stand side by side. Each run of them has as many places as it needs
    function lanes(date) {
      const list = events.filter((one) => one.start !== null && one.date === date && one.end > open && one.start < shut).sort((a, b) => a.start - b.start || b.end - a.end || a.id.localeCompare(b.id)), out = [];
      let run = [], until = -1;
      const close = () => { const wide = Math.max(0, ...run.map((one) => one.lane)) + 1; for (const one of run) one.wide = wide; out.push(...run); run = []; };
      for (const one of list) {
        if (one.start >= until) close();
        let lane = 0;
        while (run.some((other) => other.lane === lane && other.one.end > one.start)) lane++;
        run.push({ one, lane });
        until = Math.max(until, one.end);
      }
      close();
      return out;
    }
    function place(node, i, start, end, lane, wide, seed) {
      const top = Math.max(open, start), low = Math.min(shut, end), n = shown.length;
      Object.assign(node.style, { left: `calc(${((i + lane / wide) / n) * 100}% + 2px)`, width: `calc(${100 / wide / n}% - 5px)`, top: `calc(${((top - open) / (shut - open)) * 100}% + 1px)`, height: `calc(${((low - top) / (shut - open)) * 100}% - 3px)` });
      ink(node, seed, start >= open, end <= shut, true);
      node.toggleAttribute("data-short", node.offsetHeight < 38);
      node.toggleAttribute("data-slim", node.offsetWidth < 84);
    }
    function ink(node, seed, starts, ends, down) {
      const w = node.offsetWidth, h = node.offsetHeight, svg = node.querySelector("svg"), path = svg.firstChild;
      if (!w) return;
      svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
      path.setAttribute("d", down ? window.brushStroke(h, w, seed, starts, ends) : window.brushStroke(w, h, seed, starts, ends));
      if (down) path.setAttribute("transform", "matrix(0 1 1 0 0 0)"); // the same brush, pulled down instead of across
    }
    const time = (node, start, end) => node.querySelector(".week-words > span").replaceChildren(clock(start), make("span", "", ` to ${clock(end)}`));
    function stroke(one) {
      const item = make("li"), button = press("week-stroke");
      button.dataset.id = one.id;
      button.innerHTML = `${inked}<span class="week-words"><strong></strong><span></span></span>`;
      button.querySelector("strong").textContent = one.title;
      if (one.start === null) button.querySelector(".week-words > span").remove(); else time(button, one.start, one.end);
      button.setAttribute("aria-label", `${one.title}, ${span(one)}${one.by ? `, ${one.by}` : ""}`);
      button.toggleAttribute("data-mine", Boolean(one.mine));
      button.toggleAttribute("data-wet", Boolean(one.wet));
      if (one.mine && able && one.start !== null) button.setAttribute("aria-keyshortcuts", "Shift+ArrowUp Shift+ArrowDown Shift+ArrowLeft Shift+ArrowRight");
      if (one.tone) button.dataset.tone = one.tone;
      item.append(button);
      return item;
    }
    function strokes(fresh, only) {
      layer.replaceChildren();
      whole.replaceChildren();
      let n = 0;
      const appear = (node, down) => { if ((fresh || only === node.dataset.id) && !calm.matches) node.animate([{ clipPath: down ? "inset(-2px -2px 100% -2px)" : "inset(-2px 100% -2px -2px)" }, { clipPath: "inset(-2px -2px -2px -2px)" }], { duration: 320, delay: only ? 0 : Math.min(n++, 14) * 28, easing: "cubic-bezier(0.4, 0, 0.3, 1)", fill: "backwards" }); };
      // All day: across the top, each on the first line that is free
      const taken = [], last = shown.at(-1);
      for (const one of events.filter((each) => each.start === null && each.date <= last && each.to >= shown[0]).sort((a, b) => a.date.localeCompare(b.date) || b.to.localeCompare(a.to))) {
        const a = Math.max(0, between(shown[0], one.date)), b = Math.min(shown.length - 1, between(shown[0], one.to)), item = stroke(one), node = item.firstChild;
        let lane = 0;
        while (taken[lane]?.slice(a, b + 1).some(Boolean)) lane++;
        taken[lane] ??= [];
        for (let i = a; i <= b; i++) taken[lane][i] = true;
        whole.append(item);
        Object.assign(node.style, { left: `calc(${(a / shown.length) * 100}% + 2px)`, width: `calc(${((b - a + 1) / shown.length) * 100}% - 5px)`, top: `calc(${lane} * 1.625rem + 2px)` });
        node.toggleAttribute("data-day", true);
        ink(node, seedOf(one.id), one.date >= shown[0], one.to <= last, false);
        appear(node, false);
      }
      sheet.style.setProperty("--whole", taken.length ? `${taken.length * 1.625 + 0.25}rem` : "0rem");
      whole.hidden = !taken.length;
      shown.forEach((date, i) => {
        for (const { one, lane, wide } of lanes(date)) { const item = stroke(one), node = item.firstChild; layer.append(item); place(node, i, one.start, one.end, lane, wide, seedOf(one.id)); appear(node, true); }
      });
      point();
      tell();
    }

    /* ---------- The card ---------- */

    function lay(near, ...content) {
      card.replaceChildren(...content);
      window.enhanceControls?.(card);
      // After the press that asked for it has ended, or that press would close it again
      setTimeout(() => {
        if (!card.matches(":popover-open")) card.showPopover();
        const at = near.getBoundingClientRect(), gap = 6, w = card.offsetWidth, h = card.offsetHeight, right = at.right + gap + w < innerWidth - gap;
        card.style.left = `${Math.max(gap, right ? at.right + gap : at.left - gap - w > gap ? at.left - gap - w : Math.min(at.left, innerWidth - w - gap))}px`;
        card.style.top = `${Math.max(gap, Math.min(right || at.left - gap - w > gap ? at.top : at.bottom + gap, innerHeight - h - gap))}px`;
        (card.querySelector("input, [role=combobox]") ?? card.querySelector("button"))?.focus({ preventScroll: true });
      });
    }
    const hide = () => { if (card.matches(":popover-open")) card.hidePopover(); };
    const back = (id) => (box.querySelector(`.week-stroke[data-id="${CSS.escape(id)}"]`) ?? cellOf(cursor))?.focus({ preventScroll: true });
    function about(id, near) {
      const one = events.find((other) => other.id === id);
      if (!one || one.wet) return;
      const actions = make("div", "actions"), close = press("button light", "Close"), content = [make("strong", "", one.title), make("p", "quiet", span(one))];
      if (one.by) content.push(make("p", "quiet", one.by));
      if (one.note) content.push(make("p", "", one.note));
      close.addEventListener("click", () => { hide(); back(id); });
      actions.append(close);
      if (one.mine && able) {
        if (one.start !== null) { const change = press("button light", "Change time"); change.addEventListener("click", () => ask(one, near, one)); actions.append(change); }
        const gone = press("button light", "Delete");
        gone.addEventListener("click", () => {
          hide();
          events = events.filter((other) => other !== one);
          clearTimeout(one.timer);
          strokes();
          cellOf(cursor)?.focus({ preventScroll: true });
          box.dispatchEvent(new CustomEvent("remove", { detail: { id } }));
          window.notify?.(`${one.title} deleted.`, { action: "Undo", onAction: () => { events.push(one); strokes(false, id); box.dispatchEvent(new CustomEvent("restore", { detail: { id } })); } });
        });
        actions.append(gone);
      }
      content.push(actions);
      lay(near, ...content);
    }

    /* ---------- Adding, and changing the time, in a small form ---------- */

    let wet = null, asking = false;
    function paint({ date, start, end }, moved) {
      const i = shown.indexOf(date);
      wet?.remove();
      wet = null;
      if (i < 0) return;
      wet = make("div", "week-stroke");
      wet.innerHTML = `${inked}<span class="week-words"><strong></strong><span></span></span>`;
      wet.querySelector("strong").textContent = moved?.title ?? "";
      time(wet, start, end);
      wet.toggleAttribute("data-mine", true);
      if (moved?.tone) wet.dataset.tone = moved.tone;
      paper.append(wet);
      place(wet, i, start, end, 0, 1, moved ? seedOf(moved.id) : 3);
    }
    function dry() {
      const gone = wet;
      wet = null;
      anchor = null;
      for (const one of layer.querySelectorAll("[data-lifted]")) one.removeAttribute("data-lifted");
      if (gone) { if (calm.matches) gone.remove(); else gone.animate([{ clipPath: "inset(-2px)" }, { clipPath: "inset(-2px -2px 100% -2px)" }], { duration: 180, easing: "ease-in" }).onfinish = () => gone.remove(); }
      point();
    }
    const field = (words, control) => { const one = make("div", "field"), label = make("label", "", words); label.htmlFor = control.id = `week-${++count}`; one.append(label, control); return one; };
    const choice = (list, chosen) => { const one = make("select", "input"); one.dataset.control = ""; for (const [value, words] of list) one.append(new Option(words, value, false, value === chosen)); return one; };
    // one: an event of theirs whose time changes, or nothing for a new one
    function ask(at, near, one, wrong) {
      let { date, start, end } = at;
      const form = make("form"), heading = make("strong", "", one?.title ?? "Add to the week"), name = make("input", "input"), error = make("p", "error"), times = Array.from({ length: slots + 1 }, (_, i) => clock(timeOf(i)));
      form.noValidate = true;
      if (!times.includes(clock(start))) times.push(clock(start));
      if (!times.includes(clock(end))) times.push(clock(end));
      times.sort();
      const on = choice(Array.from({ length: many }, (_, i) => add(from, i)).filter((each) => !isClosed(each) || each === date).map((each) => [each, long(each)]), date);
      const first = choice(times.slice(0, -1).map((time) => [time, time]), clock(start)), last = choice(times.slice(1).map((time) => [time, time]), clock(end)), pair = make("div", "pair"), actions = make("div", "actions"), cancel = press("button light", "Cancel"), send = make("button", "button", one ? "Save" : "Add");
      name.autocomplete = "off";
      name.value = draft;
      name.addEventListener("input", () => { draft = name.value; window.fieldError?.(name, ""); });
      error.hidden = true;
      error.setAttribute("role", "alert");
      const seen = () => { error.hidden = true; if (shown.includes(date)) paint({ date, start, end: Math.max(end, start + step) }, one); };
      on.addEventListener("change", () => { date = on.value; seen(); });
      // A later start takes the end along, so it stays as long as it was
      first.addEventListener("change", () => { const wide = end - start; start = minutes(first.value); if (end <= start) { end = Math.min(minutes(times.at(-1)), start + Math.max(step, wide)); last.value = clock(end); last.dispatchEvent(new Event("change")); } seen(); });
      last.addEventListener("change", () => { end = minutes(last.value); seen(); });
      cancel.addEventListener("click", () => { draft = ""; hide(); if (one) back(one.id); else cellOf(cursor)?.focus({ preventScroll: true }); });
      const rows = make("div", "field");
      pair.append(field("From", first), field("To", last));
      rows.append(pair, error);
      actions.append(cancel, send);
      form.append(heading, ...(one ? [] : [field("What is it for?", name)]), field("Day", on), rows, actions);
      form.addEventListener("submit", (event) => {
        event.preventDefault();
        const words = name.value.trim();
        if (!one && !words) { window.fieldError?.(name, "Give it a name."); return name.focus(); }
        if (end <= start) { error.textContent = "It must end after it starts."; error.hidden = false; return last.focus(); }
        asking = false;
        draft = "";
        hide();
        wet?.remove();
        wet = null;
        anchor = null;
        if (narrow && date !== day) { day = date; days(); }
        if (one) { for (const lifted of layer.querySelectorAll("[data-lifted]")) lifted.removeAttribute("data-lifted"); put(one, { date, start, end }); return back(one.id); }
        const fresh = clean({ title: words, date, start, end, mine: true, wet: true });
        events.push(fresh);
        strokes();
        cellOf(cursor)?.focus({ preventScroll: true });
        said.textContent = "Saving.";
        let over = false;
        const done = () => { if (over) return true; over = true; return false; };
        box.dispatchEvent(new CustomEvent("book", { detail: { title: words, date, start: clock(start), end: clock(end),
          saved: (key) => { if (done()) return; fresh.wet = false; const old = fresh.id; if (key) fresh.id = String(key); for (const button of box.querySelectorAll(`[data-id="${CSS.escape(old)}"]`)) { button.dataset.id = fresh.id; button.removeAttribute("data-wet"); } said.textContent = `${words} added, ${span(fresh)}.`; },
          failed: (message = "Not saved. Check your connection.") => { if (done()) return; events = events.filter((other) => other !== fresh); strokes(); draft = words; ask({ date, start, end }, cellOf(cursor) ?? grid, null, message); } } }));
      });
      asking = true;
      if (one) lift(one.id);
      seen();
      lay(one ? near : wet ?? near, form);
      if (wrong) setTimeout(() => window.fieldError?.(name, wrong), 20);
    }
    card.addEventListener("toggle", (event) => { if (event.newState === "closed" && asking) { asking = false; dry(); } });

    /* ---------- Painting ---------- */

    const spotAt = (event) => { const rows = grid.querySelectorAll(".week-row"), area = rows[0].getBoundingClientRect(), low = rows[slots - 1].getBoundingClientRect().bottom; return { date: shown[Math.max(0, Math.min(shown.length - 1, Math.floor(((event.clientX - area.left) / area.width) * shown.length)))], slot: Math.max(0, Math.min(slots - 1, Math.floor(((event.clientY - area.top) / (low - area.top)) * slots))) }; };
    let brushing = null, finger = false; // Safari does not say what a click was made with, so the press before it does
    grid.addEventListener("pointerdown", (event) => {
      const cell = event.target.closest(".week-cell");
      finger = event.pointerType === "touch";
      if (!cell || event.button || !able || event.pointerType === "touch" || isClosed(cell.dataset.date)) return;
      event.preventDefault();
      hide();
      grid.setPointerCapture(event.pointerId);
      cursor = { date: cell.dataset.date, slot: Number(cell.dataset.slot) };
      anchor = cursor.slot;
      brushing = event.pointerId;
      point();
      cell.focus({ preventScroll: true });
      paint(range());
    });
    grid.addEventListener("pointermove", (event) => { if (event.pointerId !== brushing) return; const { slot } = spotAt(event); if (slot === cursor.slot) return; cursor.slot = slot; paint(range()); });
    const lifted = (event) => {
      if (event.pointerId !== brushing) return;
      brushing = null;
      if (event.type === "pointercancel") return dry();
      const at = range();
      if (at.end - at.start === step) at.end = Math.min(shut, at.start + Math.max(60, step)); // a press without a stroke is an hour
      ask(at, cellOf(cursor));
    };
    grid.addEventListener("pointerup", lifted);
    grid.addEventListener("pointercancel", lifted);
    // A finger scrolls, so a tap adds an hour, and the form says the rest
    grid.addEventListener("click", (event) => {
      const cell = event.target.closest(".week-cell");
      if (!cell || !able || !finger || isClosed(cell.dataset.date)) return;
      cursor = { date: cell.dataset.date, slot: Number(cell.dataset.slot) };
      const start = timeOf(cursor.slot);
      ask({ date: cursor.date, start, end: Math.min(shut, start + Math.max(60, step)) }, cell);
    });

    /* ---------- Moving one that is there already ---------- */

    const lift = (id) => { for (const one of layer.querySelectorAll(`[data-id="${CSS.escape(id)}"]`)) one.toggleAttribute("data-lifted", true); };
    // The page shows it at once. Pressing a key many times is one change, sent when the hand rests
    function put(one, now, wait = 0) {
      if (now.date === one.date && now.start === one.start && now.end === one.end) return strokes();
      const focus = document.activeElement?.dataset.id === one.id;
      one.was ??= { date: one.date, start: one.start, end: one.end };
      Object.assign(one, now, { to: now.date });
      if (now.date < from || now.date >= add(from, many)) { from = monday(now.date); day = now.date; days(); news(); } else if (narrow && now.date !== day) { day = now.date; days(); } else strokes();
      said.textContent = `${one.title}, ${span(one)}.`;
      if (focus) back(one.id);
      clearTimeout(one.timer);
      one.timer = setTimeout(() => send(one), wait);
    }
    function send(one) {
      const { was } = one, now = { date: one.date, start: one.start, end: one.end }, turn = (one.turn = (one.turn ?? 0) + 1), all = () => box.querySelectorAll(`.week-stroke[data-id="${CSS.escape(one.id)}"]`);
      one.was = null;
      if (!was || (was.date === now.date && was.start === now.start && was.end === now.end)) return;
      one.wet = true;
      for (const node of all()) node.toggleAttribute("data-wet", true);
      const last = () => { if (turn !== one.turn) return false; one.turn++; one.wet = false; for (const node of all()) node.removeAttribute("data-wet"); return true; };
      box.dispatchEvent(new CustomEvent("move", { detail: { id: one.id, title: one.title, date: now.date, start: clock(now.start), end: clock(now.end),
        saved: () => { if (last()) said.textContent = "Saved."; },
        failed: (message = "Not saved. Check your connection.") => {
          if (!last()) return;
          const focus = document.activeElement?.dataset.id === one.id;
          Object.assign(one, was, { to: was.date });
          strokes();
          if (focus) back(one.id);
          const text = `${one.title} went back to ${span(one)}. ${message}`;
          if (window.notify) window.notify(text, { tone: "danger", action: "Try again", onAction: () => put(one, now) }); else said.textContent = text;
        } } }));
    }
    const mine = (id) => events.find((one) => one.id === id && one.mine && able && !one.wet && one.start !== null);
    const fit = (one, date, start) => { const wide = one.end - one.start, at = Math.max(open, Math.min(shut - wide, start)); return { date, start: at, end: at + wide }; };
    let held = null, dragged = false;
    const edge = (node, y) => { const at = node.getBoundingClientRect(); return at.bottom - y < Math.min(9, at.height / 3); };
    layer.addEventListener("pointerdown", (event) => {
      dragged = false;
      const node = event.target.closest(".week-stroke"), one = node && mine(node.dataset.id);
      if (!one || event.button || event.pointerType === "touch") return;
      node.setPointerCapture(event.pointerId);
      held = { one, id: event.pointerId, end: edge(node, event.clientY), grab: spotAt(event), x: event.clientX, y: event.clientY, now: { date: one.date, start: one.start, end: one.end } };
    });
    layer.addEventListener("pointermove", (event) => {
      if (!held) { const node = event.target.closest(".week-stroke[data-mine]"); if (node && able && mine(node.dataset.id)) node.dataset.side = edge(node, event.clientY) ? "end" : "all"; return; }
      if (event.pointerId !== held.id) return;
      if (!held.moving) {
        if (Math.hypot(event.clientX - held.x, event.clientY - held.y) < 5) return;
        held.moving = true;
        hide();
        sheet.dataset.moving = held.end ? "end" : "all";
        lift(held.one.id);
      }
      const { one, grab } = held, at = spotAt(event), by = (at.slot - grab.slot) * step;
      const now = held.end ? { date: one.date, start: one.start, end: Math.max(one.start + step, Math.min(shut, one.end + by)) } : fit(one, isClosed(at.date) ? held.now.date : at.date, one.start + by);
      if (wet && now.date === held.now.date && now.start === held.now.start && now.end === held.now.end) return;
      held.now = now;
      paint(now, one);
    });
    const letGo = (keep) => {
      if (!held) return;
      const { one, now, moving } = held;
      held = null;
      delete sheet.dataset.moving;
      if (!moving) return;
      dragged = true; // the press that ends a drag is not a press on the event
      setTimeout(() => { dragged = false; });
      if (!keep) return dry();
      wet?.remove();
      wet = null;
      put(one, now);
    };
    layer.addEventListener("pointerup", (event) => { if (event.pointerId === held?.id) letGo(true); });
    for (const type of ["pointercancel", "lostpointercapture"]) layer.addEventListener(type, () => letGo(false));
    document.addEventListener("keydown", (event) => { if (event.key === "Escape" && held?.moving) { event.preventDefault(); letGo(false); } });
    layer.addEventListener("keydown", (event) => {
      const by = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[event.key], one = by && event.shiftKey && mine(event.target.dataset.id);
      if (!one) return;
      event.preventDefault();
      if (event.ctrlKey || event.metaKey) { if (by[1]) put(one, { date: one.date, start: one.start, end: Math.max(one.start + step, Math.min(shut, one.end + by[1] * step)) }, 600); return; }
      let date = add(one.date, by[0]);
      for (let i = 0; isClosed(date) && by[0] && i < 14; i++) date = add(date, by[0]); // past the closed days
      put(one, fit(one, date, one.start + by[1] * step), 600);
    });

    /* ---------- Going about ---------- */

    const news = () => box.dispatchEvent(new CustomEvent("week", { detail: { from, to: add(from, many - 1) } }));
    function go(to, keep) {
      const move = Math.sign(between(from, to));
      if (!move) return;
      from = to;
      if (!keep) { day = today >= from && today < add(from, many) ? today : from; cursor = { date: day, slot: cursor.slot }; }
      anchor = null;
      days(move);
      news();
    }
    box.addEventListener("click", (event) => {
      const move = event.target.closest("[data-go]"), one = event.target.closest(".week-stroke[data-id]"), other = event.target.closest(".week-strip button");
      if (move) { const n = Number(move.dataset.go); if (!n && from === monday(today)) { day = today; cursor.date = today; days(); } else go(n ? add(from, n * 7) : monday(today)); }
      else if (other) { day = other.dataset.date; cursor = { date: day, slot: cursor.slot }; days(); strip.querySelector('[aria-pressed="true"]').focus({ preventScroll: true }); }
      else if (one && !dragged) about(one.dataset.id, one);
    });
    grid.addEventListener("focusin", (event) => { const { date, slot } = event.target.dataset; if (date && anchor === null) { cursor = { date, slot: Number(slot) }; } });
    grid.addEventListener("keydown", (event) => {
      if (!event.target.matches(".week-cell")) return;
      const { key } = event, i = shown.indexOf(cursor.date);
      if (key === "Enter" || key === " ") { event.preventDefault(); if (able && !isClosed(cursor.date)) { const at = range(); if (anchor === null) at.end = Math.min(shut, at.start + Math.max(60, step)); ask(at, cellOf(cursor)); } return; }
      if (key === "Escape" && anchor !== null) { event.preventDefault(); return dry(); }
      const by = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], Home: [-i, 0], End: [shown.length - 1 - i, 0], PageUp: [-7, 0], PageDown: [7, 0] }[key];
      if (!by) return;
      event.preventDefault();
      if (event.shiftKey && by[1] && able && !isClosed(cursor.date)) anchor ??= cursor.slot; else if (anchor !== null) dry();
      const date = add(cursor.date, by[0]);
      cursor = { date, slot: Math.max(0, Math.min(slots - 1, cursor.slot + by[1])) };
      if (date < from || date >= add(from, many)) { day = date; if (many < 7 && Math.abs(by[0]) === 1) { cursor.date = day = by[0] > 0 ? add(from, 7) : add(from, many - 8); } go(monday(cursor.date), true); }
      else if (narrow && date !== day) { day = date; days(); }
      if (anchor !== null) paint(range());
      point();
      cellOf(cursor)?.focus({ preventScroll: true });
      cellOf(cursor)?.scrollIntoView({ block: "nearest" });
    });

    box.show = (list) => { events = list.map(clean); if (narrow) days(); else strokes(true); };
    let width = 0;
    new ResizeObserver(() => requestAnimationFrame(() => {
      if (sheet.clientWidth === width || !sheet.clientWidth) return;
      const was = narrow, begun = width;
      width = sheet.clientWidth;
      narrow = width < 560;
      box.toggleAttribute("data-narrow", narrow);
      if (was !== narrow) { hide(); days(); } else strokes(!begun);
    })).observe(sheet);
    if (!box.dataset.now) setInterval(() => { if (box.isConnected && !document.hidden) tell(); }, 30000);
    cursor.slot = Math.max(0, Math.min(slots - 1, Math.round((9 * 60 - open) / step)));
    days();
  }
  window.inkReady(".week", set);
})();
