// Booking a time: people choose a day, how long, and one of the times that are really free. Load after icons.js, brush.js, fields.js and tabs.js,
// and duration.js when people may type how long.
//   <section class="slots" id="visit" aria-label="Book a visit"></section>
//   const visit = inkSlots(document.querySelector("#visit"), {
//     zone: "Kuala Lumpur time",            said beside the times. Always give it
//     from: "2026-12-28", to: "2027-02-28", the first and the last day, as they are called at the place. from is today on this computer when it is left out
//     lengths: [30, 60, 90], length: 60,    minutes. { min: 30, max: 240, step: 30 } lets people type it. Leave both out when every time says its own end
//     notice: 120,                          minutes before the start when booking ends (0)
//     load: async ({ from, to, length, instead, signal }) => slots,     seven days at a time, and again after every answer.
//                                           instead is their own booking that will move, so its time is free for them
//   })
// A slot is { start: "2026-12-29T10:00+08:00", end, id, left: 2, taken: true, note }. The clock people see is the one written there, so write it as the
//   clock at the place shows it, with its offset. We never work out a time zone or summer time: one that is missing or in "Z" is an error, not a guess.
//   To name days without times: return { slots, days: { "2027-01-01": "Closed for New Year" } }
// Seeing a time free is not having it. "book" asks your server: detail.slot, .length, .key (the same when it is tried again, so nothing is booked
//   twice), .again, .instead (the booking it takes the place of) and one of
//     detail.saved({ id })       booked. Words instead of an object are shown
//     detail.taken("words")      somebody was faster: the times are loaded again, and the nearest free ones are offered
//     detail.failed("words")     nothing is lost, and people can try again
//   "cancel"   detail.booked, .saved(), .failed("words")          "choose"   detail.slot, or null
//   visit.slot  visit.booked = { id, start, end }  visit.refresh()  visit.go("2027-01-04")
// openSlots() works the free times out of weekly hours (hours.js) and what is booked, in a page or on a server:
//   openSlots({ hours, except: { "2026-12-25": [], "2026-12-31": [{ from: "09:00", to: "12:00" }] }, busy: [{ from: "…+08:00", to }], from, to, length: 60, step: 30, pause: 10, offset: "+08:00" })
//   from and to are the days a time starts on, so the end of Saturday night is asked for with Sunday. except takes the place of that day's hours. A night belongs to the day it starts on. Two bookings may touch; pause keeps minutes between them.
//   offset may be (day, time) => "+01:00" where the clock changes, and null for a time the clock skips. An hour that comes twice is offered once
(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)"), NS = "http://www.w3.org/2000/svg", MIN = 60000, DAY = 1440, HIGH = 14;
  const make = (tag, className = "", text = "") => { const one = document.createElement(tag); if (className) one.className = className; one.textContent = text; return one; };
  const icon = (name) => `<svg class="glyph" aria-hidden="true"><use href="#icon-${name}"/></svg>`;
  const press = (className, words, name) => { const one = make("button", `button ${className}`); one.type = "button"; if (name) one.innerHTML = icon(name); if (words) one.append(words); return one; };
  // Days are words like 2026-12-07, counted in UTC, so no time zone can move one
  const dayOf = (date) => new Date(`${date}T00:00:00Z`), add = (date, n) => new Date(dayOf(date).getTime() + n * 864e5).toISOString().slice(0, 10);
  const lang = document.documentElement.lang === "en" ? "en-GB" : document.documentElement.lang || undefined, formats = new Map();
  const say = (date, how) => { const key = JSON.stringify(how); if (!formats.has(key)) formats.set(key, new Intl.DateTimeFormat(lang, { timeZone: "UTC", ...how })); return formats.get(key).format(dayOf(date)); };
  const long = (date) => say(date, { weekday: "long", day: "numeric", month: "long" }), short = (date) => say(date, { weekday: "short", day: "numeric", month: "short" });
  const lasts = (minutes) => { const h = Math.floor(minutes / 60), m = minutes % 60; return [h && `${h} h`, (m || !h) && `${m} min`].filter(Boolean).join(" "); };
  const count = (text) => Number(text.slice(0, 2)) * 60 + Number(text.slice(3, 5));

  /* ---------- Moments: a clock with its offset ---------- */

  const STAMP = /^\d{4}-\d\d-\d\dT([01]\d|2[0-3]):[0-5]\d(:[0-5]\d(\.\d+)?)?(Z|[+-]\d\d:\d\d)$/;
  function moment(text, shown) {
    if (!STAMP.test(text ?? "")) throw new TypeError(`"${text}" needs a day, a time and an offset, such as 2026-12-29T10:00+08:00.`);
    if (shown && /Z$/.test(text)) throw new TypeError(`"${text}" is in UTC. Write it as the clock at the place shows it, such as 2026-12-29T10:00+08:00.`);
    return Date.parse(text);
  }
  const offsetOf = (text) => (/Z$/.test(text) ? "+00:00" : text.slice(-6)), dateOf = (text) => text.slice(0, 10), clockOf = (text) => text.slice(11, 16);
  const ahead = (offset) => (offset[0] === "-" ? -1 : 1) * count(offset.slice(1));
  const written = (time, offset) => `${new Date(time + ahead(offset) * MIN).toISOString().slice(0, 16)}${offset}`;

  const NAMES = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"], isTime = (text) => /^([01]\d|2[0-3]):[0-5]\d$/.test(text ?? "");
  window.openSlots = ({ hours = {}, except = {}, busy = [], from, to = from, length, step, pause = 0, offset }) => {
    if (!(length > 0)) throw new TypeError("openSlots needs a length in minutes.");
    const by = step > 0 ? step : length, found = new Map(), booked = busy.map((one) => [moment(one.from), moment(one.to)]);
    const zone = (day, minutes) => { const date = add(day, Math.floor(minutes / DAY)), at = minutes % DAY, time = `${String(Math.floor(at / 60)).padStart(2, "0")}:${String(at % 60).padStart(2, "0")}`, there = typeof offset === "function" ? offset(date, time) : offset; if (there === null) return null; if (!/^[+-]\d\d:\d\d$/.test(there ?? "")) throw new TypeError('openSlots needs the offset of the place, such as "+08:00".'); return { offset: there, time: Date.parse(`${date}T${time}${there}`) }; };
    // The night before the first day may run into it
    for (let day = add(from, -1); day <= to; day = add(day, 1)) for (const one of except[day] ?? hours[NAMES[dayOf(day).getUTCDay()]] ?? []) {
      if (!isTime(one?.from) || !isTime(one?.to)) continue;
      const first = count(one.from), last = count(one.to) + (count(one.to) <= first ? DAY : 0), shut = zone(day, last);
      for (let at = first; at + length <= last; at += by) {
        const begin = zone(day, at);
        if (!begin) continue;
        const start = written(begin.time, begin.offset), end = begin.time + length * MIN;
        if (dateOf(start) < from || dateOf(start) > to || found.has(start) || (shut && end > shut.time)) continue;
        const there = written(end, begin.offset), after = zone(dateOf(there), count(clockOf(there))) ?? begin;
        found.set(start, { start, end: written(end, after.offset), ...(booked.some(([a, b]) => a < end + pause * MIN && begin.time < b + pause * MIN) ? { taken: true } : {}) });
      }
    }
    return [...found.values()].sort((a, b) => Date.parse(a.start) - Date.parse(b.start));
  };

  /* ---------- Choosing one ---------- */

  let made = 0;
  window.inkSlots = (box, given = {}) => {
    const key = `slots-${++made}`, now = given.now ?? Date.now, notice = (given.notice ?? 0) * MIN, first = given.from ?? new Intl.DateTimeFormat("en-CA").format(new Date()), final = given.to ?? null, action = given.action ?? "Book this time";
    const head = make("div", "slots-head"), week = make("div", "slots-week"), title = make("p", "slots-title"), back = press("light icon", "", "chevron-left"), on = press("light icon", "", "chevron-right"), days = make("div", "slots-days"), sheet = make("div", "slots-sheet"), line = document.createElementNS(NS, "svg"), scale = make("div", "slots-scale"), times = make("div", "slots-times"), none = make("div", "slots-none"), foot = make("div", "slots-foot"), told = make("p", "slots-told"), wrong = make("div", "slots-wrong"), acts = make("div", "slots-acts"), go = press("", action), clear = press("secondary", "Clear"), said = make("p", "visually-hidden"), old = make("p", "slots-old"), room = make("div", "slots-room");
    let page = first, day = null, slots = [], names = {}, length = given.length ?? (Array.isArray(given.lengths) ? given.lengths[0] : given.lengths?.min) ?? null;
    let slot = null, booked = null, instead = null, state = "loading", round = 0, stop = null, began = 0, timer = 0, sent = null, tried = null, asking = false;
    if (!given.zone) console.warn("inkSlots: say which time zone the times are in, with zone.");
    box.classList.add("slots");
    box.replaceChildren(room);
    if (!box.hasAttribute("role") && box.matches("div")) box.setAttribute("role", "group");
    said.setAttribute("role", "status");
    wrong.setAttribute("role", "alert");
    back.setAttribute("aria-label", "Earlier days");
    on.setAttribute("aria-label", "Later days");
    line.setAttribute("class", "slots-ink");
    for (const part of [line, scale]) part.setAttribute("aria-hidden", "true");
    for (const [part, words] of [[days, "Day"], [times, "Time"]]) { part.setAttribute("role", "radiogroup"); part.setAttribute("aria-label", words); }
    told.id = `${key}-told`;
    told.tabIndex = -1;
    go.setAttribute("aria-describedby", told.id);
    week.append(back, title, on);
    head.append(week);
    sheet.append(line, scale);
    acts.append(clear, go);
    foot.append(wrong, told, acts); // inside the bar that stays in sight
    room.append(head, old, days, sheet, times, none, foot, said);

    /* ---------- What is free ---------- */

    const begins = (one) => Date.parse(one.start), over = (one) => begins(one) - notice <= now(), free = (one) => !one.taken && one.left !== 0 && !over(one);
    const on_ = (date) => slots.filter((one) => dateOf(one.start) === date), open = (date) => on_(date).filter(free);
    const pageOf = (date) => add(first, Math.max(0, Math.floor((dayOf(date) - dayOf(first)) / 6048e5)) * 7);
    const pageEnd = (from = page) => { const end = add(from, 6); return final && end > final ? final : end; };
    const clean = (list) => list.map((one) => { const start = moment(one.start, true), end = one.end ?? (length ? written(start + length * MIN, offsetOf(one.start)) : null); if (end === null) throw new TypeError(`The time ${one.start} has no end, and there is no length.`); moment(end, true); return { ...one, end }; }).sort((a, b) => begins(a) - begins(b));
    const until_ = (one) => `${clockOf(one.end)}${dateOf(one.end) === dateOf(one.start) ? "" : ` on ${say(dateOf(one.end), { weekday: "long" })}`}`;
    // The same clock twice in one night, when summer time ends: then the offset tells them apart
    const twice = (one, all = on_(dateOf(one.start))) => (all.some((other) => other !== one && clockOf(other.start) === clockOf(one.start) && offsetOf(other.start) !== offsetOf(one.start)) ? ` (UTC${offsetOf(one.start).replace(/^([+-])0?/, "$1").replace(/:00$/, "")})` : "");
    const inWords = (one) => `${long(dateOf(one.start))}, ${clockOf(one.start)}${twice(one)} to ${until_(one)}`;
    async function ask(from) {
      const answer = await given.load({ from, to: pageEnd(from), length, instead, signal: stop.signal });
      return { list: clean(Array.isArray(answer) ? answer : answer?.slots ?? []), days: (Array.isArray(answer) ? null : answer?.days) ?? {} };
    }
    // quiet: the times that are there stay until the new ones come
    async function load({ quiet = false, find = false, stay = false } = {}) {
      const mine = ++round, held = day;
      stop?.abort();
      stop = new AbortController();
      if (!quiet) { state = "loading"; slots = []; }
      box.toggleAttribute("data-loading", true);
      room.setAttribute("aria-busy", "true");
      look();
      try {
        const here = await ask(page);
        let got = here, at = page;
        for (let i = 0; find && mine === round && !got.list.some(free) && i < 26 && !(final && add(at, 7) > final); i++) { at = add(at, 7); got = await ask(at); }
        if (mine !== round) return false;
        if (find && !got.list.some(free)) { state = "ready"; slots = here.list; names = here.days; none.dataset.searched = pageEnd(at); }
        else { page = at; slots = got.list; names = got.days; state = "ready"; delete none.dataset.searched; }
        began = Date.now();
        day = stay && held ? held : held && held >= page && held <= pageEnd() ? held : null;
        if (!day || (!quiet && !open(day).length)) day = slots.find(free) ? dateOf(slots.find(free).start) : day ?? page;
        // What was chosen may be gone by now. After a failure it stays: it may be gone because it is theirs, and the same key tells your server
        if (slot && dateOf(slot.start) >= page && dateOf(slot.start) <= pageEnd() && !sent) {
          const same = slots.find((one) => begins(one) === begins(slot)), was = clockOf(slot.start);
          if (same && free(same)) slot = same;
          else if (!tried) { choose(null, true); warn(`${was} is not free${length ? ` for ${lasts(length)}` : ""} any more. Choose another time.`); }
        }
      } catch (error) {
        if (mine !== round) return false;
        if (error instanceof TypeError) console.error(error);
        if (!quiet) state = "failed";
      }
      box.removeAttribute("data-loading");
      room.removeAttribute("aria-busy");
      look();
      if (!quiet) said.textContent = state === "failed" ? "The times could not be loaded." : `${title.textContent}. ${slots.filter(free).length || "No"} free ${slots.filter(free).length === 1 ? "time" : "times"}.`;
      return state === "ready";
    }
    // A time that has begun goes by itself, without asking the server
    function watch() {
      clearTimeout(timer);
      const next = Math.min(...slots.filter(free).map((one) => begins(one) - notice), slot && !over(slot) ? begins(slot) - notice : Infinity) - now();
      if (Number.isFinite(next)) timer = setTimeout(() => { if (!box.isConnected) return; if (slot && !sent && over(slot)) pass(); look(); }, Math.min(Math.max(next, 0) + 500, 2 ** 31 - 1));
    }
    const pass = () => { const was = clockOf(slot.start); choose(null, true); warn(`It is too late to book ${was}. Choose another time.`); };
    document.addEventListener("visibilitychange", () => { if (!document.hidden && box.isConnected && state === "ready" && !booked && !sent && Date.now() - began > MIN) load({ quiet: true, stay: true }); });

    /* ---------- The days ---------- */

    function layDays() {
      const held = days.contains(document.activeElement), row = [];
      for (let date = page; date <= pageEnd(); date = add(date, 1)) {
        const one = make("button", "slots-day"), all = on_(date), many = all.filter(free).length, words = state !== "ready" ? "" : many ? "" : names[date] ? "Closed" : all.length ? (all.every(over) ? "Over" : "Full") : "None";
        one.type = "button";
        one.dataset.date = date;
        one.setAttribute("role", "radio");
        one.setAttribute("aria-checked", String(date === day));
        one.tabIndex = date === day || (!day && date === page) ? 0 : -1;
        one.setAttribute("aria-label", `${long(date)}${state !== "ready" ? "" : many ? `, ${many} free` : `, ${names[date] ?? { Over: "no more today", Full: "full", None: "no times" }[words]}`}`);
        one.append(make("span", "slots-name", say(date, { weekday: "short" })), make("strong", "", String(Number(date.slice(8)))));
        if (words) one.append(make("small", "", words)); else one.append(strip(all));
        row.push(one);
      }
      days.replaceChildren(...row);
      if (held) days.querySelector('[tabindex="0"]')?.focus({ preventScroll: true });
      const [a, b] = [page, pageEnd()];
      title.textContent = `${say(a, { day: "numeric", month: a.slice(0, 7) === b.slice(0, 7) ? undefined : "short" })} to ${say(b, { day: "numeric", month: "short", year: "numeric" })}`;
      back.disabled = page <= first || Boolean(sent);
      on.disabled = Boolean(final && add(page, 7) > final) || Boolean(sent);
    }
    // Free time that hangs together is one stroke
    function runs(all) {
      const list = [];
      for (const one of all.filter(free)) { const a = begins(one), b = Date.parse(one.end), last = list.at(-1); if (last && a <= last[1]) last[1] = Math.max(last[1], b); else list.push([a, b]); }
      return list;
    }
    function ends(all) { const hour = 60 * MIN, zone = all.length ? ahead(offsetOf(all[0].start)) * MIN : 0, a = Math.min(...all.map(begins)), b = Math.max(...all.map((one) => Date.parse(one.end))); return [Math.floor((a + zone) / hour) * hour - zone, Math.ceil((b + zone) / hour) * hour - zone]; }
    // All seven days have the same scale, so a short night does not look like a long day
    const inDay = (one, end) => (Date.parse(end ? one.end : one.start) - Date.parse(`${dateOf(one.start)}T00:00${offsetOf(one.start)}`)) / MIN;
    function strip(all) {
      const svg = document.createElementNS(NS, "svg");
      svg.setAttribute("viewBox", "0 0 160 28");
      svg.setAttribute("aria-hidden", "true");
      if (!all.length) return svg;
      const a = Math.min(...slots.map((one) => inDay(one))), b = Math.max(...slots.map((one) => inDay(one, true))), zero = begins(all[0]) - inDay(all[0]) * MIN;
      for (const [from, to] of runs(all)) { const x = (((from - zero) / MIN - a) / (b - a)) * 160, path = document.createElementNS(NS, "path"); path.setAttribute("d", window.brushStroke(Math.max(20, ((to - from) / MIN / (b - a)) * 160), 28, Math.round(x), true, true)); path.setAttribute("transform", `translate(${x.toFixed(1)} 0)`); svg.append(path); }
      return svg;
    }

    /* ---------- The line of the day, and the ink of what is chosen ---------- */

    let at = null, frame = 0, spread = null;
    const wet = document.createElementNS(NS, "path");
    wet.setAttribute("class", "slots-wet");
    function drawLine() {
      const shown = slot ?? booked, date = booked && !instead ? dateOf(booked.start) : day, all = on_(date ?? ""), mine = shown && dateOf(shown.start) === date ? shown : null, both = mine && !all.some((one) => begins(one) === begins(mine)) ? [...all, mine] : all, wide = line.clientWidth;
      sheet.hidden = !both.length || state === "failed";
      if (sheet.hidden || !wide) { spread = at = null; return; }
      const [a, b] = ends(both), px = (time) => ((time - a) / (b - a)) * wide, was = spread;
      spread = [a, b, wide, date];
      line.replaceChildren(...runs(all).map(([from, to], i) => { const path = document.createElementNS(NS, "path"), w = Math.max(6, px(to) - px(from)); path.setAttribute("d", window.brushStroke(w, HIGH, i + Number(date.slice(8)), true, true)); path.setAttribute("transform", `translate(${px(from).toFixed(1)} 0)`); return path; }), wet);
      const zone = ahead(offsetOf(both[0].start)) * MIN, hours = Math.round((b - a) / (60 * MIN)), each = [1, 2, 3, 4, 6, 12].find((n) => (wide / hours) * n >= 44) ?? 12;
      scale.replaceChildren(...Array.from({ length: Math.floor(hours / each) + 1 }, (_, i) => { const time = a + i * each * 60 * MIN, one = make("span", "", new Date(time + zone).toISOString().slice(11, 13)); one.style.left = `${(px(time) / wide) * 100}%`; return one; }));
      run(mine ? [px(begins(mine)), px(Date.parse(mine.end))] : null, !was || was.join() !== spread.join());
    }
    const paint = () => { if (!at) return wet.setAttribute("d", ""); wet.setAttribute("d", window.brushStroke(Math.max(6, at[1] - at[0]), HIGH, 3, true, true)); wet.setAttribute("transform", `translate(${at[0].toFixed(1)} 0)`); };
    // The ink runs to the time and is as long as the booking. Its front leaves first
    function run(to, jump) {
      cancelAnimationFrame(frame);
      if (!to) { at = null; return paint(); }
      const from = at ?? (jump ? to : [to[0], to[0] + 4]);
      if (calm.matches || document.hidden || (jump && at) || jump) { at = to; return paint(); }
      if (from[0] === to[0] && from[1] === to[1]) return paint();
      const start = performance.now(), ease = (part) => 1 - (1 - Math.min(1, Math.max(0, part))) ** 3, onward = to[0] >= from[0];
      const step = (time) => { const part = (time - start) / 300, lead = ease(part * 1.35), rest = ease(part * 1.35 - 0.35); at = [from[0] + (to[0] - from[0]) * (onward ? rest : lead), from[1] + (to[1] - from[1]) * (onward ? lead : rest)]; if (part < 1) frame = requestAnimationFrame(step); else at = to; paint(); };
      frame = requestAnimationFrame(step);
    }
    new ResizeObserver(() => { if (line.clientWidth !== spread?.[2]) drawLine(); }).observe(sheet);

    /* ---------- The times ---------- */

    const PARTS = [[5, "After midnight"], [12, "Morning"], [17, "Afternoon"], [24, "Evening"]];
    function layTimes() {
      const held = times.contains(document.activeElement), all = state === "ready" ? on_(day ?? "") : [], some = all.filter((one) => !over(one)), here = slot && some.find((one) => begins(one) === begins(slot)), stopAt = here ?? some.find(free), groups = new Map();
      for (const one of some) { const part = PARTS.find(([end]) => count(clockOf(one.start)) < end * 60)[1]; groups.set(part, [...(groups.get(part) ?? []), one]); }
      times.replaceChildren(...[...groups].map(([name, list]) => {
        const part = make("div", "slots-part"), rows = make("div", "slots-row"), label = make("p", "", name);
        part.setAttribute("role", "presentation");
        for (const one of list) {
          const button = make("button", "slots-time"), able = free(one), chosen = one === here;
          button.type = "button";
          button.dataset.start = one.start;
          button.setAttribute("role", "radio");
          button.setAttribute("aria-checked", String(chosen));
          button.setAttribute("aria-label", `${clockOf(one.start)}${twice(one)} to ${until_(one)}${able ? "" : ", taken"}${able && one.left ? `, ${one.left} left` : ""}${one.note ? `, ${one.note}` : ""}`);
          button.tabIndex = one === stopAt ? 0 : -1;
          button.disabled = Boolean(sent);
          if (!able) button.setAttribute("aria-disabled", "true");
          button.append(make("span", "", `${clockOf(one.start)}${twice(one)}`));
          if (able && (one.left || one.note)) button.append(make("small", "", one.note ?? `${one.left} left`));
          rows.append(button);
        }
        part.append(label, rows);
        return part;
      }));
      times.hidden = !some.some(free);
      if (held) (times.querySelector('[tabindex="0"]') ?? days.querySelector('[tabindex="0"]'))?.focus({ preventScroll: true });
      layNone(all);
    }
    function layNone(all) {
      const held = none.contains(document.activeElement), bits = [];
      if (state === "loading") bits.push(make("p", "quiet", "Looking for free times"));
      else if (state === "failed") { const again = press("secondary", "Try again", "refresh"); again.addEventListener("click", () => load()); bits.push(make("p", "", "The free times could not be loaded. Check your connection."), again); }
      else if (times.hidden) {
        const any = slots.some(free), last = none.dataset.searched;
        bits.push(make("p", "", last ? `Nothing is free until ${long(last)}.` : !any ? "Nothing is free on these days." : names[day] ? `${long(day)}: ${names[day]}.` : all.length ? (all.every(over) ? `It is too late to book on ${long(day)}.` : `${long(day)} is full.`) : `There are no times on ${long(day)}.`));
        const next = slots.find((one) => free(one) && dateOf(one.start) > day) ?? slots.find(free);
        if (next) { const there = press("secondary", `Go to ${short(dateOf(next.start))}`); there.addEventListener("click", () => { day = dateOf(next.start); look(); days.querySelector('[tabindex="0"]').focus({ preventScroll: true }); }); bits.push(there); }
        else if (!last && !(final && add(page, 7) > final)) { const find = press("secondary", "Find the next free time", "search"); find.addEventListener("click", async () => { await load({ find: true }); (times.hidden ? none.querySelector("button") ?? on : times.querySelector('[tabindex="0"]'))?.focus({ preventScroll: true }); }); bits.push(find); }
      }
      none.hidden = !bits.length;
      none.replaceChildren(...bits);
      if (held && !none.contains(document.activeElement)) (none.querySelector("button") ?? days.querySelector('[tabindex="0"]'))?.focus({ preventScroll: true });
    }

    /* ---------- What was chosen, and booking it ---------- */

    function warn(words, more = []) { wrong.replaceChildren(...(words ? [make("p", "error", words), ...more] : [])); wrong.hidden = !words; }
    function layFoot() {
      const held = acts.contains(document.activeElement), done = booked && !instead;
      box.dataset.state = sent ? "sending" : done ? "booked" : slot ? "chosen" : "open";
      for (const part of [head, days]) part.hidden = Boolean(done);
      if (done) { times.hidden = none.hidden = true; }
      told.replaceChildren();
      if (done) told.insertAdjacentHTML("beforeend", icon("success"));
      const shown = slot ?? (done ? booked : null), words = make("span");
      if (shown) words.append(make("strong", "", `${done ? "Booked. " : ""}${inWords(shown)}`), make("small", "", [lasts(Math.round((Date.parse(shown.end) - begins(shown)) / MIN)), given.zone].filter(Boolean).join(", ")));
      else words.append(make("span", "", "Choose a time."), make("small", "", given.zone ? `Times are in ${given.zone}.` : ""));
      told.append(words);
      old.hidden = !instead;
      if (instead) { const keep = press("light", "Keep it"); keep.disabled = Boolean(sent); keep.addEventListener("click", () => { slot = null; tried = null; instead = null; warn(""); look(); told.focus({ preventScroll: true }); }); old.replaceChildren(make("span", "", `Your booking on ${inWords(instead)} stays until the new one is confirmed.`), keep); }
      if (done) {
        const move = press("secondary", asking ? "Keep it" : "Choose another time"), off = press(asking ? "danger" : "light", asking ? "Yes, cancel it" : "Cancel booking");
        if (asking) words.append(make("span", "slots-ask", "Cancel this booking? Somebody else can take the time then."));
        move.disabled = Boolean(sent);
        if (sent) off.setAttribute("aria-busy", "true");
        move.addEventListener("click", () => { if (asking) { asking = false; look(); acts.lastElementChild.focus({ preventScroll: true }); return; } instead = booked; page = pageOf(dateOf(booked.start)); warn(""); load({ stay: true }).then(() => days.querySelector('[tabindex="0"]')?.focus({ preventScroll: true })); });
        off.addEventListener("click", () => { if (sent) return; if (!asking) { asking = true; look(); acts.firstElementChild.focus({ preventScroll: true }); } else undo(); });
        acts.replaceChildren(...(asking ? [move, off] : [off, move]));
      } else {
        acts.replaceChildren(clear, go);
        clear.hidden = !slot;
        clear.disabled = Boolean(sent);
        go.disabled = !slot;
        go.toggleAttribute("aria-busy", false);
        if (sent) go.setAttribute("aria-busy", "true");
        go.lastChild.data = sent ? "Booking…" : tried ? "Try again" : action;
      }
      if (held && !acts.contains(document.activeElement)) acts.querySelector("button:not([hidden], :disabled)")?.focus({ preventScroll: true });
    }
    function look() { layDays(); layTimes(); layFoot(); drawLine(); for (const one of head.querySelectorAll(".slots-length :is(button, input)")) one.disabled = Boolean(sent); watch(); }
    function choose(one, silent) {
      const other = one?.start !== slot?.start;
      slot = one;
      if (other) { tried = null; if (!silent) warn(""); box.dispatchEvent(new CustomEvent("choose", { bubbles: true, detail: { slot: one } })); }
    }
    const fresh = () => window.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
    function book() {
      if (!slot || sent) return;
      if (over(slot)) { pass(); look(); return void days.querySelector('[tabindex="0"]').focus({ preventScroll: true }); }
      const mine = (sent = { slot, key: tried?.key ?? fresh(), again: Boolean(tried) }), from = instead;
      const answer = (act) => (...all) => { if (sent !== mine) return; sent = null; act(...all); };
      warn("");
      look();
      said.textContent = "Booking.";
      box.dispatchEvent(new CustomEvent("book", { bubbles: true, detail: {
        slot: mine.slot, length: Math.round((Date.parse(mine.slot.end) - begins(mine.slot)) / MIN), key: mine.key, again: mine.again, instead: from,
        saved: answer((more) => {
          const { id, words } = typeof more === "string" ? { words: more } : more ?? {};
          booked = { ...mine.slot, id: id ?? mine.slot.id };
          instead = slot = tried = null;
          day = dateOf(booked.start);
          look();
          if (!calm.matches) wet.animate([{ opacity: 0.6 }, { opacity: 1 }], { duration: 700, easing: "ease-out" });
          window.playIcon?.(told.querySelector(".glyph"));
          said.textContent = words ?? "";
          if (words) told.lastElementChild.append(make("span", "slots-ask", words));
          told.focus({ preventScroll: true });
        }),
        // Their time stays on the page as what they wanted, and the nearest free ones stand beside it
        taken: answer(async (words) => {
          const wanted = mine.slot, message = words ?? `Somebody else has just booked ${clockOf(wanted.start)}. Nothing was booked for you.`, gone = () => { for (const one of slots) if (begins(one) === begins(wanted)) one.taken = true; }; // your list may be a moment behind
          choose(null, true);
          gone();
          warn(message);
          look();
          const loaded = await load({ quiet: true, stay: true });
          if (slot || sent || !loaded) return; // they were faster than the list
          gone();
          const near = slots.filter(free).sort((a, b) => Math.abs(begins(a) - begins(wanted)) - Math.abs(begins(b) - begins(wanted))).slice(0, 3).sort((a, b) => begins(a) - begins(b)), row = make("div", "slots-near");
          for (const one of near) { const pick = press("secondary", dateOf(one.start) === dateOf(wanted.start) ? `${clockOf(one.start)}${twice(one)}` : `${say(dateOf(one.start), { weekday: "short" })} ${clockOf(one.start)}`); pick.setAttribute("aria-label", inWords(one)); pick.addEventListener("click", () => { day = dateOf(one.start); choose(one); look(); go.focus({ preventScroll: true }); }); row.append(pick); }
          warn(message, near.length ? [make("p", "", "The nearest free times:"), row] : []);
          look();
          (near.length ? row.firstElementChild : days.querySelector('[tabindex="0"]')).focus({ preventScroll: true });
        }),
        failed: answer((words = "It was not booked. Check your connection and try again.") => {
          tried = { key: mine.key };
          warn(words);
          look();
          go.focus({ preventScroll: true });
          load({ quiet: true, stay: true });
        }),
      } }));
    }
    function undo() {
      const mine = (sent = { off: true }), answer = (act) => (...all) => { if (sent !== mine) return; sent = null; asking = false; act(...all); };
      warn("");
      look();
      box.dispatchEvent(new CustomEvent("cancel", { bubbles: true, detail: { booked,
        saved: answer(() => { const was = booked; booked = null; day = null; page = pageOf(dateOf(was.start)); load().then(() => days.querySelector('[tabindex="0"]')?.focus({ preventScroll: true })); said.textContent = "The booking is cancelled."; }),
        failed: answer((words = "It was not cancelled, so you still have the time. Try again.") => { warn(words); look(); acts.firstElementChild.focus({ preventScroll: true }); }),
      } }));
    }
    go.addEventListener("click", book);
    clear.addEventListener("click", () => { choose(null); look(); (times.querySelector('[tabindex="0"]') ?? days.querySelector('[tabindex="0"]')).focus({ preventScroll: true }); });

    /* ---------- Pressing and the keyboard ---------- */

    const turn = (way) => { const next = add(page, way * 7); if ((way < 0 && page <= first) || (way > 0 && final && next > final)) return false; page = next < first ? first : next; day = null; return true; };
    for (const [button, way] of [[back, -1], [on, 1]]) button.addEventListener("click", () => { if (turn(way)) load(); });
    days.addEventListener("click", (event) => { const one = event.target.closest(".slots-day"); if (!one || sent) return; day = one.dataset.date; look(); });
    days.addEventListener("keydown", async (event) => {
      if (event.altKey || event.ctrlKey || event.metaKey || sent) return;
      const one = event.target.closest(".slots-day"), by = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key], way = { PageDown: 1, PageUp: -1 }[event.key];
      if (!one || (!by && !way && !["Home", "End"].includes(event.key))) return;
      event.preventDefault();
      const to = event.key === "Home" ? page : event.key === "End" ? pageEnd() : by ? add(one.dataset.date, by) : null;
      if (to && to >= page && to <= pageEnd()) { day = to; look(); return void days.querySelector('[tabindex="0"]').focus(); }
      if (!turn(way ?? by)) return;
      if (to) day = to;
      load({ stay: Boolean(to) });
      days.querySelector('[tabindex="0"]').focus();
    });
    const pick = (button) => { const one = slots.find((each) => each.start === button.dataset.start); if (!one || !free(one) || sent) return; choose(one); look(); };
    times.addEventListener("click", (event) => { const one = event.target.closest(".slots-time"); if (one) pick(one); });
    times.addEventListener("keydown", (event) => {
      const one = event.target.closest(".slots-time");
      if (!one || event.altKey || event.ctrlKey || event.metaKey || !["ArrowRight", "ArrowLeft", "ArrowUp", "ArrowDown", "Home", "End"].includes(event.key)) return;
      event.preventDefault();
      const all = [...times.querySelectorAll(".slots-time:not([aria-disabled])")], i = all.indexOf(one);
      let to = { ArrowRight: all[i + 1], ArrowLeft: all[i - 1], Home: all[0], End: all.at(-1) }[event.key];
      // Up and down go to the row above or below, to what is nearest there
      if (/Up|Down/.test(event.key)) {
        const from = one.getBoundingClientRect(), down = event.key === "ArrowDown", rest = all.map((each) => ({ each, box: each.getBoundingClientRect() })).filter(({ box }) => (down ? box.top >= from.bottom - 1 : box.bottom <= from.top + 1));
        to = rest.sort((a, b) => Math.abs(a.box.top - from.top) - Math.abs(b.box.top - from.top) || Math.abs(a.box.left - from.left) - Math.abs(b.box.left - from.left))[0]?.each;
      }
      if (!to) return;
      const { start } = to.dataset;
      pick(to);
      times.querySelector(`[data-start="${start}"]`).focus();
    });

    /* ---------- How long ---------- */

    const lengths = given.lengths;
    function another(minutes) { if (!minutes || minutes === length) return; length = minutes; tried = null; warn(""); if (slot) { day = dateOf(slot.start); page = pageOf(day); } load({ quiet: true, stay: true }); }
    if (Array.isArray(lengths) && lengths.length > 1) {
      const group = make("div", "filter slots-length");
      group.setAttribute("role", "group");
      group.setAttribute("aria-label", "How long");
      for (const minutes of lengths) { const one = make("button", "", lasts(minutes)); one.type = "button"; one.setAttribute("aria-pressed", String(minutes === length)); one.addEventListener("click", () => another(minutes)); group.append(one); }
      head.prepend(group);
    } else if (lengths?.max) {
      const field = make("div", "field slots-length"), label = make("label", "", "How long"), input = make("input", "input");
      input.id = label.htmlFor = `${key}-long`;
      Object.assign(input.dataset, { duration: "", plain: "", min: lengths.min ?? lengths.step ?? 15, max: lengths.max, step: lengths.step ?? 15 });
      input.required = true;
      input.setAttribute("value", length);
      field.append(label, input);
      head.prepend(field);
      let wait = 0;
      input.addEventListener("input", (event) => { event.stopPropagation(); clearTimeout(wait); wait = setTimeout(() => { if (input.checkValidity()) another(Number(input.value)); }, 300); });
    }

    warn("");
    if (given.booked) { booked = { ...given.booked }; day = dateOf(booked.start); moment(booked.start, true); moment(booked.end, true); state = "ready"; look(); }
    else load();
    return {
      refresh: () => load({ quiet: state === "ready", stay: true }),
      go(date) { page = pageOf(date); day = date < first ? first : date; return load({ stay: true }); },
      get slot() { return slot; }, set slot(one) { const found = slots.find((each) => each.start === (one?.start ?? one)); choose(found && free(found) ? found : null); if (found) day = dateOf(found.start); look(); },
      get booked() { return booked; }, set booked(one) { sent = null; instead = slot = tried = null; asking = false; warn(""); booked = one ? { ...one } : null; if (booked) { day = dateOf(booked.start); look(); } else load(); },
      get length() { return length; },
    };
  };
})();
