// Edit in place: change words where they stand, without opening a form. Load after icons.js and fields.js, and dialogs.js for choices.
//   <span class="edit" data-name="tool" data-label="Tool name">Belt sander</span>
//   data-long                            several lines, such as a note. Enter makes a new line, and Ctrl+Enter saves
//   data-number data-min="0" data-max="500" data-before="RM "    a number. Put the plain one in data-value: data-value="640"
//     data-decimals="2" for money, so 2.5 shows as 2.50
//   data-choices="Available:ok|On loan:info|In repair:warn"      one of a few. The word after the colon is its status colour, and may be left out
//   data-required="Give the tool a name."    may not be empty       data-empty="Add a note"    what an empty one shows
// Enter or leaving the field saves; Escape puts the old words back. The words are wet until your code answers:
//   page.addEventListener("inplace", (event) => { …event.detail.name, .value, .old… })     it bubbles, so one listener is enough
//     event.detail.saved("RM 640.00")    dries. Words are optional, for when you show the value another way
//     event.detail.failed("words")       keeps the new words, and offers to try again or undo
// editInPlace(element) sets up one that is not in the page yet
(() => {
  const NS = "http://www.w3.org/2000/svg";
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const grows = CSS.supports("field-sizing", "content");
  const icon = (name, more = "") => `<svg class="glyph ${more}" aria-hidden="true"><use href="#icon-${name}"/></svg>`;
  const make = (tag, className = "", text = "") => { const one = document.createElement(tag); if (className) one.className = className; one.textContent = text; return one; };
  let count = 0, said = null;
  const say = (words) => { if (!said) { said = make("p", "visually-hidden"); said.setAttribute("role", "status"); document.body.append(said); } said.textContent = words; };

  function set(host) {
    if (host.querySelector(":scope > .edit-show")) return;
    const { label = "this", long, number, choices, required, empty = "Not set", before = "", after = "" } = host.dataset;
    const several = long !== undefined, figure = number !== undefined;
    const options = choices?.split("|").map((one) => { const [words, tone = ""] = one.split(":"); return { words: words.trim(), tone: tone.trim(), toned: one.includes(":") }; });
    const cell = host.closest("td, th");
    let value = host.dataset.value ?? host.textContent.trim(), busy = false;

    const show = make("button", "edit-show"), words = make("span", "edit-words");
    show.type = "button";
    show.setAttribute("aria-description", `Change ${label.charAt(0).toLowerCase()}${label.slice(1)}`);
    show.append(words);
    show.insertAdjacentHTML("beforeend", icon("edit", "edit-pencil") + icon("check", "edit-done"));
    const first = host.textContent.trim();
    host.replaceChildren(show);

    // 2 stays 2, and 2.5 becomes 2.50 when data-decimals is 2
    const amount = (n) => n.toLocaleString(document.documentElement.lang || undefined, { minimumFractionDigits: Number.isInteger(n) ? 0 : Number(host.dataset.decimals ?? 0), maximumFractionDigits: Number(host.dataset.decimals ?? 6) });
    const display = (text) => (text === "" ? empty : figure ? `${before}${amount(Number(text))}${after}` : text);
    function put(text, said = display(text)) {
      value = text;
      words.textContent = said;
      host.toggleAttribute("data-blank", text === "");
      const option = options?.find((one) => one.words === text);
      words.className = `edit-words${option?.toned ? ` status ${option.tone}` : ""}`;
      if (cell && "value" in cell.dataset) cell.dataset.value = text; // so the table still sorts by it
      menu?.querySelectorAll("[role=menuitemradio]").forEach((item) => item.setAttribute("aria-checked", String(item.dataset.value === text)));
    }

    /* ---------- Saving ---------- */

    function save(text, old, oldWords) {
      host.querySelector(":scope > .edit-failed")?.remove();
      host.removeAttribute("data-failed");
      host.toggleAttribute("data-wet", true);
      show.setAttribute("aria-disabled", "true");
      busy = true;
      say("Saving.");
      let over = false;
      const end = () => { if (over) return false; over = true; busy = false; show.removeAttribute("aria-disabled"); return true; };
      const saved = (said) => {
        if (!end()) return;
        if (said !== undefined) words.textContent = said;
        host.toggleAttribute("data-drying", true);
        host.removeAttribute("data-wet");
        const tick = show.querySelector(".edit-done");
        window.playIcon?.(tick);
        setTimeout(() => host.removeAttribute("data-drying"), 1300);
        say(`${label} saved.`);
      };
      const failed = (message = "Not saved. Check your connection.") => {
        if (!end()) return;
        host.removeAttribute("data-wet");
        host.toggleAttribute("data-failed", true);
        const row = make("span", "edit-failed"), error = make("span", "error", message), again = make("button", "button light", "Try again"), undo = make("button", "button light", "Undo");
        error.setAttribute("role", "alert");
        again.type = undo.type = "button";
        row.append(error, again, undo);
        again.addEventListener("click", () => { save(text, old, oldWords); show.focus({ preventScroll: true }); });
        undo.addEventListener("click", () => { row.remove(); host.removeAttribute("data-failed"); put(old, oldWords); show.focus({ preventScroll: true }); });
        host.append(row);
      };
      host.dispatchEvent(new CustomEvent("inplace", { bubbles: true, detail: { name: host.dataset.name, value: figure && text !== "" ? Number(text) : text, old: figure && old !== "" ? Number(old) : old, element: host, saved, failed } }));
    }
    function change(text) {
      if (text === value) return;
      const old = value, oldWords = words.textContent;
      put(text);
      save(text, old, oldWords);
    }

    /* ---------- One of a few ---------- */

    let menu = null;
    if (options) {
      const id = `edit-menu-${++count}`;
      menu = make("div", "menu");
      Object.assign(menu, { id, popover: "auto" });
      menu.setAttribute("role", "menu");
      menu.setAttribute("aria-label", label);
      for (const { words: name, tone, toned } of options) {
        const item = make("button"), text = make("span", toned ? `status ${tone}` : "", name);
        item.type = "button";
        item.dataset.value = name;
        item.setAttribute("role", "menuitemradio");
        item.append(text);
        item.insertAdjacentHTML("beforeend", icon("check", "tick"));
        menu.append(item);
      }
      // Outside the table, so its words are not taken for the cell's own; inside a dialog, or it could not be reached
      (host.closest("dialog") ?? document.body).append(menu);
      show.setAttribute("popovertarget", id);
      show.setAttribute("aria-haspopup", "menu");
      menu.addEventListener("click", (event) => { const item = event.target.closest("[data-value]"); if (item) change(item.dataset.value); });
      show.addEventListener("click", (event) => { if (busy) event.preventDefault(); });
    } else show.addEventListener("click", () => { if (!busy) open(); });

    /* ---------- Writing ---------- */

    function open() {
      if (host.hasAttribute("data-editing")) return;
      const box = make("span", "edit-box"), input = document.createElement(figure ? "input" : "textarea");
      input.value = value;
      input.setAttribute("aria-label", label);
      input.setAttribute("autocomplete", "off");
      if (figure) input.inputMode = "decimal"; else input.rows = 1;
      box.append(input);
      // The outline is drawn round the words, starting where they start
      const line = document.createElementNS(NS, "svg");
      line.setAttribute("aria-hidden", "true");
      line.innerHTML = '<rect pathLength="1"/>';
      box.append(line);
      host.querySelector(":scope > .edit-failed")?.remove();
      host.removeAttribute("data-failed");
      host.toggleAttribute("data-editing", true);
      show.hidden = true;
      show.before(box);
      const fit = () => { if (grows) return; if (figure) { input.style.width = `${Math.max(5, input.value.length + 2)}ch`; return; } input.style.width = "100%"; input.style.height = "auto"; input.style.height = `${input.scrollHeight}px`; };
      fit();
      input.focus({ preventScroll: true });
      input.select();
      if (!calm.matches) line.firstChild.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 340, easing: "cubic-bezier(0.4, 0, 0.2, 1)" });

      let error = null, open = true;
      const wrong = (message) => {
        host.toggleAttribute("data-wrong", Boolean(message));
        if (!message) { error?.remove(); error = null; input.removeAttribute("aria-invalid"); input.removeAttribute("aria-describedby"); return; }
        if (!error) { error = make("span", "error"); error.id = `edit-error-${++count}`; error.setAttribute("role", "alert"); box.after(error); }
        error.textContent = message;
        input.setAttribute("aria-invalid", "true");
        input.setAttribute("aria-describedby", error.id);
      };
      const read = () => { const text = input.value.trim(); return figure ? text.replace(/[\s,]/g, "").replace(before.trim(), "") : several ? text : text.replace(/\s*\n\s*/g, " "); };
      function check(text) {
        if (text === "") return required === undefined ? "" : required || "This cannot be empty.";
        if (!figure) return "";
        const { min, max } = host.dataset;
        if (!Number.isFinite(Number(text))) return "Use numbers only.";
        if (min !== undefined && Number(text) < Number(min)) return `Use ${display(min)} or more.`;
        if (max !== undefined && Number(text) > Number(max)) return `Use ${display(max)} or less.`;
        return "";
      }
      const close = (back) => { open = false; wrong(""); host.removeAttribute("data-editing"); box.remove(); show.hidden = false; if (back) show.focus({ preventScroll: true }); };
      function finish(back) {
        if (!open) return;
        const text = read(), message = check(text);
        if (message) { wrong(message); if (back) input.focus(); return; }
        close(back);
        change(figure && text !== "" ? String(Number(text)) : text);
      }
      input.addEventListener("input", () => { fit(); if (error && !check(read())) wrong(""); });
      input.addEventListener("keydown", (event) => {
        if (event.isComposing) return; // Enter is choosing a Chinese word, not saving
        if (event.key === "Enter" && (!several || event.ctrlKey || event.metaKey)) { event.preventDefault(); finish(true); }
        if (event.key === "Escape") { event.preventDefault(); event.stopPropagation(); close(true); }
      });
      // Leaving the field saves. Looking at another window does not
      input.addEventListener("blur", () => setTimeout(() => { if (open && document.hasFocus() && document.activeElement !== input) finish(false); }));
    }

    put(value, first || empty);
    if (figure && !host.dataset.value) words.textContent = first;
  }

  const ready = window.inkReady(".edit", set);
  window.editInPlace = (root = document) => { if (root.matches?.(".edit")) ready(root); root.querySelectorAll(".edit").forEach(ready); };
})();
