// Tables: scrollbar, sorting and selecting. Load after icons.js. Works for rows and tables added later too.
//   .table-wrap                                   gets our own scrollbar. It floats over the data rows and takes no space,
//                                                 so the header is always the full width
//   <th data-sort="text"> or data-sort="number"   the header sorts its column. Put data-value on a td to sort by
//                                                 something other than its words, such as how urgent a status is. For dates
//                                                 use "text" and data-value="2026-12-09". Empty, "None" and "Not set" stay last
//   <table class="table" data-selectable>         adds a tick box to every row and to the header
//   .table-bar inside .table-wrap                 actions for the ticked rows; it covers the header while any are ticked
//     [data-selected]  shows how many, [data-deselect]  unticks them all
//   <div class="table-tools" data-for="table-id"> search and filters above a table. Inside it:
//     input[data-search]                          keeps rows that contain every word typed
//     .filter[data-column="status"] > button[data-value]   or  select[data-column="branch"]
//                                                 keeps rows whose cell says that, or has it as data-group when the words
//                                                 differ, as in "6 days late" for "Overdue"; an empty value keeps all.
//                                                 The column is the one whose header has data-key="status".
//                                                 A .count inside a filter button is filled in and kept up to date
//     [data-results]                              says how many are left; data-one and data-many name the things
//   .empty[data-for="table-id"]                   shown when nothing matches; [data-clear-filters] starts again
//   .empty[data-for="table-id"][data-none]        shown instead while the table has no rows at all
//   <th data-filter="choice"> or "number" or "date"  a filter inside the heading, for tables with many columns. Needs
//                                                 .table-tools above the table, which shows the filters in use, and
//                                                 dialogs.js (and controls.js for dates). A date cell holds <time datetime>
//   <table class="table" data-per="10" data-name="Loans">  page numbers under the table, ten rows at a time. Load pages.js
//                                                 before this file. Sorting and filtering cover every page and go back to the
//                                                 first. Ticks stay when people change page, and the bar says how many are elsewhere
//     .table-filters around the filters           on a phone they fold into one button that counts those in use. Folded, each
//                                                 filter in use is a chip that removes it
//   <tr data-words="…">                           more words that a search finds, such as a note that is shown somewhere else
// The table sends "rowsfilter" each time search and filters have been gone through; detail.rows holds the rows that are left, and
// detail.asked is true when people changed the search or a filter, not when a row changed.
// A board or a map beside the table can follow it. It sends "rowselect" when the ticks change; event.detail.rows holds the ticked rows.
// Rows added later take their place in the current order. Then the table sends "rowsadd": detail.rows holds the new rows, and
// detail.hidden those the filters hide, so the page can say so.
// A table with data-long keeps its rows as data: rows.js does its sorting, ticking and filtering, and this file its scrollbar.
(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const words = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });
  const long = (table) => "long" in (table?.dataset ?? {});
  const rowsOf = (table) => [...table.tBodies[0].rows].filter((row) => !row.classList.contains("sub-row"));
  const boxes = (table) => [...table.querySelectorAll("tbody tr:not([hidden]) [data-row-select]")]; // rows that pass the filters, on every page
  const here = (all) => all.filter((box) => !("away" in box.closest("tr").dataset)); // those on this page
  const inSight = (row) => !row.hidden && !("away" in row.dataset);
  // Rows that stay slide from where they were, so people can follow them; new ones fade in
  function settle(rows, before, duration) {
    rows = rows.filter(inSight);
    if (calm.matches || rows.length > 60) return;
    for (const row of rows) {
      const by = before.get(row) - row.offsetTop;
      if (by) row.animate([{ transform: `translateY(${by}px)` }, { transform: "none" }], { duration, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" });
      else if (!before.has(row)) row.animate([{ opacity: 0 }, { opacity: 1 }], { duration });
    }
  }

  /* ---------- Pages ---------- */

  const pagers = new WeakMap(); // table -> its page numbers
  function paged(table) {
    if (pagers.has(table) || !window.pageNumbers) return;
    const wrap = table.closest(".table-wrap"), nav = document.createElement("nav");
    nav.className = "pages table-pages";
    nav.setAttribute("aria-label", `Pages of ${(table.dataset.name ?? "rows").toLowerCase()}`);
    Object.assign(nav.dataset, { total: rowsOf(table).length, per: table.dataset.per, page: table.dataset.page ?? 1, name: table.dataset.name ?? "Rows" });
    wrap.after(nav);
    window.pageNumbers(nav);
    pagers.set(table, nav);
    paginate(table);
    let from = Number(nav.dataset.page);
    nav.addEventListener("page", ({ detail: page }) => {
      wrap.style.minHeight = `${wrap.offsetHeight}px`; // a short last page does not move the numbers
      const on = page > from ? 1 : -1;
      from = page;
      paginate(table);
      if (table.dataset.selectable !== undefined) update(table, false);
      if (!calm.matches) for (const row of rowsOf(table)) if (inSight(row)) row.animate([{ opacity: 0, transform: `translateX(${on * 14}px)` }, { opacity: 1, transform: "none" }], { duration: 220, easing: "ease-out" });
    });
    new MutationObserver(() => { if (!partsOf(table).tools) paginate(table); }).observe(table.tBodies[0], { childList: true });
  }
  // first: go back to the first page, after sorting or filtering
  function paginate(table, first = false) {
    const nav = pagers.get(table);
    if (!nav) return;
    const rows = rowsOf(table).filter((row) => !row.hidden), per = Number(table.dataset.per);
    if (first) table.closest(".table-wrap").style.minHeight = "";
    if (first || Number(nav.dataset.total) !== rows.length) { nav.dataset.total = rows.length; nav.update({ total: rows.length, page: first ? 1 : Number(rows.length ? table.dataset.page ?? nav.dataset.page : nav.dataset.page) }); }
    if (rows.length) delete table.dataset.page; // only where it starts
    const start = (Number(nav.dataset.page) - 1) * per;
    rows.forEach((row, i) => {
      const away = i < start || i >= start + per;
      row.toggleAttribute("data-away", away);
      if (away && row._sub) {
        row._sub.hidden = true;
        row.removeAttribute("data-open");
        row.querySelector(".row-toggle")?.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* ---------- Sorting ---------- */

  function sortable(head) {
    if (head.querySelector(".sort")) return;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "sort";
    button.append(...head.childNodes);
    button.insertAdjacentHTML("beforeend", '<svg class="glyph" aria-hidden="true"><use href="#icon-chevron-down"/></svg>');
    head.append(button);
    if (!head.hasAttribute("aria-sort")) head.setAttribute("aria-sort", "none");
  }
  function ordered(head, up) {
    const number = head.dataset.sort === "number";
    const rows = rowsOf(head.closest("table"));
    const values = new Map(rows.map((row) => {
      const cell = row.cells[head.cellIndex], said = cell.textContent.trim(), text = cell.dataset.value ?? said;
      return [row, { blank: /^(?:none|not set)?$/i.test(said), value: number ? Number(text.replace(/[^\d.-]/g, "")) || 0 : text }];
    }));
    return rows.sort((one, two) => {
      const a = values.get(one), b = values.get(two);
      return a.blank - b.blank || (number ? a.value - b.value : words.compare(a.value, b.value)) * (up ? 1 : -1); // blanks stay last either way
    });
  }
  // New rows go where the current order puts them
  function keepOrder(table) {
    const head = table.tHead.querySelector('[data-sort]:is([aria-sort="ascending"], [aria-sort="descending"])');
    if (!head) return;
    const rows = ordered(head, head.getAttribute("aria-sort") === "ascending");
    if (rows.some((row, i) => row !== rowsOf(table)[i])) {
      table.tBodies[0].append(...rows);
      for (const row of rows) if (row._sub) row.after(row._sub);
    }
  }
  function sort(head) {
    const table = head.closest("table");
    const number = head.dataset.sort === "number";
    const now = head.getAttribute("aria-sort");
    // Words start at A, numbers start at the largest
    const up = now === "none" ? !number : now === "descending";
    for (const other of table.tHead.querySelectorAll("[aria-sort]")) other.setAttribute("aria-sort", other === head ? (up ? "ascending" : "descending") : "none");
    const rows = ordered(head, up);
    const before = new Map(rows.filter(inSight).map((row) => [row, row.offsetTop]));
    table.tBodies[0].append(...rows);
    for (const row of rows) if (row._sub) row.after(row._sub);
    paginate(table, true);
    if (table.dataset.selectable !== undefined) update(table, false);
    settle(rows, before, 360);
  }

  /* ---------- Selecting ---------- */

  function tick(cellType, label, attribute) {
    const cell = document.createElement(cellType);
    cell.className = "select";
    cell.innerHTML = `<label class="check"><input type="checkbox" ${attribute}></label>`;
    cell.querySelector("input").setAttribute("aria-label", label);
    return cell;
  }
  function selectable(table) {
    const head = table.tHead.rows[0];
    if (!head.querySelector("[data-select-all]")) {
      head.prepend(tick("th", "Select all rows", "data-select-all"));
      head.cells[0].scope = "col";
    }
    for (const row of rowsOf(table)) {
      if (!row.querySelector("[data-row-select]")) row.prepend(tick("td", `Select ${row.querySelector("th")?.textContent.trim() ?? "row"}`, "data-row-select"));
    }
    update(table, false);
  }
  function update(table, tell = true) {
    const all = boxes(table), page = here(all);
    const on = all.filter((box) => box.checked), seen = page.filter((box) => box.checked).length;
    for (const box of all) box.closest("tr").toggleAttribute("data-picked", box.checked);
    const top = table.querySelector("[data-select-all]");
    top.checked = seen > 0 && seen === page.length;
    top.indeterminate = seen > 0 && seen < page.length;
    const bar = table.closest(".table-wrap")?.querySelector(".table-bar");
    if (bar) {
      bar.hidden = !on.length;
      const count = bar.querySelector("[data-selected]");
      if (count && on.length) count.textContent = `${on.length} selected${on.length > seen ? `, ${on.length - seen} on other pages` : ""}`;
    }
    if (tell) table.dispatchEvent(new CustomEvent("rowselect", { bubbles: true, detail: { rows: on.map((box) => box.closest("tr")) } }));
  }

  let last = null;
  document.addEventListener("click", (event) => {
    const head = event.target.closest?.(".sort")?.parentElement;
    if (head) return long(head.closest("table")) || sort(head);
    const none = event.target.closest?.("[data-deselect]");
    if (none) {
      const table = none.closest(".table-wrap").querySelector("table");
      if (long(table)) return;
      for (const box of boxes(table)) box.checked = false;
      update(table);
      table.querySelector("[data-select-all]").focus(); // the button has gone
      return;
    }
    const box = event.target;
    if (!box.matches?.("[data-row-select], [data-select-all]")) return;
    const table = box.closest("table");
    if (long(table)) return;
    const all = here(boxes(table));
    if (box.matches("[data-select-all]")) for (const other of all) other.checked = box.checked;
    else {
      // Shift ticks everything between this row and the last one
      const from = all.indexOf(last), to = all.indexOf(box);
      if (event.shiftKey && from >= 0) for (const other of all.slice(Math.min(from, to), Math.max(from, to) + 1)) other.checked = box.checked;
      last = box;
    }
    update(table);
  });

  /* ---------- Filtering ---------- */

  const partsOf = (table) => ({
    tools: document.querySelector(`.table-tools[data-for="${CSS.escape(table.id)}"]`),
    empty: document.querySelector(`.empty[data-for="${CSS.escape(table.id)}"]:not([data-none])`),
    none: document.querySelector(`.empty[data-for="${CSS.escape(table.id)}"][data-none]`),
  });
  const chosen = (control) => (control.matches("select") ? control.value : control.querySelector('[aria-pressed="true"]')?.dataset.value ?? "");

  function filter(table, slide = true, asked = slide) {
    if (long(table)) return;
    const { tools, empty, none } = partsOf(table);
    const rows = rowsOf(table);
    const typed = (tools.querySelector("[data-search]")?.value ?? "").toLowerCase().split(/\s+/).filter(Boolean);
    const controls = [...tools.querySelectorAll("[data-column]")].map((control) => ({
      control, value: chosen(control), column: table.tHead.querySelector(`[data-key="${control.dataset.column}"]`).cellIndex,
    }));
    const heads = headsOf(table);
    const says = (row, column) => row.cells[column].dataset.group ?? row.cells[column].textContent.trim();
    // except: leave one control out, to count what each of its choices would show
    const fits = (row, except) => {
      const text = `${row.textContent} ${row.dataset.words ?? ""}`.toLowerCase();
      return typed.every((word) => text.includes(word)) && controls.every((one) => one.control === except || !one.value || says(row, one.column) === one.value)
        && heads.every((head) => head === except || passes(row, head));
    };
    const fit = new Set(rows.filter((row) => fits(row))), left = fit.size;
    // Reading where rows are makes the browser lay out the whole page, so only when people will see them slide
    const wrap = table.closest(".table-wrap"), slides = slide && !calm.matches && left <= 60 && !(wrap?.hidden && rows.some(inSight));
    const before = new Map(slides ? rows.filter(inSight).map((row) => [row, row.offsetTop]) : []);
    for (const row of rows) {
      row.hidden = !fit.has(row);
      if (row.hidden && row._sub) {
        row._sub.hidden = true;
        row.removeAttribute("data-open");
        row.querySelector(".row-toggle")?.setAttribute("aria-expanded", "false");
      }
      const box = row.querySelector("[data-row-select]");
      if (row.hidden && box) box.checked = false; // never act on a row people cannot see
      if (row.hidden) row.removeAttribute("data-picked");
    }
    for (const { control, column } of controls) {
      const able = rows.filter((row) => fits(row, control));
      for (const button of control.querySelectorAll("button")) {
        const count = button.querySelector(".count");
        if (count) count.textContent = button.dataset.value ? able.filter((row) => says(row, column) === button.dataset.value).length : able.length;
      }
    }
    for (const head of heads) kept.get(head).draw(rows.filter((row) => fits(row, head)));
    if (heads.length) chips(table, tools, heads);
    const results = tools.querySelector("[data-results]");
    const { one = "row", many = "rows" } = results?.dataset ?? {};
    const text = left === rows.length ? `${left} ${left === 1 ? one : many}` : `${left} of ${rows.length} ${many}`;
    if (results && results.textContent !== text) results.textContent = text;
    const nothing = none && !rows.length;
    if (none) none.hidden = !nothing;
    if (empty) empty.hidden = left > 0 || nothing;
    if (empty || none) table.closest(".table-wrap").hidden = left === 0;
    paginate(table, slide);
    if (table.dataset.selectable !== undefined) update(table, slide);
    if (slides) settle(rows, before, 280);
    table.dispatchEvent(new CustomEvent("rowsfilter", { bubbles: true, detail: { rows: rows.filter((row) => !row.hidden), asked } }));
  }
  const tableOf = (part) => document.getElementById(part?.dataset.for ?? "");
  document.addEventListener("input", (event) => {
    if (event.target.matches?.(".table-tools [data-search]")) filter(tableOf(event.target.closest(".table-tools")));
  });
  document.addEventListener("change", (event) => {
    if (event.target.matches?.(".table-tools select[data-column]")) filter(tableOf(event.target.closest(".table-tools")));
  });
  document.addEventListener("click", (event) => {
    if (event.target.closest?.(".table-tools .filter > button")) return filter(tableOf(event.target.closest(".table-tools")));
    const clear = event.target.closest?.("[data-clear-filters]");
    if (!clear) return;
    const table = tableOf(clear.closest("[data-for]"));
    const { tools } = partsOf(table);
    const search = tools.querySelector("[data-search]");
    if (search) search.value = "";
    for (const control of tools.querySelectorAll("[data-column]")) {
      if (!control.matches("select")) { for (const button of control.children) if (button.matches("button")) button.setAttribute("aria-pressed", String(!button.dataset.value)); continue; }
      control.value = "";
      control.dispatchEvent(new Event("change", { bubbles: true }));
    }
    for (const head of headsOf(table)) kept.get(head).clear();
    filter(table);
    // The button has gone. When something else shows the rows, such as a board, the focus goes to the filters
    const wrap = table.closest(".table-wrap");
    if (!long(table)) (wrap.offsetParent ? wrap : tools.querySelector('[aria-pressed="true"]') ?? search)?.focus({ preventScroll: true });
  });

  /* ---------- Filters that fold into one button on a phone ---------- */

  let folds = 0;
  // It presses and changes the real controls, so it works above a long table too
  function fold(tools) {
    const box = tools.querySelector(":scope > .table-filters");
    if (!box || box.dataset.folded !== undefined) return;
    const button = document.createElement("button"), clear = document.createElement("button"), row = document.createElement("div");
    const controls = () => [...box.querySelectorAll("[data-column]")], used = () => controls().filter(chosen);
    const empty = (control) => { if (!control.matches("select")) return control.querySelector('[data-value=""]').click(); control.value = ""; control.dispatchEvent(new Event("change", { bubbles: true })); };
    const says = (control) => { if (control.matches("select")) return control.selectedOptions[0].textContent.trim(); const words = control.querySelector('[aria-pressed="true"]').cloneNode(true); words.querySelector(".count")?.remove(); return words.textContent.trim(); };
    box.id ||= `table-filters-${++folds}`;
    button.type = clear.type = "button";
    button.className = "button secondary filters-button";
    button.innerHTML = '<svg class="glyph" aria-hidden="true"><use href="#icon-filter"/></svg>Filters<span class="count" aria-hidden="true"></span><span class="visually-hidden"></span>';
    button.setAttribute("aria-controls", box.id);
    clear.className = "button light filters-clear";
    clear.textContent = "Clear filters";
    row.className = "chips filters-used";
    row.setAttribute("role", "group");
    row.setAttribute("aria-label", "Filters in use");
    box.before(button);
    box.append(clear);
    box.after(row);
    const open = (on) => { box.dataset.folded = String(!on); button.setAttribute("aria-expanded", String(on)); };
    function draw() {
      const now = used();
      button.toggleAttribute("data-used", now.length > 0);
      button.children[1].textContent = now.length || "";
      button.children[2].textContent = now.length ? `, ${now.length} in use` : "";
      clear.hidden = row.hidden = !now.length;
      for (const chip of [...row.children]) if (!now.includes(chip.control)) chip.remove();
      for (const control of now) {
        let chip = [...row.children].find((one) => one.control === control);
        if (!chip) {
          chip = document.createElement("button");
          Object.assign(chip, { type: "button", className: "chip", control, innerHTML: '<span></span><svg class="glyph" aria-hidden="true"><use href="#icon-close"/></svg>' });
          chip.addEventListener("click", () => { (chip.nextElementSibling ?? chip.previousElementSibling ?? button).focus(); empty(control); });
          row.append(chip);
        }
        const words = `${control.getAttribute("aria-label")}: ${says(control)}`;
        chip.firstChild.textContent = words;
        chip.setAttribute("aria-label", `Remove filter, ${words}`);
      }
    }
    button.addEventListener("click", () => {
      const on = box.dataset.folded === "true";
      open(on);
      if (on && !matchMedia("(prefers-reduced-motion: reduce)").matches) box.animate([{ opacity: 0, clipPath: "inset(0 0 100% 60%)" }, { opacity: 1, clipPath: "inset(0 0 0 0)" }], { duration: 220, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" });
    });
    clear.addEventListener("click", () => { used().forEach(empty); box.querySelector('[aria-pressed="true"], button, select')?.focus({ preventScroll: true }); });
    box.addEventListener("keydown", (event) => { if (event.key !== "Escape" || event.defaultPrevented || !button.offsetWidth) return; event.preventDefault(); open(false); button.focus(); });
    box.addEventListener("change", draw);
    new MutationObserver(draw).observe(box, { subtree: true, attributes: true, attributeFilter: ["aria-pressed"] });
    open(false);
    draw();
  }

  /* ---------- Filters in the column headings ---------- */

  const kept = new WeakMap(); // heading -> what is chosen there
  const headsOf = (table) => [...table.tHead.querySelectorAll("th[data-filter]")].filter((head) => kept.has(head));
  const nameOf = (head) => head.dataset.name ?? (head.querySelector(".sort") ?? head).textContent.trim();
  const plain = (cell) => cell.textContent.trim();
  const measureOf = (cell) => cell.dataset.value ?? cell.querySelector("time")?.dateTime ?? plain(cell);
  const numberOf = (text) => { const found = String(text).replace(/[^\d.-]/g, ""); return found === "" ? NaN : Number(found); };
  const inUse = (state) => state.chosen.size > 0 || state.from !== "" || state.to !== "";

  function passes(row, head) {
    const state = kept.get(head);
    const cell = row.cells[head.cellIndex];
    if (state.chosen.size && !state.chosen.has(plain(cell))) return false;
    if (state.from === "" && state.to === "") return true;
    const number = head.dataset.filter === "number";
    const value = number ? numberOf(measureOf(cell)) : measureOf(cell);
    if (number ? Number.isNaN(value) : !/^\d{4}-/.test(value)) return false; // an empty cell is in no range
    const from = number ? numberOf(state.from) : state.from, to = number ? numberOf(state.to) : state.to;
    return !(state.from !== "" && value < from) && !(state.to !== "" && value > to);
  }
  function describe(head) {
    const { chosen: picks, from, to } = kept.get(head);
    const show = (value) => (head.dataset.filter === "date" ? new Date(`${value}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }) : value);
    if (picks.size) return picks.size > 2 ? `${picks.size} chosen` : [...picks].join(", ");
    return from !== "" && to !== "" ? `${show(from)} to ${show(to)}` : from !== "" ? `from ${show(from)}` : `up to ${show(to)}`;
  }

  let panels = 0;
  function headFilter(head) {
    if (kept.has(head)) return;
    const table = head.closest("table");
    const state = { chosen: new Set(), from: "", to: "" };
    kept.set(head, state);
    const name = nameOf(head);
    const id = `column-filter-${++panels}`;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "head-filter";
    button.setAttribute("popovertarget", id);
    button.setAttribute("aria-label", `Filter by ${name}`);
    button.innerHTML = '<svg class="glyph" aria-hidden="true"><use href="#icon-filter"/></svg>';
    head.append(button); // always word, sort arrow, filter, in number columns too

    const panel = document.createElement("div");
    panel.className = "menu column-filter";
    panel.id = id;
    panel.popover = "auto";
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-label", `Filter by ${name}`);
    const kind = head.dataset.filter;
    const range = (side, words) => `<div class="field"><label for="${id}-${side}">${words}</label><input class="input" id="${id}-${side}" data-side="${side}" ${kind === "date" ? `type="date" data-control${side === "to" ? ` data-after="${id}-from"` : ""}` : 'inputmode="decimal" autocomplete="off"'}></div>`;
    panel.innerHTML = `${kind === "choice" ? '<div class="column-choices check-list"></div>' : `<div class="pair">${range("from", "From")}${range("to", "To")}</div>`}<div class="column-foot"><button class="button light" type="button" data-column-clear>Clear</button></div>`;
    table.closest(".table-wrap").after(panel);
    window.enhanceControls?.(panel);

    const list = panel.querySelector(".column-choices");
    state.draw = (able) => { // able: the rows that pass every other filter
      button.classList.toggle("on", inUse(state));
      button.setAttribute("aria-label", `Filter by ${name}${inUse(state) ? `, ${describe(head)}` : ""}`);
      panel.querySelector("[data-column-clear]").disabled = !inUse(state);
      if (!list) return;
      const values = [...new Set(rowsOf(table).map((row) => plain(row.cells[head.cellIndex])))].filter(Boolean).sort(words.compare);
      if (values.join("\n") !== state.values) {
        state.values = values.join("\n");
        list.replaceChildren(...values.map((value) => {
          const label = document.createElement("label");
          label.className = "check";
          label.innerHTML = '<input type="checkbox"><span></span><span class="count"></span>';
          label.querySelector("input").value = value;
          label.children[1].textContent = value;
          return label;
        }));
      }
      for (const label of list.children) {
        const input = label.querySelector("input");
        const count = able.filter((row) => plain(row.cells[head.cellIndex]) === input.value).length;
        input.checked = state.chosen.has(input.value);
        label.querySelector(".count").textContent = count;
        label.classList.toggle("none", !count && !input.checked);
      }
    };
    state.clear = () => {
      state.chosen.clear();
      state.from = state.to = "";
      for (const input of panel.querySelectorAll("[data-side]")) {
        if (!input.value) continue;
        input.value = "";
        input.dispatchEvent(new Event("change", { bubbles: true }));
      }
    };
    panel.addEventListener("change", (event) => {
      const { target } = event;
      if (target.matches(".column-choices input")) state.chosen[target.checked ? "add" : "delete"](target.value);
      else if (target.dataset.side) state[target.dataset.side] = target.value.trim();
      else return;
      filter(table);
    });
    panel.addEventListener("input", (event) => {
      if (kind !== "number" || !event.target.dataset.side) return;
      state[event.target.dataset.side] = event.target.value.trim();
      filter(table);
    });
    panel.addEventListener("click", (event) => {
      if (!event.target.closest("[data-column-clear]")) return;
      state.clear();
      filter(table);
      panel.querySelector("input:not([hidden])")?.focus();
    });
    panel.addEventListener("toggle", (event) => {
      if (event.newState === "open") panel.querySelector("input:not([hidden])")?.focus({ preventScroll: true });
    });
  }

  // Each filter in use, as a button above the table that takes it away
  function chips(table, tools, heads) {
    let row = tools.querySelector(".chips");
    if (!row) {
      row = document.createElement("div");
      row.className = "chips";
      row.dataset.for = table.id;
      row.setAttribute("role", "group");
      row.setAttribute("aria-label", "Filters in use");
      const results = tools.querySelector("[data-results]");
      if (results) results.before(row);
      else tools.append(row);
    }
    const used = heads.filter((head) => inUse(kept.get(head)));
    for (const chip of [...row.querySelectorAll(".chip")]) if (!used.includes(chip.head)) chip.remove();
    for (const head of used) {
      let chip = [...row.children].find((one) => one.head === head);
      if (!chip) {
        chip = document.createElement("button");
        chip.type = "button";
        chip.className = "chip";
        chip.head = head;
        chip.innerHTML = '<span></span><svg class="glyph" aria-hidden="true"><use href="#icon-close"/></svg>';
        chip.addEventListener("click", () => {
          const next = chip.nextElementSibling ?? chip.previousElementSibling;
          kept.get(head).clear();
          filter(table);
          (next?.isConnected ? next : tools.querySelector("[data-search]") ?? table.closest(".table-wrap")).focus();
        });
        row.insertBefore(chip, row.querySelector("[data-clear-filters]"));
      }
      chip.firstChild.textContent = `${nameOf(head)}: ${describe(head)}`;
      chip.setAttribute("aria-label", `Remove filter, ${chip.firstChild.textContent}`);
    }
    const all = row.querySelector("[data-clear-filters]");
    if (used.length > 1 && !all) row.insertAdjacentHTML("beforeend", '<button class="button light" type="button" data-clear-filters>Clear all</button>');
    else if (used.length < 2) all?.remove();
    row.hidden = !used.length;
  }

  /* ---------- Scrollbar ---------- */

  function rail(wrap) {
    const bar = document.createElement("div");
    bar.className = "rail";
    bar.setAttribute("aria-hidden", "true"); // the wrapper itself scrolls by keyboard
    bar.innerHTML = '<i class="thumb down"></i><i class="thumb across"></i>';
    wrap.prepend(bar);
    wrap.classList.add("railed");
    const [down, across] = bar.children;
    const edge = 4; // space at both ends of the track
    let size = { down: { room: 0, far: 0 }, across: { room: 0, far: 0 } };
    function measure() {
      const head = wrap.matches(".scrolls") ? wrap.querySelector("thead")?.offsetHeight ?? 0 : 0;
      const { clientHeight, clientWidth, scrollHeight, scrollWidth } = wrap;
      const tall = wrap.matches(".scrolls") && scrollHeight - clientHeight > 1, wide = scrollWidth - clientWidth > 1;
      const track = clientHeight - head - edge * 2 - (wide ? 8 : 0), row = clientWidth - edge * 2 - (tall ? 8 : 0);
      const long = Math.max(28, track * (clientHeight - head) / (scrollHeight - head)), broad = Math.max(28, row * clientWidth / scrollWidth);
      size = { down: { room: track - long, far: scrollHeight - clientHeight }, across: { room: row - broad, far: scrollWidth - clientWidth } };
      down.hidden = !tall;
      across.hidden = !wide;
      down.style.height = `${long}px`;
      across.style.width = `${broad}px`;
      across.style.top = `${clientHeight - head - 11}px`;
      move();
    }
    function move() {
      down.style.transform = `translateY(${edge + size.down.room * wrap.scrollTop / (size.down.far || 1)}px)`;
      across.style.transform = `translateX(${edge + size.across.room * wrap.scrollLeft / (size.across.far || 1)}px)`;
    }
    for (const [thumb, key, side, point] of [[down, "down", "scrollTop", "clientY"], [across, "across", "scrollLeft", "clientX"]]) {
      thumb.addEventListener("pointerdown", (event) => {
        if (event.button) return;
        event.preventDefault();
        thumb.setPointerCapture(event.pointerId);
        thumb.classList.add("held");
        const start = event[point], from = wrap[side];
        const drag = (next) => { wrap[side] = from + (next[point] - start) * size[key].far / (size[key].room || 1); };
        const drop = () => { thumb.classList.remove("held"); thumb.removeEventListener("pointermove", drag); };
        thumb.addEventListener("pointermove", drag);
        thumb.addEventListener("lostpointercapture", drop, { once: true });
      });
    }
    wrap.addEventListener("scroll", move, { passive: true });
    const watch = new ResizeObserver(measure);
    watch.observe(wrap);
    watch.observe(wrap.querySelector("table")); // it also speaks once at the start, when all is laid out
  }

  let subIds = 0;
  function expandable(row) {
    if (row._sub || row.dataset.subReady) return;
    const sub = row.nextElementSibling?.classList.contains("sub-row") ? row.nextElementSibling : null;
    if (!sub) return;
    row.dataset.subReady = "true";
    row._sub = sub;
    const startOpen = row.dataset.sub === "open";
    row.toggleAttribute("data-open", startOpen);
    sub.hidden = !startOpen;
    sub.id ||= `sub-row-${++subIds}`;
    const cell = row.querySelector('th[scope="row"]') ?? row.querySelector("th, td"); // beside the name, not beside a tick box
    if (!cell) return;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "row-toggle";
    btn.setAttribute("aria-expanded", String(startOpen));
    btn.setAttribute("aria-controls", sub.id);
    btn.setAttribute("aria-label", `Toggle details for ${cell.textContent.trim()}`);
    btn.innerHTML = '<svg class="glyph" aria-hidden="true"><use href="#icon-chevron-right"/></svg>';
    // The room it takes grows and shrinks from where it is, so a second press half way does not jump
    const inner = sub.querySelector(".sub-detail"), under = inner?.parentElement;
    const shut = [{ height: "0px", paddingTop: "0px", paddingBottom: "0px", opacity: 0 }, { paddingBottom: "0px" }];
    const now = () => { const one = getComputedStyle(inner); return [{ height: `${inner.getBoundingClientRect().height}px`, paddingTop: one.paddingTop, paddingBottom: one.paddingBottom, opacity: one.opacity }, { paddingBottom: getComputedStyle(under).paddingBottom }]; };
    let moves = [];
    btn.addEventListener("click", () => {
      const opening = !row.hasAttribute("data-open");
      row.toggleAttribute("data-open", opening);
      btn.setAttribute("aria-expanded", String(opening));
      if (!inner || calm.matches) { sub.hidden = !opening; return; }
      const from = sub.hidden ? shut : now();
      for (const one of moves) one.cancel();
      sub.hidden = false;
      const to = opening ? now() : shut, timing = opening ? { duration: 240, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" } : { duration: 200, easing: "ease-in" };
      inner.style.overflow = "clip";
      const own = moves = [inner, under].map((one, i) => one.animate([from[i], to[i]], timing));
      own[0].finished.then(() => {
        if (moves !== own) return;
        inner.style.overflow = "";
        if (!row.hasAttribute("data-open")) sub.hidden = true;
      }, () => {});
    });
    cell.prepend(btn);
  }

  function prepare(root) {
    for (const wrap of root.querySelectorAll(".table-wrap:not(.railed)")) if (wrap.querySelector("table")) rail(wrap);
    root.querySelectorAll("tr[data-sub]").forEach(expandable);
    root.querySelectorAll("table[data-per]").forEach(paged);
    root.querySelectorAll("th[data-sort]").forEach(sortable);
    root.querySelectorAll("table:not([data-long]) th[data-filter]").forEach(headFilter);
    for (const table of root.querySelectorAll("table:not([data-long]):has(th[data-sort])")) {
      if ("kept" in table.dataset || partsOf(table).tools) continue; // with tools, the filter below does it
      table.dataset.kept = "";
      let many = rowsOf(table).length;
      new MutationObserver(() => { const now = rowsOf(table).length; if (now > many) keepOrder(table); many = now; }).observe(table.tBodies[0], { childList: true });
    }
    for (const table of root.querySelectorAll("table[data-selectable]:not([data-long])")) {
      if (table.dataset.ready) continue;
      table.dataset.ready = "true";
      selectable(table);
      new MutationObserver(() => selectable(table)).observe(table.tBodies[0], { childList: true });
    }
  }
  const wired = new WeakSet();
  function wire(tools) {
    const table = tableOf(tools);
    if (table) fold(tools);
    if (!table || wired.has(tools) || long(table)) return;
    wired.add(tools);
    filter(table, false);
    const known = new WeakSet(rowsOf(table));
    new MutationObserver(() => {
      const rows = rowsOf(table).filter((row) => !known.has(row));
      for (const row of rows) known.add(row);
      if (rows.length) keepOrder(table);
      filter(table, false);
      if (rows.length) table.dispatchEvent(new CustomEvent("rowsadd", { bubbles: true, detail: { rows, hidden: rows.filter((row) => row.hidden) } }));
    }).observe(table.tBodies[0], { childList: true });
    // A cell that changes, such as a status, may move its row to another filter. Not while someone is typing in the table
    let soon = 0;
    new MutationObserver((changes) => {
      if (!changes.some(({ target }) => (target.closest ? target : target.parentElement)?.closest("td, th"))) return;
      clearTimeout(soon);
      soon = setTimeout(function again() { if (table.tBodies[0].querySelector("input:not([data-row-select]):focus, textarea:focus")) soon = setTimeout(again, 400); else filter(table, true, false); }, 60);
    }).observe(table.tBodies[0], { childList: true, characterData: true, subtree: true });
  }
  prepare(document);
  document.querySelectorAll(".table-tools").forEach(wire);
  new MutationObserver((changes) => {
    const places = new Set(); // many nodes in one place are looked at once
    const subs = new Set();
    for (const { addedNodes } of changes) for (const node of addedNodes) {
      if (node.nodeType !== 1) continue;
      if (node.matches("tr[data-sub]")) subs.add(node);
      else if (node.matches("tr.sub-row") && node.previousElementSibling?.matches("tr[data-sub]")) subs.add(node.previousElementSibling);
      else if (!node.matches("tr") && (node.matches("table, th, .table-wrap, .table-tools") || node.querySelector("table, th, .table-tools, tr[data-sub]"))) places.add(node.parentElement ?? node);
    }
    places.forEach(prepare);
    subs.forEach(expandable);
    if (places.size) document.querySelectorAll(".table-tools").forEach(wire); // they may come before or after their table
  }).observe(document.body, { childList: true, subtree: true });
})();
