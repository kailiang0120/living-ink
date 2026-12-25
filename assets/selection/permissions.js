// Permission table: what each role may do, or which message goes by which channel. Load after icons.js, fields.js, notices.js and controls.js.
//   <div class="permissions" data-name="access" aria-label="What each role may do">
//     <script type="application/json">{ "of": "role",
//       "columns": [{ "id": "helper", "name": "Helper" }, { "id": "lender", "name": "Lender", "from": "helper" }, { "id": "owner", "name": "Owner", "on": true, "locked": "Owners can do everything" }],
//       "rows": [{ "id": "loans.see", "name": "See loans", "note": "Names and dates", "group": "Loans" }, { "id": "fees.waive", "name": "Waive a fee", "group": "Money", "locked": { "helper": "Needs a contract" } }],
//       "value": { "loans.see": { "helper": true } } }</script></div>
//   from      the column it follows: what is on there is on here too, until somebody sets it here
//   on        on a column: everything is on there from the start. On a row, "given": ["mail"] does it for some columns.
//             "givenBy": "the organisation" next to "rows" says who decided that
//   locked    words on a column, on a row, or on a row for some columns. It can be read and never changed here, also not by "all"
//   of        what a column is, in one word: "role" or "channel"
// The value holds only what was set here: { row: { column: true or false } }. A place that is missing follows its column's "from", or "given", or is off.
//   With data-name it is a field of the form, so readForm(), fillForm(form, { access: {…} }), the save bar and its Discard work. It is written there as JSON
//   box.value         the same as an object, to read and to set            data-read on the box: nothing can be changed
//   "permissions"     after each change: detail.changes [{ row, column, from, to }], .value, .all (a whole row or column at once) and .undone
//   permissionsOf(setup, value)     what comes out, also without a page: { row: { column: { on, set, from, locked } } }
//   inkPermissions(box, setup)      from your own code, and again when a role is added. What was set stays, unless setup has a value
// This is only where people choose. Your server checks every action, and checks who may change this table.
(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const make = (tag, className = "", text = "") => { const one = document.createElement(tag); if (className) one.className = className; one.textContent = text; return one; };
  const icon = (name) => `<svg class="glyph" aria-hidden="true"><use href="#icon-${name}"/></svg>`;
  const isSet = (value, row, column) => typeof value?.[row]?.[column] === "boolean";
  const big = (words) => words.charAt(0).toUpperCase() + words.slice(1);

  // One place. "above" is what it would be if nobody had set it here
  function place(setup, value, row, column, seen = []) {
    const up = column.from && !seen.includes(column.id) ? setup.columns.find((one) => one.id === column.from) : null;
    const over = up ? place(setup, value, row, up, [...seen, column.id]).on : false, given = Boolean(column.on || row.given?.includes(column.id));
    const above = { on: over || given, from: over ? up.id : given ? "given" : null }, set = isSet(value, row.id, column.id);
    return { on: set ? value[row.id][column.id] : above.on, set, from: set ? null : above.from, locked: (typeof row.locked === "string" ? row.locked : row.locked?.[column.id]) ?? column.locked ?? null, above, follows: Boolean(up || given) };
  }
  window.permissionsOf = (setup, value = {}) => Object.fromEntries(setup.rows.map((row) => [row.id, Object.fromEntries(setup.columns.map((column) => { const { on, set, from, locked } = place(setup, value, row, column); return [column.id, { on, set, from, locked }]; }))]));

  let made = 0;
  window.inkPermissions = (box, given) => {
    const kept = box.permissions, key = kept?.key ?? `permissions-${++made}`, columns = given.columns ?? [], rows = given.rows ?? [], setup = { ...given, columns, rows }, of = given.of ?? "column", many = given.many ?? `${of}s`, by = given.givenBy, starts = (row, column) => Boolean(column.on || row.given?.includes(column.id));
    const source = kept?.source ?? make("input", "input"), room = make("div", "permissions-room"), pick = make("div", "field permissions-pick"), table = make("table", "permissions-table"), foot = make("div", "permissions-foot"), told = make("p", "permissions-told"), act = make("button", "button secondary"), said = make("p", "visually-hidden");
    kept?.stop();
    const nameOf = (id) => (id === "given" ? by : columns.find((one) => one.id === id)?.name ?? id), title = box.getAttribute("aria-label") ?? "Permissions";
    let value = {}, writing = false, now = null, shown = columns[0]?.id, narrow = false;
    box.classList.add("permissions");
    box.setAttribute("role", "group");
    if (!kept) { source.type = "text"; source.hidden = true; if (box.dataset.name) source.name = box.dataset.name; source.dataset.label = title; }
    said.setAttribute("role", "status");
    act.type = "button";
    box.replaceChildren(source, room);

    /* ---------- The value ---------- */

    // In one order, so the same settings are always the same words. What this table does not know is kept as it came
    function clean(some) {
      const out = {}, known = new Set(rows.map((row) => row.id)), all = some && typeof some === "object" && !Array.isArray(some) ? some : {};
      for (const row of rows) {
        const mine = {}, had = all[row.id] ?? {};
        for (const column of columns) if (typeof had[column.id] === "boolean" && (had[column.id] || column.from || starts(row, column))) mine[column.id] = had[column.id];
        for (const other of Object.keys(had).sort()) if (!columns.some((column) => column.id === other)) mine[other] = had[other];
        if (Object.keys(mine).length) out[row.id] = mine;
      }
      for (const other of Object.keys(all).sort()) if (!known.has(other)) out[other] = all[other];
      return out;
    }
    const parse = (text) => { try { return text.trim() ? JSON.parse(text) : {}; } catch { console.warn("These permissions are not JSON."); return {}; } };
    const at = (row, column) => place(setup, value, row, column), still = (state) => Boolean(state.locked) || box.hasAttribute("data-read") || source.matches(":disabled");
    const copy = () => JSON.parse(JSON.stringify(value));
    function put(row, column, to) { value[row.id] ??= {}; if (to === undefined) delete value[row.id][column.id]; else value[row.id][column.id] = to; if (!Object.keys(value[row.id]).length) delete value[row.id]; }
    function keep(changes, more = {}) {
      value = clean(value);
      source.value = JSON.stringify(value);
      look(true);
      if (!changes.length) return;
      writing = true;
      for (const type of ["input", "change"]) source.dispatchEvent(new Event(type, { bubbles: true }));
      writing = false;
      box.dispatchEvent(new CustomEvent("permissions", { bubbles: true, detail: { changes, value: copy(), all: false, undone: false, ...more } }));
    }
    const mark = (row, column) => (isSet(value, row.id, column.id) ? value[row.id][column.id] : undefined);
    const change = (row, column, to) => { const from = mark(row, column); if (from === to) return null; put(row, column, to); return { row: row.id, column: column.id, from, to }; };
    // Back to what it follows when that is the same, so pressing twice changes nothing
    const wish = (row, column, on) => (at(row, column).above.on === on ? undefined : on);

    /* ---------- A whole row or column. What is locked stays ---------- */

    // What others follow comes first
    const depth = (column, seen = []) => { const up = columns.find((one) => one.id === column.from); return up && !seen.includes(column.id) ? 1 + depth(up, [...seen, column.id]) : 0; };
    const ordered = [...columns].sort((a, b) => depth(a) - depth(b));
    function whole(places, words) {
      const able = places.filter(([row, column]) => !still(at(row, column))), on = !able.every(([row, column]) => at(row, column).on), changes = [];
      if (!able.length) return look();
      for (const [row, column] of able) if (at(row, column).on !== on) { const one = change(row, column, wish(row, column, on)); if (one) changes.push(one); }
      const locked = places.filter(([row, column]) => at(row, column).locked && at(row, column).on !== on).length;
      keep(changes, { all: true });
      const text = `${words} ${on ? "on" : "off"}.${locked ? ` ${locked} ${locked === 1 ? "is" : "are"} locked and did not change.` : ""}`;
      window.notify(text, { tone: locked ? "info" : "ok", action: "Undo", onAction: () => {
        const back = [];
        // Only what this press changed, and only where nobody has changed it since
        for (const { row, column, from, to } of changes) { const r = rows.find((one) => one.id === row), c = columns.find((one) => one.id === column); if (r && c && mark(r, c) === to) { const one = change(r, c, from); if (one) back.push(one); } }
        keep(back, { all: true, undone: true });
      } });
    }

    /* ---------- The table ---------- */

    const grid = [], cells = new Map(), heads = { rows: new Map(), columns: new Map() };
    const tick = (label) => { const one = make("input", "permissions-box"); one.type = "checkbox"; one.tabIndex = -1; one.setAttribute("aria-label", label); return one; };
    const all = (label, name, note, press) => { const wrap = make("label", "check"), input = make("input"), words = make("span", "", name); input.type = "checkbox"; input.tabIndex = -1; input.setAttribute("aria-label", label); wrap.append(input, words); for (const type of ["input", "change"]) input.addEventListener(type, (event) => event.stopPropagation()); input.addEventListener("change", press); const head = [wrap]; if (note) head.push(make("small", "", note)); return { input, head }; };
    {
      const top = make("tr"), body = make("tbody"), thead = make("thead"), first = [null];
      table.setAttribute("role", "grid");
      table.setAttribute("aria-label", title);
      top.append(make("td"));
      for (const column of columns) {
        const cell = make("th"), { input, head } = all(`${column.name}, everything`, column.name, column.locked ?? column.note, () => whole(rows.map((row) => [row, column]), `Everything for ${column.name} is`));
        cell.scope = "col";
        cell.dataset.column = column.id;
        cell.append(...head);
        if (column.locked) cell.querySelector("small").insertAdjacentHTML("afterbegin", icon("lock"));
        top.append(cell);
        first.push(input);
        heads.columns.set(column.id, input);
      }
      thead.append(top);
      grid.push(first);
      let group = null;
      for (const row of rows) {
        if (row.group && row.group !== group) { const line = make("tr", "permissions-group"), cell = make("th", "", row.group); cell.scope = "rowgroup"; cell.colSpan = columns.length + 1; line.append(cell); body.append(line); }
        group = row.group ?? null;
        const line = make("tr"), cell = make("th"), whole_ = typeof row.locked === "string" ? row.locked : null, { input, head } = all(`${row.name}, all ${many}`, row.name, row.note, () => whole(ordered.map((column) => [row, column]), `“${row.name}” is`)), list = [input];
        cell.scope = "row";
        cell.append(...head);
        if (whole_) { const why = make("small", "", whole_); why.insertAdjacentHTML("afterbegin", icon("lock")); cell.append(why); }
        cell.append(make("small", "permissions-now"));
        line.append(cell);
        for (const column of columns) {
          const td = make("td"), one = tick("");
          td.dataset.column = column.id;
          td.append(one);
          td.insertAdjacentHTML("beforeend", icon("lock"));
          line.append(td);
          list.push(one);
          cells.set(one, { row, column, td, input: one });
          for (const type of ["input", "change"]) one.addEventListener(type, (event) => event.stopPropagation());
          one.addEventListener("click", (event) => {
            now = one;
            if (still(at(row, column))) { event.preventDefault(); setTimeout(look); return; }
            const done = change(row, column, wish(row, column, !at(row, column).on));
            keep(done ? [done] : []);
          });
        }
        heads.rows.set(row.id, input);
        grid.push(list);
        body.append(line);
      }
      table.append(thead, body);
    }

    const state = (one, column) => (one.locked ? `${one.on ? "On" : "Off"}. Locked: ${one.locked}` : one.set ? `${one.on ? "On" : "Off"}, set here${one.follows && one.above.on !== one.on ? one.above.from === "given" && !by ? ", not as it starts" : `, not as ${nameOf(one.above.from ?? column.from)}` : ""}` : one.from === "given" && !by ? "On from the start" : one.from ? `On, from ${nameOf(one.from)}` : column.from ? `Off, as for ${nameOf(column.from)}` : "Off");
    const before = new Map();
    function look(moves) {
      const fresh = [];
      for (const cell of cells.values()) {
        const { row, column, td, input } = cell, one = at(row, column), i = columns.indexOf(column), up = columns.findIndex((other) => other.id === column.from), beside = Math.abs(up - i) === 1 && up >= 0, over = beside && at(row, columns[up]).on, words = `${one.on}|${one.set}|${one.from}`;
        input.checked = one.on;
        input.setAttribute("aria-label", `${row.name}, ${column.name}${one.locked ? `, locked: ${one.locked}` : one.from && (one.from !== "given" || by) ? `, from ${nameOf(one.from)}` : one.set && one.follows ? ", set here" : ""}`);
        for (const [name, on] of [["data-from", !one.set && one.on], ["data-cut", one.set && !one.on && one.above.on], ["data-locked", Boolean(one.locked)]]) td.toggleAttribute(name, on);
        // The thread comes from the column it follows, and ends where somebody cut it
        if (over && (one.from === column.from || (one.set && !one.on))) td.dataset.thread = up < i ? "left" : "right"; else delete td.dataset.thread;
        if (still(one)) input.setAttribute("aria-disabled", "true"); else input.removeAttribute("aria-disabled");
        if (moves && before.has(input) && before.get(input) !== words) fresh.push([cell, depth(column), one]);
        before.set(input, words);
      }
      const sum = (input, places) => { const states = places.map(([row, column]) => at(row, column)), on = states.filter((one) => one.on).length; input.checked = on === states.length && on > 0; input.indeterminate = on > 0 && on < states.length; input.disabled = states.every(still); };
      for (const column of columns) sum(heads.columns.get(column.id), rows.map((row) => [row, column]));
      for (const row of rows) { sum(heads.rows.get(row.id), columns.map((column) => [row, column])); const column = columns.find((one) => one.id === shown), line = heads.rows.get(row.id).closest("tr").querySelector(".permissions-now"), one = column && at(row, column); line.textContent = one && ((one.locked && typeof row.locked !== "string") || one.from || (one.set && one.follows)) ? state(one, column) : ""; }
      rove();
      explain();
      if (!fresh.length || calm.matches || document.hidden) return;
      // It lands where people pressed, then runs along the thread to those that follow
      const start = Math.min(...fresh.map(([, deep]) => deep));
      for (const [{ td, input }, deep, one] of fresh) {
        const delay = Math.min(deep - start, 5) * 110;
        if (one.on) input.animate([{ scale: 0.45 }, { scale: 1.12, offset: 0.6 }, { scale: 1 }], { duration: 280, delay, fill: "backwards", easing: "ease-out" });
        if (one.on && td.dataset.thread) td.animate([{ clipPath: td.dataset.thread === "left" ? "inset(0 100% 0 0)" : "inset(0 0 0 100%)" }, { clipPath: "inset(0 0 0 0)" }], { duration: 160, delay: Math.max(0, delay - 90), pseudoElement: "::before", fill: "backwards", easing: "linear" });
      }
    }

    /* ---------- What the place people are at means ---------- */

    function explain() {
      const cell = cells.get(now), held = document.activeElement === act;
      foot.toggleAttribute("data-at", Boolean(cell));
      act.hidden = true;
      if (!cell) {
        const key_ = (kind, words) => { const one = make("span", "permissions-key"), dot = make("i"); dot.dataset.kind = kind; one.append(dot, words); return one; };
        return told.replaceChildren(key_("set", "Set here"), ...(columns.some((one) => one.from) || rows.some((one) => one.given) ? [key_("from", columns.some((one) => one.from) ? `Follows another ${of}` : by ? `From ${by}` : "On from the start"), key_("cut", "Turned off here")] : []));
      }
      const { row, column } = cell, one = at(row, column), words = make("span", "", `${state(one, column)}.`.replace(/\.\.$/, "."));
      told.replaceChildren(make("strong", "", `${row.name}, ${column.name}`), words);
      if (one.follows && !still(one)) { act.hidden = false; act.textContent = !one.set ? "Set it here" : starts(row, column) ? (by ? `Follow ${by} again` : "Back to how it starts") : `Follow ${nameOf(column.from)} again`; act.setAttribute("aria-label", `${act.textContent}: ${row.name}, ${column.name}`); }
      if (held && act.hidden) now.focus({ preventScroll: true });
    }
    act.addEventListener("click", () => { const { row, column } = cells.get(now), one = at(row, column), done = change(row, column, one.set ? undefined : one.on); keep(done ? [done] : []); said.textContent = told.textContent; });

    /* ---------- The keyboard: one stop, and the arrow keys inside ---------- */

    const seen = (one) => one && !one.disabled && one.checkVisibility();
    function rove(to) {
      const every = grid.flat().filter(Boolean), stop = to ?? (every.find((one) => one.tabIndex === 0 && seen(one)) ?? [...cells.keys()].find(seen));
      for (const one of every) one.tabIndex = one === stop ? 0 : -1;
    }
    table.addEventListener("focusin", ({ target }) => { if (!target.matches("input")) return; rove(target); now = cells.has(target) ? target : null; explain(); });
    table.addEventListener("click", ({ target }) => { if (target.matches("input") && document.activeElement !== target) target.focus({ preventScroll: true }); }); // Safari does not
    table.addEventListener("keydown", (event) => {
      const { key: name, target } = event;
      if (event.altKey || event.metaKey || !target.matches("input")) return;
      let r = grid.findIndex((list) => list.includes(target)), c = grid[r].indexOf(target);
      if (name === "Enter") { event.preventDefault(); return target.click(); }
      if (event.ctrlKey && !["Home", "End"].includes(name)) return;
      const way = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[name];
      if (!way && !["Home", "End"].includes(name)) return;
      event.preventDefault();
      if (narrow && way?.[1]) { const next = columns[c - 1 + way[1]]; if (!next) return; show(next.id); return void grid[r][c + way[1]]?.focus(); }
      if (!way) { const lines = event.ctrlKey ? (name === "Home" ? grid : [...grid].reverse()) : [grid[r]]; const list = name === "Home" ? lines[0] : [...lines[0]].reverse(); return void list.find(seen)?.focus(); }
      do { r += way[0]; c += way[1]; } while (grid[r]?.[c] !== undefined && !seen(grid[r][c]));
      grid[r]?.[c]?.focus();
    });

    /* ---------- On a phone: one column at a time ---------- */

    const select = make("select", "input"), label = make("label", "", big(of));
    select.id = label.htmlFor = `${key}-${Math.random().toString(36).slice(2, 7)}`;
    select.dataset.control = "";
    select.append(...columns.map((column) => { const one = make("option", "", column.name); one.value = column.id; return one; }));
    pick.append(label, select);
    for (const type of ["input", "change"]) select.addEventListener(type, (event) => { event.stopPropagation(); if (select.value !== shown) show(select.value); });
    function show(id) {
      shown = id;
      if (select.value !== id) { select.value = id; select.dispatchEvent(new Event("change")); }
      for (const one of table.querySelectorAll("[data-column]")) one.toggleAttribute("data-away", narrow && one.dataset.column !== id);
      if (narrow && now && cells.get(now).column.id !== id) now = null;
      look();
    }
    function fit() {
      const size = parseFloat(getComputedStyle(document.documentElement).fontSize), next = room.clientWidth > 0 && room.clientWidth < (13 + columns.length * 5.5) * size;
      if (next === narrow && box.dataset.wide) return;
      const held = document.activeElement, cell = cells.get(held);
      narrow = next;
      box.dataset.wide = narrow ? "no" : "yes";
      pick.hidden = !narrow;
      show(cell?.column.id ?? shown);
    }
    const size = new ResizeObserver(fit);
    size.observe(room);

    /* ---------- From outside ---------- */

    const outside = () => { if (writing) return; value = clean(parse(source.value)); source.value = JSON.stringify(value); look(true); };
    const reset = () => setTimeout(outside), off = new MutationObserver(() => look()), ends = new AbortController(), { signal } = ends;
    source.addEventListener("input", outside, { signal });
    source.addEventListener("change", outside, { signal });
    source.form?.addEventListener("reset", reset, { signal });
    off.observe(box, { attributes: true, attributeFilter: ["data-read"] });
    const set = box.closest("fieldset");
    if (set) off.observe(set, { attributes: true, attributeFilter: ["disabled"] });

    foot.append(told, act);
    room.append(pick, table, foot, said);
    value = clean(given.value ?? (kept ? kept.value : {}));
    source.value = JSON.stringify(value);
    if (!kept) source.defaultValue = source.value;
    box.permissions = { key, source, get value() { return value; }, stop: () => { size.disconnect(); off.disconnect(); ends.abort(); } };
    Object.defineProperty(box, "value", { configurable: true, get: copy, set(next) { value = clean(next); keep([]); writing = true; for (const type of ["input", "change"]) source.dispatchEvent(new Event(type, { bubbles: true })); writing = false; } });
    look();
    fit();
    return box;
  };
  window.inkReady(".permissions", (box) => { const own = box.querySelector(':scope > script[type="application/json"]'); if (own && !box.permissions) window.inkPermissions(box, JSON.parse(own.textContent)); });
})();
