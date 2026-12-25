// Prompt templates: words people send again and again, with gaps to fill in. They see exactly what will be sent before it goes.
// Load after icons.js, fields.js, copy.js and notices.js, and controls.js for choices and dates.
//   <section class="prompt" id="write" aria-label="Write with a template"></section>
//   const prompt = inkPrompt(document.querySelector("#write"), { composer: document.querySelector("#ask"), templates: [
//     { id: "late", name: "Remind someone", about: "A short, friendly message", text: "Write to {{name}} about the {{tool}}.{{#note}} Mention that {{note}}.{{/note}}",
//       fields: { name: { label: "Who is it for?", hint: "First name" }, tool: { value: "belt sander" }, note: { kind: "long" } } } ] })
// In the text: {{name}} is a gap that has to be filled, {{name?}} may stay empty, and {{#name}} … {{/name}} is only there when name is filled.
//   fields says more about a gap, and all of it may be left out:
//     label  hint  value (what it starts with)  required (true or false)  error  example (shown while it is empty)
//     kind: "text", "long", "choice" with options: ["Short", { value: "what goes in the text", label }], or "date"        show: (value) => "words"   how it is written in the text
//     private: true    hidden while it is typed and in the preview, never carried to another template, and emptied after use
//   "use"    when people press the button and nothing is missing: detail.id, .name, .text (what they saw) and .values. Then the text goes into the
//            composer, where they can still change it and send it themselves. preventDefault() keeps it out. Without a composer it is all yours
//   "edit"   with edit: true people can change the words of a template too: detail.id and .text, to save on your side. "Back to the original" undoes it
//   prompt.choose("late")  prompt.values  prompt.values = { name: "Farah" }  prompt.text  prompt.missing  prompt.restore()  prompt.set([templates])
// Without a page:  promptText(text, values, fields)  gives { text, missing }        promptGaps(text)  the names in it, [{ name, required }]
// What people type goes in as it is, once: it is never read as HTML or as a template. Nothing is stored, sent or put in the address by this part.
(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)"), NAME = "[\\p{L}_][\\p{L}\\p{N}_-]*", OPEN = "\uE000", SHUT = "\uE001", NONE = "\uE002";
  const OPENS = new RegExp(`\\{\\{#\\s*(${NAME})\\s*\\}\\}(?=[^]*?\\{\\{/\\s*\\1\\s*\\}\\})`, "gu"), SECTION = new RegExp(`\\{\\{#\\s*(${NAME})\\s*\\}\\}([^]*?)\\{\\{/\\s*\\1\\s*\\}\\}`, "gu"), GAP = new RegExp(`\\{\\{\\s*(${NAME})\\s*(\\?)?\\s*\\}\\}`, "gu");
  const make = (tag, className = "", text = "") => { const one = document.createElement(tag); if (className) one.className = className; one.textContent = text; return one; };
  const button = (className, words) => { const one = make("button", `button ${className}`, words); one.type = "button"; return one; };
  const clean = (text) => String(text ?? "").replace(/[\uE000-\uE002]/g, "").replace(/\r\n?/g, "\n");
  const blank = (value) => value === undefined || value === null || !String(value).trim();
  const pretty = (name) => name.replace(/[_-]+/g, " ").trim().replace(/^./u, (one) => one.toUpperCase());
  let count = 0;

  /* ---------- The words, without a page ---------- */

  // Every gap once, in the order people meet it. One that only opens a passage may stay empty
  window.promptGaps = (text, fields = {}) => {
    const found = new Map(), plain = clean(text), sections = new Set([...plain.matchAll(OPENS)].map((one) => one[1]));
    const all = [...[...plain.matchAll(OPENS)].map((one) => ({ at: one.index, name: one[1], free: true })), ...[...plain.matchAll(GAP)].map((one) => ({ at: one.index, name: one[1], free: Boolean(one[2]) }))].sort((a, b) => a.at - b.at);
    for (const { name, free } of all) found.set(name, (found.get(name) ?? true) && (free || sections.has(name)));
    return [...found].map(([name, free]) => ({ name, required: fields[name]?.required ?? !free }));
  };
  // The text as a row of plain words and filled or missing gaps. Values are put in last, so nothing in them is read as a template
  function weave(text, values, fields = {}) {
    const gaps = new Map(window.promptGaps(text, fields).map((one) => [one.name, one])), used = [];
    let row = clean(text);
    for (let was = ""; was !== row;) { was = row; row = row.replace(SECTION, (_, name, inside) => (blank(values[name]) && !gaps.get(name).required ? NONE : inside)); } // a passage may hold another one
    row = row.replace(GAP, (_, name) => { if (blank(values[name]) && !gaps.get(name).required) return NONE; used.push(name); return `${OPEN}${used.length - 1}${SHUT}`; });
    // What was left out takes its empty line or its extra space with it
    row = row.replace(new RegExp(`^[^\\S\\n]*(?:${NONE}[^\\S\\n]*)+(?:\\n|$)`, "gm"), "").replace(new RegExp(`(^|\\s)${NONE}(?=\\s|[.,;:!?])\\s?(?=([.,;:!?])?)`, "g"), (_, before, sign) => (sign ? "" : before)).replaceAll(NONE, "").trim();
    return row.split(new RegExp(`(${OPEN}\\d+${SHUT})`)).filter(Boolean).map((part) => {
      if (part[0] !== OPEN) return { text: part };
      const name = used[part.slice(1, -1)], value = values[name];
      return blank(value) ? { name, text: "", missing: true } : { name, text: clean(fields[name]?.show ? fields[name].show(value) : value).trim() };
    });
  }
  window.promptText = (text, values = {}, fields = {}) => {
    const row = weave(text, values, fields);
    return { text: row.map((part) => part.text).join(""), missing: [...new Set(row.filter((part) => part.missing).map((part) => part.name))] };
  };

  /* ---------- A page to fill it in ---------- */

  const longDate = (value) => { const day = new Date(`${value}T00:00`); return Number.isNaN(day.getTime()) ? value : day.toLocaleDateString(document.documentElement.lang || undefined, { day: "numeric", month: "long", year: "numeric" }); };

  window.inkPrompt = (box, given = {}) => {
    const key = `prompt-${++count}`, words = new Map(), kept = {};
    const form = make("form", "prompt-form"), pick = make("div", "prompt-pick"), about = make("p", "quiet prompt-about"), asks = make("div", "prompt-asks"), sheet = make("div", "prompt-sheet"), head = make("div", "prompt-head"), title = make("h4", "", "What will be sent"), change = button("secondary size-s", "Change the words"), page = make("div", "prompt-text"), pen = make("div", "field prompt-pen"), foot = make("div", "prompt-foot"), use = make("button", "button", given.use ?? (given.composer ? "Put it in the box" : "Use this text")), copy = button("secondary", "Copy"), again = button("light", "Start again"), sum = make("p", "prompt-sum"), said = make("p", "visually-hidden");
    const label = make("label", "", "The words of this template"), area = make("textarea", "input"), hint = make("span", "hint", "Write {{name}} where something should be filled in, and {{name?}} when it may stay empty."), origin = button("light size-s", "Back to the original");
    let templates = [], now = null, fields = {}, editing = false, seen = new Map();
    form.noValidate = true;
    form.autocomplete = "off"; // a browser must not keep it either
    said.setAttribute("role", "status");
    title.id = `${key}-title`;
    page.setAttribute("role", "group");
    page.setAttribute("aria-labelledby", title.id);
    area.id = label.htmlFor = `${key}-words`;
    hint.id = `${key}-hint`;
    area.setAttribute("aria-describedby", hint.id);
    area.rows = 5;
    pen.append(label, area, hint);
    head.append(title, origin, change);
    sheet.append(head, page, pen);
    foot.append(use, copy, again, sum);
    form.append(pick, about, asks, sheet, foot, said);
    box.classList.add("prompt");
    box.replaceChildren(form);

    // Dates in words, private things as dots: only for the eye, and for the text the real thing
    const about_ = (name) => { const one = now?.fields?.[name] ?? {}; return one.kind === "date" && !one.show ? { ...one, show: longDate } : one; };
    const textOf = () => words.get(now.id) ?? now.text;
    const values = () => { const all = window.readForm(form); return Object.fromEntries(window.promptGaps(now.text === textOf() ? now.text : textOf(), now.fields).map(({ name }) => [name, all[name] ?? ""])); };
    const known = () => Object.fromEntries(Object.keys(fields).map((name) => [name, about_(name)]));

    function ask({ name, required }) {
      const told = about_(name), field = make("div", "field"), title = make("label", "", told.label ?? pretty(name)), id = `${key}-${name}`, kind = told.kind ?? (told.options ? "choice" : "text");
      let input;
      if (kind === "choice") {
        input = make("select", "input");
        input.dataset.control = "";
        const none = make("option", "", required ? "Choose one" : "None");
        none.value = "";
        input.append(none, ...(told.options ?? []).map((one) => { const option = make("option", "", one.label ?? String(one)); option.value = one.value ?? String(one); option.defaultSelected = option.value === String(told.value ?? ""); return option; }));
        if (told.options?.length > 10) input.dataset.search = "";
      } else {
        input = make(kind === "long" ? "textarea" : "input", "input");
        if (kind === "long") { input.rows = 2; input.defaultValue = told.value ?? ""; } else { input.type = kind === "date" ? "date" : told.private ? "password" : "text"; input.defaultValue = told.value ?? ""; }
        if (kind === "date") input.dataset.control = "";
        if (told.example) input.placeholder = told.example;
      }
      input.id = title.htmlFor = id;
      input.name = name;
      input.autocomplete = told.private ? "new-password" : "off"; // the one word browsers listen to for a hidden field
      input.required = required;
      const called = title.textContent;
      if (required) input.dataset.error = told.error ?? `Fill in “${called}”.`; else title.append(" ", make("span", "optional", "(optional)"));
      field.append(title);
      if (told.private) {
        const wrap = make("div", "input-wrap"), eye = make("button");
        eye.type = "button";
        eye.dataset.reveal = called;
        eye.setAttribute("aria-label", `Show ${called}`);
        eye.innerHTML = '<svg class="glyph" aria-hidden="true"><use href="#icon-eye"/></svg>';
        wrap.append(input, eye);
        field.append(wrap);
      } else field.append(input);
      if (told.hint) { const hint = make("span", "hint", told.hint); hint.id = `${id}-hint`; input.setAttribute("aria-describedby", hint.id); field.append(hint); }
      return { field, input, called, private: Boolean(told.private), required };
    }
    // The fields follow the words. One that stays keeps what is in it, and its place under the keyboard
    function lay() {
      const gaps = window.promptGaps(textOf(), now.fields), next = {};
      for (const gap of gaps) { const old = fields[gap.name]; next[gap.name] = old && old.of === now.id && old.required === gap.required ? old : { ...ask(gap), of: now.id }; }
      const parts = Object.values(next).map((one) => one.field);
      if (parts.length !== asks.children.length || parts.some((one, i) => asks.children[i] !== one)) asks.replaceChildren(...parts);
      const fresh = Object.keys(next).filter((name) => next[name] !== fields[name] && !next[name].private && !blank(kept[name]));
      fields = next;
      asks.hidden = !parts.length;
      if (fresh.length) window.fillForm(form, Object.fromEntries(fresh.map((name) => [name, kept[name]])), { keep: true });
      draw();
    }
    function draw() {
      if (!now) return;
      const all = values(), row = weave(textOf(), all, known()), gaps = window.promptGaps(textOf(), now.fields), missing = gaps.filter(({ name, required }) => required && blank(all[name]));
      const held = seen;
      seen = new Map(gaps.map(({ name }) => [name, !blank(all[name])]));
      page.replaceChildren(...row.map((part) => {
        if (!part.name) return document.createTextNode(part.text);
        const one = make("span", part.missing ? "prompt-gap" : "prompt-value"), field = fields[part.name];
        one.dataset.name = part.name;
        if (part.missing) one.append(make("span", "visually-hidden", "Missing: "), field.called);
        else if (field?.private && field.input.type === "password") { one.append(make("span", "visually-hidden", `${field.called}, hidden`)); const dots = make("span", "", "•".repeat(Math.min(part.text.length, 12))); dots.setAttribute("aria-hidden", "true"); one.append(dots); }
        else one.textContent = part.text;
        if (!part.missing && held.get(part.name) === false && !calm.matches) one.dataset.just = ""; // the gap fills with ink
        return one;
      }));
      if (!row.length) page.append(make("span", "quiet", "This template has no words yet."));
      light();
      sum.textContent = missing.length ? `${missing.length} still to fill in: ${missing.map(({ name }) => fields[name].called).join(", ")}` : "";
      copy.disabled = missing.length > 0 || !row.length;
      again.disabled = !window.formChanges(form).length;
      origin.hidden = textOf() === now.text;
      change.hidden = !given.edit;
      use.disabled = !row.length;
    }
    // A field and its places in the text belong together, so they are inked together
    const light = (name = document.activeElement?.closest?.(".prompt-asks") && document.activeElement.closest(".field") && Object.keys(fields).find((one) => fields[one].field.contains(document.activeElement))) => { for (const one of page.querySelectorAll("[data-name]")) one.toggleAttribute("data-lit", one.dataset.name === name); };
    asks.addEventListener("focusin", () => light());
    asks.addEventListener("focusout", () => light(null));
    page.addEventListener("click", (event) => { const one = event.target.closest("[data-name]"); if (!one || String(getSelection())) return; const { input } = fields[one.dataset.name]; (input.nextElementSibling?.querySelector?.("button, input") ?? input).focus(); });

    /* ---------- Which template ---------- */

    const select = make("select", "input"), name = make("label", "", given.label ?? "Template"), field = make("div", "field");
    select.id = name.htmlFor = `${key}-pick`;
    select.dataset.control = "";
    field.append(name, select);
    select.addEventListener("change", (event) => { event.stopPropagation(); if (select.value !== now?.id) show(select.value); });
    function show(id) {
      const next = templates.find((one) => one.id === String(id));
      if (now) { const all = window.readForm(form); for (const [name, one] of Object.entries(fields)) if (!one.private) kept[name] = all[name]; }
      now = next ?? null;
      fields = {};
      seen = new Map();
      pen.hidden = true;
      page.hidden = editing = false;
      change.textContent = "Change the words";
      for (const part of [asks, sheet, foot]) part.hidden = !now;
      about.textContent = now ? now.about ?? "" : "There are no templates yet.";
      about.hidden = !about.textContent;
      if (!now) return asks.replaceChildren();
      if (select.value !== now.id) { select.value = now.id; select.dispatchEvent(new Event("change")); }
      asks.replaceChildren();
      lay();
    }
    function set(list = [], id) {
      templates = list.map((one, i) => ({ ...one, id: String(one.id ?? i + 1), text: clean(one.text) }));
      const stay = templates.find((one) => one.id === String(id ?? now?.id)) ?? templates[0];
      select.replaceChildren(...templates.map((one) => { const option = make("option", "", one.name ?? one.id); option.value = one.id; return option; }));
      if (templates.length > 10) select.dataset.search = "";
      if (templates.length > 1) { if (!field.isConnected) pick.append(field); } else field.remove();
      pick.hidden = templates.length < 2;
      select.value = stay?.id ?? "";
      show(stay?.id);
    }

    /* ---------- Changing the words ---------- */

    function edit(on) {
      editing = on;
      pen.hidden = !on;
      page.hidden = on;
      change.textContent = on ? "Done" : "Change the words";
      title.textContent = on ? "The template" : "What will be sent";
      if (on) { area.value = textOf(); area.focus(); area.dispatchEvent(new Event("input", { bubbles: true })); }
    }
    const tell = () => box.dispatchEvent(new CustomEvent("edit", { bubbles: true, detail: { id: now.id, text: textOf() } }));
    change.addEventListener("click", () => { const was = editing; edit(!was); if (was) tell(); });
    area.addEventListener("input", () => { const text = clean(area.value); if (text === textOf()) return; if (text === now.text) words.delete(now.id); else words.set(now.id, text); keep(); lay(); });
    const keep = () => { const all = window.readForm(form); for (const [name, one] of Object.entries(fields)) if (!one.private) kept[name] = all[name]; };
    origin.addEventListener("click", () => {
      const was = textOf();
      const put = (text) => { keep(); if (text === now.text) words.delete(now.id); else words.set(now.id, text); area.value = text; lay(); tell(); };
      put(now.text);
      (editing ? area : change).focus();
      const of = now;
      window.notify?.("The original words are back.", { action: "Undo", onAction: () => { if (now === of) put(was); } });
    });

    /* ---------- Using it ---------- */

    function restore() { for (const name of Object.keys(kept)) delete kept[name]; window.fillForm(form); draw(); }
    again.addEventListener("click", () => {
      const was = values(), of = now;
      for (const [name, one] of Object.entries(fields)) if (one.private) delete was[name];
      restore();
      Object.values(fields)[0]?.input.focus();
      window.notify?.("Everything is as it was at the start.", { action: "Undo", onAction: () => { if (now === of) window.fillForm(form, was, { keep: true }); } });
    });
    copy.addEventListener("click", async () => { const ok = await window.copyText(window.promptText(textOf(), values(), known()).text); said.textContent = ok ? "Copied." : ""; if (ok) { window.morphIcon?.(copy, "check"); copy.lastChild.textContent = "Copied"; setTimeout(() => { window.morphIcon?.(copy, "copy"); copy.lastChild.textContent = "Copy"; }, 1800); } else window.notify?.("Copying is blocked here. Select the words instead."); });
    copy.innerHTML = '<svg class="glyph" aria-hidden="true"><use href="#icon-copy"/></svg><span>Copy</span>';
    for (const type of ["input", "change", "filled"]) form.addEventListener(type, (event) => { if (event.target !== area && event.target !== select) draw(); });
    form.addEventListener("click", (event) => { if (event.target.closest("[data-reveal]")) setTimeout(draw); });
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      event.stopPropagation();
      if (!now) return;
      const { text, missing } = window.promptText(textOf(), values(), known());
      if (missing.length || !text) return fields[missing[0]]?.input.focus();
      if (editing) { edit(false); tell(); }
      const went = box.dispatchEvent(new CustomEvent("use", { bubbles: true, cancelable: true, detail: { id: now.id, name: now.name ?? now.id, text, values: values() } }));
      const hidden = Object.entries(fields).filter(([, one]) => one.private).map(([name]) => name);
      if (hidden.length) window.fillForm(form, Object.fromEntries(hidden.map((name) => [name, ""])), { keep: true });
      const to = typeof given.composer === "string" ? document.querySelector(given.composer) : given.composer, composer = to?.matches?.(".composer") ? to : to?.querySelector?.(".composer");
      if (!went || !composer?.field) return;
      const before = composer.text;
      composer.text = text;
      composer.field.focus();
      composer.field.setSelectionRange(text.length, text.length);
      said.textContent = "It is in the box. Nothing has been sent.";
      if (before.trim() && before !== text) window.notify?.("Your draft made room for this.", { action: "Bring it back", onAction: () => { composer.text = before; composer.field.focus(); } });
    });

    set(given.templates, given.chosen);
    return {
      choose: show, set, restore,
      get id() { return now?.id ?? null; },
      get text() { return now ? window.promptText(textOf(), values(), known()).text : ""; },
      get missing() { return now ? window.promptGaps(textOf(), now.fields).filter(({ name, required }) => required && blank(values()[name])).map(({ name }) => name) : []; },
      get values() { return now ? values() : {}; },
      set values(all) { window.fillForm(form, all, { keep: true }); },
    };
  };
})();
