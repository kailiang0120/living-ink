// Shortcut: people choose keys by pressing them. Load after icons.js and fields.js.
//   <div class="field"><label for="keys">Open quick search</label>
//     <input class="input" id="keys" name="keys" value="mod+k" data-shortcut></div>
//   The value is "mod+shift+k": mod is Ctrl on Windows and Linux and ⌘ on a Mac, so one setting works on both.
//   A Mac also has "ctrl" for its Control key. alt is Option there
//   data-taken='{"mod+k": "Quick search"}'      keys that already do something, and what
//   input.taken = (keys) => "Quick search"      the same from your code. Give "" when they are free. It may be a promise
//   data-avoid="mod+p mod+s"                    more keys to refuse, because the browser or your page needs them
//   data-bare                                   allows a single letter. Only for keys that work inside one part, never on the whole page
//   matchShortcut(event, "mod+shift+k")         in your keydown listener: are these the keys?
//   shortcutText("mod+shift+k")                 "Ctrl+Shift+K", or "⇧⌘K" on a Mac, for a menu or a tooltip
// While people are in the field it only listens there. Tab, Shift+Tab and Enter always do what they always do. Backspace empties it,
// and Escape first takes back what was changed here; pressed again it goes on to the dialog around it.
// Some keys never reach a page: the browser and the computer keep them. Those we know of are refused with a reason. This list can never be complete.
(() => {
  const mac = /Mac|iPhone|iPad/.test(navigator.platform), calm = matchMedia("(prefers-reduced-motion: reduce)"), keyless = matchMedia("(any-hover: none) and (any-pointer: coarse)");
  const make = (tag, className = "", text = "") => { const one = document.createElement(tag); if (className) one.className = className; one.textContent = text; return one; };
  const ORDER = ["mod", "ctrl", "alt", "shift"], SHOWN = mac ? ["ctrl", "alt", "shift", "mod"] : ORDER;
  const NAMES = { " ": "space", ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right", PageUp: "pageup", PageDown: "pagedown", Home: "home", End: "end", Insert: "insert", Enter: "enter", Backspace: "backspace", Delete: "delete", Escape: "escape", Tab: "tab", "+": "plus" };
  const CODES = { Comma: ",", Period: ".", Slash: "/", Semicolon: ";", Quote: "'", BracketLeft: "[", BracketRight: "]", Backslash: "\\", Minus: "-", Equal: "=", Backquote: "`" };
  const SAID = mac ? { mod: "Command", ctrl: "Control", alt: "Option", shift: "Shift" } : { mod: "Ctrl", ctrl: "Ctrl", alt: "Alt", shift: "Shift" };
  const SIGN = mac ? { mod: "⌘", ctrl: "⌃", alt: "⌥", shift: "⇧", up: "↑", down: "↓", left: "←", right: "→", enter: "↩", backspace: "⌫", delete: "⌦", escape: "esc" } : { ...SAID, up: "↑", down: "↓", left: "←", right: "→", escape: "Esc", delete: "Del", pageup: "Page Up", pagedown: "Page Down" };
  // The name of the key, the same with and without Shift or Option
  function keyOf({ key, code = "" }) {
    if (NAMES[key]) return NAMES[key];
    if (/^F\d{1,2}$/.test(key)) return key.toLowerCase();
    if (/^(?:Digit|Numpad)\d$/.test(code)) return code.at(-1);
    if (/^Key[A-Z]$/.test(code)) return /^[a-z]$/i.test(key) ? key.toLowerCase() : code.at(-1).toLowerCase();
    if (CODES[code]) return CODES[code];
    return [...key].length === 1 ? key.toLowerCase() : null; // Shift, Dead, Process and the like are no answer yet
  }
  const write = (mods, key) => [...ORDER.filter((one) => mods.has(one)), key].join("+");
  const modsOf = (event) => new Set([mac ? event.metaKey && "mod" : event.ctrlKey && "mod", mac && event.ctrlKey && "ctrl", event.altKey && "alt", event.shiftKey && "shift"].filter(Boolean));
  const ALIAS = { cmd: "mod", command: "mod", meta: "mod", option: "alt", control: mac ? "ctrl" : "mod", ctrl: mac ? "ctrl" : "mod", esc: "escape", del: "delete", arrowup: "up", arrowdown: "down", arrowleft: "left", arrowright: "right" };
  // "Shift + Ctrl + K" and "mod+shift+k" are the same keys
  function tidy(value) {
    const all = String(value ?? "").toLowerCase().split("+").map((one) => one.trim()).filter(Boolean).map((one) => ALIAS[one] ?? one), key = all.find((one) => !ORDER.includes(one));
    return key ? write(new Set(all), key) : "";
  }
  // What browsers and computers do not give away, or people would miss
  const KEPT = new Set([..."tnwqr"].flatMap((key) => [`mod+${key}`, `shift+mod+${key}`]).concat("mod+l").concat(mac ? ["mod+h", "mod+m", "mod+,", "mod+space", "alt+mod+escape", "shift+mod+3", "shift+mod+4", "shift+mod+5"] : ["alt+left", "alt+right", "alt+home", "alt+d", "alt+f4", "f5", "mod+f5", "f11", "f12", "shift+mod+i", "shift+mod+j", "alt+space", "mod+escape", "shift+mod+escape", "alt+mod+delete"]).map(tidy));
  const parts = (value) => { const all = tidy(value).split("+").filter(Boolean); return [...SHOWN.filter((one) => all.includes(one)), ...all.slice(-1)]; };
  const cap = (one) => SIGN[one] ?? (one === "plus" ? "+" : one.length > 1 && !/^f\d/.test(one) ? one[0].toUpperCase() + one.slice(1) : one.toUpperCase());
  window.shortcutText = (value) => parts(value).map(cap).join(mac ? "" : "+");
  window.matchShortcut = (event, value) => { const key = keyOf(event); return Boolean(value && key && !event.isComposing && !event.getModifierState?.("AltGraph") && !(event.metaKey && !mac) && write(modsOf(event), key) === tidy(value)); };
  const aloud = (value) => parts(value).map((one) => SAID[one] ?? (one.length > 1 ? cap(one).replace(/^[↑↓←→↩⌫⌦]$/, one) : one.toUpperCase())).join(" ");

  let count = 0;
  window.inkReady("input[data-shortcut]", (source) => {
    const own = { error: source.dataset.error, empty: source.dataset.empty }, box = make("div", "shortcut"), input = make("input", "input"), caps = make("span", "shortcut-caps"), clear = make("button"), says = make("p", "shortcut-says"), bare = source.dataset.bare !== undefined;
    const avoid = new Set((source.dataset.avoid ?? "").split(/\s+/).filter(Boolean).map(tidy));
    let taken = source.taken ?? null, writing = false, before = "", pressed = false, asking = 0;
    input.id = `shortcut-${++count}`;
    input.inputMode = "none"; // no keyboard on the glass: it could not press Ctrl
    input.autocomplete = "off";
    input.spellcheck = false;
    input.placeholder = keyless.matches ? "Connect a keyboard to set this" : "Press the keys";
    caps.setAttribute("aria-hidden", "true");
    says.id = `${input.id}-says`;
    says.setAttribute("role", "status");
    clear.type = "button";
    clear.innerHTML = '<svg class="glyph" aria-hidden="true"><use href="#icon-close"/></svg>';
    clear.setAttribute("aria-label", "Clear the shortcut");
    for (const label of [...source.labels]) label.htmlFor = input.id;
    if (source.getAttribute("aria-label")) input.setAttribute("aria-label", source.getAttribute("aria-label"));
    const seat = make("div", "shortcut-seat");
    seat.append(input, caps, clear);
    box.append(seat, says);
    source.after(box);
    source.hidden = true;
    source.focus = (how) => input.focus(how);
    Object.defineProperty(source, "taken", { configurable: true, get: () => taken, set(how) { taken = how; } });

    const known = () => { try { return Object.fromEntries(Object.entries(JSON.parse(source.dataset.taken || "{}")).map(([keys, what]) => [tidy(keys), what])); } catch { console.warn("data-taken is not JSON."); return {}; } };
    const off = () => source.matches(":disabled") || source.readOnly;
    const tell = (words, wrong) => { says.textContent = words; says.classList.toggle("error", Boolean(wrong && words)); };
    // Keys that are down are wet. When they are let go the ink dries
    function draw(held) {
      const list = held ? [...SHOWN.filter((one) => held.has(one))] : parts(source.value);
      if (held && !list.length) return draw();
      caps.replaceChildren(...list.map((one) => make("kbd", "", cap(one))));
      caps.toggleAttribute("data-wet", Boolean(held));
      input.value = held ? list.map((one) => SAID[one]).join(" ") : aloud(source.value);
    }
    function look() {
      const wrong = source.required && !source.value ? own.empty ?? own.error ?? "Press the keys you want." : "", describe = [source.getAttribute("aria-describedby"), says.id].filter(Boolean).join(" ");
      source.setCustomValidity(wrong);
      if (wrong) source.dataset.error = wrong;
      if (source.form) source.form.noValidate = true;
      input.disabled = source.matches(":disabled");
      input.readOnly = source.readOnly;
      clear.hidden = off() || !source.value;
      input.setAttribute("aria-describedby", describe);
      if (source.getAttribute("aria-invalid") === "true") input.setAttribute("aria-invalid", "true"); else input.removeAttribute("aria-invalid");
    }
    function set(value) {
      const other = source.value !== value;
      source.value = value;
      draw();
      look();
      if (other) { writing = true; for (const type of ["input", "change"]) source.dispatchEvent(new Event(type, { bubbles: true })); writing = false; }
    }
    const no = (words) => {
      pressed = true;
      draw();
      tell(words, true);
      if (!calm.matches) caps.animate([{ translate: 0 }, { translate: "-3px" }, { translate: "2px" }, { translate: 0 }], { duration: 180 });
    };
    async function take(value) {
      const mine = ++asking, was = source.value;
      pressed = true;
      if (value === was) { draw(); return tell(""); }
      if (avoid.has(value) || KEPT.has(value)) return no(`${window.shortcutText(value)} is kept by ${KEPT.has(value) ? "the browser or the computer" : "this page"}. Choose other keys.`);
      let what = known()[value] ?? "";
      if (!what && taken) {
        try {
          const answer = taken(value);
          if (answer?.then) tell("Checking whether it is free.");
          what = await answer;
        } catch { if (mine === asking) no("We could not check whether these keys are free. Press them again."); return; }
      }
      if (mine !== asking) return; // other keys were pressed since
      if (what) return no(`${window.shortcutText(value)} is already used for ${what === true ? "something else" : `“${what}”`}. Choose other keys.`);
      set(value);
      tell("");
      if (!calm.matches) for (const [i, one] of [...caps.children].entries()) one.animate([{ background: "var(--accent)", color: "var(--on-accent)", translate: "0 1px" }, {}], { duration: 620, delay: i * 40, easing: "ease-out", fill: "backwards" });
    }

    input.addEventListener("focus", () => { before = source.value; pressed = false; });
    input.addEventListener("keydown", (event) => {
      if (off() || event.isComposing || event.keyCode === 229) return;
      const mods = modsOf(event), { key } = event;
      if (key === "Tab" || (key === "Enter" && !mods.size)) return; // on to the next field, or send the form
      if (key === "Escape" && !mods.size) {
        if (!pressed && source.value === before) return;
        event.preventDefault();
        event.stopPropagation();
        asking++;
        pressed = false;
        set(before);
        return tell("Back to what it was.");
      }
      if ((key === "Backspace" || key === "Delete") && !mods.size) { event.preventDefault(); asking++; pressed = true; set(""); return tell("No shortcut."); }
      if (["Control", "Shift", "Alt", "Meta", "OS"].includes(key)) { if (key === "Meta" && !mac) return; return draw(mods); }
      if (event.repeat) return event.preventDefault();
      const name = keyOf(event);
      if (!name) return;
      const value = write(mods, name);
      if (!KEPT.has(value)) event.preventDefault(); // what the browser keeps, it may also do
      event.stopPropagation();
      if (event.getModifierState("AltGraph")) return no("AltGr writes letters on many keyboards. Use Ctrl, Alt or Shift.");
      if (event.metaKey && !mac) return no("The Windows key belongs to the computer. Use Ctrl, Alt or Shift.");
      const strong = [...mods].some((one) => one !== "shift") || /^f\d/.test(name);
      if (!strong && !(bare && name.length === 1)) return no(name.length === 1 ? `Hold ${mac ? "⌘ or ⌥" : "Ctrl or Alt"} with it, so typing never sets it off.` : `Hold ${mac ? "⌘ or ⌥" : "Ctrl or Alt"} with it.`);
      take(value);
    });
    input.addEventListener("keyup", (event) => { if (caps.hasAttribute("data-wet")) draw(modsOf(event)); });
    for (const type of ["blur", "pointerdown"]) input.addEventListener(type, () => { if (caps.hasAttribute("data-wet")) draw(); });
    input.addEventListener("beforeinput", (event) => event.preventDefault()); // nothing is typed here
    for (const type of ["input", "change"]) input.addEventListener(type, (event) => { event.stopPropagation(); draw(); });
    input.addEventListener("focusout", () => { if (says.classList.contains("error")) tell(""); source.dispatchEvent(new FocusEvent("focusout", { bubbles: true })); });
    clear.addEventListener("click", () => { asking++; set(""); tell("No shortcut."); input.focus(); });
    const outside = () => { if (writing) return; asking++; source.value = tidy(source.value); tell(""); draw(); look(); };
    source.addEventListener("input", outside);
    source.addEventListener("change", outside);
    source.form?.addEventListener("reset", () => setTimeout(outside));
    new MutationObserver(look).observe(source, { attributes: true, attributeFilter: ["aria-invalid", "aria-describedby", "disabled", "readonly", "required"] });
    source.value = source.defaultValue = tidy(source.value);
    draw();
    look();
  });
})();
