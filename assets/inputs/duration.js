// Duration: how long something takes, in hours and minutes. It is a length, not a time of the day. Load after icons.js and fields.js.
//   <div class="field"><label for="worked">Time worked</label>
//     <input class="input" id="worked" name="worked" value="90" data-duration data-min="15" data-max="480" data-step="15"></div>
//   The value is always whole minutes: 90 is an hour and a half. "" is no answer, which is not the same as 0
//   data-step      what − and +, and the up and down keys, change by (5). Other lengths are refused, unless data-exact is there
//   data-min  data-max      in minutes too      required  readonly  disabled      work as on any field
//   data-error  data-empty  your own words for a length that is not allowed, and for none
//   data-plain     without the line of ink under it
// People can also type or paste 1:30, 1.5h, 90m or 1h 30m. fillForm(), readForm() and the save bar work as usual.
//   durationText(90)            "1 h 30 min"
//   durationMinutes("1.5 h")    90, or null when it is not a length
// The ink is wound like a thread round a clock hand: one loop is one hour, so two lengths can be compared by eye.
(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)"), NS = "http://www.w3.org/2000/svg", HIGH = 18;
  const make = (tag, className = "", text = "") => { const one = document.createElement(tag); if (className) one.className = className; one.textContent = text; return one; };
  const send = (input) => ["input", "change"].forEach((type) => input.dispatchEvent(new Event(type, { bubbles: true })));

  window.durationText = (minutes) => {
    if (minutes === "" || minutes === null || !Number.isFinite(Number(minutes))) return "";
    const all = Math.max(0, Math.round(Number(minutes))), h = Math.floor(all / 60), m = all % 60;
    return [h && `${h} h`, (m || !h) && `${m} min`].filter(Boolean).join(" ");
  };
  window.durationMinutes = (text) => {
    const said = String(text).normalize("NFKC").toLowerCase().trim().replace(/(\d),(\d)/g, "$1.$2"), clock = said.match(/^(\d+)\s*:\s*([0-5]?\d)$/);
    if (clock) return clock[1] * 60 + Number(clock[2]);
    const parts = said.match(/^(?:(\d+(?:\.\d+)?)\s*(?:h|hrs?|hours?)\s*(?:and\s+)?)?(?:(\d+(?:\.\d+)?)\s*(?:m|mins?|minutes?)?)?$/);
    if (!parts || (parts[1] === undefined && parts[2] === undefined)) return null;
    return Math.round((parts[1] ?? 0) * 60 + Number(parts[2] ?? 0));
  };

  window.inkReady("input[data-duration]", (source) => {
    const { min, max, step = "5" } = source.dataset, by = Math.max(1, Number(step) || 5), least = Number(min) || 0, most = max === undefined ? Infinity : Number(max), exact = source.dataset.exact !== undefined;
    const own = { error: source.dataset.error, empty: source.dataset.empty }, label = source.labels[0];
    const box = make("div", "duration"), seat = make("div", "input duration-seat"), clear = make("button", "duration-clear"), buttons = {};
    let writing = false, seen = 0, frame = 0;

    const field = (word, unit, most) => {
      const part = make("label", "duration-part"), input = make("input"), short = make("span", "", unit);
      input.inputMode = "numeric";
      input.autocomplete = "off";
      input.maxLength = most;
      input.placeholder = "0";
      input.setAttribute("role", "spinbutton");
      input.setAttribute("aria-label", word);
      input.setAttribute("aria-valuemin", "0");
      short.setAttribute("aria-hidden", "true");
      part.append(input, short);
      seat.append(part);
      return input;
    };
    const hours = field("Hours", "h", 5), minutes = field("Minutes", "min", 5), both = [hours, minutes];
    minutes.setAttribute("aria-valuemax", "59");
    clear.type = "button";
    clear.innerHTML = '<svg class="glyph" aria-hidden="true"><use href="#icon-close"/></svg>';
    clear.setAttribute("aria-label", "Clear");
    seat.append(clear);
    for (const [way, sign, word] of [[-1, "minus", "less"], [1, "add", "more"]]) {
      const button = buttons[way] = make("button", "button light icon");
      button.type = "button";
      button.tabIndex = -1; // the arrow keys do the same from the field
      button.innerHTML = `<svg class="glyph" aria-hidden="true"><use href="#icon-${sign}"/></svg>`;
      button.setAttribute("aria-label", `${window.durationText(by)} ${word}`);
      let timer = 0, held = false;
      const stop = () => clearTimeout(timer);
      button.addEventListener("pointerdown", (event) => {
        held = false;
        if (event.button) return;
        const again = () => { held = true; if (count(way * by)) timer = setTimeout(again, 90); };
        timer = setTimeout(again, 420);
        addEventListener("pointerup", stop, { once: true });
        addEventListener("pointercancel", stop, { once: true });
      });
      button.addEventListener("click", () => { if (!held) count(way * by); held = false; });
      button.addEventListener("contextmenu", (event) => { if (held) event.preventDefault(); });
    }
    box.append(buttons[-1], seat, buttons[1]);
    box.setAttribute("role", "group");
    if (label) { label.id ||= `duration-${source.id || Math.random().toString(36).slice(2)}`; box.setAttribute("aria-labelledby", label.id); label.addEventListener("click", (event) => { event.preventDefault(); both.find((one) => !one.disabled)?.focus(); }); }
    else if (source.getAttribute("aria-label")) box.setAttribute("aria-label", source.getAttribute("aria-label"));
    source.after(box);
    source.hidden = true;
    source.focus = (how) => hours.focus(how);
    const svg = document.createElementNS(NS, "svg"), path = document.createElementNS(NS, "path");
    svg.setAttribute("class", "duration-ink");
    svg.setAttribute("aria-hidden", "true");
    svg.append(path);
    if (source.dataset.plain === undefined) box.append(svg);

    /* ---------- The value ---------- */

    const off = () => source.matches(":disabled") || source.readOnly;
    const now = () => (/^\d+$/.test(source.value) ? Number(source.value) : null);
    // What the two places say together. A single place that is empty counts as nothing, and 1.5 hours is the whole length
    const typed = () => { const [h, m] = both.map((one) => one.value.normalize("NFKC").replace(",", ".").trim()); return h === "" && m === "" ? null : Math.round((Number(h) || 0) * 60 + (/\.\d/.test(h) ? 0 : Number(m) || 0)); };
    function rule() {
      const value = now(), short = window.durationText, wrong = value === null ? (source.required ? own.empty ?? own.error ?? "Enter how long." : "")
        : value < least ? own.error ?? `Enter ${short(least)} or more.` : value > most ? own.error ?? `Enter ${short(most)} or less.`
        : !exact && value % by && value !== least && value !== most ? own.error ?? `Enter steps of ${short(by)}, such as ${short(Math.min(most, Math.max(least, Math.round(value / by) * by)))}.` : "";
      source.setCustomValidity(wrong);
      if (wrong) source.dataset.error = wrong;
      if (source.form) source.form.noValidate = true;
    }
    function look() {
      const value = now(), stop = source.matches(":disabled");
      for (const one of both) { one.disabled = stop; one.readOnly = source.readOnly; }
      seat.toggleAttribute("data-off", stop);
      seat.toggleAttribute("data-still", source.readOnly);
      buttons[-1].disabled = off() || (value !== null && value <= least);
      buttons[1].disabled = off() || (value !== null && value >= most);
      clear.hidden = off() || value === null || source.required;
      hours.setAttribute("aria-valuetext", value === null ? "Empty" : `${Math.floor(value / 60)} ${Math.floor(value / 60) === 1 ? "hour" : "hours"}`);
      minutes.setAttribute("aria-valuetext", value === null ? "Empty" : `${value % 60} ${value % 60 === 1 ? "minute" : "minutes"}`);
      if (value === null) for (const one of both) one.removeAttribute("aria-valuenow"); else { hours.setAttribute("aria-valuenow", Math.floor(value / 60)); minutes.setAttribute("aria-valuenow", value % 60); }
      rule();
      wind(value ?? 0);
    }
    const show = () => { const value = now(); hours.value = value === null ? "" : Math.floor(value / 60); minutes.value = value === null ? "" : value % 60; };
    function set(value, keep) {
      const next = value === null ? "" : String(value), other = source.value !== next;
      source.value = next;
      if (!keep) show();
      look();
      if (other) { writing = true; send(source); writing = false; }
      return other;
    }
    // From 1 h 32 the next step of 15 is 1 h 45, not 1 h 47
    function count(much) {
      if (off()) return false;
      const value = now(), size = Math.abs(much), next = value === null ? least : much > 0 ? (Math.floor(value / size) + 1) * size : (Math.ceil(value / size) - 1) * size;
      return set(Math.min(most, Math.max(least, size === 60 && value !== null ? value + much : next)));
    }

    /* ---------- Typing ---------- */

    for (const one of both) {
      one.addEventListener("input", (event) => {
        event.stopPropagation(); // the form hears it from the real field
        if (event.isComposing) return;
        const whole = one.value.normalize("NFKC");
        // 1:30 or 1h30 pasted or typed in one go is understood as it stands
        if (/[:a-z]/i.test(whole)) { const all = window.durationMinutes(whole); if (all !== null) { set(all); minutes.focus(); return; } }
        const clean = whole.replace(one === hours ? /[^\d.,]/g : /\D/g, "");
        if (clean !== one.value) one.value = clean;
        set(typed(), true);
      });
      one.addEventListener("change", (event) => event.stopPropagation());
      one.addEventListener("paste", (event) => { const all = window.durationMinutes(event.clipboardData.getData("text")), text = event.clipboardData.getData("text"); if (off() || all === null || /^\s*\d+\s*$/.test(text)) return; event.preventDefault(); set(all); });
      one.addEventListener("focus", () => one.select());
      one.addEventListener("keydown", (event) => {
        if (event.isComposing || event.altKey || event.ctrlKey || event.metaKey) return;
        const much = { ArrowUp: one === hours ? 60 : by, ArrowDown: one === hours ? -60 : -by, PageUp: 60, PageDown: -60 }[event.key], start = !one.selectionStart && !one.selectionEnd, end = one.selectionStart === one.value.length, all = one.selectionEnd - one.selectionStart === one.value.length;
        if (much) { event.preventDefault(); count(much); one.select(); }
        else if (one === hours && ([":", "h", " "].includes(event.key) || (event.key === "ArrowRight" && (end || all)))) { event.preventDefault(); minutes.focus(); }
        else if (one === minutes && ((event.key === "ArrowLeft" && (start || all)) || (event.key === "Backspace" && !one.value))) { event.preventDefault(); hours.focus(); }
      });
    }
    // 90 in the minutes becomes 1 h 30 when people are done, never while they type
    box.addEventListener("focusout", (event) => { if (box.contains(event.relatedTarget)) { if (both.includes(event.target)) show(); return; } show(); source.dispatchEvent(new FocusEvent("focusout", { bubbles: true })); });
    clear.addEventListener("click", () => { set(null); hours.focus(); });
    const outside = () => { if (writing) return; const all = source.value.trim() === "" ? null : window.durationMinutes(source.value); source.value = all ?? ""; show(); look(); };
    source.addEventListener("input", outside);
    source.addEventListener("change", outside);
    source.form?.addEventListener("reset", () => setTimeout(outside));
    // What is said about the real field is said about the places people are in
    new MutationObserver(() => {
      for (const one of both) for (const name of ["aria-invalid", "aria-describedby"]) { const value = source.getAttribute(name); if (value) one.setAttribute(name, value); else one.removeAttribute(name); }
      seat.toggleAttribute("data-wrong", source.getAttribute("aria-invalid") === "true");
      look();
    }).observe(source, { attributes: true, attributeFilter: ["aria-invalid", "aria-describedby", "disabled", "readonly", "required"] });
    const set0 = source.closest("fieldset");
    if (set0) new MutationObserver(look).observe(set0, { attributes: true, attributeFilter: ["disabled"] });

    /* ---------- The ink ---------- */

    function draw(value) {
      const wide = svg.clientWidth, turns = value / 60, pitch = Math.min(12, (wide - 14) / Math.max(turns, 1)), r = 6.5;
      const none = !turns || pitch < 4; // more loops than there is room for say nothing
      svg.toggleAttribute("data-none", none);
      if (!wide || none) return path.setAttribute("d", "");
      let d = "";
      for (let i = 0, many = Math.max(2, Math.ceil(turns * 18)); i <= many; i++) { const t = (turns * i) / many, a = t * 2 * Math.PI; d += `${i ? "L" : "M"}${(r + 1 + pitch * t - r * 0.8 * Math.sin(a)).toFixed(1)} ${(HIGH - 2 - r + r * Math.cos(a)).toFixed(1)}`; }
      path.setAttribute("d", d);
    }
    function wind(value) {
      cancelAnimationFrame(frame);
      if (!svg.isConnected || value === seen) return draw(value);
      const from = seen, began = performance.now(), long = 320;
      if (calm.matches || !svg.clientWidth || document.hidden) { seen = value; return draw(value); }
      const go = (time) => { const part = Math.min(1, Math.max(0, (time - began) / long)); seen = from + (value - from) * (1 - (1 - part) ** 3); draw(seen); if (part < 1) frame = requestAnimationFrame(go); else seen = value; };
      frame = requestAnimationFrame(go);
    }
    new ResizeObserver(() => draw(seen)).observe(svg);

    const first = source.value.trim() === "" ? null : window.durationMinutes(source.value);
    source.value = source.defaultValue = first ?? "";
    seen = first ?? 0;
    show();
    look();
  });
})();
