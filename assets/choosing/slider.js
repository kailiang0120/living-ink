// Slider: a stroke of ink that swells as the value grows, with the number inside its handle. Load after fields.js.
//   <div class="field"><label for="days">Loan length</label>
//     <input type="range" class="slider" id="days" min="1" max="14" value="7" data-after=" days" data-ticks data-ends></div>
//   data-before="RM " data-after=" days"     words around the number; data-one=" day" replaces the last when it is 1
//   data-names="Never, Weekly, Daily"        words instead of numbers, counted from min
//   data-ticks   a small line at each step;  data-ends   the lowest and highest value, under the line
// Two handles, for a range:
//   <div class="field" role="group" aria-labelledby="…"><div class="slider-pair" data-before="RM " data-ends>
//     <input type="range" class="slider" aria-label="From" …><input type="range" class="slider" aria-label="To" …></div></div>
// The real inputs stay on top, unseen, so keyboard, touch, forms and screen readers work as usual. After setting a value
// from code, send an "input" event.
(() => {
  const NS = "http://www.w3.org/2000/svg";
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const TALL = 30, MIDDLE = TALL / 2;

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
    svg.innerHTML = '<path class="rest"/><path class="ticks"/><path class="ink"/>';
    const [rest, ticks, ink] = svg.children;
    const knobs = inputs.map(() => { const knob = document.createElement("span"); knob.className = "slider-knob"; knob.setAttribute("aria-hidden", "true"); return knob; });
    wrap.prepend(svg, ...knobs);
    if ("ends" in told) {
      const ends = document.createElement("div");
      ends.className = "slider-ends";
      ends.setAttribute("aria-hidden", "true");
      ends.innerHTML = "<span></span><span></span>";
      ends.firstChild.textContent = say(min);
      ends.lastChild.textContent = say(max);
      wrap.after(ends);
    }

    let marks = [], width = 0, knob = TALL, frame = 0, before = 0;
    const at = inputs.map(() => 0), speed = inputs.map(() => 0);
    // In a pair each handle has its own lane, one handle apart, so they stand side by side at the same value
    const lane = () => (pair ? knob + 2 : 0), room = () => width - knob - lane();
    const goal = (i) => knob / 2 + (i ? lane() : 0) + (max > min ? (inputs[i].value - min) / (max - min) : 0) * room();

    function measure() {
      width = wrap.clientWidth;
      if (!width) return;
      // Wide enough for the longest value, so the handle keeps its size
      const count = Math.round((max - min) / step), tries = names ?? [say(min), say(max), say(min + step * Math.max(0, count - 1))];
      const was = knobs[0].textContent;
      knobs[0].style.width = "auto";
      knob = TALL;
      for (const one of tries) { knobs[0].textContent = one; knob = Math.max(knob, Math.ceil(knobs[0].offsetWidth)); }
      knobs[0].textContent = was;
      for (const one of knobs) one.style.width = `${knob}px`;
      wrap.style.setProperty("--knob", `${knob}px`);
      wrap.style.setProperty("--lane", `${lane()}px`);
      marks = !pair && "ticks" in told && count > 0 && room() / count > 7 ? Array.from({ length: count + 1 }, (_, i) => knob / 2 + i / count * room()) : [];
      inputs.forEach((_, i) => { at[i] = goal(i); speed[i] = 0; });
      draw();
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
      const half = knob / 2 - 1;
      const pull = (i, way) => 13 + Math.max(-6, Math.min(26, way * speed[i] * 0.018)); // ink trails behind a handle that moves away from it
      if (pair) {
        const [from, to] = at, gap = Math.max(0, to - from - knob - 2);
        rest.setAttribute("d", `M1 ${MIDDLE}H${Math.max(1, from - half).toFixed(1)}M${Math.min(width - 1, to + half).toFixed(1)} ${MIDDLE}H${width - 1}`);
        // Between two handles the same ink is shared: the further apart, the thinner
        const thin = Math.max(1.25, 8 - gap * 0.035);
        ink.setAttribute("d", gap > 0.5 ? stroke(from + half, thin, to - half, thin, pull(0, -1), pull(1, 1)) : "");
      } else {
        ticks.setAttribute("d", marks.filter((x) => x > at[0] + half + 2).map((x) => `M${x.toFixed(1)} ${MIDDLE - 4}v8`).join("")); // only ahead of the ink
        const share = width > knob ? (at[0] - knob / 2) / (width - knob) : 0, end = at[0] - half;
        rest.setAttribute("d", `M${Math.min(width - 1, at[0] + half).toFixed(1)} ${MIDDLE}H${width - 1}`);
        ink.setAttribute("d", end > 1 ? stroke(0, 0.75, end, 0.75 + share * 4.5, 0, pull(0, 1)) : "");
      }
      knobs.forEach((one, i) => { one.style.transform = `translateX(${(at[i] - knob / 2).toFixed(2)}px)`; });
    }
    function tick(time) {
      let left = Math.min(0.05, (time - (before || time)) / 1000);
      before = time;
      for (; left > 0; left -= 1 / 240) inputs.forEach((_, i) => { speed[i] += ((goal(i) - at[i]) * 900 - speed[i] * 52) / 240; at[i] += speed[i] / 240; });
      const still = inputs.every((_, i) => Math.abs(goal(i) - at[i]) < 0.05 && Math.abs(speed[i]) < 1);
      if (still) inputs.forEach((_, i) => { at[i] = goal(i); speed[i] = 0; });
      draw();
      if (still) { frame = 0; before = 0; } else frame = requestAnimationFrame(tick);
    }
    function update() {
      inputs.forEach((input, i) => { knobs[i].textContent = say(input.value); input.setAttribute("aria-valuetext", say(input.value)); });
      if (!width) return;
      if (calm.matches) { inputs.forEach((_, i) => { at[i] = goal(i); }); return draw(); }
      if (!frame) frame = requestAnimationFrame(tick);
    }

    inputs.forEach((input, i) => {
      input.addEventListener("input", () => {
        // One handle never passes the other
        if (pair) { const other = Number(inputs[1 - i].value); if (i ? input.value < other : input.value > other) input.value = other; }
        update();
      });
      const down = () => knobs[i].toggleAttribute("data-held", true);
      input.addEventListener("pointerdown", down);
      for (const type of ["pointerup", "pointercancel", "blur"]) input.addEventListener(type, () => knobs[i].removeAttribute("data-held"));
      input.form?.addEventListener("reset", () => setTimeout(update));
    });
    if (pair) {
      // The line itself: the nearer handle comes to the pointer, and follows it
      wrap.addEventListener("pointerdown", (event) => {
        if (inputs.includes(event.target) || event.button || inputs[0].disabled) return;
        const read = (one, i) => { const x = one.clientX - wrap.getBoundingClientRect().left; return min + Math.round(Math.max(0, Math.min(1, (x - knob / 2 - (i ? lane() : 0)) / room())) * (max - min) / step) * step; };
        const x = event.clientX - wrap.getBoundingClientRect().left, i = Math.abs(x - at[0]) < Math.abs(x - at[1]) ? 0 : 1, input = inputs[i];
        event.preventDefault();
        input.focus({ focusVisible: false });
        const move = (one) => { const value = String(read(one, i)); if (input.value === value) return; input.value = value; input.dispatchEvent(new Event("input", { bubbles: true })); };
        const drop = () => { wrap.removeEventListener("pointermove", move); knobs[i].removeAttribute("data-held"); input.dispatchEvent(new Event("change", { bubbles: true })); };
        move(event);
        knobs[i].setAttribute("data-held", "");
        wrap.setPointerCapture(event.pointerId);
        wrap.addEventListener("pointermove", move);
        wrap.addEventListener("lostpointercapture", drop, { once: true });
      });
    }
    update();
    new ResizeObserver(() => { if (wrap.clientWidth !== width) measure(); }).observe(wrap);
    document.fonts?.ready.then(measure);
  }
  for (const pair of document.querySelectorAll(".slider-pair")) set(pair, [...pair.querySelectorAll("input")]);
  for (const input of document.querySelectorAll("input.slider")) if (!input.closest(".slider-pair")) set(input, [input]);
})();
