// Colour picker: a pad for how strong and how light, a strip for the hue, and a code to type or paste. Load after icons.js.
//   <div class="field"><label for="colour">Label colour</label>
//     <input type="color" class="input" id="colour" data-picker></div>
//   data-swatches="Blue:hsl(212 62% 42%), Plum:hsl(292 38% 44%)"   ready choices, any CSS colour
//   data-on="ground"   what text in this colour sits on: ground, sunken, raised or any CSS colour
// The real input stays in the page, hidden, and keeps the value, so forms and "input" and "change" events work as usual.
// Without JavaScript, people get the browser's own picker. After setting .value in code, send a "change" event.
(() => {
  let count = 0;
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const surfaces = { ground: "paper", sunken: "shaded paper", raised: "a panel" };
  const icon = (name) => `<svg class="glyph" aria-hidden="true"><use href="#icon-${name}"/></svg>`;
  const between = (value, low = 0, high = 1) => Math.max(low, Math.min(high, value));

  /* ---------- Colours. h is 0 to 360, s and l are 0 to 1 ---------- */

  const toHex = (channels) => "#" + channels.map((value) => Math.round(value).toString(16).padStart(2, "0")).join("");
  const channelsOf = (hex) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16));
  const hexOf = ({ h, s, l }) => toHex([0, 8, 4].map((n) => {
    const k = (n + h / 30) % 12;
    return 255 * (l - s * Math.min(l, 1 - l) * between(Math.min(k - 3, 9 - k), -1, 1));
  }));
  function hslOf(hex) {
    const [r, g, b] = channelsOf(hex).map((value) => value / 255);
    const high = Math.max(r, g, b), low = Math.min(r, g, b), by = high - low, l = (high + low) / 2;
    const turn = !by ? 0 : high === r ? ((g - b) / by + 6) % 6 : high === g ? (b - r) / by + 2 : (r - g) / by + 4;
    return { h: turn * 60, s: by ? Math.min(1, by / (1 - Math.abs(2 * l - 1))) : 0, l };
  }
  // Any CSS colour, tokens too, as the six digits a colour input holds
  function colourOf(css, host) {
    const probe = document.createElement("i");
    probe.style.color = css;
    if (!probe.style.color) return null;
    host.append(probe);
    const seen = getComputedStyle(probe).color;
    probe.remove();
    if (seen.startsWith("rgb")) return toHex(seen.match(/[\d.]+/g).slice(0, 3).map(Number));
    const paint = Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", { willReadFrequently: true });
    paint.fillStyle = seen;
    paint.fillRect(0, 0, 1, 1);
    return toHex([...paint.getImageData(0, 0, 1, 1).data.slice(0, 3)]);
  }
  const luminance = (hex) => channelsOf(hex)
    .map((value) => value / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
    .reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0);

  /* ---------- Words ---------- */

  const hues = [[15, "Red"], [45, "Orange"], [68, "Yellow"], [90, "Lime"], [155, "Green"], [195, "Teal"], [250, "Blue"], [290, "Purple"], [340, "Pink"], [361, "Red"]];
  const says = {
    s: (s) => `${Math.round(s * 100)}%, ${s === 0 ? "grey" : s < 0.35 ? "soft" : s < 0.7 ? "medium" : "strong"}`,
    l: (l) => `${Math.round(l * 100)}%, ${l === 0 ? "black" : l === 1 ? "white" : l < 0.35 ? "dark" : l < 0.65 ? "medium" : "light"}`,
    h: (h) => `${hues.find(([end]) => h < end)[1]}, ${Math.round(h)} degrees`,
  };

  // A panel below its field, or above when there is more room there, as the date picker's is
  function popup(anchor, panel) {
    const gap = 6;
    let shown = false;
    function place() {
      const box = anchor.getBoundingClientRect();
      const below = innerHeight - box.bottom - gap * 2, above = box.top - gap * 2;
      panel.style.maxHeight = "";
      const wanted = panel.offsetHeight, up = wanted > below && above > below;
      panel.style.maxHeight = `${Math.max(80, up ? above : below)}px`;
      panel.style.left = `${Math.max(gap, Math.min(box.left, innerWidth - panel.offsetWidth - gap))}px`;
      panel.style.top = `${up ? box.top - gap - panel.offsetHeight : box.bottom + gap}px`;
      panel.style.transformOrigin = up ? "bottom" : "top";
    }
    const follow = (event) => { if (!panel.contains(event.target)) place(); };
    return {
      isOpen: () => shown,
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

  function set(source) {
    if (source.nextElementSibling?.matches(".mixer-field")) { // copied markup brings a dead one with it
      if (source.dataset.mixer) return;
      source.nextElementSibling.remove();
    }
    const id = `mixer-${++count}`;
    source.dataset.mixer = id;
    // The panel's own controls are kept out of the form around it
    const apart = `form="${id}-none"`;
    const slider = (name, key, max) => `<input type="range" ${apart} data-key="${key}" aria-label="${name}" min="0" max="${max}">`;
    const wrap = document.createElement("div");
    wrap.className = "dropdown mixer-field";
    wrap.innerHTML = `<button class="input" type="button" aria-haspopup="dialog" aria-expanded="false" aria-controls="${id}"><span class="mixer-fill"></span><span class="value" id="${id}-value"></span>${icon("chevron-down")}</button>
      <div class="mixer" id="${id}" popover="manual" role="dialog" aria-label="Choose a colour">
        <div class="mixer-pad">${slider("Strength", "s", 100)}${slider("Lightness", "l", 100)}<span class="mixer-track"><span class="mixer-at"><span class="mixer-drop"></span></span></span><span class="mixer-loupe"></span></div>
        <p class="mixer-note"><span role="status"></span><span></span></p>
        <div class="mixer-hue">${slider("Hue", "h", 359)}<span class="mixer-track"><span class="mixer-at"><span class="mixer-drop"></span></span></span></div>
        <div class="mixer-row"><input class="input" ${apart} aria-label="Colour code" autocomplete="off" autocapitalize="off" spellcheck="false"><button class="button light icon" type="button" data-copy aria-label="Copy the code">${icon("copy")}</button>${"EyeDropper" in window ? `<button class="button light icon" type="button" data-eye aria-label="Pick from the screen">${icon("locate")}</button>` : ""}</div>
      </div>`;
    const [trigger, panel] = wrap.children;
    const shownCode = trigger.querySelector(".value");
    const [pad, note, strip, row] = panel.children;
    const [verdict, ratio] = note.children;
    const at = pad.querySelector(".mixer-at"), drop = at.firstElementChild, loupe = pad.querySelector(".mixer-loupe");
    const hueAt = strip.querySelector(".mixer-at");
    const sliders = [...panel.querySelectorAll('input[type="range"]')];
    const field = row.querySelector(".input"), copy = row.querySelector("[data-copy]");
    source.after(wrap);
    source.hidden = true;
    source.focus = () => trigger.focus();

    const labels = [...source.labels];
    labels.forEach((label, i) => {
      label.id ||= `${id}-label-${i}`;
      label.addEventListener("click", (event) => {
        if (event.target.closest("button, input, .ink-choice")) return;
        event.preventDefault();
        if (!wrap.contains(event.target)) trigger.focus();
      });
    });
    if (labels.length) trigger.setAttribute("aria-labelledby", `${labels.map((label) => label.id).join(" ")} ${id}-value`);

    const layer = popup(trigger, panel);
    let state = hslOf(source.value); // what is chosen. The hue stays when the colour turns grey, black or white
    let view = state; // what is drawn, which runs behind while the handle is on its way
    let kept = source.value; // the last value a "change" was sent for
    let before = null; // what Escape gives back
    let surface = null, on = "", frame = 0, writing = false, settle = 0, copied = 0;

    // Ready choices, shown like the ink choice
    const ready = [];
    const wanted = source.dataset.swatches?.split(/,(?![^()]*\))/) ?? [];
    for (const one of wanted) {
      const cut = one.indexOf(":"), name = one.slice(0, cut).trim(), hex = colourOf(one.slice(cut + 1).trim(), wrap.parentElement);
      if (!hex) continue;
      const choice = document.createElement("label");
      choice.className = "ink-choice";
      choice.dataset.tip = name;
      choice.innerHTML = `<input type="radio" class="visually-hidden" ${apart} name="${id}" value="${hex}"><span class="ink-drop"></span><span class="visually-hidden"></span>`;
      choice.lastElementChild.textContent = name;
      choice.style.setProperty("--mixer-c", hex);
      ready.push(choice);
    }
    if (ready.length) {
      const group = document.createElement("div");
      group.className = "mixer-ready";
      group.setAttribute("role", "radiogroup");
      group.setAttribute("aria-label", "Ready colours");
      group.append(...ready);
      panel.append(group);
    }

    function say(text, wrong = false) {
      if (verdict.textContent !== text) verdict.textContent = text;
      note.toggleAttribute("data-wrong", wrong);
      ratio.hidden = wrong;
    }
    // How well words in this colour read on the surface
    function judge(hex) {
      if (!surface) return;
      const light = luminance(surface), own = luminance(hex);
      const much = (Math.max(light, own) + 0.05) / (Math.min(light, own) + 0.05);
      ratio.textContent = `${(Math.floor(much * 10) / 10).toFixed(1)}:1`;
      if (copied) return;
      say(much >= 4.5 ? `Easy to read on ${on}` : much >= 3 ? `Only large text reads on ${on}` : `Too ${light > 0.18 ? "pale" : "dark"} for text on ${on}`);
    }

    function paint(next) {
      view = next;
      wrap.style.setProperty("--mixer-c", hexOf(view));
      wrap.style.setProperty("--mixer-h", view.h.toFixed(1));
      at.style.transform = `translate(${view.s * 100}%, ${(1 - view.l) * 100}%)`;
      hueAt.style.transform = `translateX(${between(view.h / 359) * 100}%)`;
      const hex = hexOf(state); // the words say where it is going, not every colour on the way
      shownCode.textContent = hex.toUpperCase();
      if (!labels.length) trigger.setAttribute("aria-label", `${source.getAttribute("aria-label") ?? "Colour"}, ${hex.toUpperCase()}`);
      judge(hex);
    }
    function tell() {
      for (const one of sliders) {
        const { key } = one.dataset;
        one.value = Math.round(key === "h" ? state.h : state[key] * 100);
        one.setAttribute("aria-valuetext", says[key](state[key]));
      }
      for (const choice of ready) choice.firstElementChild.checked = choice.firstElementChild.value === source.value;
    }
    function write(hex) {
      if (source.value === hex) return;
      writing = true;
      source.value = hex;
      source.dispatchEvent(new Event("input", { bubbles: true }));
      writing = false;
    }
    // Choosing is over: say so once, if anything changed
    function commit() {
      if (source.value === kept) return;
      kept = source.value;
      writing = true;
      source.dispatchEvent(new Event("change", { bubbles: true }));
      writing = false;
    }
    function glide(from) {
      const began = performance.now(), turn = ((state.h - from.h + 540) % 360) - 180;
      const step = (now) => {
        const t = between((now - began) / 250), e = t * t * (3 - 2 * t);
        const part = (key) => from[key] + (state[key] - from[key]) * e;
        paint(t < 1 ? { h: (from.h + turn * e + 360) % 360, s: part("s"), l: part("l") } : state);
        frame = t < 1 ? requestAnimationFrame(step) : 0;
      };
      frame = requestAnimationFrame(step);
    }
    // run: the handle goes there instead of being there. typing: the code field is left as it is
    function choose(next, { run = false, typing = false } = {}) {
      const from = view;
      state = next;
      cancelAnimationFrame(frame);
      frame = 0;
      const hex = hexOf(state);
      if (!typing) { field.value = hex.toUpperCase(); field.removeAttribute("aria-invalid"); }
      write(hex);
      tell();
      if (run && layer.isOpen() && !calm.matches) glide(from);
      else paint(state);
    }
    // A colour that came as six digits: a grey keeps the hue, and black and white keep the strength too
    function from(hex) {
      if (hex === hexOf(state)) return state;
      const next = hslOf(hex);
      if (next.l === 0 || next.l === 1) return { h: state.h, s: state.s, l: next.l };
      return next.s < 0.005 ? { ...next, h: state.h } : next;
    }

    function sync() {
      state = from(source.value);
      kept = source.value;
      field.value = source.value.toUpperCase();
      tell();
      paint(state);
      trigger.disabled = source.disabled;
      if (source.disabled) close();
      for (const name of ["aria-describedby", "aria-invalid"]) {
        if (source.hasAttribute(name)) trigger.setAttribute(name, source.getAttribute(name));
        else trigger.removeAttribute(name);
      }
    }

    function look() {
      const asked = source.dataset.on ?? "ground";
      surface = colourOf(surfaces[asked] ? `var(--${asked})` : asked, wrap);
      on = surfaces[asked] ?? "that colour";
    }
    function open() {
      if (layer.isOpen() || trigger.disabled) return;
      look();
      before = { state, hex: source.value };
      field.value = source.value.toUpperCase();
      field.removeAttribute("aria-invalid");
      tell();
      paint(state);
      layer.open();
      trigger.setAttribute("aria-expanded", "true");
      sliders[0].focus({ preventScroll: true });
    }
    function close(back) {
      if (!layer.isOpen()) return;
      cancelAnimationFrame(frame);
      frame = 0;
      lift();
      if (back) trigger.focus({ preventScroll: true });
      layer.close();
      trigger.setAttribute("aria-expanded", "false");
      surface = null;
      paint(state);
      commit();
    }

    /* ---------- The pad ---------- */

    let held = null; // the pointer that drags, with the room it can move in
    function follow(event) {
      const { box, pad: frameBox, x, y } = held;
      choose({ h: state.h, s: between((event.clientX - box.left) / box.width), l: 1 - between((event.clientY - box.top) / box.height) });
      // The drop stretches the way it moves, and settles round when it stops
      const dx = event.clientX - x, dy = event.clientY - y, far = Math.hypot(dx, dy);
      held.x = event.clientX;
      held.y = event.clientY;
      if (far > 1 && !calm.matches) {
        let angle = (Math.atan2(dy, dx) * 180) / Math.PI;
        angle += 180 * Math.round((held.angle - angle) / 180);
        held.angle = angle;
        const much = Math.min(0.24, far / 50);
        drop.style.transform = `rotate(${angle}deg) scale(${1 + much}, ${1 - much * 0.6}) rotate(${-angle}deg)`;
        clearTimeout(settle);
        settle = setTimeout(() => { drop.style.transform = ""; }, 90);
      }
      // Under a finger, a larger drop of the colour shows above the hand, or beside it near the top
      if (event.pointerType !== "touch") return;
      const px = between(event.clientX - frameBox.left, 0, frameBox.width), py = between(event.clientY - frameBox.top, 0, frameBox.height);
      const above = py >= 80, right = px < frameBox.width / 2;
      loupe.style.translate = above ? `${between(px, 24, frameBox.width - 24)}px ${py - 56}px` : `${px + (right ? 56 : -56)}px ${between(py, 24, frameBox.height - 24)}px`;
      loupe.style.rotate = above ? "45deg" : right ? "135deg" : "-45deg";
      loupe.toggleAttribute("data-up", true);
    }
    function lift() {
      held = null;
      clearTimeout(settle);
      drop.style.transform = "";
      loupe.removeAttribute("data-up");
    }
    pad.addEventListener("pointerdown", (event) => {
      if (event.button || held) return;
      event.preventDefault();
      sliders[0].focus({ preventScroll: true, focusVisible: false });
      held = { id: event.pointerId, box: at.parentElement.getBoundingClientRect(), pad: pad.getBoundingClientRect(), x: event.clientX, y: event.clientY, angle: 0 };
      pad.setPointerCapture(event.pointerId);
      follow(event);
    });
    pad.addEventListener("pointermove", (event) => { if (held?.id === event.pointerId) follow(event); });
    pad.addEventListener("lostpointercapture", () => { lift(); commit(); });

    /* ---------- Keys, typing and buttons ---------- */

    for (const one of sliders) {
      const { key } = one.dataset;
      one.addEventListener("input", () => choose({ ...state, [key]: key === "h" ? Number(one.value) : one.value / 100 }));
      one.addEventListener("change", commit);
    }
    // On the pad, left and right are always strength and up and down always lightness, whichever has the keyboard
    function arrows(event) {
      const way = { ArrowLeft: ["s", -1], ArrowRight: ["s", 1], ArrowUp: ["l", 1], ArrowDown: ["l", -1] }[event.key];
      if (!way) return;
      event.preventDefault();
      const hue = event.target.dataset.key === "h", key = hue ? "h" : way[0], by = way[1] * (event.shiftKey ? 10 : 1);
      if (!hue) sliders[key === "s" ? 0 : 1].focus({ preventScroll: true, focusVisible: true });
      choose({ ...state, [key]: hue ? between(Math.round(state.h) + by, 0, 359) : between(Math.round(state[key] * 100) + by, 0, 100) / 100 });
      commit();
    }
    for (const one of sliders) one.addEventListener("keydown", arrows);

    // Takes 3 or 6 digits, with or without #, and rgb() and hsl()
    function read(text) {
      const typed = text.trim().toLowerCase().replace(/;$/, "");
      const digits = typed.match(/^#?([0-9a-f]{3}|[0-9a-f]{6})$/)?.[1];
      if (digits) return "#" + (digits.length === 3 ? [...digits].map((one) => one + one).join("") : digits);
      return /^(rgb|hsl)a?\([^()]*\)$/.test(typed) ? colourOf(typed, wrap) : null;
    }
    function typed() {
      const hex = read(field.value);
      if (hex) { choose(from(hex), { run: true }); commit(); return true; }
      field.setAttribute("aria-invalid", "true");
      say("Not a colour code. Try 2f6db5", true);
      return false;
    }
    field.addEventListener("input", () => {
      if (field.hasAttribute("aria-invalid")) { field.removeAttribute("aria-invalid"); judge(source.value); }
      const hex = /^\s*#?[0-9a-f]{6}\s*$|\)\s*$/i.test(field.value) && read(field.value);
      if (hex) choose(from(hex), { run: true, typing: true });
    });
    field.addEventListener("change", () => { if (field.value.trim().toUpperCase() !== source.value.toUpperCase()) typed(); });

    function done() {
      clearTimeout(copied);
      copied = 0;
      copy.innerHTML = icon("copy");
      judge(source.value);
    }
    copy.addEventListener("click", () => {
      const text = source.value.toUpperCase();
      field.value = text;
      field.removeAttribute("aria-invalid");
      const worked = () => {
        clearTimeout(copied);
        copy.innerHTML = icon("check");
        say("Copied");
        copied = setTimeout(done, 1400);
        window.playIcon?.(copy.querySelector(".glyph"));
      };
      // Where copying is not allowed, the code is selected, ready to copy by hand
      const failed = () => { field.focus(); field.select(); };
      if (navigator.clipboard) navigator.clipboard.writeText(text).then(worked, failed);
      else failed();
    });
    row.querySelector("[data-eye]")?.addEventListener("click", async () => {
      try {
        const { sRGBHex } = await new window.EyeDropper().open();
        const hex = read(sRGBHex);
        if (hex) { choose(from(hex), { run: true }); commit(); }
      } catch { /* closed without picking */ }
    });
    for (const choice of ready) {
      const radio = choice.firstElementChild;
      radio.addEventListener("change", () => { choose(from(radio.value), { run: true }); commit(); });
    }

    // What happens inside stays inside: the real input says what the form needs to hear
    for (const type of ["input", "change"]) panel.addEventListener(type, (event) => event.stopPropagation());
    trigger.addEventListener("mousedown", (event) => { if (layer.isOpen()) event.preventDefault(); });
    trigger.addEventListener("click", () => (layer.isOpen() ? close(true) : open()));
    trigger.addEventListener("keydown", (event) => { if (event.key === "ArrowDown") { event.preventDefault(); open(); } });
    panel.addEventListener("mousedown", (event) => { if (!event.target.closest("button, input, label")) event.preventDefault(); });
    panel.addEventListener("focusout", (event) => { if (event.relatedTarget && !panel.contains(event.relatedTarget)) close(); });
    document.addEventListener("pointerdown", (event) => { if (!wrap.contains(event.target)) close(); });
    panel.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        choose(before.state);
        write(before.hex); // to the digit, not as worked out again
        close(true);
      } else if (event.key === "Enter" && !event.target.closest("button")) {
        event.preventDefault(); // or the form is sent
        if (event.target !== field || typed()) close(true);
      }
    });

    source.addEventListener("change", () => { if (!writing) sync(); });
    source.addEventListener("invalid", (event) => { event.preventDefault(); trigger.focus(); });
    source.form?.addEventListener("reset", () => setTimeout(sync));
    new MutationObserver(sync).observe(source, { attributes: true, attributeFilter: ["disabled", "aria-invalid", "aria-describedby", "value"] });
    document.addEventListener("themechange", () => {
      if (!layer.isOpen()) return;
      look();
      judge(source.value);
    });
    sync();
  }

  window.inkReady('input[type="color"][data-picker]', set);
})();
