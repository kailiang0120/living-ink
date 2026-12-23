// Save bar: says what is not saved yet, and keeps people from losing it. Load after icons.js, fields.js and notices.js.
//   <form data-save> …fields with a name…  <div class="save-bar"><button class="button">Save changes</button></div></form>
//   data-draft="shop-settings"   also keeps changes in this tab, for a phone that drops the page. Never passwords, codes or files
//   data-private on a field      keeps that field out of the draft
//   data-label on a field        its name in the bar, when its own label is too long
// The line above the bar is wet while something is not saved, and dries when your code answers:
//   form.addEventListener("savechanges", ({ detail }) => { …detail.values, .changes, .again… })     both by name; .changes has only what changed
//     detail.saved()                        dries
//     detail.failed("words")                keeps everything, and says why
//     detail.conflict("words", { name: value })   someone else saved first: people choose theirs or their own. "Keep mine" sends again, with .again = true
// saveBar(form) sets up one that is not in the page yet.   form.unsaved is true while something is not saved, for a page that changes without loading
(() => {
  const NS = "http://www.w3.org/2000/svg";
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const make = (tag, className = "", text = "") => { const one = document.createElement(tag); if (className) one.className = className; one.textContent = text; return one; };
  const secret = (one) => one.type === "password" || one.type === "file" || one.hasAttribute("data-private") || /one-time-code|cc-|password/.test(one.autocomplete ?? "");
  const wet = new Set();
  const warn = (event) => { event.preventDefault(); event.returnValue = ""; };
  // Listening only while something is wet, so the browser can still bring the page back at once
  function watch(form, on) {
    if (on) wet.add(form); else wet.delete(form);
    if (wet.size) addEventListener("beforeunload", warn); else removeEventListener("beforeunload", warn);
  }

  function set(form) {
    const bar = form.querySelector(".save-bar"), save = bar?.querySelector("button:not([type=button])");
    if (!save || bar.querySelector(".save-line")) return;
    const key = form.dataset.draft ? `draft:${form.dataset.draft}` : "";

    /* ---------- The fields ---------- */

    // One entry for each name: a group of radios or ticks is one answer
    function fields() {
      const all = new Map();
      for (const one of form.elements) {
        if (!one.name || one.disabled || /^(submit|button|reset|image)$/.test(one.type) || (one.type === "hidden" && !one.closest(".tags"))) continue;
        all.set(one.name, [...(all.get(one.name) ?? []), one]);
      }
      return all;
    }
    const ticks = (one) => one.type === "checkbox" || one.type === "radio";
    function read(list) {
      const [one] = list;
      if (one.type === "radio") return list.find((radio) => radio.checked)?.value ?? "";
      if (one.type === "checkbox") return list.length > 1 ? list.filter((box) => box.checked).map((box) => box.value) : one.checked;
      if (one.type === "file") return [...one.files].map((file) => file.name);
      if (one.multiple && one.options) return [...one.selectedOptions].map((option) => option.value);
      return list.length > 1 ? list.map((each) => each.value) : one.value;
    }
    function put(list, value) {
      const [one] = list;
      if (same(read(list), value)) return;
      if (one.type === "file") one.value = "";
      else if (one.type === "radio") for (const radio of list) radio.checked = radio.value === value;
      else if (one.type === "checkbox") for (const box of list) box.checked = Array.isArray(value) ? value.includes(box.value) : Boolean(value);
      else if (one.multiple && one.options) for (const option of one.options) option.selected = value.includes(option.value);
      else if (one.closest(".tags")) { one.closest(".tags").querySelector("input:not([type=hidden])").setTags(value.split(", ").filter(Boolean)); return; }
      else list.forEach((each, i) => { each.value = Array.isArray(value) ? value[i] ?? "" : value; });
      for (const each of ticks(one) ? list : [one]) for (const type of ["input", "change"]) each.dispatchEvent(new Event(type, { bubbles: true }));
    }
    const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
    const values = () => Object.fromEntries([...fields()].map(([name, list]) => [name, read(list)]));
    const holder = (one) => one.closest(".field") ?? one.closest(".check, .choice") ?? one.parentElement;
    function called([one]) {
      if (one.dataset.label) return one.dataset.label;
      const field = one.closest(".field"), label = (ticks(one) && field?.querySelector("legend, .label")) || (ticks(one) ? one.closest("label") : field?.querySelector("label, legend, .label")) || one.labels?.[0];
      if (!label) return one.getAttribute("aria-label") ?? one.name;
      const words = label.cloneNode(true);
      words.querySelectorAll(".optional, .hint, input").forEach((part) => part.remove());
      return words.textContent.trim();
    }

    /* ---------- The bar ---------- */

    const line = document.createElementNS(NS, "svg");
    line.setAttribute("class", "save-line");
    line.setAttribute("viewBox", "0 0 600 9");
    line.setAttribute("preserveAspectRatio", "none");
    line.setAttribute("aria-hidden", "true");
    line.innerHTML = '<path d="M0 0H600V1.2C560 1.6 530 1 490 1.4S420 1 380 1.5S300 1 250 1.4S120 1.1 0 1.4Z"/><path d="M0 0H600V2.4C575 2.2 566 4.6 546 4.8S512 2.4 484 2.6S446 7.6 418 7.8S378 3 346 2.8S300 5 276 5.2S236 2.8 204 2.6S160 8.6 126 8.8S84 3.4 58 3S18 4.4 0 3.4Z"/>';
    const ink = line.lastChild, words = make("p", "save-words"), icon = '<svg class="glyph" aria-hidden="true"><use href="#icon-success"/></svg>', names = make("span", "save-names"), said = make("span", "visually-hidden");
    const undo = make("button", "button light", "Discard"), theirs = make("button", "button secondary", "Use theirs");
    undo.type = theirs.type = "button";
    said.setAttribute("role", "status");
    save.before(undo, theirs);
    bar.prepend(line, words, said);
    const main = make("span");
    words.append(main, names);
    const saveWords = save.textContent;
    let state = "", base = values(), sent = null, clash = null, timer = 0, again = false, noted = false;

    function show(next, text, more = "") {
      const was = state;
      state = next;
      bar.dataset.state = next;
      main.innerHTML = next === "saved" ? icon : "";
      main.append(text);
      main.className = next === "failed" || next === "conflict" ? "error" : "";
      names.textContent = more;
      const open = ["wet", "failed", "conflict"].includes(next), held = document.activeElement;
      undo.hidden = !(next === "wet" || next === "failed");
      theirs.hidden = next !== "conflict";
      save.hidden = !(open || next === "saving");
      save.toggleAttribute("aria-busy", false);
      if (next === "saving") save.setAttribute("aria-busy", "true");
      save.lastChild.nodeType === 3 && (save.lastChild.data = next === "conflict" ? "Keep mine" : next === "failed" ? "Try again" : next === "saving" ? "Saving…" : saveWords);
      // A button that went away leaves its focus with the bar, not at the top of the page
      if (bar.contains(held) && held !== bar && held.hidden) { bar.tabIndex = -1; bar.focus({ preventScroll: true }); }
      if (next === "saved" && was !== "saved") { window.playIcon?.(main.querySelector(".glyph")); run([{ clipPath: "inset(0 0 -2px 0)" }, { clipPath: "inset(0 0 -2px 100%)" }], 900); }
      if (next === "wet" && (was === "still" || was === "saved")) run([{ clipPath: "inset(0 100% -2px 0)" }, { clipPath: "inset(0 0 -2px 0)" }], 420);
    }
    const run = (frames, duration) => { if (!calm.matches) ink.animate(frames, { duration, easing: "cubic-bezier(0.4, 0, 0.2, 1)" }); };

    function look() {
      const all = fields(), now = values(), changed = [...all].filter(([name]) => !same(now[name], base[name])).map(([name]) => name);
      const marked = new Set(changed.map((name) => holder(all.get(name)[0])));
      form.querySelectorAll("[data-changed]").forEach((one) => { if (!marked.has(one)) one.removeAttribute("data-changed"); });
      marked.forEach((one) => one.toggleAttribute("data-changed", true));
      form.unsaved = changed.length > 0;
      form.toggleAttribute("data-unsaved", form.unsaved);
      bar.style.setProperty("--wet", Math.min(1, 0.45 + changed.length * 0.14).toFixed(2));
      watch(form, form.unsaved || state === "saving");
      keep(all, now, changed);
      if (state === "saving" || (state === "conflict" && changed.length)) return changed;
      clearTimeout(timer);
      if (changed.length) {
        const list = changed.map((name) => called(all.get(name)));
        if (state === "still" || state === "saved") arrive();
        show("wet", `${changed.length} ${changed.length === 1 ? "change" : "changes"} not saved`, list.join(", "));
        if (!noted) { noted = true; said.textContent = "Changes not saved yet."; }
      } else if (state !== "still") { clash = null; noted = false; said.textContent = ""; show("still", "Nothing to save"); }
      return changed;
    }
    // From below the edge, only when the bar was out of sight
    function arrive() {
      if (calm.matches || bar.getBoundingClientRect().top < innerHeight) return;
      requestAnimationFrame(() => bar.animate([{ translate: "0 100%" }, { translate: "0 0" }], { duration: 260, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" }));
    }

    /* ---------- The draft ---------- */

    function keep(all, now, changed) {
      if (!key) return;
      const list = changed.filter((name) => !all.get(name).some(secret));
      try { if (list.length) sessionStorage.setItem(key, JSON.stringify(Object.fromEntries(list.map((name) => [name, now[name]])))); else sessionStorage.removeItem(key); } catch { /* storage is off or full */ }
    }
    function bring() {
      let kept = null;
      try { kept = key && JSON.parse(sessionStorage.getItem(key)); } catch { /* storage is off */ }
      if (!kept) return;
      const all = fields();
      for (const [name, value] of Object.entries(kept)) if (all.has(name) && !all.get(name).some(secret)) put(all.get(name), value);
      if (look().length) { main.textContent = "We kept your changes from before"; said.textContent = "We kept your changes from before."; }
    }

    /* ---------- Saving ---------- */

    function send() {
      const changed = look();
      if (state === "saving") return;
      if (!changed.length) { said.textContent = ""; setTimeout(() => { said.textContent = "Nothing to save."; }, 50); return; }
      const now = values();
      sent = now;
      let over = false;
      const end = () => { if (over || sent !== now) return false; over = true; state = "wet"; sent = null; again = false; return true; };
      const detail = {
        values: now, changes: Object.fromEntries(changed.map((name) => [name, now[name]])), again,
        // What was typed while it was being saved is still wet
        saved: () => {
          if (!end()) return;
          base = now;
          clash = null;
          noted = false;
          if (look().length) return;
          show("saved", "Saved");
          said.textContent = "Saved.";
          timer = setTimeout(() => show("still", "Nothing to save"), 4000);
        },
        failed: (message = "Not saved. Your changes are still here. Check your connection.") => { if (!end()) return; look(); show("failed", message); said.textContent = message; },
        conflict: (message, other = {}) => { if (!end()) return; clash = other; look(); show("conflict", message); said.textContent = message; },
      };
      show("saving", `Saving ${changed.length} ${changed.length === 1 ? "change" : "changes"}`);
      said.textContent = "Saving.";
      watch(form, true);
      form.dispatchEvent(new CustomEvent("savechanges", { bubbles: true, detail }));
    }
    form.addEventListener("submit", (event) => { event.preventDefault(); again = state === "conflict"; send(); });
    form.addEventListener("input", () => look());
    form.addEventListener("change", () => look());
    form.addEventListener("reset", () => setTimeout(look, 20));

    undo.addEventListener("click", () => {
      const all = fields(), now = values(), files = [...all.values()].some(([one]) => one.type === "file" && one.files.length);
      for (const [name, list] of all) put(list, base[name]);
      form.querySelectorAll('[data-error][aria-invalid="true"]').forEach((one) => window.fieldError?.(one, ""));
      state = "wet";
      look();
      said.textContent = "Changes discarded.";
      window.notify?.(files ? "Changes discarded. Files have to be chosen again." : "Changes discarded.", { action: "Undo", onAction: () => { const list = fields(); for (const [name, value] of Object.entries(now)) if (list.has(name)) put(list.get(name), value); look(); } });
    });
    theirs.addEventListener("click", () => {
      const all = fields();
      for (const [name, value] of Object.entries(clash ?? {})) if (all.has(name)) { base[name] = value; put(all.get(name), value); }
      state = "wet";
      clash = null;
      if (!look().length) said.textContent = "Their version is shown.";
    });
    form.saveNow = () => { if (state !== "saving") form.requestSubmit(save.hidden ? undefined : save); };

    show("still", "Nothing to save");
    // Other scripts dress the fields first
    setTimeout(() => { base = values(); bring(); });
  }

  // Ctrl+S saves the form people are in, or the only one with something to save
  document.addEventListener("keydown", (event) => {
    if (!(event.ctrlKey || event.metaKey) || event.altKey || event.shiftKey || event.key.toLowerCase() !== "s") return;
    const form = document.activeElement?.closest?.("form[data-save]") ?? (wet.size === 1 ? [...wet][0] : null);
    if (!form?.saveNow) return;
    event.preventDefault();
    form.saveNow();
  });

  const ready = window.inkReady("form[data-save]", set);
  window.saveBar = (root = document) => { if (root.matches?.("form[data-save]")) ready(root); root.querySelectorAll("form[data-save]").forEach(ready); };
})();
