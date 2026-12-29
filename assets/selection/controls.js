// Custom dropdown, date picker and time picker. Load after icons.js. Write normal controls:
//   <select class="input" data-control>            with <option>s; add data-search or multiple
//   <input class="input" type="date" data-control>  min and max are respected
//   <input class="input" type="time" data-control>  step (in seconds) sets the gap between minutes; default 5 minutes
//   <input class="input" list="makers" data-control>  with a <datalist id="makers">: suggestions while typing, and people's own words too
// The real control stays in the page, hidden, and keeps the value, so forms and "change" events
// work as usual. Without JavaScript, people get the browser's own control.
// enhanceControls(container) sets up those not in the page yet. After setting .value in code,
// dispatch a "change" event on the control so the new value shows.
(() => {
  let count = 0;
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const icon = (name) => `<svg class="glyph" aria-hidden="true"><use href="#icon-${name}"/></svg>`;
  const announce = (control) => ["input", "change"].forEach((type) => control.dispatchEvent(new Event(type, { bubbles: true })));

  // A panel that floats below its field, or above when there is more room there
  function popup(anchor, panel) {
    const gap = 6;
    let shown = false;
    let up = false;
    // keepSide: stay above or below while the contents change, so the list does not jump
    function place(keepSide) {
      const box = anchor.getBoundingClientRect();
      const below = innerHeight - box.bottom - gap * 2;
      const above = box.top - gap * 2;
      panel.style.maxHeight = "";
      const limit = panel.matches(".options") ? 320 : Infinity;
      const wanted = Math.min(panel.offsetHeight, limit);
      if (keepSide !== true) up = wanted > below && above > below;
      panel.style.maxHeight = `${Math.max(80, Math.min(limit, up ? above : below))}px`;
      if (panel.matches(".options")) panel.style.minWidth = `${box.width}px`;
      panel.style.left = `${Math.max(gap, Math.min(box.left, innerWidth - panel.offsetWidth - gap))}px`;
      panel.style.top = `${up ? box.top - gap - panel.offsetHeight : box.bottom + gap}px`;
      panel.style.transformOrigin = up ? "bottom" : "top";
    }
    const follow = (event) => { if (!panel.contains(event.target)) place(); };
    return {
      isOpen: () => shown,
      fit: () => place(true),
      open() {
        shown = true;
        panel.showPopover();
        place();
        addEventListener("scroll", follow, true);
        addEventListener("resize", place);
      },
      close() {
        shown = false;
        panel.hidePopover();
        removeEventListener("scroll", follow, true);
        removeEventListener("resize", place);
      },
    };
  }

  /* ---------- Dropdown ---------- */

  // Options on the select: data-search adds a search box, multiple lets people choose several.
  // On an option: data-note is a second line, data-icon an icon, hidden keeps it out of the list
  // (for "Choose a branch"). <optgroup> makes headings.
  function dropdown(select) {
    const id = `dropdown-${++count}`;
    const several = select.multiple;
    const searchable = "search" in select.dataset;

    const wrap = document.createElement("div");
    wrap.className = "dropdown";
    wrap.innerHTML = `<button class="input" type="button" role="combobox" aria-haspopup="listbox" aria-expanded="false" aria-controls="${id}"><span class="value"></span>${icon("chevron-down")}</button>
      <div class="options" popover="manual">${searchable ? `<div class="input-wrap"><svg class="glyph lead" aria-hidden="true"><use href="#icon-search"/></svg><input class="input" type="search" role="combobox" aria-expanded="true" aria-autocomplete="list" aria-controls="${id}" autocomplete="off"></div>` : ""}<ul class="option-list" id="${id}" role="listbox"${several ? ' aria-multiselectable="true"' : ""}></ul>${searchable ? '<p class="no-match" role="status"></p>' : ""}</div>`;
    const [trigger, panel] = wrap.children;
    const value = trigger.firstElementChild;
    const list = panel.querySelector("ul");
    const search = panel.querySelector("input");
    const none = panel.querySelector(".no-match");
    const flow = window.inkFlow?.(list);
    const keys = search ?? trigger; // the element that has focus while the list is open
    select.after(wrap);
    select.hidden = true;
    select.focus = () => trigger.focus();

    // Carry over the label and descriptions
    const labels = [...select.labels];
    labels.forEach((label, i) => {
      label.id ||= `${id}-label-${i}`;
      label.addEventListener("click", (event) => { event.preventDefault(); trigger.focus(); });
    });
    // The value is part of the name, so screen readers say "Branch, Bangsar"
    value.id = `${id}-value`;
    const labelledby = labels.map((label) => label.id).join(" ");
    for (const element of [trigger, list, search]) {
      if (!element) continue;
      if (labelledby) element.setAttribute("aria-labelledby", element === trigger ? `${labelledby} ${value.id}` : labelledby);
      else element.setAttribute("aria-label", select.getAttribute("aria-label") ?? "");
    }

    const layer = popup(trigger, panel);
    const isOpen = layer.isOpen;
    let items = [];
    let active = -1;
    const usable = (i) => Boolean(items[i]) && !items[i].hidden && !select.options[i].disabled && !select.options[i].parentElement.disabled;

    function showValue() {
      const chosen = [...select.selectedOptions];
      const empty = !chosen.some((option) => option.value);
      const text = several && empty ? select.dataset.placeholder ?? "Choose" : chosen.map((option) => option.textContent.trim()).join(", ");
      value.textContent = text;
      // Names when they fit, otherwise how many
      const words = document.createRange();
      words.selectNodeContents(value);
      if (several && chosen.length > 1 && words.getBoundingClientRect().width > value.getBoundingClientRect().width) value.textContent = `${chosen.length} chosen`;
      value.classList.toggle("quiet", empty);
      trigger.querySelector(".choice-icon")?.remove();
      if (!several && chosen[0]?.dataset.icon) {
        value.insertAdjacentHTML("beforebegin", icon(chosen[0].dataset.icon));
        trigger.firstElementChild.classList.add("choice-icon");
      }
    }

    function build(option, i) {
      const item = document.createElement("li");
      item.id = `${id}-${i}`;
      item.setAttribute("role", "option");
      item.setAttribute("aria-selected", String(option.selected));
      if (option.disabled || option.parentElement.disabled) item.setAttribute("aria-disabled", "true");
      const tick = icon("check").replace("glyph", "glyph tick");
      item.innerHTML = `${several ? tick : ""}${option.dataset.icon ? icon(option.dataset.icon) : ""}<span class="words"><span></span></span>${several ? "" : tick}`;
      const words = item.querySelector(".words");
      words.firstElementChild.textContent = option.textContent;
      if (option.dataset.note) {
        const note = document.createElement("small");
        note.textContent = option.dataset.note;
        words.append(note);
      }
      item.hidden = option.hidden;
      return item;
    }

    function sync() {
      showValue();
      trigger.disabled = select.disabled;
      for (const name of ["aria-describedby", "aria-invalid"]) {
        if (select.hasAttribute(name)) trigger.setAttribute(name, select.getAttribute(name));
        else trigger.removeAttribute(name);
      }
      items = [...select.options].map(build);
      const place = (option) => items[option.index];
      list.replaceChildren(...[...select.children].map((child, i) => {
        if (!child.matches("optgroup")) return place(child);
        const group = document.createElement("li");
        group.setAttribute("role", "group");
        group.setAttribute("aria-labelledby", `${id}-group-${i}`);
        group.innerHTML = `<span class="group-name" id="${id}-group-${i}"></span><ul role="none"></ul>`;
        group.firstElementChild.textContent = child.label;
        group.lastElementChild.append(...[...child.children].map(place));
        return group;
      }), ...(flow ? flow.layers : []));
      if (searchable) filter();
    }

    function setActive(i) {
      items[active]?.classList.remove("active");
      active = items[i] ? i : -1;
      const item = items[active];
      flow?.to(item);
      if (!item) return keys.removeAttribute("aria-activedescendant");
      item.classList.add("active");
      item.scrollIntoView({ block: "nearest" });
      keys.setAttribute("aria-activedescendant", item.id);
    }

    // Next usable option in a direction, or the current one if there is none
    function step(from, by) {
      for (let i = from + by; i >= 0 && i < items.length; i += by) if (usable(i)) return i;
      return active;
    }
    const first = () => items.findIndex((item, i) => usable(i));

    // Matches any part of the words, the note or the heading, and ignores accents
    const plain = (text) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
    function filter() {
      const wanted = plain(search.value.trim());
      let found = 0;
      [...select.options].forEach((option, i) => {
        const group = option.parentElement.label ?? "";
        items[i].hidden = option.hidden || !plain(`${option.textContent} ${option.dataset.note ?? ""} ${group}`).includes(wanted);
        if (!items[i].hidden) found += 1;
      });
      for (const group of list.querySelectorAll('[role="group"]')) group.hidden = !group.querySelector('[role="option"]:not([hidden])');
      none.textContent = found ? "" : `Nothing matches "${search.value.trim()}".`;
    }

    function open() {
      if (isOpen() || trigger.disabled) return;
      if (search) { search.value = ""; filter(); }
      layer.open();
      trigger.setAttribute("aria-expanded", "true");
      const chosen = select.selectedIndex;
      setActive(usable(chosen) ? chosen : first());
      search?.focus({ preventScroll: true });
    }

    function close({ stay = true } = {}) {
      if (!isOpen()) return;
      if (search && stay) trigger.focus({ preventScroll: true });
      setActive(-1);
      layer.close();
      trigger.setAttribute("aria-expanded", "false");
    }

    function choose(i) {
      if (several) {
        if (!usable(i)) return;
        select.options[i].selected = !select.options[i].selected;
        announce(select); // rebuilds the list
        setActive(i);
        if (select.options[i].selected) requestAnimationFrame(() => window.playIcon?.(items[i].querySelector(".tick")));
        return;
      }
      const changed = usable(i) && i !== select.selectedIndex;
      close();
      if (!changed) return;
      select.selectedIndex = i;
      announce(select);
    }

    // Without a search box, typing jumps to the first option that starts with those letters
    let typed = "";
    let typing;
    function jump(letter) {
      clearTimeout(typing);
      typing = setTimeout(() => { typed = ""; }, 600);
      typed += letter.toLowerCase();
      const found = items.findIndex((item, i) => usable(i) && select.options[i].textContent.trim().toLowerCase().startsWith(typed));
      if (found >= 0) setActive(found);
    }

    trigger.addEventListener("click", () => (isOpen() ? close() : open()));
    trigger.addEventListener("keyup", (event) => { if (event.key === " ") event.preventDefault(); });
    wrap.addEventListener("focusout", (event) => { if (!wrap.contains(event.relatedTarget)) close({ stay: false }); });
    search?.addEventListener("input", (event) => { event.stopPropagation(); filter(); setActive(first()); layer.fit(); });
    search?.addEventListener("change", (event) => event.stopPropagation());
    wrap.addEventListener("keydown", (event) => {
      const { key } = event;
      if (event.ctrlKey || event.metaKey || event.isComposing) return;
      const letter = key.length === 1 && key !== " ";
      if (!isOpen()) {
        if (!letter && !["ArrowDown", "ArrowUp", "Home", "End", "Enter", " "].includes(key)) return;
        event.preventDefault();
        open();
        if (letter && search) { search.value = key; filter(); setActive(first()); }
        else if (letter) jump(key);
        if (key === "Home") setActive(first());
        if (key === "End") setActive(step(items.length, -1));
        return;
      }
      if (key === "Tab") return several ? close() : active >= 0 ? choose(active) : close();
      if (search && (key.length === 1 || key === "Home" || key === "End")) return; // typing in the search box
      if (letter) jump(key);
      else if (key === "ArrowDown") setActive(step(active, 1));
      else if (key === "ArrowUp") setActive(step(active, -1));
      else if (key === "Home") setActive(first());
      else if (key === "End") setActive(step(items.length, -1));
      else if (key === "Enter" || key === " ") { if (active >= 0) choose(active); }
      else if (key === "Escape") { event.stopPropagation(); close(); }
      else return;
      event.preventDefault();
    });

    // Keep focus where it is, except for clicks in the search box
    for (const type of ["pointerdown", "mousedown"]) panel.addEventListener(type, (event) => { if (event.target !== search) event.preventDefault(); });
    const indexOf = (event) => items.indexOf(event.target.closest('[role="option"]'));
    list.addEventListener("pointermove", (event) => {
      const i = indexOf(event);
      if (i !== active && usable(i)) setActive(i);
    });
    list.addEventListener("click", (event) => { if (usable(indexOf(event))) choose(indexOf(event)); });

    select.addEventListener("change", sync);
    select.addEventListener("invalid", (event) => { event.preventDefault(); trigger.focus(); });
    select.form?.addEventListener("reset", () => setTimeout(sync));
    new MutationObserver(sync).observe(select, { attributes: true, attributeFilter: ["disabled", "aria-invalid", "aria-describedby"], childList: true });
    sync();
    if (several) { new ResizeObserver(showValue).observe(trigger); document.fonts.ready.then(showValue); }
  }

  /* ---------- Shared by the date and time pickers: a text field with a button ---------- */

  // kind: { icon, button, parse(text) -> value or null, format(value) -> text, help,
  // problem(value) -> message if that value is not allowed }
  function typedField(source, kind) {
    const id = `picker-${++count}`;
    const wrap = document.createElement("div");
    wrap.className = "picker";
    wrap.innerHTML = `<div class="picker-field"><input class="input" id="${id}" autocomplete="off"><button type="button">${icon(kind.icon)}</button></div><span class="error" id="${id}-error" hidden></span>`;
    const text = wrap.querySelector("input");
    const button = wrap.querySelector("button");
    const error = wrap.querySelector(".error");
    const name = [...source.labels].map((label) => label.textContent.trim()).join(" ") || source.getAttribute("aria-label") || "";
    button.setAttribute("aria-label", `${kind.button}${name && `, ${name}`}`);
    if (!source.labels.length) text.setAttribute("aria-label", name);
    for (const label of [...source.labels]) label.htmlFor = id;
    source.after(wrap);
    source.hidden = true;
    source.focus = () => text.focus();

    function attributes() {
      text.disabled = button.disabled = source.disabled;
      const wrong = !error.hidden || source.getAttribute("aria-invalid") === "true";
      text.setAttribute("aria-invalid", String(wrong));
      text.setAttribute("aria-describedby", [source.getAttribute("aria-describedby"), !error.hidden && error.id].filter(Boolean).join(" "));
    }
    function fail(message) {
      error.textContent = message;
      error.hidden = !message;
      attributes();
    }
    let writing = false;
    function write(value) {
      if (source.value === value) return;
      writing = true;
      source.value = value;
      announce(source);
      writing = false;
    }
    function set(value) {
      text.value = value && kind.format(value);
      fail("");
      write(value);
    }
    // Check what was typed. Wrong text stays in the field so it can be corrected.
    function commit() {
      const typed = text.value.trim();
      if (!typed) return set("");
      const value = kind.parse(typed);
      const { min, max } = source;
      const problem = value && kind.problem?.(value);
      if (!value) fail(kind.help);
      else if (problem) fail(problem);
      else if (min && value < min) fail(`Choose ${kind.format(min)} or later.`);
      else if (max && value > max) fail(`Choose ${kind.format(max)} or earlier.`);
      else return set(value);
      write("");
    }
    const show = () => { text.value = source.value && kind.format(source.value); fail(""); };

    text.addEventListener("input", () => { if (!error.hidden) fail(""); });
    source.addEventListener("change", () => { if (!writing) show(); });
    source.addEventListener("invalid", (event) => { event.preventDefault(); text.focus(); });
    source.form?.addEventListener("reset", () => setTimeout(show));
    new MutationObserver(attributes).observe(source, { attributes: true, attributeFilter: ["disabled", "aria-invalid", "aria-describedby"] });
    show();
    return { wrap, text, button, set, commit };
  }

  /* ---------- Date picker ---------- */

  const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const weekdays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  // Dates are "2026-12-09" strings; arithmetic is in UTC so clocks changing cannot shift a day
  const toDate = (value) => new Date(`${value}T00:00:00Z`);
  const toValue = (date) => date.toISOString().slice(0, 10);
  const make = (year, month, day) => {
    const date = new Date(Date.UTC(year, month - 1, day));
    return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day ? toValue(date) : null;
  };
  const today = () => { const now = new Date(); return make(now.getFullYear(), now.getMonth() + 1, now.getDate()); };
  const addDays = (value, days) => { const date = toDate(value); date.setUTCDate(date.getUTCDate() + days); return toValue(date); };
  const addMonths = (value, by) => {
    const [year, month, day] = value.split("-").map(Number);
    const first = new Date(Date.UTC(year, month - 1 + by, 1));
    const last = new Date(Date.UTC(year, month + by, 0)).getUTCDate();
    return make(first.getUTCFullYear(), first.getUTCMonth() + 1, Math.min(day, last));
  };

  const dates = {
    icon: "calendar",
    button: "Open calendar",
    help: "Enter a date like 9 Dec 2026.",
    format(value) {
      const [year, month, day] = value.split("-").map(Number);
      return `${day} ${months[month - 1].slice(0, 3)} ${year}`;
    },
    // Accepts 9 Dec 2026, 9 December, 9/12/2026 (day first), 2026-12-09, today, tomorrow
    parse(text) {
      const typed = text.toLowerCase();
      if (typed === "today") return today();
      if (typed === "tomorrow") return addDays(today(), 1);
      const fullYear = (year) => (year === undefined ? Number(today().slice(0, 4)) : year.length === 2 ? 2000 + Number(year) : Number(year));
      let match = typed.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
      if (match) return make(Number(match[1]), Number(match[2]), Number(match[3]));
      match = typed.match(/^(\d{1,2})[/. -](\d{1,2})(?:[/. -](\d{4}|\d{2}))?$/);
      if (match) return make(fullYear(match[3]), Number(match[2]), Number(match[1]));
      match = typed.match(/^(\d{1,2})\s*([a-z]{3,})\.?,?\s*(\d{4}|\d{2})?$/);
      const month = match ? months.findIndex((name) => name.toLowerCase().startsWith(match[2])) + 1 : 0;
      return month ? make(fullYear(match[3]), month, Number(match[1])) : null;
    },
  };

  // On the input: min and max; data-closed="sat sun 2026-12-25" blocks weekdays and dates.
  // Date range: give the second input data-after="id-of-the-first". Choosing the first date opens the second.
  function datePicker(source) {
    const closed = (source.dataset.closed ?? "").toLowerCase().split(/\s+/).filter(Boolean);
    const dayOf = (value) => (toDate(value).getUTCDay() + 6) % 7; // 0 is Monday
    const isClosed = (value) => closed.includes(value) || closed.includes(weekdays[dayOf(value)].slice(0, 3).toLowerCase());
    const first = () => document.getElementById(source.dataset.after ?? "");
    const second = () => (source.id ? document.querySelector(`[data-after="${CSS.escape(source.id)}"]`) : null);
    const earliest = () => [source.min, first()?.value].filter(Boolean).sort().at(-1) ?? "";
    const inLimits = (value) => value >= earliest() && (!source.max || value <= source.max);
    const allowed = (value) => inLimits(value) && !isClosed(value);
    const nearest = (value) => (value < earliest() ? earliest() : source.max && value > source.max ? source.max : value);

    const field = typedField(source, {
      ...dates,
      problem(value) {
        if (value < earliest()) return `Choose ${dates.format(earliest())} or later.`;
        if (source.max && value > source.max) return `Choose ${dates.format(source.max)} or earlier.`;
        return isClosed(value) ? source.dataset.closedMessage ?? "That day is not available. Choose another." : "";
      },
    });
    const { text, button } = field;
    const panel = document.createElement("div");
    panel.className = "calendar";
    panel.popover = "manual";
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-label", "Choose a date");
    panel.innerHTML = `
      <div class="calendar-head">
        <button class="button light icon" type="button" data-by="-1">${icon("chevron-left")}</button>
        <button class="month-name" type="button" data-months aria-live="polite"><span></span>${icon("chevron-down")}</button>
        <button class="button light icon" type="button" data-by="1">${icon("chevron-right")}</button>
      </div>
      <table role="grid"><thead><tr>${weekdays.map((day) => `<th scope="col" abbr="${day}">${day.slice(0, 2)}</th>`).join("")}</tr></thead><tbody></tbody></table>
      <div class="months" role="group" aria-label="Months" hidden></div>
      <div class="calendar-foot"><button class="button light" type="button" data-today>Today</button><button class="button light" type="button" data-clear>Clear</button></div>`;
    field.wrap.append(panel);
    button.setAttribute("aria-haspopup", "dialog");
    const layer = popup(text, panel);
    const heading = panel.querySelector("[data-months]");
    const table = panel.querySelector("table");
    const body = panel.querySelector("tbody");
    const grid = panel.querySelector(".months");
    let current;

    function head(label, unit) {
      if (heading.firstElementChild.textContent !== label) heading.firstElementChild.textContent = label;
      heading.setAttribute("aria-expanded", String(unit === "year"));
      for (const arrow of panel.querySelectorAll("[data-by]")) arrow.setAttribute("aria-label", `${arrow.dataset.by < 0 ? "Previous" : "Next"} ${unit}`);
      table.hidden = unit === "year";
      grid.hidden = unit !== "year";
    }

    // Shade the days between the two dates of a range; "to" previews an end that is not chosen yet
    function shade(to) {
      const from = (first() ?? source).value;
      const until = (second() ?? source).value || to || "";
      if (!first() && !second()) return;
      for (const choice of body.querySelectorAll("[data-date]")) {
        const { date } = choice.dataset;
        const cell = choice.parentElement;
        const end = date === from || date === until;
        cell.classList.toggle("range-end", end && Boolean(from));
        cell.classList.toggle("in-range", Boolean(from && until) && date >= from && date <= until && from !== until);
        cell.classList.toggle("range-first", date === from);
        cell.classList.toggle("range-last", date === until);
      }
    }

    // move: -1 or 1 slides the days in from that side
    function render(value, { focus = false, move = 0 } = {}) {
      current = value;
      const [year, month] = value.split("-").map(Number);
      head(`${months[month - 1]} ${year}`, "month");
      const offset = (new Date(Date.UTC(year, month - 1, 1)).getUTCDay() + 6) % 7; // weeks start on Monday
      const rows = [];
      for (let week = 0; week < 6; week++) {
        const row = document.createElement("tr");
        for (let day = 0; day < 7; day++) {
          const cell = document.createElement("td");
          const date = make(year, month, week * 7 + day - offset + 1);
          if (date) {
            const choice = document.createElement("button");
            choice.type = "button";
            choice.dataset.date = date;
            choice.textContent = Number(date.slice(8));
            choice.tabIndex = date === current ? 0 : -1;
            choice.setAttribute("aria-label", `${weekdays[day]} ${Number(date.slice(8))} ${months[month - 1]} ${year}`);
            if (date === today()) choice.setAttribute("aria-current", "date");
            if (!allowed(date)) choice.setAttribute("aria-disabled", "true");
            cell.setAttribute("aria-selected", String(date === source.value));
            cell.append(choice);
          }
          row.append(cell);
        }
        rows.push(row);
      }
      body.dataset.move = move;
      body.replaceChildren(...rows);
      shade(source.dataset.after && !source.value ? current : "");
      panel.querySelector("[data-today]").disabled = !allowed(today());
      if (focus) body.querySelector(`[data-date="${current}"]`).focus({ preventScroll: true });
    }

    function renderMonths(value, { focus = false } = {}) {
      current = value;
      const [year, month] = value.split("-").map(Number);
      head(String(year), "year");
      grid.replaceChildren(...months.map((name, i) => {
        const choice = document.createElement("button");
        choice.type = "button";
        choice.dataset.month = i + 1;
        choice.textContent = name.slice(0, 3);
        choice.setAttribute("aria-label", `${name} ${year}`);
        choice.tabIndex = i + 1 === month ? 0 : -1;
        if (i + 1 === month) choice.setAttribute("aria-current", "true");
        const from = make(year, i + 1, 1);
        const outside = addDays(addMonths(from, 1), -1) < earliest() || (source.max && from > source.max);
        if (outside) choice.setAttribute("aria-disabled", "true");
        return choice;
      }));
      if (focus) grid.querySelector('[tabindex="0"]').focus({ preventScroll: true });
    }

    function open() {
      if (layer.isOpen() || text.disabled) return;
      field.commit();
      const start = source.value || first()?.value || today();
      render(nearest(start));
      layer.open();
      body.querySelector('[tabindex="0"]').focus({ preventScroll: true });
    }
    source.openPicker = open;
    function close(back) {
      if (!layer.isOpen()) return;
      if (back) text.focus();
      layer.close();
    }
    function pick(value) {
      if (!allowed(value)) return;
      field.set(value);
      close(true);
      if (second() && !second().value) second().openPicker?.();
    }

    // A first date after the second one empties the second
    source.addEventListener("change", () => {
      const last = second();
      if (last?.value && source.value > last.value) { last.value = ""; announce(last); }
    });

    // Pressing the button must not blur an open calendar first, or it would close and reopen
    button.addEventListener("mousedown", (event) => { if (layer.isOpen()) event.preventDefault(); });
    button.addEventListener("click", () => (layer.isOpen() ? close(true) : open()));
    text.addEventListener("blur", () => { if (!layer.isOpen()) field.commit(); });
    text.addEventListener("keydown", (event) => {
      if (event.key === "ArrowDown") { event.preventDefault(); open(); }
      if (event.key === "Enter") field.commit();
    });
    panel.addEventListener("mousedown", (event) => { if (!event.target.closest("button")) event.preventDefault(); });
    panel.addEventListener("focusout", (event) => {
      if (event.relatedTarget && !panel.contains(event.relatedTarget)) close();
    });
    document.addEventListener("pointerdown", (event) => { if (!field.wrap.contains(event.target)) close(); });
    body.addEventListener("pointerover", (event) => {
      const { date } = event.target.dataset;
      if (date && source.dataset.after && !source.value && allowed(date)) shade(date);
    });
    panel.addEventListener("click", (event) => {
      const target = event.target.closest("button");
      if (!target) return;
      const { date, by, month } = target.dataset;
      if (date) pick(date);
      else if (by && grid.hidden) render(addMonths(current, Number(by)), { move: Number(by) });
      else if (by) renderMonths(addMonths(current, 12 * Number(by)));
      else if (month) { if (!target.hasAttribute("aria-disabled")) render(nearest(addMonths(current, month - Number(current.slice(5, 7)))), { focus: true }); }
      else if ("months" in target.dataset) { if (grid.hidden) renderMonths(current, { focus: true }); else render(current, { focus: true }); }
      else if ("today" in target.dataset) pick(today());
      else { field.set(""); close(true); }
    });
    panel.addEventListener("keydown", (event) => {
      if (event.key === "Escape") { event.preventDefault(); event.stopPropagation(); return close(true); }
      const { date, month } = event.target.dataset;
      const steps = date
        ? { ArrowLeft: () => addDays(current, -1), ArrowRight: () => addDays(current, 1), ArrowUp: () => addDays(current, -7), ArrowDown: () => addDays(current, 7), Home: () => addDays(current, -dayOf(current)), End: () => addDays(current, 6 - dayOf(current)), PageUp: () => addMonths(current, event.shiftKey ? -12 : -1), PageDown: () => addMonths(current, event.shiftKey ? 12 : 1) }
        : month ? { ArrowLeft: () => addMonths(current, -1), ArrowRight: () => addMonths(current, 1), ArrowUp: () => addMonths(current, -3), ArrowDown: () => addMonths(current, 3), PageUp: () => addMonths(current, -12), PageDown: () => addMonths(current, 12) } : {};
      const next = steps[event.key]?.();
      if (!next) return;
      event.preventDefault();
      if (month) return renderMonths(next, { focus: true });
      render(next, { focus: true, move: Math.sign(next.slice(0, 7).localeCompare(current.slice(0, 7))) });
    });
  }

  /* ---------- Time picker ---------- */

  const clock = (minutes) => `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
  const toMinutes = (value) => Number(value.slice(0, 2)) * 60 + Number(value.slice(3, 5));
  const times = {
    icon: "clock",
    button: "Show times",
    help: "Enter a time like 14:30.",
    format: (value) => value.slice(0, 5),
    // Accepts 14:30, 14.30, 1430, 9, 2pm, 2:30 pm
    parse(text) {
      const match = text.toLowerCase().match(/^(\d{1,2})(?:[:.]?(\d{2}))?\s*(am|pm)?$/);
      if (!match) return null;
      let hour = Number(match[1]);
      const minute = Number(match[2] ?? 0);
      if (match[3]) {
        if (hour < 1 || hour > 12) return null;
        hour = (hour % 12) + (match[3] === "pm" ? 12 : 0);
      }
      return hour < 24 && minute < 60 ? clock(hour * 60 + minute) : null;
    },
  };

  // One spinning column that loops without an end. Nine rows are reused and only moved with transforms,
  // so it stays smooth. "at" is the position in rows; "goal" is where it is heading.
  function wheel(label, values, changed, isOut) {
    const slots = 9;
    const count = values.length;
    const mod = (n, by) => ((n % by) + by) % by;
    const box = document.createElement("div");
    box.className = "reel";
    box.innerHTML = `<div class="wheel" role="spinbutton" tabindex="0" aria-label="${label}" aria-valuemin="${values[0]}" aria-valuemax="${values.at(-1)}">${'<span aria-hidden="true"></span>'.repeat(slots)}</div>`;
    const el = box.firstElementChild;
    const rows = [...el.children];
    let row = 36;
    let at = 0;
    let goal = 0;
    let glide = 80; // how long the wheel takes to slow down, in ms
    let last;
    let frame = 0;
    let before = 0;
    let drag = null;
    let turning; // set while the mouse wheel or trackpad is still sending movement

    const valueAt = (i) => values[mod(i, count)];
    function draw() {
      const middle = Math.round(at);
      for (let i = middle - 4; i <= middle + 4; i++) {
        const item = rows[mod(i, slots)];
        const away = i - at;
        if (item.row !== i) {
          item.row = i;
          item.textContent = count > 1 || i === 0 ? String(valueAt(i)).padStart(2, "0") : "";
          item.classList.toggle("out", isOut(valueAt(i)));
        }
        item.style.transform = `translateY(${away * row}px) perspective(18rem) rotateX(${Math.max(-85, Math.min(85, away * -22))}deg)`;
        item.style.opacity = Math.max(0.1, 1 - Math.abs(away) * 0.36);
      }
    }
    function say(value) {
      el.setAttribute("aria-valuenow", value);
      el.setAttribute("aria-valuetext", String(value).padStart(2, "0"));
    }
    function rest() {
      frame = 0;
      const value = valueAt(at);
      if (value === last) return;
      last = value;
      say(value);
      changed();
    }
    function tick(now) {
      const passed = Math.min(64, now - before);
      before = now;
      const left = goal - at;
      // Slow down smoothly, but do not crawl over the last fraction of a row
      const move = Math.max(Math.abs(left) * (1 - Math.exp(-passed / glide)), passed * 0.0004);
      at = calm.matches || Math.abs(left) <= move ? goal : at + Math.sign(left) * move;
      draw();
      if (at === goal && !turning) rest();
      else frame = requestAnimationFrame(tick);
    }
    function go(to, time = 80) {
      goal = count > 1 ? to : 0;
      glide = time;
      if (frame) return;
      before = performance.now();
      frame = requestAnimationFrame(tick);
    }
    function halt() {
      const moving = Boolean(frame);
      cancelAnimationFrame(frame);
      frame = 0;
      clearTimeout(turning);
      turning = 0;
      return moving;
    }
    // The shortest way round to a value
    function rowOf(value) {
      const from = Math.round(goal);
      const ahead = mod(values.indexOf(value) - from, count);
      return from + (ahead > count / 2 ? ahead - count : ahead);
    }
    const step = (by) => go(Math.round(goal) + by);

    el.addEventListener("wheel", (event) => {
      if (event.ctrlKey) return;
      event.preventDefault();
      if (drag) return;
      const pixels = event.deltaMode ? event.deltaY * 33 : event.deltaY;
      // A mouse wheel clicks one row at a time; a trackpad moves freely, then snaps
      const notch = Math.abs(pixels) >= 50;
      clearTimeout(turning);
      turning = setTimeout(() => { turning = 0; go(Math.round(goal)); }, 110);
      go(notch ? Math.round(goal) + Math.sign(pixels) : goal + pixels / row, notch ? 80 : 45);
    }, { passive: false });

    el.addEventListener("pointerdown", (event) => {
      if (event.button || drag) return;
      const caught = halt(); // touching a spinning wheel stops it
      goal = at;
      drag = { id: event.pointerId, y: event.clientY, from: at, moved: caught, trail: [[event.timeStamp, event.clientY]] };
      el.setPointerCapture(event.pointerId);
    });
    el.addEventListener("pointermove", (event) => {
      if (drag?.id !== event.pointerId) return;
      if (Math.abs(event.clientY - drag.y) > 3) drag.moved = true;
      if (!drag.moved || count === 1) return;
      drag.trail.push([event.timeStamp, event.clientY]);
      while (event.timeStamp - drag.trail[0][0] > 90) drag.trail.shift();
      at = goal = drag.from + (drag.y - event.clientY) / row;
      draw();
    });
    function drop(event) {
      if (drag?.id !== event.pointerId) return;
      const { moved, trail } = drag;
      drag = null;
      if (!moved) return go(Math.round(at) + Math.round((event.clientY - el.getBoundingClientRect().top) / row - 2.5));
      const [time, y] = trail[0];
      const passed = event.timeStamp - time;
      const speed = passed > 0 && passed < 140 ? (y - event.clientY) / row / passed : 0; // rows per ms
      // Carry on at the speed of the finger and slow to a stop on a row
      if (Math.abs(speed) > 0.004) go(Math.round(at + Math.max(-40, Math.min(40, speed * 325))), 325);
      else go(Math.round(at));
    }
    el.addEventListener("pointerup", drop);
    el.addEventListener("pointercancel", drop);

    let typed = "";
    let typing;
    el.addEventListener("keydown", (event) => {
      const { key } = event;
      const by = { ArrowUp: -1, ArrowDown: 1, PageUp: -5, PageDown: 5 }[key];
      if (by) step(by);
      else if (key === "Home") go(rowOf(values[0]));
      else if (key === "End") go(rowOf(values.at(-1)));
      else if (/^\d$/.test(key)) {
        clearTimeout(typing);
        typing = setTimeout(() => { typed = ""; }, 900);
        typed = (typed + key).slice(-2);
        if (values.includes(Number(typed))) go(rowOf(Number(typed)));
      } else return;
      event.preventDefault();
    });

    return {
      box, el, halt,
      get: () => valueAt(Math.round(goal)),
      refresh() { for (const item of rows) item.classList.toggle("out", isOut(valueAt(item.row))); },
      // Once it is on screen: measure a row and show a value without spinning
      show(value) {
        halt();
        drag = null;
        row = rows[0].offsetHeight || row;
        at = goal = values.indexOf(value);
        last = value;
        for (const item of rows) item.row = null;
        say(value);
        draw();
      },
      turn(value) { last = value; say(value); go(rowOf(value), 120); },
    };
  }

  // On the input: min and max, and step in seconds for the gap between minutes (300, five minutes, if not set)
  function timePicker(source) {
    const field = typedField(source, times);
    const { text, button } = field;
    const gap = Math.max(1, Math.min(60, Math.round((Number(source.step) || 300) / 60)));
    const low = source.min ? toMinutes(source.min) : 0;
    const high = source.max ? toMinutes(source.max) : 1439;
    const hours = Array.from({ length: Math.floor(high / 60) - Math.floor(low / 60) + 1 }, (_, i) => Math.floor(low / 60) + i);
    const minutes = Array.from({ length: Math.ceil(60 / gap) }, (_, i) => i * gap);
    // The nearest time the wheels can show
    const fit = (value) => {
      const all = hours.flatMap((hour) => minutes.map((minute) => hour * 60 + minute)).filter((time) => time >= low && time <= high);
      return all.reduce((best, time) => (Math.abs(time - value) < Math.abs(best - value) ? time : best), all[0]);
    };
    const now = () => { const date = new Date(); return date.getHours() * 60 + date.getMinutes(); };

    const panel = document.createElement("div");
    panel.className = "clock";
    panel.popover = "manual";
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-label", "Choose a time");
    panel.innerHTML = '<div class="wheels"><b aria-hidden="true">:</b></div><div class="calendar-foot"><button class="button light" type="button" data-now>Now</button><button class="button" type="button" data-done>Done</button></div>';
    const hour = wheel("Hour", hours, changed, () => false);
    const minute = wheel("Minute", minutes, changed, (value) => hour.get() * 60 + value < low || hour.get() * 60 + value > high);
    const colon = panel.querySelector("b");
    colon.before(hour.box);
    colon.after(minute.box);
    field.wrap.append(panel);
    button.setAttribute("aria-haspopup", "dialog");
    const layer = popup(text, panel);
    let before = "";

    const chosen = () => hour.get() * 60 + minute.get();
    // Runs when a wheel comes to rest. A time outside the limits rolls back to the nearest one inside.
    function changed() {
      if (!layer.isOpen()) return;
      const value = fit(chosen());
      if (value !== chosen()) {
        hour.turn(Math.floor(value / 60));
        minute.turn(value % 60);
      }
      minute.refresh();
      field.set(clock(value));
    }
    function show(value) {
      hour.show(Math.floor(value / 60));
      minute.show(value % 60);
    }
    function open() {
      if (layer.isOpen() || text.disabled) return;
      field.commit();
      before = source.value;
      layer.open();
      show(fit(source.value ? toMinutes(source.value) : now()));
      panel.querySelector("[data-now]").disabled = now() < low || now() > high;
      hour.el.focus({ preventScroll: true });
    }
    function close(back) {
      if (!layer.isOpen()) return;
      // Closed while still spinning: keep the time it was heading for
      if ([hour.halt(), minute.halt()].includes(true)) field.set(clock(fit(chosen())));
      if (back) text.focus();
      layer.close();
    }
    function done() {
      // Without a turn of the wheels an exact typed time, such as 10:32, stays as it is
      const value = fit(chosen());
      if (!source.value || value !== fit(toMinutes(source.value))) field.set(clock(value));
      close(true);
    }

    button.addEventListener("mousedown", (event) => { if (layer.isOpen()) event.preventDefault(); });
    button.addEventListener("click", () => (layer.isOpen() ? close(true) : open()));
    text.addEventListener("blur", () => { if (!layer.isOpen()) field.commit(); });
    text.addEventListener("keydown", (event) => {
      if (event.key === "ArrowDown") { event.preventDefault(); open(); }
      if (event.key === "Enter") field.commit();
    });
    panel.addEventListener("mousedown", (event) => { if (!event.target.closest("button, .wheel")) event.preventDefault(); });
    panel.addEventListener("focusout", (event) => { if (event.relatedTarget && !panel.contains(event.relatedTarget)) close(); });
    document.addEventListener("pointerdown", (event) => { if (!field.wrap.contains(event.target)) close(); });
    panel.addEventListener("click", (event) => {
      if (event.target.closest("[data-done]")) done();
      if (event.target.closest("[data-now]")) {
        const value = fit(now());
        hour.turn(Math.floor(value / 60));
        minute.turn(value % 60);
        minute.refresh();
        field.set(clock(value));
      }
    });
    panel.addEventListener("keydown", (event) => {
      const inWheel = event.target.matches(".wheel");
      if (event.key === "Escape") { event.stopPropagation(); hour.halt(); minute.halt(); field.set(before); close(true); }
      else if (event.key === "Enter" && inWheel) done();
      else if (event.key === "ArrowRight" && inWheel) minute.el.focus();
      else if (event.key === "ArrowLeft" && inWheel) hour.el.focus();
      else return;
      event.preventDefault();
    });
  }

  /* ---------- Autocomplete combobox (input[list][data-control]) ---------- */

  function combobox(input) {
    const listId = input.getAttribute("list");
    const datalist = listId && document.getElementById(listId);
    if (!datalist) return;
    const id = `combo-${++count}`;
    const choices = () => [...datalist.options].map((opt) => ({
      value: opt.value,
      note: opt.dataset.note ?? (opt.label && opt.label !== opt.value ? opt.label : ""),
    })).filter((item) => item.value);
    input.removeAttribute("list");
    input.setAttribute("role", "combobox");
    input.setAttribute("aria-autocomplete", "list");
    input.setAttribute("aria-expanded", "false");
    input.setAttribute("aria-controls", id);
    input.autocomplete = "off";

    const wrap = document.createElement("div");
    wrap.className = "combo";
    const panel = document.createElement("div");
    panel.className = "options";
    panel.popover = "manual";
    panel.innerHTML = `<ul class="option-list" id="${id}" role="listbox"></ul>`;
    const list = panel.firstElementChild;
    const flow = window.inkFlow?.(list);
    const labels = [...input.labels];
    labels.forEach((label, i) => { label.id ||= `${id}-label-${i}`; });
    if (labels.length) list.setAttribute("aria-labelledby", labels.map((label) => label.id).join(" "));
    else list.setAttribute("aria-label", input.getAttribute("aria-label") ?? "");
    input.before(wrap);
    wrap.append(input, panel);

    const layer = popup(input, panel);
    let items = [];
    let active = -1;
    const plain = (text) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

    function highlight(text, query) {
      const span = document.createElement("span");
      if (!query) { span.textContent = text; return span; }
      const i = text.toLowerCase().indexOf(query.toLowerCase());
      if (i < 0) { span.textContent = text; return span; }
      if (i > 0) span.append(text.slice(0, i));
      const mark = document.createElement("mark");
      mark.textContent = text.slice(i, i + query.length);
      span.append(mark, text.slice(i + query.length));
      return span;
    }

    function render() {
      const typed = input.value.trim();
      const wanted = plain(typed);
      const all = choices();
      const matched = all.filter((entry) => !wanted || plain(`${entry.value} ${entry.note}`).includes(wanted));
      const exact = all.some((entry) => plain(entry.value) === wanted);
      items = [];
      const nodes = [];
      matched.forEach((entry, i) => {
        const li = document.createElement("li");
        li.id = `${id}-${i}`;
        li.setAttribute("role", "option");
        li.setAttribute("aria-selected", String(entry.value === input.value));
        li.dataset.value = entry.value;
        const words = document.createElement("span");
        words.className = "words";
        words.append(highlight(entry.value, typed));
        if (entry.note) {
          const small = document.createElement("small");
          small.textContent = entry.note;
          words.append(small);
        }
        li.append(words);
        items.push(li);
        nodes.push(li);
      });
      if (typed && !exact) {
        const add = document.createElement("li");
        add.id = `${id}-add`;
        add.className = "combo-add";
        add.setAttribute("role", "option");
        add.setAttribute("aria-selected", "false");
        add.dataset.value = typed;
        add.innerHTML = `${icon("add")}<span class="words"><span></span></span>`;
        add.querySelector(".words span").textContent = `Use "${typed}"`;
        items.push(add);
        nodes.push(add);
      }
      list.replaceChildren(...nodes, ...(flow ? flow.layers : []));
      if (!items.length) close();
      else if (layer.isOpen()) layer.fit();
    }

    function setActive(i) {
      items[active]?.classList.remove("active");
      active = items[i] ? i : -1;
      const item = items[active];
      flow?.to(item);
      if (!item) return input.removeAttribute("aria-activedescendant");
      item.classList.add("active");
      item.scrollIntoView({ block: "nearest" });
      input.setAttribute("aria-activedescendant", item.id);
    }

    // Nothing is chosen until people type or use the arrows, so Enter still sends the form
    function open(first = -1) {
      if (input.disabled || input.readOnly) return;
      render();
      if (!items.length) return;
      if (!layer.isOpen()) {
        layer.open();
        input.setAttribute("aria-expanded", "true");
      }
      setActive(first);
    }

    function close() {
      if (!layer.isOpen()) return;
      setActive(-1);
      layer.close();
      input.setAttribute("aria-expanded", "false");
    }

    let picking = false;
    function pick(i) {
      const item = items[i];
      if (!item) return;
      input.value = item.dataset.value;
      close();
      picking = true;
      announce(input);
      picking = false;
    }

    input.addEventListener("focus", () => open());
    input.addEventListener("input", () => {
      if (picking) return;
      if (document.activeElement !== input || input.form?.filling) return close(); // filled in by code
      open(input.value.trim() ? 0 : -1);
    });
    input.addEventListener("blur", () => close());
    input.addEventListener("keydown", (event) => {
      if (event.isComposing || event.keyCode === 229) return; // Enter is choosing a Chinese word, not an option
      if (event.key === "ArrowDown") {
        event.preventDefault();
        if (!layer.isOpen()) open();
        if (items.length) setActive((active + 1) % items.length);
      } else if (event.key === "ArrowUp" && layer.isOpen()) {
        event.preventDefault();
        setActive(active < 1 ? items.length - 1 : active - 1);
      } else if (event.key === "Enter" && layer.isOpen()) {
        if (active < 0) return close();
        event.preventDefault();
        pick(active);
      } else if (event.key === "Escape" && layer.isOpen()) {
        event.preventDefault();
        event.stopPropagation();
        close();
      }
    });
    for (const type of ["pointerdown", "mousedown"]) panel.addEventListener(type, (event) => event.preventDefault());
    list.addEventListener("pointermove", (event) => {
      const i = items.indexOf(event.target.closest('[role="option"]'));
      if (i >= 0 && i !== active) setActive(i);
    });
    list.addEventListener("click", (event) => {
      const i = items.indexOf(event.target.closest('[role="option"]'));
      if (i >= 0) pick(i);
    });
  }

  /* ---------- Start ---------- */

  window.enhanceControls = (root = document) => {
    for (const control of root.querySelectorAll("[data-control]:not([data-ready])")) {
      control.dataset.ready = "true";
      if (control.matches("select")) dropdown(control);
      else if (control.hasAttribute("list")) combobox(control);
      else if (control.getAttribute("type") === "date") datePicker(control);
      else if (control.getAttribute("type") === "time") timePicker(control);
    }
  };
  window.inkReady("[data-control]", (control) => window.enhanceControls(control.parentElement));
})();
