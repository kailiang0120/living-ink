// Timeline: every task is a brush stroke that fills with ink as the work gets done. Late work bleeds on to today. Load after icons.js and brush.js.
//   <section class="timeline" aria-label="New branch in Cheras">
//     <ul class="timeline-tasks">
//       <li data-group>Building</li>
//       <li data-id="2" data-from="2026-12-16" data-to="2026-12-19" data-done="70" data-by="Farid Hassan" data-after="1">Repair the floor</li>
//       <li data-id="8" data-on="2027-01-16" data-after="5 6">Opening day</li>
//     </ul>
//   </section>
//   On a task: data-done is 0 to 100, data-after the ids it waits for, data-by, data-note. data-on makes it one moment, drawn as a drop.
//   On the timeline: data-closed="sun 2026-12-25", data-from and data-to for the days shown, data-fit to start with all of it in view,
//   data-read when nothing may be changed.
//   Each group of tasks gets its own brush, worked out from the timeline's name, so it is the same on every visit. data-brush="full",
//   "dry", "lift" or "slant" sets it by hand: on the timeline for its first group, or on one task.
// Drag a stroke to move it, or an end to change how long it takes. Shift with ← → moves it, and Ctrl Shift with ← → moves
// its end. A press opens a card with buttons for the same, so a finger can do it all.
//   box.addEventListener("plan", (event) => { …event.detail.id, .from, .to, .done… })     then
//     event.detail.saved()            the stroke dries
//     event.detail.failed("words")    it goes back to where it was, and people can try again
//   box.show([{ id, title, from, to, on, done, after, by, note }, { group: "Building" }])     after you add or remove tasks
(() => {
  const NS = "http://www.w3.org/2000/svg", HIGH = 22, DAY = 32;
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const fills = window.brushFills, KINDS = Object.keys(fills);
  const icon = (name) => `<svg class="glyph" aria-hidden="true"><use href="#icon-${name}"/></svg>`;
  const make = (tag, className = "", text = "") => { const one = document.createElement(tag); if (className) one.className = className; one.textContent = text; return one; };
  // Days are words like 2026-12-07, counted in UTC, so no time zone can move one
  const dayOf = (date) => new Date(`${date}T00:00:00Z`);
  const add = (date, n) => { const day = dayOf(date); day.setUTCDate(day.getUTCDate() + n); return day.toISOString().slice(0, 10); };
  const between = (a, b) => Math.round((dayOf(b) - dayOf(a)) / 864e5);
  const lang = document.documentElement.lang === "en" ? "en-GB" : document.documentElement.lang || undefined;
  const formats = new Map(); // making a formatter takes far longer than using it, so each is made once
  const say = (date, how) => { const key = JSON.stringify(how); if (!formats.has(key)) formats.set(key, new Intl.DateTimeFormat(lang, { timeZone: "UTC", ...how })); return formats.get(key).format(dayOf(date)); };
  const short = (date) => say(date, { day: "numeric", month: "short" });
  const span = (from, to) => (from === to ? short(from) : `${from.slice(0, 7) === to.slice(0, 7) ? Number(from.slice(8)) : short(from)} to ${short(to)}`);
  const days = (n) => `${n} ${n === 1 ? "day" : "days"}`;
  const seedOf = (id) => [...id].reduce((sum, letter) => (sum * 31 + letter.charCodeAt(0)) % 997, 7);

  // Ink running out over wet paper: as wide as the stroke where it leaves it, then thinner and more uneven
  function bleed(x, w, h, seed) {
    const off = (n) => { const some = Math.sin((n + seed * 5.1) * 12.9898) * 43758.5453; return some - Math.floor(some) - 0.5; };
    const steps = Math.max(3, Math.round(w / 13)), top = [], low = [];
    for (let i = 0; i <= steps; i++) {
      const far = i / steps, slim = (h / 2 - 1.5) * (1 - 0.62 * far ** 1.3), rough = 1 + far * 5;
      top.push([x + w * far, h / 2 - slim + off(i) * rough]);
      low.push([x + w * far, h / 2 + slim + off(i + 60) * rough]);
    }
    const through = (dots) => dots.slice(1).map(([px, py], i) => { const [a, b] = dots[i], m = (a + px) / 2; return `C${m.toFixed(1)} ${b.toFixed(1)} ${m.toFixed(1)} ${py.toFixed(1)} ${px.toFixed(1)} ${py.toFixed(1)}`; }).join("");
    const end = top.at(-1), last = low.at(-1);
    return `M${top[0].map((n) => n.toFixed(1))}${through(top)}C${(end[0] + 5).toFixed(1)} ${end[1].toFixed(1)} ${(end[0] + 5).toFixed(1)} ${last[1].toFixed(1)} ${last.map((n) => n.toFixed(1)).join(" ")}${through(low.reverse())}Z`;
  }
  const drop = "M12 2.6C15.4 2.2 20.8 6.3 21.2 11.2C21.7 16.6 17.4 21.1 12.4 21.3C7.2 21.5 2.7 17.6 2.8 12.3C2.9 7.1 7.4 3.1 12 2.6Z";

  function set(box) {
    const today = box.dataset.today ?? new Intl.DateTimeFormat("en-CA").format(new Date());
    const able = !box.hasAttribute("data-read"), label = box.getAttribute("aria-label") ?? "Timeline";
    const closed = (box.dataset.closed ?? "").toLowerCase().split(/\s+/).filter(Boolean);
    const isClosed = (date) => closed.includes(date) || closed.includes(["sun", "mon", "tue", "wed", "thu", "fri", "sat"][dayOf(date).getUTCDay()]);
    const clean = (one) => {
      if (one.group) return { group: one.group };
      const from = one.on ?? one.from;
      return { id: String(one.id), title: one.title, brush: one.brush, by: one.by, note: one.note, drop: Boolean(one.on), from, to: one.on ?? (one.to > from ? one.to : from), done: Math.max(0, Math.min(100, Number(one.done) || 0)), after: String(one.after ?? "").split(/\s+/).filter(Boolean) };
    };
    box.dataset.tipThrough = ""; // or a tip would lie over the row above and catch the press
    let list = [...box.querySelectorAll(".timeline-tasks > li")].map((item) => clean("group" in item.dataset ? { group: item.textContent.trim() } : { ...item.dataset, title: item.textContent.trim() }));
    let start = "", count = 0, unit = DAY, fit = box.hasAttribute("data-fit"), narrow = false, seen = false, current = null;
    const tasks = () => list.filter((one) => !one.group), find = (id) => list.find((one) => one.id === id);

    box.innerHTML = `<div class="timeline-head"><p class="timeline-when"></p><div class="actions"><button class="button light" type="button" data-fit-all></button><button class="button light" type="button" data-now>Today</button></div></div>
      <div class="timeline-view"><div class="timeline-sheet"><div class="timeline-axis" aria-hidden="true"></div><div class="timeline-back" aria-hidden="true"></div><svg class="timeline-threads" aria-hidden="true"></svg><ul class="timeline-rows"></ul></div></div><p class="visually-hidden" role="status"></p>`;
    const [when, whole, view, sheet, axis, back, threads, rows, said] = [".timeline-when", "[data-fit-all]", ".timeline-view", ".timeline-sheet", ".timeline-axis", ".timeline-back", ".timeline-threads", ".timeline-rows", "[role=status]"].map((name) => box.querySelector(name));
    rows.setAttribute("aria-label", label);
    const card = make("div", "month-card timeline-card");
    card.popover = "auto";
    box.append(card);

    /* ---------- What a task says ---------- */

    const late = (one) => (one.done < 100 && one.to < today ? between(one.to, today) : 0);
    const clash = (one) => one.after.map(find).filter((other) => other && other.to >= one.from && other.done < 100);
    const state = (one) => (one.done === 100 ? "Done" : late(one) ? `${days(late(one))} late` : one.drop ? short(one.from) : one.done ? `${one.done}%` : "");
    function tell(one) {
      const waits = clash(one), facts = [one.title, one.drop ? short(one.from) : span(one.from, one.to), one.done === 100 ? "done" : one.drop ? "" : `${one.done}% done`, late(one) ? `${days(late(one))} late` : "", one.by].filter(Boolean);
      if (waits.length) facts.push(`starts before ${waits.map((other) => other.title).join(" and ")} is done`);
      one.button.setAttribute("aria-label", facts.join(", "));
      one.button.dataset.tip = [one.drop ? short(one.from) : span(one.from, one.to), one.drop || one.done === 100 ? "" : `${one.done}% done`, one.by].filter(Boolean).join(", ");
      one.words.textContent = one.moving ? (one.drop ? short(one.from) : span(one.from, one.to)) : state(one);
      one.button.parentElement.toggleAttribute("data-late", late(one) > 0);
      one.button.parentElement.toggleAttribute("data-done", one.done === 100);
      one.button.parentElement.toggleAttribute("data-clash", waits.length > 0);
    }

    /* ---------- The ink. Its ends, its fill and its bleeding each have their own spring ---------- */

    const target = (one) => { const a = between(start, one.from), b = between(start, one.to) + 1; return { a, b, d: one.done / 100, l: late(one) ? between(start, today) + 0.5 : b }; };
    let frame = 0, before = 0;
    function draw(one) {
      const { a, b, d, l } = one.at, x = a * unit, w = Math.max(9, (b - a) * unit), seed = seedOf(one.id), run = Math.max(0, (l - b) * unit);
      if (one.drop) one.button.style.left = `${((a + 0.5) * unit - 12).toFixed(1)}px`;
      else {
        Object.assign(one.button.style, { left: `${x.toFixed(1)}px`, width: `${w.toFixed(1)}px` });
        one.wash.setAttribute("d", fills.full(w, HIGH, seed));
        // The filled part has its own wet tip
        one.ink.setAttribute("d", d * w < 3 ? "" : fills[one.kind](d * w, HIGH, seed));
        one.run.setAttribute("d", run < 2 ? "" : bleed(w - 5, run + 5, HIGH, seed));
      }
      const wide = one.wordsWide ??= one.words.offsetWidth, end = one.drop ? (a + 0.5) * unit + 12 : x + w + run;
      one.words.style.left = `${(end + 8 + wide > count * unit ? Math.max(0, (one.drop ? (a + 0.5) * unit - 12 : x) - 8 - wide) : end + 8).toFixed(1)}px`;
    }
    // A thread from the foot of one stroke to the head of the next
    function sew() {
      threads.replaceChildren();
      const names = narrow ? 0 : parseFloat(getComputedStyle(box).getPropertyValue("--names")) * parseFloat(getComputedStyle(document.documentElement).fontSize);
      for (const one of tasks()) for (const other of one.after.map(find)) {
        if (!other?.at || !one.at) continue;
        const down = one.y > other.y ? 1 : -1, x1 = names + (other.drop ? (other.at.a + 0.5) * unit : other.at.b * unit - 9), y1 = other.y + down * (HIGH / 2);
        const x2 = names + (one.drop ? (one.at.a + 0.5) * unit - 12 : one.at.a * unit), path = document.createElementNS(NS, "path");
        path.setAttribute("d", x2 - x1 > 12 ? `M${x1.toFixed(1)} ${y1}V${one.y - down * 9}Q${x1.toFixed(1)} ${one.y} ${(x1 + 9).toFixed(1)} ${one.y}H${(x2 - 1).toFixed(1)}` : `M${x1.toFixed(1)} ${y1}C${x1.toFixed(1)} ${y1 + down * 14} ${(x2 + 7).toFixed(1)} ${one.y - down * (HIGH / 2 + 14)} ${(x2 + 7).toFixed(1)} ${one.y - down * (HIGH / 2)}`);
        path.toggleAttribute("data-clash", other.to >= one.from && other.done < 100);
        path.toggleAttribute("data-near", current === one || current === other);
        threads.append(path);
      }
    }
    function tick(time) {
      let left = Math.min(0.05, (time - (before || time)) / 1000), busy = false;
      before = time;
      const goals = new Map(tasks().map((one) => [one, one.pull ?? one.goal]));
      for (; left > 0; left -= 1 / 240) for (const [one, goal] of goals) for (const key of ["a", "b", "d", "l"]) {
        const way = Math.sign(goal.b + goal.a - one.at.a - one.at.b), ahead = (key === "a" && way < 0) || (key === "b" && way > 0);
        const [stiff, drag] = key === "d" ? [70, 15] : key === "l" ? [60, 14] : one.pull || ahead ? [620, 44] : [260, 27];
        one.v[key] += ((goal[key] - one.at[key]) * stiff - one.v[key] * drag) / 240;
        one.at[key] += one.v[key] / 240;
      }
      for (const [one, goal] of goals) {
        const still = ["a", "b", "d", "l"].every((key) => Math.abs(goal[key] - one.at[key]) < 0.004 && Math.abs(one.v[key]) < 0.02);
        if (still) { Object.assign(one.at, goal); one.v = { a: 0, b: 0, d: 0, l: 0 }; } else busy = true;
        if (!still || !one.still) draw(one);
        one.still = still;
      }
      sew();
      if (busy) frame = requestAnimationFrame(tick); else frame = before = 0;
    }
    function settle(jump) {
      for (const one of tasks()) {
        if (!one.pull) one.goal = target(one);
        tell(one);
        one.wordsWide = undefined;
        if (jump || calm.matches) { one.at = { ...(one.pull ?? one.goal) }; one.v = { a: 0, b: 0, d: 0, l: 0 }; draw(one); }
        one.still = false;
      }
      if (jump || calm.matches) sew(); else if (seen && !frame) frame = requestAnimationFrame(tick);
    }

    /* ---------- The sheet ---------- */

    function measure() {
      const names = narrow ? 0 : rows.querySelector(".timeline-name")?.offsetWidth ?? 0;
      unit = fit ? Math.max(1.5, (view.clientWidth - names) / count) : DAY;
      sheet.style.setProperty("--wide", `${(count * unit).toFixed(2)}px`);
      whole.textContent = fit ? "Show days" : "Show all";
      const months = make("div", "timeline-months"), numbers = make("div", "timeline-numbers");
      back.replaceChildren();
      for (let i = 0; i < count; i++) {
        const date = add(start, i), number = Number(date.slice(8)), monday = dayOf(date).getUTCDay() === 1;
        if (!i || number === 1) {
          const left = Math.min(count - i, between(date, `${add(`${date.slice(0, 7)}-01`, 32).slice(0, 7)}-01`)), name = make("span"), wide = left * unit;
          name.style.width = `${wide}px`;
          if (wide > 34) name.append(make("span", "", say(date, wide > 120 ? { month: "long", year: "numeric" } : { month: "short" })));
          months.append(name);
        }
        if (unit >= 22 || (monday && unit * 7 >= 24)) {
          const cell = make("span", "", String(number));
          cell.style.left = `${i * unit}px`;
          cell.style.width = `${unit >= 22 ? unit : unit * Math.min(7, count - i)}px`;
          cell.toggleAttribute("data-week", unit < 22);
          cell.toggleAttribute("data-today", date === today && unit >= 22);
          cell.toggleAttribute("data-closed", isClosed(date) && unit >= 22);
          numbers.append(cell);
        }
        if (isClosed(date) || monday) {
          const band = make("i");
          band.style.left = `${i * unit}px`;
          if (isClosed(date)) { band.style.width = `${unit}px`; band.toggleAttribute("data-closed", true); }
          back.append(band);
        }
      }
      if (today >= start && between(start, today) < count) { const line = make("b"); line.style.left = `${(between(start, today) + 0.5) * unit}px`; back.append(line); }
      axis.replaceChildren(make("div", "timeline-corner"), months, numbers);
      const top = sheet.getBoundingClientRect().top;
      for (const one of tasks()) { const at = one.button.getBoundingClientRect(); one.y = at.top - top + at.height / 2; }
      threads.setAttribute("width", sheet.offsetWidth);
      threads.setAttribute("height", sheet.offsetHeight);
    }
    function build() {
      const all = tasks(), first = all.map((one) => one.from).sort()[0] ?? today, last = all.map((one) => one.to).sort().at(-1) ?? today;
      start = box.dataset.from ?? add(first, -((dayOf(first).getUTCDay() + 6) % 7));
      count = Math.max(14, between(start, box.dataset.to ?? add(last > today ? last : today, 7)) + 1);
      when.textContent = `${short(start)} to ${say(add(start, count - 1), { day: "numeric", month: "short", year: "numeric" })}`;
      rows.replaceChildren();
      let turn = KINDS.includes(box.dataset.brush) ? KINDS.indexOf(box.dataset.brush) : seedOf(label) % KINDS.length;
      list.forEach((one, i) => { if (one.group) { if (i) turn++; } else one.kind = KINDS.includes(one.brush) ? one.brush : KINDS[turn % KINDS.length]; });
      for (const one of list) {
        const row = make("li", one.group ? "timeline-group" : "timeline-row");
        const name = make("span", "timeline-name", one.group ?? one.title);
        row.append(name);
        rows.append(row);
        if (one.group) continue;
        name.setAttribute("aria-hidden", "true"); // the stroke says it, with its dates
        name.dataset.tipCut = "";
        const lane = make("div", "timeline-lane"), button = make("button", one.drop ? "timeline-drop" : "timeline-stroke");
        button.type = "button";
        button.dataset.id = one.id;
        button.dataset.kind = one.kind;
        button.innerHTML = one.drop ? `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${drop}"/></svg>` : `<svg aria-hidden="true"><path class="run"/><path class="wash"/><path class="ink"/></svg>${able ? "<i data-end=\"a\"></i><i data-end=\"b\"></i>" : ""}`;
        if (able) { button.dataset.tipKeys = "Shift \u2190 \u2192"; button.setAttribute("aria-keyshortcuts", "Shift+ArrowLeft Shift+ArrowRight Control+Shift+ArrowLeft Control+Shift+ArrowRight"); }
        const words = make("span", "timeline-words");
        words.setAttribute("aria-hidden", "true");
        lane.append(button, words);
        lane.toggleAttribute("data-blank", !seen && !calm.matches);
        row.append(lane);
        const [run, wash, ink] = one.drop ? [] : button.querySelectorAll("path"), at = target(one);
        Object.assign(one, { button, words, run, wash, ink, goal: at, pull: null, at: seen || calm.matches ? { ...at } : { a: at.a, b: at.a, d: 0, l: at.a }, v: { a: 0, b: 0, d: 0, l: 0 } });
      }
      focusable(current && find(current.id) ? find(current.id) : tasks()[0]);
      measure();
      settle(seen || calm.matches);
      if (!seen && !calm.matches) tasks().forEach(draw);
    }
    // One stop for the Tab key; the arrows go from there
    function focusable(one) { for (const other of tasks()) other.button.tabIndex = other === one ? 0 : -1; }
    function show(date, smooth) {
      const names = narrow ? 0 : rows.querySelector(".timeline-name")?.offsetWidth ?? 0;
      view.scrollTo({ left: between(start, date) * unit - (view.clientWidth - names) * 0.3, behavior: smooth && !calm.matches ? "smooth" : "auto" });
    }

    /* ---------- Saving ---------- */

    const facts = ({ from, to, done }) => ({ from, to, done });
    const same = (a, b) => a.from === b.from && a.to === b.to && a.done === b.done;
    function save(one, was) {
      clearTimeout(one.timer);
      one.was = null;
      if (same(one, was)) return;
      const now = facts(one), turn = (one.turn = (one.turn ?? 0) + 1), lane = one.button.parentElement;
      lane.removeAttribute("data-drying");
      lane.toggleAttribute("data-wet", true);
      const hit = [...clash(one).map((other) => `It starts before ${other.title} is done.`), ...tasks().filter((other) => clash(other).includes(one)).map((other) => `${other.title} starts before it is done.`)];
      said.textContent = `${one.title}, ${span(one.from, one.to)}${one.drop ? "" : `, ${one.done}% done`}. ${hit.join(" ")}`;
      const last = () => { if (turn !== one.turn) return false; one.turn++; lane.removeAttribute("data-wet"); return true; }; // a later change has its own answer
      box.dispatchEvent(new CustomEvent("plan", { detail: { id: one.id, title: one.title, ...now,
        saved: () => { if (!last()) return; lane.toggleAttribute("data-drying", true); setTimeout(() => lane.removeAttribute("data-drying"), 1000); },
        failed: (message = "Not saved. Check your connection.") => {
          if (!last()) return;
          clearTimeout(one.timer);
          one.was = null;
          Object.assign(one, was);
          settle();
          if (card.one === one) fill();
          const text = `${one.title} went back to ${span(one.from, one.to)}. ${message}`;
          if (window.notify) window.notify(text, { tone: "danger", action: "Try again", onAction: () => { Object.assign(one, now); settle(); save(one, was); } }); else said.textContent = text;
        } } }));
    }
    // Small steps, by key or button, are saved together once they stop
    function step(one, change) {
      one.was ??= facts(one);
      change();
      settle();
      if (card.one === one) fill();
      clearTimeout(one.timer);
      one.timer = setTimeout(() => save(one, one.was), 600);
    }
    const move = (one, n) => step(one, () => { one.from = add(one.from, n); one.to = add(one.to, n); });
    const stretch = (one, n) => step(one, () => { const to = add(one.to, n); if (to >= one.from) one.to = to; });
    const fillTo = (one, n) => step(one, () => { one.done = Math.max(0, Math.min(100, n)); });

    /* ---------- The card ---------- */

    function fill() {
      const { one } = card, wait = clash(one);
      card.querySelector("[data-value=from]").textContent = short(one.from);
      const end = card.querySelector("[data-value=to]"), done = card.querySelector("[data-value=done]");
      if (end) end.textContent = short(one.to);
      done.textContent = one.drop ? (one.done === 100 ? "Yes" : "No") : `${one.done}%`;
      for (const button of card.querySelectorAll("[data-step]")) {
        const [what, n] = button.dataset.step.split(" ");
        button.setAttribute("aria-disabled", String((what === "to" && n < 0 && one.to === one.from) || (what === "done" && (n < 0 ? one.done === 0 : one.done === 100))));
      }
      const warn = card.querySelector(".timeline-warn");
      warn.textContent = late(one) ? `${days(late(one))} late.` : wait.length ? `Starts before ${wait.map((other) => other.title).join(" and ")} is done.` : "";
      warn.hidden = !warn.textContent;
    }
    function open(one) {
      card.one = one;
      card.setAttribute("role", "dialog");
      card.setAttribute("aria-label", one.title);
      const table = make("div", "timeline-facts"), close = make("button", "button light", "Close"), actions = make("div", "actions"), warn = make("p", "timeline-warn");
      warn.setAttribute("role", "status");
      const line = (name, what, less, more, by) => {
        const value = make("span"), buttons = make("span", "timeline-steps");
        value.dataset.value = what;
        if (able) for (const [sign, words, n] of [["minus", less, -by], ["add", more, by]]) { const button = make("button", "button light icon"); button.type = "button"; button.innerHTML = icon(sign); button.setAttribute("aria-label", words); button.dataset.step = `${what} ${n}`; buttons.append(button); }
        table.append(make("span", "quiet", name), value, buttons);
      };
      if (one.drop) line("On", "from", "One day earlier", "One day later", 1);
      else { line("Starts", "from", "Start one day earlier", "Start one day later", 1); line("Ends", "to", "End one day earlier", "End one day later", 1); }
      line("Done", "done", one.drop ? "Not done" : "10% less done", one.drop ? "Done" : "10% more done", one.drop ? 100 : 10);
      close.type = "button";
      close.addEventListener("click", () => { card.hidePopover(); one.button.focus({ preventScroll: true }); });
      actions.append(close);
      card.replaceChildren(make("strong", "", one.title), ...(one.by ? [make("p", "quiet", one.by)] : []), ...(one.note ? [make("p", "", one.note)] : []), table, warn, actions);
      fill();
      // After the press that asked for it has ended, or that press would close it again
      setTimeout(() => {
        if (!card.matches(":popover-open")) card.showPopover();
        const at = one.button.getBoundingClientRect(), area = view.getBoundingClientRect(), gap = 6, w = card.offsetWidth, h = card.offsetHeight, up = at.bottom + gap + h > innerHeight - gap && at.top - gap - h > gap;
        card.style.left = `${Math.max(gap, Math.min(Math.max(at.left, area.left + gap), innerWidth - w - gap))}px`;
        card.style.top = `${Math.max(gap, up ? at.top - gap - h : Math.min(at.bottom + gap, innerHeight - h - gap))}px`;
        (card.querySelector("[data-step]") ?? close).focus({ preventScroll: true });
      });
    }
    card.addEventListener("click", (event) => {
      const button = event.target.closest("[data-step]");
      if (!button || button.getAttribute("aria-disabled") === "true") return;
      const [what, n] = button.dataset.step.split(" "), { one } = card;
      if (what === "from") move(one, Number(n)); else if (what === "to") stretch(one, Number(n)); else fillTo(one, one.done + Number(n));
    });
    card.addEventListener("toggle", (event) => { if (event.newState === "closed") card.one = null; });

    /* ---------- Dragging ---------- */

    let held = null, dragged = false;
    function follow() {
      const { one, was, end, x } = held, far = (held.now - x + view.scrollLeft - held.scroll) / unit, whole = Math.round(far), long = between(was.from, was.to);
      const at = { a: between(start, was.from), b: between(start, was.to) + 1 };
      if (end === "a") { one.from = add(was.from, Math.min(whole, long)); at.a += Math.min(far, long); }
      else if (end === "b") { one.to = add(was.to, Math.max(whole, -long)); at.b += Math.max(far, -long); }
      else { one.from = add(was.from, whole); one.to = add(was.to, whole); at.a += far; at.b += far; }
      one.pull = { ...at, d: one.done / 100, l: Math.max(at.b, late(one) ? between(start, today) + 0.5 : at.b) };
      settle();
    }
    rows.addEventListener("pointerdown", (event) => {
      const button = event.target.closest("[data-id]");
      dragged = false;
      if (!button || !able || event.button || event.pointerType === "touch") return;
      const one = find(button.dataset.id);
      if (one.was) save(one, one.was); // small steps still waiting are saved first
      held = { one, id: event.pointerId, x: event.clientX, now: event.clientX, scroll: view.scrollLeft, was: facts(one), end: event.target.dataset.end, moved: false };
      button.setPointerCapture(event.pointerId);
    });
    rows.addEventListener("pointermove", (event) => {
      if (event.pointerId !== held?.id) return;
      held.now = event.clientX;
      if (!held.moved) {
        if (Math.abs(event.clientX - held.x) < 4) return;
        held.moved = held.one.moving = true;
        box.toggleAttribute("data-dragging", true);
        held.one.button.parentElement.toggleAttribute("data-held", true);
        roll();
      }
      follow();
    });
    // Near an edge the days run on under the hand
    function roll() {
      if (!held?.moved) return;
      const at = view.getBoundingClientRect(), names = narrow ? 0 : rows.querySelector(".timeline-name").offsetWidth, near = held.now - (at.right - 36) > 0 ? 1 : at.left + names + 36 - held.now > 0 ? -1 : 0, was = view.scrollLeft;
      if (near) { view.scrollLeft += near * 7; if (view.scrollLeft !== was) follow(); }
      requestAnimationFrame(roll);
    }
    function release(keep) {
      if (!held) return;
      const { one, was, moved } = held;
      held = null;
      if (!moved) return;
      dragged = true; // the click that ends a drag does not open the card
      one.pull = null;
      one.moving = false;
      box.removeAttribute("data-dragging");
      one.button.parentElement.removeAttribute("data-held");
      if (!keep) Object.assign(one, was);
      settle();
      save(one, was);
    }
    rows.addEventListener("pointerup", (event) => { if (event.pointerId === held?.id) release(true); });
    rows.addEventListener("pointercancel", () => release(false));
    addEventListener("keydown", (event) => { if (event.key === "Escape" && held?.moved) { event.preventDefault(); release(false); } });

    /* ---------- Keys, pointing and buttons ---------- */

    rows.addEventListener("click", (event) => {
      const button = event.target.closest("[data-id]");
      if (button && !dragged) open(find(button.dataset.id));
      dragged = false;
    });
    rows.addEventListener("keydown", (event) => {
      const one = find(event.target.dataset?.id), all = tasks(), i = all.indexOf(one), side = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
      if (!one) return;
      if (side && event.shiftKey && able) {
        event.preventDefault();
        if (event.ctrlKey || event.metaKey) { if (!one.drop) stretch(one, side); } else move(one, side);
        one.button.scrollIntoView({ block: "nearest", inline: "nearest" });
        return;
      }
      const to = { ArrowDown: i + 1, ArrowUp: i - 1, ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: all.length - 1 }[event.key];
      if (to === undefined || event.shiftKey || event.ctrlKey || event.metaKey || event.altKey) return;
      event.preventDefault();
      const next = all[Math.max(0, Math.min(all.length - 1, to))];
      focusable(next);
      next.button.focus();
    });
    const point = (one) => { if (one === current || held) return; current = one; if (!frame) sew(); };
    rows.addEventListener("focusin", (event) => { const one = find(event.target.dataset?.id); if (one) { focusable(one); point(one); } });
    rows.addEventListener("focusout", () => point(null));
    rows.addEventListener("pointerover", (event) => point(find(event.target.closest(".timeline-row")?.querySelector("[data-id]").dataset.id) ?? null));
    rows.addEventListener("pointerleave", () => point(null));
    box.querySelector("[data-now]").addEventListener("click", () => show(today, true));
    whole.addEventListener("click", () => {
      const old = unit, middle = (view.scrollLeft + view.clientWidth / 2) / old;
      fit = !fit;
      measure();
      settle(true);
      view.scrollLeft = middle * unit - view.clientWidth / 2;
      // The sheet unfolds or folds from where it was
      if (!calm.matches) for (const part of [axis, back, rows]) part.animate([{ opacity: 0.2 }, { opacity: 1 }], { duration: 260, easing: "ease-out" });
    });

    box.show = (more) => { list = more.map(clean); build(); };
    let width = 0;
    new ResizeObserver(() => requestAnimationFrame(() => {
      if (view.clientWidth === width || !view.clientWidth) return;
      const begun = width;
      width = view.clientWidth;
      narrow = width < 560;
      box.toggleAttribute("data-narrow", narrow);
      if (!begun) { build(); show(today); watcher.observe(view); } else { measure(); if (seen || calm.matches) settle(true); else tasks().forEach(draw); }
    })).observe(view);
    // The first time it is seen, the strokes are painted one after another
    const watcher = new IntersectionObserver((news) => { const { isIntersecting } = news.at(-1);
      if (!isIntersecting || !tasks().length) return;
      watcher.disconnect();
      const all = tasks();
      for (const one of all) one.pull = { ...one.at };
      seen = true;
      all.forEach((one, i) => setTimeout(() => { one.pull = null; one.button.parentElement.removeAttribute("data-blank"); one.goal = target(one); if (!frame) frame = requestAnimationFrame(tick); }, calm.matches ? 0 : i * 70));
    }, { threshold: 0.25 });
    // Paper cannot scroll, so all of it is drawn to fit
    let kept;
    addEventListener("beforeprint", () => { kept = fit; fit = true; seen = true; for (const one of tasks()) { one.pull = null; one.button.parentElement.removeAttribute("data-blank"); } measure(); settle(true); });
    addEventListener("afterprint", () => { fit = kept; measure(); settle(true); });
  }
  window.inkReady(".timeline", set);
})();
