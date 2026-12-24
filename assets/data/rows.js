// Long table: thousands of rows that stay as quick as ten. The rows are kept as data, and only those in sight are drawn.
//   <div class="table-wrap scrolls" role="region" aria-label="Loans" tabindex="0">
//     <table class="table" id="loans" data-long><thead>… <th scope="col" data-key="tool" data-sort="text">Tool</th> …</thead></table></div>
//   const loans = inkRows(document.querySelector("#loans"), {
//     rows: [{ id: 1, tool: "Belt sander", due: "2026-12-30", status: "On loan" }, …],
//     cells: { due: (row) => niceDate(row.due), status: (row) => statusTag(row) },     how a column looks, by its data-key. Words
//   })                                                                                 go in as words, never as HTML. Give an element for more
//   loans.set(rows)     loans.update(id, { status: "Returned" })     loans.remove(id)     loans.show(id)     loans.picked()     loans.of(element)
// Every row has an id. Sorting, .table-tools with its search and filters, .table-bar and data-selectable work as in tables.js, over
// every row and not just those drawn. Rows are one line high, so a cell too long for its column ends in dots.
// It sends "rowselect" with detail.rows, the ticked rows' data. The browser's own search on a page sees only what is drawn, so give
// a long table a search field. Printing takes the first 2,000 rows of what is shown.
(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const words = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });
  const tables = new WeakMap();
  const SPARE = 8, PAPER = 2000; // rows drawn above and below what is seen, and rows on paper

  window.inkRows = (table, { rows: given = [], cells = {} } = {}) => {
    if (tables.has(table)) { const old = tables.get(table); old.set(given); return old; }
    const wrap = table.closest(".table-wrap"), body = table.tBodies[0] ?? table.createTBody(), heads = [...table.tHead.rows[0].cells], tick = "selectable" in table.dataset;
    const tools = document.querySelector(`.table-tools[data-for="${CSS.escape(table.id)}"]`), empty = document.querySelector(`.empty[data-for="${CSS.escape(table.id)}"]`), bar = wrap.querySelector(".table-bar");
    const columns = heads.map((head, i) => ({ key: head.dataset.key, number: head.dataset.sort === "number", right: head.classList.contains("num"), head: head.dataset.head !== undefined || i === 0 }));
    const drawn = new Map(), chosen = new Set(); // id -> its tr, and the ticked ids
    let all = [], shown = [], high = 0, from = -1, to = -1, typed = [], last = null, everyone = null;

    if (tick) {
      const cell = document.createElement("th");
      cell.className = "select";
      cell.scope = "col";
      cell.innerHTML = '<label class="check"><input type="checkbox" data-select-all aria-label="Select all rows"></label>';
      table.tHead.rows[0].prepend(cell);
      everyone = cell.querySelector("input");
    }
    const above = gap(), below = gap();
    body.replaceChildren(above, below);
    function gap() {
      const row = document.createElement("tr"), cell = row.insertCell();
      row.className = "table-gap";
      row.setAttribute("aria-hidden", "true");
      cell.colSpan = heads.length + 1;
      return row;
    }

    const said = (row, key) => { const value = row[key]; return value == null ? "" : String(value); };
    const textOf = new WeakMap(); // what the search reads, made once for each row
    const reads = (row) => {
      if (!textOf.has(row)) textOf.set(row, columns.map(({ key }) => { const look = key in cells ? cells[key](row) : said(row, key); return `${said(row, key)} ${look instanceof Node ? look.textContent : look ?? ""}`; }).join(" ").toLowerCase());
      return textOf.get(row);
    };

    function make(row) {
      const line = document.createElement("tr");
      if (tick) {
        const cell = line.insertCell();
        cell.className = "select";
        cell.innerHTML = '<label class="check"><input type="checkbox" data-row-select></label>';
        const box = cell.querySelector("input");
        box.setAttribute("aria-label", `Select ${said(row, columns[0].key)}`);
        box.checked = chosen.has(row.id);
        line.toggleAttribute("data-picked", box.checked);
      }
      for (const { key, right, head } of columns) {
        const cell = document.createElement(head ? "th" : "td"), look = key in cells ? cells[key](row) : said(row, key);
        if (head) cell.scope = "row";
        if (right) cell.className = "num";
        cell.append(look ?? "");
        if (!(look instanceof Node) && String(look ?? "").length > 24) cell.title = look;
        line.append(cell);
      }
      line.ink = row;
      return line;
    }

    // The columns are measured once, on the row with the longest words of each, so they do not move while people scroll
    function fit() {
      table.querySelector("colgroup")?.remove();
      table.style.tableLayout = table.style.minWidth = "";
      if (!all.length) return;
      const longest = columns.map(({ key }) => all.reduce((best, row) => (said(row, key).length > said(best, key).length ? row : best)));
      const tries = [...new Set(longest)].map(make);
      above.after(...tries);
      high = Math.max(...tries.map((line) => line.getBoundingClientRect().height));
      const wide = [...table.tHead.rows[0].cells].map((cell) => cell.getBoundingClientRect().width), group = document.createElement("colgroup");
      for (const line of tries) line.remove();
      const total = wide.reduce((sum, one) => sum + one, 0);
      group.append(...wide.map((one, i) => { const col = document.createElement("col"); col.style.width = tick && !i ? "3rem" : `${(one / total) * 100}%`; return col; }));
      table.prepend(group);
      table.style.tableLayout = "fixed";
      table.style.minWidth = `${Math.ceil(Math.min(total, columns.length * 200))}px`;
      table.style.setProperty("--row", `${high}px`);
    }

    function draw(again = false, paper = false) {
      if (!high) return;
      const top = Math.max(0, wrap.scrollTop), room = wrap.clientHeight;
      const a = paper ? 0 : Math.max(0, Math.min(shown.length, Math.floor(top / high)) - SPARE), b = paper ? Math.min(shown.length, PAPER) : Math.min(shown.length, Math.ceil((top + room) / high) + SPARE);
      if (!again && a === from && b === to) return;
      from = a;
      to = b;
      const want = shown.slice(a, b), ids = new Set(want.map((row) => row.id));
      if (again) { for (const line of drawn.values()) line.remove(); drawn.clear(); }
      else for (const [id, line] of drawn) if (!ids.has(id)) {
        if (line.contains(document.activeElement)) wrap.focus({ preventScroll: true }); // the control has left with its row
        line.remove();
        drawn.delete(id);
      }
      let before = above;
      want.forEach((row, i) => {
        let line = drawn.get(row.id);
        if (!line) { drawn.set(row.id, (line = make(row))); line.setAttribute("aria-rowindex", a + i + 2); }
        if (before.nextSibling !== line) before.after(line);
        before = line;
      });
      above.firstChild.style.height = `${a * high}px`;
      below.firstChild.style.height = `${(shown.length - b) * high}px`;
      above.hidden = !a;
      below.hidden = b >= shown.length;
    }

    const controls = () => [...(tools?.querySelectorAll("[data-column]") ?? [])].map((control) => ({ control, key: control.dataset.column, value: control.matches("select") ? control.value : control.querySelector('[aria-pressed="true"]')?.dataset.value ?? "" }));
    // Which rows, in which order. show: back to the top, and let people see that something changed
    function arrange(show = true) {
      typed = (tools?.querySelector("[data-search]")?.value ?? "").toLowerCase().split(/\s+/).filter(Boolean);
      const some = controls(), fits = (row, except) => some.every((one) => one.control === except || !one.value || said(row, one.key) === one.value) && typed.every((word) => reads(row).includes(word));
      shown = all.filter((row) => fits(row));
      for (const { control, key } of some) {
        const counts = [...control.querySelectorAll("button .count")];
        if (!counts.length) continue;
        const many = new Map();
        let able = 0;
        for (const row of all) if (fits(row, control)) { able++; const value = said(row, key); many.set(value, (many.get(value) ?? 0) + 1); }
        for (const count of counts) { const { value } = count.closest("button").dataset; count.textContent = (value ? many.get(value) ?? 0 : able).toLocaleString("en-US"); }
      }
      const head = heads.find((one) => /^(?:a|de)scending$/.test(one.getAttribute("aria-sort")));
      if (head) {
        const { key, number } = columns[heads.indexOf(head)], way = head.getAttribute("aria-sort") === "ascending" ? 1 : -1;
        const none = (value) => value == null || value === "" || (number && Number.isNaN(Number(value)));
        const plain = number || shown.every((row) => /^\d{4}-\d\d-\d\d/.test(row[key] ?? "0000-00-00")); // dates as 2026-12-30 need no dictionary
        shown.sort((one, two) => { const x = one[key], y = two[key]; return none(x) - none(y) || (none(x) ? 0 : (number ? x - y : plain ? (x < y ? -1 : x > y ? 1 : 0) : words.compare(x, y)) * way); });
      }
      if (some.length || typed.length) { const seen = new Set(shown.map((row) => row.id)); for (const id of [...chosen]) if (!seen.has(id)) chosen.delete(id); } // never act on a row people cannot find
      table.setAttribute("aria-rowcount", shown.length + 1);
      const results = tools?.querySelector("[data-results]");
      if (results) {
        const { one = "row", many = "rows" } = results.dataset, n = shown.length.toLocaleString("en-US");
        results.textContent = shown.length === all.length ? `${n} ${shown.length === 1 ? one : many}` : `${n} of ${all.length.toLocaleString("en-US")} ${many}`;
      }
      if (empty) { empty.hidden = shown.length > 0; wrap.hidden = !shown.length; }
      if (show) wrap.scrollTop = 0;
      draw(true);
      ticks(false);
      if (show && !calm.matches) [...drawn.values()].forEach((line, i) => line.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160, delay: Math.min(i, 12) * 12, fill: "backwards" }));
    }

    function ticks(tell = true) {
      if (!tick) return;
      for (const [id, line] of drawn) { const on = chosen.has(id); line.querySelector("[data-row-select]").checked = on; line.toggleAttribute("data-picked", on); }
      everyone.checked = chosen.size > 0 && chosen.size === shown.length;
      everyone.indeterminate = chosen.size > 0 && chosen.size < shown.length;
      if (bar) { bar.hidden = !chosen.size; if (chosen.size) bar.querySelector("[data-selected]").textContent = `${chosen.size.toLocaleString("en-US")} selected`; }
      if (tell) table.dispatchEvent(new CustomEvent("rowselect", { bubbles: true, detail: { rows: api.picked() } }));
    }

    wrap.addEventListener("scroll", () => draw(), { passive: true });
    new ResizeObserver(() => requestAnimationFrame(() => { if (!high && all.length && wrap.clientWidth) fit(); draw(); })).observe(wrap);
    document.fonts?.ready.then(() => { if (all.length) { fit(); draw(true); } }); // the first measure may have used another font
    table.addEventListener("click", ({ target, shiftKey }) => {
      const head = target.closest(".sort")?.closest("th");
      if (head) {
        const was = head.getAttribute("aria-sort"), number = head.dataset.sort === "number", up = was === "none" || !was ? !number : was === "descending";
        for (const one of heads) if (one.dataset.sort) one.setAttribute("aria-sort", one === head ? (up ? "ascending" : "descending") : "none");
        return arrange();
      }
      if (target === everyone) { chosen.clear(); if (everyone.checked) for (const row of shown) chosen.add(row.id); return ticks(); }
      if (!target.matches("[data-row-select]")) return;
      const { id } = target.closest("tr").ink, i = shown.findIndex((row) => row.id === id), j = shiftKey ? shown.findIndex((row) => row.id === last) : -1;
      for (const row of j < 0 ? [shown[i]] : shown.slice(Math.min(i, j), Math.max(i, j) + 1)) chosen[target.checked ? "add" : "delete"](row.id);
      last = id;
      ticks();
    });
    bar?.querySelector("[data-deselect]")?.addEventListener("click", () => { chosen.clear(); ticks(); everyone.focus(); });
    tools?.addEventListener("input", (event) => { if (event.target.matches("[data-search]")) arrange(); });
    tools?.addEventListener("change", (event) => { if (event.target.matches("select[data-column]")) arrange(); });
    tools?.addEventListener("click", (event) => { if (event.target.closest(".filter > button")) arrange(); });
    empty?.addEventListener("click", (event) => { if (event.target.closest("[data-clear-filters]")) setTimeout(() => { arrange(); wrap.focus({ preventScroll: true }); }); }); // tables.js empties the fields first
    addEventListener("beforeprint", () => draw(true, true));
    addEventListener("afterprint", () => draw(true));

    const api = {
      set(rows) {
        all = [...rows];
        for (const id of [...chosen]) if (!all.some((row) => row.id === id)) chosen.delete(id);
        if (empty) wrap.hidden = false; // it has to be there to be measured
        fit();
        arrange(false);
      },
      update(id, changes) {
        const row = all.find((one) => one.id === id);
        if (!row) return;
        Object.assign(row, changes);
        textOf.delete(row);
        arrange(false);
      },
      remove(id) { all = all.filter((row) => row.id !== id); chosen.delete(id); arrange(false); },
      show(id) {
        const i = shown.findIndex((row) => row.id === id);
        if (i < 0) return false;
        const at = i * high, room = wrap.clientHeight - table.tHead.offsetHeight;
        if (at < wrap.scrollTop || at + high > wrap.scrollTop + room) wrap.scrollTop = at - room / 2 + high / 2;
        draw();
        const line = drawn.get(id);
        if (line && !calm.matches) line.animate([{ backgroundColor: "var(--accent-soft)" }, {}], { duration: 1400, easing: "ease-in" });
        return true;
      },
      picked: () => all.filter((row) => chosen.has(row.id)),
      of: (part) => part.closest("tr")?.ink,
    };
    tables.set(table, api);
    api.set(given);
    return api;
  };
})();
