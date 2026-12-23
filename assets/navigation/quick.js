// Quick search: go anywhere or do anything by typing a few letters. Ctrl+K (or Command+K) opens it. Load after icons.js and flow.js.
//   quickSearch({
//     items: [{ name: "Loans", group: "Pages", icon: "list", detail: "12 out", keys: "G L", words: "borrow lend", href: "/loans" },
//             { name: "Use dark theme", group: "Actions", icon: "theme", run: () => { … } }],
//     more: async (text) => [ …items from a server… ],     optional; asked 150ms after typing stops
//     placeholder: "Search or type a command", empty: "Try the name of a tool or a member" });
//   <button data-quick-search>                             opens it too
//   const quick = quickSearch({ … }); quick.open("loans")    opens it with something typed already, such as from a form on the page
// The letters that match turn black. The chosen row is a bar of ink that flows from one row to the next.
(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const store = { get() { try { return JSON.parse(localStorage.getItem("quick-recent")) ?? []; } catch { return []; } }, set(value) { try { localStorage.setItem("quick-recent", JSON.stringify(value)); } catch { /* private window */ } } };
  const plain = (text) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

  // How well a name fits what was typed, and which letters did it
  function match(item, typed) {
    const name = plain(item.name), other = plain(`${item.group ?? ""} ${item.words ?? ""} ${item.detail ?? ""}`);
    const hits = new Set();
    const mark = (from, long) => { for (let i = 0; i < long; i++) hits.add(from + i); };
    let score = 0;
    for (const word of typed) {
      const starts = [...name.matchAll(/(^|[^\p{L}\p{N}])(?=[\p{L}\p{N}])/gu)].map((one) => one.index + one[0].length);
      const start = starts.find((at) => name.startsWith(word, at)), inside = name.indexOf(word);
      if (start !== undefined) { score += start === 0 ? 100 : 70; mark(start, word.length); }
      else if (inside >= 0) { score += 40; mark(inside, word.length); }
      else if (other.includes(word)) score += 20;
      else {
        // First letters of the words, as in "dt" for "Date and time"
        const first = starts.map((at) => name[at]).join("");
        let from = 0;
        const found = [...word].map((letter) => { const at = first.indexOf(letter, from); from = at + 1; return at; });
        if (word.length < 2 || found.includes(-1) || found.some((at, i) => i && at <= found[i - 1])) return null;
        score += 30;
        for (const at of found) hits.add(starts[at]);
      }
    }
    return { item, score: score - name.length * 0.1, hits };
  }

  window.quickSearch = ({ items = [], more, placeholder = "Search or type a command", empty = "Check the spelling, or try another word." } = {}) => {
    const dialog = document.createElement("dialog");
    dialog.className = "quick";
    dialog.setAttribute("aria-label", "Quick search");
    dialog.innerHTML = `<div class="quick-top"><svg class="glyph" aria-hidden="true"><use href="#icon-search"/></svg>
      <input type="text" role="combobox" aria-expanded="true" aria-controls="quick-list" aria-autocomplete="list" aria-label="Quick search" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go">
      <button class="button secondary icon" type="button" aria-label="Close" data-tip-keys="Esc"><svg aria-hidden="true"><use href="#icon-close"/></svg></button></div>
      <div class="quick-room"><div class="quick-list" id="quick-list" role="listbox" aria-label="Results"></div></div>
      <p class="visually-hidden" role="status"></p>`;
    document.body.append(dialog);
    const box = dialog.querySelector("input"), room = dialog.querySelector(".quick-room"), list = dialog.querySelector(".quick-list"), said = dialog.querySelector("[role=status]");
    box.placeholder = placeholder;
    const flow = window.inkFlow(list), { layers } = flow;

    let rows = [], active = -1, extra = [], asked = 0, wait = 0;
    function choose(i, { jump = false, scroll = true } = {}) {
      rows[active]?.row.setAttribute("aria-selected", "false");
      active = rows.length ? Math.max(0, Math.min(rows.length - 1, i)) : -1;
      if (active < 0) { flow.to(null); return box.removeAttribute("aria-activedescendant"); }
      const { row } = rows[active];
      row.setAttribute("aria-selected", "true");
      box.setAttribute("aria-activedescendant", row.id);
      flow.to(row, { jump });
      if (!jump && !calm.matches) {
        const icon = row.querySelector("svg");
        if (icon) window.playIcon?.(icon);
      }
      // The first row shows its heading too
      if (scroll) { if (active === 0) room.scrollTop = 0; else row.scrollIntoView({ block: "nearest" }); }
    }

    function show() {
      const typed = plain(box.value).split(/\s+/).filter(Boolean);
      const groups = new Map();
      const put = (group, one) => { if (!groups.has(group)) groups.set(group, []); groups.get(group).push(one); };
      if (!typed.length) {
        const recent = store.get();
        for (const name of recent) { const item = items.find((one) => one.name === name); if (item) put("Recent", { item, hits: new Set() }); }
        for (const item of items) if (!recent.includes(item.name) && (groups.get(item.group ?? "Results")?.length ?? 0) < 5) put(item.group ?? "Results", { item, hits: new Set() });
      } else {
        const found = [...items, ...extra].map((item) => match(item, typed)).filter(Boolean).sort((a, b) => b.score - a.score).slice(0, 24);
        for (const one of found) put(one.item.group ?? "Results", one); // the group with the best result comes first
      }
      rows = [];
      const parts = [...groups].map(([name, all], g) => {
        const part = document.createElement("div");
        part.setAttribute("role", "group");
        part.setAttribute("aria-labelledby", `quick-group-${g}`);
        part.innerHTML = `<p id="quick-group-${g}"></p>`;
        part.firstChild.textContent = name;
        for (const { item, hits } of all) {
          const row = document.createElement("div");
          row.className = "quick-row";
          row.id = `quick-row-${rows.length}`;
          row.setAttribute("role", "option");
          row.setAttribute("aria-selected", "false");
          row.innerHTML = `${item.icon ? `<svg class="glyph" aria-hidden="true"><use href="#icon-${item.icon}"/></svg>` : ""}<span class="quick-name"></span>`;
          const words = row.querySelector(".quick-name");
          words.toggleAttribute("data-found", hits.size > 0);
          for (let i = 0; i < item.name.length;) {
            const on = hits.has(i);
            let end = i;
            while (end < item.name.length && hits.has(end) === on) end++;
            const piece = document.createElement(on ? "b" : "span");
            piece.textContent = item.name.slice(i, end);
            words.append(piece);
            i = end;
          }
          for (const [kind, text] of [["quick-detail", item.detail], ["quick-keys", item.keys]]) if (text) { const one = document.createElement("span"); one.className = kind; one.textContent = text; row.append(one); }
          rows.push({ item, row });
          part.append(row);
        }
        return part;
      });
      if (!rows.length) {
        const none = document.createElement("div");
        none.className = "quick-none";
        none.innerHTML = "<strong></strong><p></p>";
        none.firstChild.textContent = `Nothing matches “${box.value.trim()}”`;
        none.lastChild.textContent = empty;
        parts.push(none);
      }
      list.replaceChildren(...parts, ...layers);
      room.style.height = `${1 + Math.min(list.offsetHeight, Math.max(160, Math.min(400, innerHeight * 0.6)))}px`;
      said.textContent = typed.length ? (rows.length ? `${rows.length} ${rows.length === 1 ? "result" : "results"}` : "No results") : "";
      choose(0, { jump: true });
    }
    async function ask() {
      const text = box.value.trim(), turn = ++asked;
      if (!more || !text) { extra = []; return; }
      const found = await more(text).catch(() => []);
      if (turn !== asked || !dialog.open) return; // something newer was typed
      extra = found;
      const kept = rows[active]?.item.name;
      show();
      const at = rows.findIndex((one) => one.item.name === kept);
      if (at > 0) choose(at, { jump: true });
    }

    let done = false;
    function pick(i) {
      const one = rows[i];
      if (!one || done) return;
      done = true;
      choose(i);
      store.set([one.item.name, ...store.get().filter((name) => name !== one.item.name)].slice(0, 3));
      const go = () => { dialog.close(); if (one.item.href) location.href = one.item.href; one.item.run?.(); };
      if (calm.matches) return go();
      // The ink fills the box, then it closes
      flow.stop();
      const { row } = one, top = row.offsetTop;
      const from = room.scrollTop, tall = room.clientHeight;
      for (const ink of layers) ink.animate([{ transform: `translateY(${top}px)`, height: `${row.offsetHeight}px`, left: "", right: "" }, { transform: `translateY(${from}px)`, height: `${tall}px`, left: 0, right: 0, borderRadius: 0 }], { duration: 170, easing: "cubic-bezier(0.4, 0, 0.6, 1)", fill: "forwards" });
      setTimeout(go, 180);
    }
    const quick = {
      items,
      open(text = "") {
        if (dialog.open) return;
        done = false;
        for (const ink of layers) ink.getAnimations().forEach((one) => one.cancel()); // the flood from last time
        extra = [];
        box.value = text;
        dialog.showModal();
        room.style.height = "0px";
        room.getBoundingClientRect(); // so the box is seen to open
        show();
        box.focus();
        if (text) ask();
      },
      close() { dialog.close(); },
    };

    box.addEventListener("input", () => { extra = []; show(); clearTimeout(wait); wait = setTimeout(ask, 150); });
    box.addEventListener("keydown", (event) => {
      if (event.isComposing) return;
      const to = { ArrowDown: active + 1, ArrowUp: active - 1, PageDown: active + 6, PageUp: active - 6 }[event.key];
      if (to !== undefined) {
        event.preventDefault();
        // Past the last row comes the first again
        choose(event.key === "ArrowDown" && to >= rows.length ? 0 : event.key === "ArrowUp" && to < 0 ? rows.length - 1 : to);
      } else if (event.key === "Enter") { event.preventDefault(); pick(active); }
    });
    // Only a pointer that really moves chooses a row, not the list moving under it
    list.addEventListener("pointermove", (event) => { if (!event.movementX && !event.movementY) return; const at = rows.findIndex((one) => one.row === event.target.closest(".quick-row")); if (at >= 0 && at !== active) choose(at, { scroll: false }); });
    list.addEventListener("pointerdown", (event) => event.preventDefault()); // typing keeps its place
    list.addEventListener("click", (event) => { const at = rows.findIndex((one) => one.row === event.target.closest(".quick-row")); if (at >= 0) pick(at); });
    dialog.addEventListener("click", (event) => { if (event.target === dialog || event.target.closest(".quick-top button")) dialog.close(); });
    document.addEventListener("click", (event) => { if (event.target.closest?.("[data-quick-search]")) quick.open(); });
    document.addEventListener("keydown", (event) => {
      if (event.key.toLowerCase() !== "k" || !(event.ctrlKey || event.metaKey) || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (dialog.open) return dialog.close();
      if (!document.querySelector("dialog:modal")) quick.open(); // never on top of a question that needs an answer
    });
    return quick;
  };
})();
