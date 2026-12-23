// Slider: a stroke of ink that swells as the value grows, with the number inside its handle. Load after fields.js.
//   <div class="field"><label for="days">Loan length</label>
//     <input type="range" class="slider" id="days" min="1" max="14" value="7" data-after=" days" data-ticks data-ends></div>
//   data-before="RM " data-after=" days"     words around the number; data-one=" day" replaces the last when it is 1
//   data-names="Never, Weekly, Daily"        words instead of numbers, counted from min
//   data-ticks   a small line at each step
//   data-ends    the lowest and highest value under the line, or every name when they fit. Pressing one goes there
//   data-exact   people may type any whole number, also between two steps
// Under a finger the number rises above the hand. Pressing it without dragging, or typing a digit, opens a small field.
// Two handles, for a range:
//   <div class="field" role="group" aria-labelledby="…"><div class="slider-pair" data-before="RM " data-ends>
//     <input type="range" class="slider" aria-label="From" …><input type="range" class="slider" aria-label="To" …></div></div>
// The real inputs stay on top, unseen, so keyboard, touch, forms and screen readers work as usual. After setting a value
// from code, send an "input" event.
(() => {
  const NS = "http://www.w3.org/2000/svg";
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const TALL = 30, MIDDLE = TALL / 2, RISE = 48;

  function set(host, inputs) {
    const pair = inputs.length === 2, first = inputs[0], told = host.dataset;
    const min = Number(first.min || 0), max = Number(first.max || 100), step = Number(first.step) || 1;
    const names = told.names?.split(",").map((name) => name.trim());
    const say = (value) => names?.[Math.round((value - min) / step)] ?? `${told.before ?? ""}${Number(value).toLocaleString("en")}${(Number(value) === 1 ? told.one : null) ?? told.after ?? ""}`;
    const wrap = pair ? host : document.createElement("div");
    if (!pair) { host.before(wrap); wrap.append(host); }
    wrap.classList.add("slider-box");

    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("aria-hidden", "true");
    svg.innerHTML = '<path class="rest"/><path class="ticks"/><path class="ticks passed"/><path class="ink"/><path class="ink"/>';
    const [rest, ticks, passed, ink, necks] = svg.children;
    const knobs = inputs.map(() => { const knob = document.createElement("span"); knob.className = "slider-knob"; knob.setAttribute("aria-hidden", "true"); knob.append(document.createElement("span")); return knob; });
    const numbers = knobs.map((one) => one.firstChild);
    wrap.prepend(svg, ...knobs);
    // The values under the line are for a pointer. With a keyboard, the arrows do the same
    let ends = null, places = [];
    if ("ends" in told) {
      ends = document.createElement("div");
      ends.className = "slider-ends";
      ends.setAttribute("aria-hidden", "true");
      places = names ? names.map((_, i) => min + i * step) : [min, max];
      for (const place of places) {
        const button = document.createElement("button");
        button.type = "button";
        button.tabIndex = -1;
        button.textContent = say(place);
        button.addEventListener("click", () => { const i = pair && place === max ? 1 : 0; if (inputs[i].disabled) return; choose(i, place); inputs[i].focus({ preventScroll: true, focusVisible: false }); });
        button.addEventListener("mousedown", (event) => event.preventDefault()); // the slider has the focus, never the name
        ends.append(button);
      }
      wrap.after(ends);
    }

    let marks = [], width = 0, knob = TALL, frame = 0, before = 0;
    const at = inputs.map(() => 0), speed = inputs.map(() => 0);
    const high = inputs.map(() => 0), rising = inputs.map(() => 0), lifted = inputs.map(() => 0); // the number above a finger, 0 to 1
    // In a pair each handle has its own lane, one handle apart, so they stand side by side at the same value
    const lane = () => (pair ? knob + 2 : 0), room = () => width - knob - lane();
    const goal = (i) => knob / 2 + (i ? lane() : 0) + (max > min ? (inputs[i].value - min) / (max - min) : 0) * room();

    function hold(i, on, event) {
      knobs[i].toggleAttribute("data-held", on);
      lifted[i] = Number(on && event.pointerType === "touch");
      update();
    }
    function measure() {
      width = wrap.clientWidth;
      if (!width) return;
      // Wide enough for the longest value, so the handle keeps its size
      const count = Math.round((max - min) / step), tries = names ?? [say(min), say(max), say(min + step * Math.max(0, count - 1))];
      const was = numbers[0].textContent;
      knobs[0].style.width = "auto";
      knob = TALL;
      for (const one of tries) { numbers[0].textContent = one; knob = Math.max(knob, Math.ceil(knobs[0].offsetWidth)); }
      numbers[0].textContent = was;
      for (const one of knobs) one.style.width = `${knob}px`;
      wrap.style.setProperty("--knob", `${knob}px`);
      wrap.style.setProperty("--lane", `${lane()}px`);
      marks = !pair && "ticks" in told && count > 0 && room() / count > 7 ? Array.from({ length: count + 1 }, (_, i) => knob / 2 + i / count * room()) : [];
      inputs.forEach((_, i) => { at[i] = goal(i); speed[i] = 0; });
      lay();
      draw();
    }
    // Every name under its own mark when there is room, or else the first and the last
    function lay() {
      if (!ends || !names) return;
      const all = [...ends.children];
      ends.classList.add("named");
      for (const one of all) { one.hidden = false; one.style.translate = ""; }
      const wide = all.map((one) => one.offsetWidth), apart = room() / (all.length - 1);
      const fits = wide.every((w, i) => !i || (w + wide[i - 1]) / 2 < apart);
      ends.classList.toggle("named", fits);
      all.forEach((one, i) => { one.hidden = !fits && i > 0 && i < all.length - 1; one.style.translate = fits ? `${knob / 2 + i * apart - wide[i] / 2}px` : ""; /* moved, not pushed: a margin would widen the slider */ });
    }
    // Ink between a handle and the number that has risen from it: it thins as it stretches
    function neck(i) {
      const rise = high[i] * RISE;
      if (rise < 4) return "";
      const x = at[i], top = TALL - rise - 3, end = 3, mid = (top + end) / 2, thin = Math.max(1.25, 13 - rise * 0.26), y = (n) => n.toFixed(2);
      return `M${y(x - 9)} ${y(top)}C${y(x - 4)} ${y(top + 4)} ${y(x - thin)} ${y(mid - 4)} ${y(x - thin)} ${y(mid)}S${y(x - 4)} ${y(end - 4)} ${y(x - 11)} ${y(end)}H${y(x + 11)}C${y(x + 4)} ${y(end - 4)} ${y(x + thin)} ${y(mid + 4)} ${y(x + thin)} ${y(mid)}S${y(x + 4)} ${y(top + 4)} ${y(x + 9)} ${y(top)}Z`;
    }
    // A stroke from one half-thickness to another, that widens where it runs into a handle
    function stroke(x1, t1, x2, t2, neck1, neck2) {
      const long = Math.max(0, x2 - x1), a = Math.min(neck1, long / 2), b = Math.min(neck2, long / 2), wide = 9;
      const side = (up) => {
        const y = (t) => (MIDDLE + up * t).toFixed(2), f = (x) => x.toFixed(2);
        const there = `${a ? `C${f(x1 + a * 0.35)} ${y(wide * 0.45)} ${f(x1 + a * 0.5)} ${y(t1)} ${f(x1 + a)} ${y(t1)}` : ""}L${f(x2 - b)} ${y(t2)}${b ? `C${f(x2 - b * 0.5)} ${y(t2)} ${f(x2 - b * 0.35)} ${y(wide * 0.45)} ${f(x2)} ${y(wide)}` : ""}`;
        const back = `${b ? `C${f(x2 - b * 0.35)} ${y(wide * 0.45)} ${f(x2 - b * 0.5)} ${y(t2)} ${f(x2 - b)} ${y(t2)}` : ""}L${f(x1 + a)} ${y(t1)}${a ? `C${f(x1 + a * 0.5)} ${y(t1)} ${f(x1 + a * 0.35)} ${y(wide * 0.45)} ${f(x1)} ${y(wide)}` : ""}`;
        return { there, back };
      };
      return `M${x1.toFixed(2)} ${(MIDDLE - (a ? wide : t1)).toFixed(2)}${side(-1).there}L${x2.toFixed(2)} ${(MIDDLE + (b ? wide : t2)).toFixed(2)}${side(1).back}Z`;
    }
    function draw() {
      const half = knob / 2 - 4; // a little under the handle, which shrinks while it is held
      const pull = (i, way) => 13 + Math.max(-6, Math.min(26, way * speed[i] * 0.018)); // ink trails behind a handle that moves away from it
      if (pair) {
        const [from, to] = at, gap = Math.max(0, to - from - knob - 2);
        rest.setAttribute("d", `M1 ${MIDDLE}H${Math.max(1, from - half).toFixed(1)}M${Math.min(width - 1, to + half).toFixed(1)} ${MIDDLE}H${width - 1}`);
        const thin = 3.5; // the same however far apart: thicker ink means more, and a range is not more
        ink.setAttribute("d", gap > 0.5 ? stroke(from + half, thin, to - half, thin, pull(0, -1), pull(1, 1)) : "");
      } else {
        const share = width > knob ? (at[0] - knob / 2) / (width - knob) : 0, end = at[0] - half;
        const mark = (x, long) => `M${x.toFixed(1)} ${(MIDDLE - long).toFixed(1)}v${(long * 2).toFixed(1)}`;
        ticks.setAttribute("d", marks.filter((x) => x > at[0] + half + 2).map((x) => mark(x, 4)).join(""));
        passed.setAttribute("d", marks.filter((x) => x < end - 10).map((x) => mark(x, 4 + share * 4.5 * x / end)).join("")); // they stand out of the ink, so they stay in sight
        rest.setAttribute("d", `M${Math.min(width - 1, at[0] + half).toFixed(1)} ${MIDDLE}H${width - 1}`);
        ink.setAttribute("d", end > 1 ? stroke(0, 0.75, end, 0.75 + share * 4.5, 0, pull(0, 1)) : "");
      }
      necks.setAttribute("d", inputs.map((_, i) => neck(i)).join(""));
      numbers.forEach((one, i) => { one.style.translate = high[i] ? `0 ${(-high[i] * RISE).toFixed(2)}px` : ""; });
      knobs.forEach((one, i) => { one.style.translate = `${(at[i] - knob / 2).toFixed(2)}px`; }); // not transform: the press would shrink the distance too
    }
    function tick(time) {
      let left = Math.min(0.05, (time - (before || time)) / 1000);
      before = time;
      for (; left > 0; left -= 1 / 240) inputs.forEach((_, i) => { speed[i] += ((goal(i) - at[i]) * 900 - speed[i] * 52) / 240; at[i] += speed[i] / 240; rising[i] += ((lifted[i] - high[i]) * 700 - rising[i] * 38) / 240; high[i] += rising[i] / 240; });
      const still = inputs.every((_, i) => Math.abs(goal(i) - at[i]) < 0.05 && Math.abs(speed[i]) < 1 && Math.abs(lifted[i] - high[i]) < 0.004 && Math.abs(rising[i]) < 0.05);
      if (still) inputs.forEach((_, i) => { at[i] = goal(i); speed[i] = 0; high[i] = lifted[i]; rising[i] = 0; });
      draw();
      if (still) { frame = 0; before = 0; } else frame = requestAnimationFrame(tick);
    }
    function update() {
      inputs.forEach((input, i) => { numbers[i].textContent = say(input.value); input.setAttribute("aria-valuetext", say(input.value)); });
      for (const [i, one] of [...(ends?.children ?? [])].entries()) one.toggleAttribute("data-on", Boolean(names) && Number(first.value) === places[i]);
      if (!width) return;
      if (calm.matches) { inputs.forEach((_, i) => { at[i] = goal(i); high[i] = lifted[i]; }); return draw(); }
      if (!frame) frame = requestAnimationFrame(tick);
    }

    let exact = false; // while a value from the field or a name is set
    function choose(i, value) {
      const input = inputs[i], was = input.value;
      if (pair) value = i ? Math.max(value, inputs[0].value) : Math.min(value, inputs[1].value);
      value = Math.max(min, Math.min(max, value));
      if ("exact" in told && Number.isInteger(step)) { value = Math.round(value); if ((value - min) % step) input.step = "1"; }
      exact = true;
      input.value = value;
      if (input.value !== was) for (const type of ["input", "change"]) input.dispatchEvent(new Event(type, { bubbles: true }));
      exact = false;
    }
    // The number becomes a field in the same place
    function write(i, start) {
      if (names || inputs[i].disabled || wrap.querySelector(".slider-type")) return;
      const input = inputs[i], field = document.createElement("input");
      field.className = "slider-type";
      field.inputMode = Number.isInteger(step) && min >= 0 ? "numeric" : "decimal";
      field.autocomplete = "off";
      field.setAttribute("aria-label", `${input.labels?.[0]?.textContent ?? input.getAttribute("aria-label") ?? ""}, ${say(min)} to ${say(max)}`.replace(/^, /, ""));
      field.value = start ?? input.value;
      field.style.left = `${goal(i) - knob / 2}px`;
      let done = false;
      const close = (keep, back) => {
        if (done) return;
        done = true;
        const typed = field.value.replace(/[^\d.-]/g, "");
        field.remove();
        if (back) input.focus();
        if (keep && typed && Number.isFinite(Number(typed))) choose(i, Number(typed));
      };
      field.addEventListener("keydown", (event) => {
        event.stopPropagation();
        if (event.key !== "Enter" && event.key !== "Escape") return;
        event.preventDefault(); // Enter keeps the number, and does not send the form
        close(event.key === "Enter", true);
      });
      for (const type of ["input", "change"]) field.addEventListener(type, (event) => event.stopPropagation());
      field.addEventListener("blur", () => close(true));
      wrap.append(field);
      field.focus();
      if (start === undefined) field.select();
    }

    inputs.forEach((input, i) => {
      input.addEventListener("input", () => {
        if (!exact && Number(input.step || 1) !== step) { const near = min + Math.round((input.value - min) / step) * step; input.step = step; input.value = near; } // moved again, so back to the steps
        // One handle never passes the other
        if (pair) { const other = Number(inputs[1 - i].value); if (i ? input.value < other : input.value > other) input.value = exact ? other : min + (i ? Math.ceil : Math.floor)((other - min) / step) * step; }
        update();
      });
      let press = null;
      input.addEventListener("pointerdown", (event) => {
        const box = knobs[i].getBoundingClientRect();
        press = !event.button && event.clientX >= box.left && event.clientX <= box.right ? { x: event.clientX, time: event.timeStamp, value: input.value } : null;
        hold(i, true, event);
      });
      for (const type of ["pointerup", "pointercancel", "blur"]) input.addEventListener(type, () => hold(i, false));
      input.addEventListener("click", (event) => {
        if (press && Math.abs(event.clientX - press.x) < 4 && event.timeStamp - press.time < 400 && input.value === press.value) write(i);
        press = null;
      });
      input.addEventListener("keydown", (event) => {
        if (!/^\d$/.test(event.key) || event.ctrlKey || event.metaKey || event.altKey || names) return;
        event.preventDefault();
        write(i, event.key);
      });
      input.form?.addEventListener("reset", () => { input.step = step; setTimeout(update); });
    });
    if (pair) {
      // The line itself: the nearer handle comes to the pointer, and follows it
      wrap.addEventListener("pointerdown", (event) => {
        if (inputs.includes(event.target) || event.target.matches(".slider-type") || event.button || inputs[0].disabled) return;
        const read = (one, i) => { const x = one.clientX - wrap.getBoundingClientRect().left; return min + Math.round(Math.max(0, Math.min(1, (x - knob / 2 - (i ? lane() : 0)) / room())) * (max - min) / step) * step; };
        const x = event.clientX - wrap.getBoundingClientRect().left, i = Math.abs(x - at[0]) < Math.abs(x - at[1]) ? 0 : 1, input = inputs[i];
        event.preventDefault();
        input.focus({ focusVisible: false });
        const move = (one) => { const value = String(read(one, i)); if (input.value === value) return; input.value = value; input.dispatchEvent(new Event("input", { bubbles: true })); };
        const drop = () => { wrap.removeEventListener("pointermove", move); hold(i, false); input.dispatchEvent(new Event("change", { bubbles: true })); };
        move(event);
        hold(i, true, event);
        wrap.setPointerCapture(event.pointerId);
        wrap.addEventListener("pointermove", move);
        wrap.addEventListener("lostpointercapture", drop, { once: true });
      });
    }
    update();
    new ResizeObserver(() => { if (wrap.clientWidth !== width) measure(); }).observe(wrap);
    document.fonts?.ready.then(measure);
  }
  window.inkReady(".slider-pair", (pair) => set(pair, [...pair.querySelectorAll("input")]));
  window.inkReady("input.slider", (input) => { if (!input.closest(".slider-pair")) set(input, [input]); });
})();
