// Weekly hours: when a place is open, when people can book, or when somebody works, the same every week. Load after icons.js, fields.js and notices.js.
//   <div class="field"><label for="open">Opening hours</label>
//     <input class="input" id="open" name="open" data-hours value='{"mon":[{"from":"09:00","to":"12:00"},{"from":"13:00","to":"17:00"}]}'></div>
//   The value is JSON: a list for every day from "mon" to "sun", and an empty list for a day that is closed.
//     A time belongs to the day it starts on. When "to" is not later than "from" it ends on the next day: 22:00 to 02:00 on Friday
//     ends on Saturday. "to": "00:00" is midnight, and 00:00 to 00:00 is the whole day.
//   It holds no dates and no time zone: 09:00 is nine o'clock where the place is. Keep the zone beside it on your server, and
//     say which one it is with data-zone="Kuala Lumpur time". Without it nothing is said, because we do not know
//   data-step="15"               minutes between two times with the arrow keys (15). People can type any minute
//   data-usual="09:00-17:00"     what a day gets when it is switched on for the first time
//   data-week="sun"              the week starts on Sunday       data-off="Not working"  instead of "Closed"
//   readonly shows the week in plain words        required needs at least one time         disabled
//   input.hours     the same as an object, to read and to set         fillForm(form, { open: { mon: […] } }) works too
//   hoursProblems(value)     what is wrong with it: [{ day, at, words }]. Empty when it is fine
// Something unfinished or overlapping stays as it was typed, says what is wrong, and stops the form. For events on real dates use week.js.
(() => {
  const DAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"], DAY = 1440, WEEK = 7 * DAY, HIGH = 9;
  const NAMES = { mon: "Monday", tue: "Tuesday", wed: "Wednesday", thu: "Thursday", fri: "Friday", sat: "Saturday", sun: "Sunday" };
  const calm = matchMedia("(prefers-reduced-motion: reduce)"), NS = "http://www.w3.org/2000/svg";
  const make = (tag, className = "", text = "") => { const one = document.createElement(tag); if (className) one.className = className; one.textContent = text; return one; };
  const icon = (name) => `<svg class="glyph" aria-hidden="true"><use href="#icon-${name}"/></svg>`;
  const press = (name, label) => { const one = make("button", "button light icon"); one.type = "button"; one.innerHTML = icon(name); one.setAttribute("aria-label", label); return one; };
  const next = (day) => DAYS[(DAYS.indexOf(day) + 1) % 7];
  const isTime = (text) => /^([01]\d|2[0-3]):[0-5]\d$/.test(text ?? ""), count = (text) => Number(text.slice(0, 2)) * 60 + Number(text.slice(3));
  const clock = (minutes) => { const m = ((minutes % DAY) + DAY) % DAY; return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`; };
  // 9, 9.30, 0930, 2pm and 24:00 are all understood
  function parse(text) {
    const match = text.normalize("NFKC").toLowerCase().trim().match(/^(\d{1,2})(?:[:.h]?(\d{2}))?\s*(am|pm)?$/);
    if (!match) return null;
    let hour = Number(match[1]);
    const minute = Number(match[2] ?? 0);
    if (match[3]) { if (hour < 1 || hour > 12) return null; hour = (hour % 12) + (match[3] === "pm" ? 12 : 0); }
    if (hour === 24 && !minute) hour = 0;
    return hour < 24 && minute < 60 ? clock(hour * 60 + minute) : null;
  }
  function read(value) {
    let given = value;
    if (typeof value === "string") { try { given = value.trim() ? JSON.parse(value) : {}; } catch { console.warn("These weekly hours are not JSON."); given = {}; } }
    return Object.fromEntries(DAYS.map((day) => [day, (Array.isArray(given?.[day]) ? given[day] : []).map((one) => ({ from: String(one?.from ?? ""), to: String(one?.to ?? "") }))]));
  }
  // Minutes from Monday 00:00. Only for a pair that can be read
  const whole = ({ from, to }) => from === to && from === "00:00";
  function span(day, one) { const start = DAYS.indexOf(day) * DAY + count(one.from), end = DAYS.indexOf(day) * DAY + count(one.to); return [start, end + (count(one.to) <= count(one.from) ? DAY : 0)]; }
  function problems(value) {
    const week = read(value), found = [], good = [];
    for (const day of DAYS) week[day].forEach((one, at) => {
      if (!isTime(one.from) || !isTime(one.to)) found.push({ day, at, words: !one.from || !one.to ? "Enter both times." : "Enter times like 09:30." });
      else if (one.from === one.to && !whole(one)) found.push({ day, at, words: "It starts and ends at the same time." });
      else good.push({ day, at, one, span: span(day, one) });
    });
    // Sunday night runs into Monday morning, so every pair is also compared one week further
    good.forEach((b, i) => {
      const a = good.find((a, j) => j < i && [0, WEEK, -WEEK].some((by) => a.span[0] < b.span[1] + by && b.span[0] + by < a.span[1]));
      if (a) found.push({ day: b.day, at: b.at, words: `This overlaps with ${a.day === b.day ? "" : `${NAMES[a.day]}, `}${a.one.from} to ${a.one.to}.` });
    });
    return found.sort((a, b) => DAYS.indexOf(a.day) - DAYS.indexOf(b.day) || a.at - b.at);
  }
  window.hoursProblems = problems;

  const ends = (day, one) => (!isTime(one.from) || !isTime(one.to) || count(one.to) > count(one.from) ? "" : whole(one) ? "All day" : one.to === "00:00" ? "Until midnight" : one.from === one.to ? "" : `Ends on ${NAMES[next(day)]}`);
  const inWords = (day, one) => (whole(one) ? "All day" : `${one.from} to ${one.to}${one.to !== "00:00" && ends(day, one) ? ` on ${NAMES[next(day)]}` : ""}`);
  let made = 0;

  window.inkReady("input[data-hours]", (source) => {
    const key = `hours-${++made}`, step = Math.max(1, Number(source.dataset.step) || 15), closed = source.dataset.off ?? "Closed", own = { error: source.dataset.error, empty: source.dataset.empty };
    const order = source.dataset.week === "sun" ? ["sun", ...DAYS.slice(0, 6)] : DAYS, usual = (source.dataset.usual ?? "09:00-17:00").split("-").map((one) => parse(one) ?? ""), label = source.labels[0];
    const box = make("div", "hours"), head = make("div", "hours-scale"), rows = {}, was = {}, said = make("p", "visually-hidden"), about = make("div", "hours-copy");
    let week = read(source.value), writing = false;
    said.setAttribute("role", "status");
    box.setAttribute("role", "group");
    if (label) { label.id ||= `${key}-label`; box.setAttribute("aria-labelledby", label.id); }
    source.after(box);
    source.hidden = true;
    for (const at of [0, 6, 12, 18, 24]) { const one = make("span", "", String(at).padStart(2, "0")); one.style.left = `${(at / 24) * 100}%`; head.append(one); }
    head.setAttribute("aria-hidden", "true");
    box.append(head);
    const off = () => source.matches(":disabled"), still = () => source.readOnly;

    /* ---------- The value ---------- */

    const text = () => JSON.stringify(week);
    function keep() {
      const other = source.value !== text();
      source.value = text();
      judge();
      if (other) { writing = true; for (const type of ["input", "change"]) source.dispatchEvent(new Event(type, { bubbles: true })); writing = false; }
    }
    function judge() {
      const wrong = problems(week), none = source.required && DAYS.every((day) => !week[day].length);
      for (const day of DAYS) {
        const mine = wrong.filter((one) => one.day === day);
        [...rows[day].list.children].forEach((item, at) => {
          const words = mine.find((one) => one.at === at)?.words ?? "", fresh = item.hasAttribute("data-fresh") && /both/.test(words), line = item.querySelector(".error"), more = item.querySelector(".hours-next"), one = week[day][at];
          // Two empty places that have just appeared are not wrong yet
          line.textContent = fresh ? "" : words;
          more.textContent = words || !one ? "" : ends(day, one);
          for (const input of item.querySelectorAll("input")) { if (words && !fresh) input.setAttribute("aria-invalid", "true"); else input.removeAttribute("aria-invalid"); }
        });
        ink(day, new Set(mine.map((one) => one.at)));
      }
      const first = wrong[0], words = first ? own.error ?? `Look at ${NAMES[first.day]}: ${first.words[0].toLowerCase()}${first.words.slice(1)}` : none ? own.empty ?? own.error ?? "Add the hours of at least one day." : "";
      source.setCustomValidity(words);
      if (words) source.dataset.error = words;
      if (source.form) source.form.noValidate = true;
    }
    source.focus = (how) => {
      const [first] = problems(week), row = first && rows[first.day].list.children[first.at];
      if (row) row.removeAttribute("data-fresh");
      judge();
      (row?.querySelector('input[aria-invalid="true"]') ?? box.querySelector(".hours-day input, .hours-row"))?.focus(how);
    };

    /* ---------- The ink: each day is one line of 24 hours ---------- */

    function ink(day, wrong) {
      const { svg } = rows[day], wide = svg.clientWidth, before = DAYS[(DAYS.indexOf(day) + 6) % 7], bits = [];
      if (!wide) return;
      const add = (from, to, name) => { if (to > from) bits.push({ from, to, name }); };
      week[day].forEach((one, at) => { if (isTime(one.from) && isTime(one.to) && (one.from !== one.to || whole(one))) { const [a, b] = span(day, one), zero = DAYS.indexOf(day) * DAY; add(a - zero, Math.min(DAY, b - zero), `${at}${wrong.has(at) ? "!" : ""}`); } });
      // What began yesterday goes on here, from the very edge
      week[before].forEach((one, at) => { if (isTime(one.from) && isTime(one.to) && one.from !== one.to && count(one.to) < count(one.from)) add(0, count(one.to), `y${at}`); });
      const old = new Map([...svg.children].map((one) => [one.dataset.name, one])), used = new Set();
      for (const { from, to, name } of bits) {
        const id = name.replace("!", ""), x = (from / DAY) * wide, w = Math.max(3, ((to - from) / DAY) * wide), path = old.get(id) ?? document.createElementNS(NS, "path"), d = window.brushStroke(w, HIGH, DAYS.indexOf(day) * 3 + bits.length, from > 0 || !id.startsWith("y"), !(to === DAY && week[day][Number(id)] && count(week[day][Number(id)].to) > 0 && !id.startsWith("y")));
        const fresh = !old.has(id);
        used.add(id);
        path.dataset.name = id;
        path.setAttribute("d", d);
        path.setAttribute("transform", `translate(${x.toFixed(1)} 0)`);
        path.toggleAttribute("data-wrong", name.endsWith("!"));
        if (fresh) { svg.append(path); if (rows[day].drawn && !calm.matches) path.animate([{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0 0 0)" }], { duration: 380, easing: "cubic-bezier(0.3, 0.8, 0.3, 1)" }); }
      }
      for (const [id, path] of old) if (!used.has(id)) path.remove();
      rows[day].drawn = true;
    }

    /* ---------- One day ---------- */

    function place(day, at, side) {
      const input = make("input", "input"), one = week[day][at];
      input.value = one[side];
      input.placeholder = side === "from" ? "09:00" : "17:00";
      input.autocomplete = "off";
      input.maxLength = 8;
      input.disabled = off();
      input.setAttribute("aria-label", `${NAMES[day]}, ${side === "from" ? "from" : "to"}${week[day].length > 1 ? `, ${at + 1} of ${week[day].length}` : ""}`);
      input.setAttribute("aria-describedby", `${key}-${day}-${at}-more ${key}-${day}-${at}-error`);
      const settle = () => {
        const time = input.value.trim() === "" ? "" : parse(input.value) ?? input.value.trim();
        input.value = time;
        if (week[day][at]?.[side] === time) return;
        week[day][at][side] = time;
        keep();
      };
      input.addEventListener("input", (event) => { event.stopPropagation(); });
      input.addEventListener("change", (event) => { event.stopPropagation(); settle(); });
      input.addEventListener("focus", () => input.select());
      input.addEventListener("keydown", (event) => {
        const way = { ArrowUp: 1, ArrowDown: -1 }[event.key];
        if (event.key === "Enter") settle(); // before the form reads it
        if (!way || event.isComposing || event.altKey || event.ctrlKey || event.metaKey) return;
        event.preventDefault();
        const now = parse(input.value), start = count(now ?? (side === "from" ? usual[0] || "09:00" : usual[1] || "17:00"));
        input.value = now ? clock(way > 0 ? (Math.floor(start / step) + 1) * step : (Math.ceil(start / step) - 1) * step) : clock(start);
        settle();
        input.select();
      });
      return input;
    }
    function lay(day) {
      const { list, toggle, shut, add, copy } = rows[day], open = week[day].length > 0;
      toggle.checked = open;
      toggle.disabled = off();
      shut.hidden = open;
      add.hidden = copy.hidden = still();
      add.disabled = off();
      copy.disabled = off();
      add.setAttribute("aria-label", open ? `Add another time on ${NAMES[day]}` : `Add a time on ${NAMES[day]}`);
      list.replaceChildren(...week[day].map((one, at) => {
        const item = make("li"), more = make("span", "hours-next"), wrong = make("span", "error");
        if (still()) { item.append(make("span", "hours-said", inWords(day, one)), more, wrong); more.hidden = true; return item; }
        const remove = press("close", `Remove ${one.from && one.to ? inWords(day, one) : "this time"} on ${NAMES[day]}`), dash = make("span", "hours-dash", "to");
        dash.setAttribute("aria-hidden", "true");
        more.id = `${key}-${day}-${at}-more`;
        wrong.id = `${key}-${day}-${at}-error`;
        remove.disabled = off();
        remove.addEventListener("click", () => { week[day].splice(at, 1); lay(day); keep(); said.textContent = week[day].length ? "Removed." : `${NAMES[day]} is ${closed.toLowerCase()}.`; (list.children[Math.min(at, week[day].length - 1)]?.querySelector("button") ?? toggle).focus(); });
        item.append(place(day, at, "from"), dash, place(day, at, "to"), remove, more, wrong);
        return item;
      }));
    }
    function another(day) {
      const last = week[day].at(-1);
      // An hour later, as after a lunch break. When the day is full the places stay empty
      let one = { from: usual[0], to: usual[1] };
      if (last) { const from = isTime(last.to) && isTime(last.from) && count(last.to) > count(last.from) ? count(last.to) + 60 : DAY; one = from + step < DAY ? { from: clock(from), to: clock(Math.min(DAY, from + 180)) } : { from: "", to: "" }; }
      week[day].push(one);
      lay(day);
      const item = rows[day].list.lastElementChild;
      if (!one.from) item.setAttribute("data-fresh", "");
      keep();
      return item;
    }
    for (const day of order) {
      const row = make("div", "hours-row"), name = make("label", "check hours-day"), toggle = make("input"), list = make("ul", "hours-times"), shut = make("span", "hours-closed", closed), add = press("add", ""), copy = press("copy", `Copy ${NAMES[day]} to other days`), svg = document.createElementNS(NS, "svg"), tools = make("div", "hours-tools");
      row.setAttribute("role", "group");
      row.setAttribute("aria-label", NAMES[day]);
      toggle.type = "checkbox";
      toggle.setAttribute("role", "switch");
      if (still()) name.append(make("span", "", NAMES[day])); else name.append(toggle, make("span", "", NAMES[day]));
      svg.setAttribute("class", "hours-ink");
      svg.setAttribute("aria-hidden", "true");
      tools.append(add, copy);
      row.append(name, shut, list, tools, svg);
      box.append(row);
      rows[day] = { row, toggle, list, shut, add, copy, svg, drawn: false };
      for (const type of ["input", "change"]) toggle.addEventListener(type, (event) => event.stopPropagation());
      toggle.addEventListener("change", () => {
        if (toggle.checked) { if (was[day]?.length) { week[day] = was[day]; lay(day); keep(); } else another(day); } else { was[day] = week[day]; week[day] = []; lay(day); keep(); }
        toggle.focus({ preventScroll: true });
      });
      add.addEventListener("click", () => another(day).querySelector("input").select());
      copy.addEventListener("click", () => ask(day));
    }

    /* ---------- The same on other days ---------- */

    function ask(day) {
      const form = make("form", "hours-form"), title = make("h3", "", `Copy ${NAMES[day]} to`), what = make("p", "quiet", week[day].map((one) => inWords(day, one)).join(", ") || closed), days = make("div", "check-list"), foot = make("div", "row"), go = make("button", "button", "Copy"), stop = make("button", "button secondary", "Cancel");
      const tick = (words, value) => { const one = make("label", "check"), input = make("input"); input.type = "checkbox"; if (value) input.value = value; else input.dataset.all = ""; one.append(input, make("span", "", words)); return one; };
      title.id = `${key}-copy`;
      days.append(...order.filter((one) => one !== day).map((one) => tick(NAMES[one], one)));
      const every = tick("Every other day");
      go.disabled = true;
      stop.type = "button";
      foot.append(go, stop);
      const wrap = make("div", "field check-list");
      wrap.append(every, days);
      form.append(title, what, wrap, foot);
      const chosen = () => [...days.querySelectorAll("input:checked")].map((one) => one.value), count = () => { const many = chosen().length; go.disabled = !many; go.textContent = many ? `Copy to ${many} ${many === 1 ? "day" : "days"}` : "Copy"; };
      form.addEventListener("input", () => setTimeout(count)); // after "Every other day" has ticked them
      const shut = () => { about.hidePopover(); rows[day].copy.focus({ preventScroll: true }); };
      stop.addEventListener("click", shut);
      form.addEventListener("submit", (event) => {
        event.preventDefault();
        event.stopPropagation();
        const to = chosen(), old = text();
        for (const one of to) { week[one] = week[day].map((time) => ({ ...time })); lay(one); }
        keep();
        shut();
        const words = `${NAMES[day]} is copied to ${to.length === 1 ? NAMES[to[0]] : `${to.length} days`}.`;
        window.notify(words, { tone: "ok", action: "Undo", onAction: () => { week = read(old); for (const one of to) lay(one); keep(); } });
      });
      about.replaceChildren(form);
      about.setAttribute("aria-labelledby", title.id);
      about.from = rows[day].copy;
      about.showPopover();
      hang();
      days.querySelector("input").focus();
    }
    // Beside the form, never inside it: a form in a form is not allowed
    about.popover = "auto";
    about.setAttribute("role", "dialog");
    about.addEventListener("toggle", (event) => { if (event.newState === "closed" && about.contains(document.activeElement)) about.from?.focus({ preventScroll: true }); });
    function hang() {
      about.removeAttribute("style");
      if (matchMedia("(max-width: 40rem)").matches) return; // there it is a sheet at the bottom
      const from = about.from.getBoundingClientRect(), { offsetWidth: wide, offsetHeight: high } = about, below = innerHeight - from.bottom - 16;
      about.style.left = `${Math.max(8, Math.min(from.right - wide, innerWidth - wide - 8))}px`;
      about.style.top = `${Math.max(8, high <= below ? from.bottom + 8 : Math.min(from.top, innerHeight - high - 8))}px`;
    }

    /* ---------- From outside ---------- */

    const all = () => { for (const day of DAYS) lay(day); judge(); };
    const outside = () => { if (writing) return; week = read(source.value); source.value = text(); all(); };
    source.addEventListener("input", outside);
    source.addEventListener("change", outside);
    source.form?.addEventListener("reset", () => setTimeout(outside));
    Object.defineProperty(source, "hours", { configurable: true, get: () => read(source.value), set(value) { week = read(value); all(); keep(); } });
    box.addEventListener("focusout", (event) => { if (event.relatedTarget && !box.contains(event.relatedTarget)) { for (const one of box.querySelectorAll("[data-fresh]")) one.removeAttribute("data-fresh"); judge(); source.dispatchEvent(new FocusEvent("focusout", { bubbles: true })); } });
    new MutationObserver(all).observe(source, { attributes: true, attributeFilter: ["disabled", "required"] });
    const set = source.closest("fieldset");
    if (set) new MutationObserver(all).observe(set, { attributes: true, attributeFilter: ["disabled"] });
    if (source.dataset.zone) box.append(make("p", "hours-zone", `Times are in ${source.dataset.zone}.`));
    box.append(said);
    (source.form ?? box).after(about);
    source.value = source.defaultValue = text();
    all();
    new ResizeObserver(() => { for (const day of DAYS) ink(day, new Set(problems(week).filter((one) => one.day === day).map((one) => one.at))); }).observe(box);
  });
})();
