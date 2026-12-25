// Before and after: two pictures in the same place, and a line of wet ink between them that people move. Load after icons.js and fields.js.
//   <figure class="compare">
//     <img src="before.jpg" alt="A rusty blade" width="1200" height="800" data-label="Before">
//     <img src="after.jpg" alt="The same blade, clean and sharp" width="1200" height="800" data-label="After">
//     <figcaption>Cleaned with vinegar for one night</figcaption></figure>
//   data-at="50"        how much of the first picture is seen at the start, in percent. The button brings people back to it
//   data-way="down"     the line lies flat, with the first picture above it. Good for wide pictures, such as a screen
//   data-fit="cover"    the frame has the shape of the first picture. A second one of another shape is shown whole, with paper beside it;
//                       with this it fills the frame, and its edges are cut off
//   figure.at = 30      sets and reads it. "compare" is sent when people have moved it: detail.at
// It moves only when people move it: by dragging, by pressing somewhere, or with the arrow keys, Home and End. Each picture keeps its own
// alt, so a screen reader reads both, and a slider says how much of each is seen. On a phone the page still scrolls over it.
(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)"), NS = "http://www.w3.org/2000/svg";
  const make = (tag, className = "", text = "") => { const one = document.createElement(tag); if (className) one.className = className; one.textContent = text; return one; };

  window.inkReady(".compare", (box) => {
    const pictures = [...box.querySelectorAll("img")].slice(0, 2);
    if (pictures.length < 2) return;
    const down = box.dataset.way === "down", start = Math.min(100, Math.max(0, Number(box.dataset.at ?? 50))), names = pictures.map((one, i) => one.dataset.label ?? ["Before", "After"][i]);
    const frame = make("div", "compare-frame"), range = make("input", "compare-range"), reset = make("button", "button light icon compare-reset"), svg = document.createElementNS(NS, "svg"), path = document.createElementNS(NS, "path"), grip = make("span", "compare-grip"), caption = box.querySelector("figcaption");
    let at = start, bend = 0, speed = 0, frameId = 0, held = null;

    const sides = pictures.map((picture, i) => {
      const side = make("div", "compare-side"), label = make("span", "compare-label", names[i]);
      label.setAttribute("aria-hidden", "true"); // the slider says the names
      picture.draggable = false;
      side.append(picture, label);
      frame.append(side);
      const state = { side, picture, label, failed: null };
      function wrong() {
        if (state.failed) return;
        const words = make("div", "compare-failed"), again = make("button", "button secondary size-s", "Try again");
        words.append(make("p", "", `“${names[i]}” did not load.`), again);
        again.type = "button";
        again.setAttribute("aria-label", `Try again: ${names[i]}`);
        again.addEventListener("click", () => { state.failed.remove(); state.failed = null; side.removeAttribute("data-failed"); range.focus({ preventScroll: true }); const from = picture.getAttribute("src"); picture.removeAttribute("src"); picture.src = from; draw(); });
        state.failed = words;
        side.toggleAttribute("data-failed", true);
        side.append(words);
        draw();
      }
      function right() { state.failed?.remove(); state.failed = null; side.removeAttribute("data-failed"); if (!i) shape(); draw(); }
      picture.addEventListener("error", wrong);
      picture.addEventListener("load", right);
      if (picture.complete && picture.getAttribute("src")) { if (picture.naturalWidth) setTimeout(right); else setTimeout(wrong); }
      return state;
    });
    // The frame has the shape of the first picture, before it has loaded too when its size is written
    function shape() {
      const [one, two] = pictures, wide = one.naturalWidth || Number(one.getAttribute("width")) || two.naturalWidth || 3, high = one.naturalHeight || Number(one.getAttribute("height")) || two.naturalHeight || 2;
      frame.style.aspectRatio = `${wide} / ${high}`;
    }
    svg.setAttribute("class", "compare-line");
    svg.setAttribute("aria-hidden", "true");
    svg.append(path);
    grip.setAttribute("aria-hidden", "true");
    grip.innerHTML = '<svg viewBox="0 0 20 20"><path d="M7.5 5.5L3.5 10l4 4.5M12.5 5.5l4 4.5-4 4.5"/></svg>';
    frame.append(svg, grip);
    range.type = "range";
    range.min = 0;
    range.max = 100;
    range.value = at;
    range.setAttribute("aria-label", `How much of “${names[0]}” and “${names[1]}” is seen`);
    reset.type = "button";
    reset.innerHTML = '<svg class="glyph" aria-hidden="true"><use href="#icon-undo"/></svg>';
    reset.setAttribute("aria-label", "Back to the start");
    frame.append(range);
    box.replaceChildren(frame, reset, ...(caption ? [caption] : []));
    box.toggleAttribute("data-down", down);

    /* ---------- The line ---------- */

    // Straight when it rests. While it is pulled it trails behind the hand, and settles when it is let go
    function draw() {
      const { clientWidth: w, clientHeight: h } = frame;
      if (!w) return;
      const long = down ? w : h, x = ((down ? h : w) * at) / 100, points = [];
      for (let i = 0; i <= 16; i++) { const y = (long * i) / 16, from = (i / 16 - 0.5) * 2; points.push([x - bend * Math.min(1, from * from * 1.35), y]); }
      const text = ([a, b]) => (down ? `${b.toFixed(1)} ${a.toFixed(1)}` : `${a.toFixed(1)} ${b.toFixed(1)}`), px = ([a, b]) => (down ? `${b.toFixed(1)}px ${a.toFixed(1)}px` : `${a.toFixed(1)}px ${b.toFixed(1)}px`);
      path.setAttribute("d", `M${points.map(text).join("L")}`);
      sides[0].side.style.clipPath = `polygon(${[[0, 0], ...points, [0, long]].map(px).join(", ")})`;
      sides[1].side.style.clipPath = `polygon(${[[down ? h : w, 0], ...points, [down ? h : w, long]].map(px).join(", ")})`;
      grip.style.translate = down ? `calc(${w / 2}px - 50%) calc(${x}px - 50%)` : `calc(${x}px - 50%) calc(${h / 2}px - 50%)`;
      // A name goes when its picture has no room for it
      const room = [x, (down ? h : w) - x];
      sides.forEach(({ label, failed }, i) => { label.toggleAttribute("data-away", room[i] < (down ? label.offsetHeight : label.offsetWidth) + 20); if (failed) { failed.style.inset = down ? (i ? `${x}px 0 0` : `0 0 ${h - x}px`) : i ? `0 0 0 ${x}px` : `0 ${w - x}px 0 0`; failed.toggleAttribute("data-row", down && room[i] < 100); failed.toggleAttribute("data-tight", room[i] < (down ? 48 : 130)); if (!failed.hasAttribute("data-tight")) label.setAttribute("data-away", ""); } });
      const part = Math.round(at);
      range.setAttribute("aria-valuetext", part <= 0 ? `Only “${names[1]}”` : part >= 100 ? `Only “${names[0]}”` : `${part}% “${names[0]}”, ${100 - part}% “${names[1]}”`);
      reset.toggleAttribute("data-idle", Math.abs(at - start) < 0.5);
      reset.disabled = Math.abs(at - start) < 0.5;
    }
    function settle() {
      cancelAnimationFrame(frameId);
      const go = () => {
        speed = speed * 0.72 - bend * 0.16;
        bend += speed;
        if (Math.abs(bend) < 0.2 && Math.abs(speed) < 0.2) { bend = speed = 0; return draw(); }
        draw();
        frameId = requestAnimationFrame(go);
      };
      frameId = requestAnimationFrame(go);
    }
    function move(next, pull) {
      next = Math.min(100, Math.max(0, next));
      const by = ((next - at) / 100) * (down ? frame.clientHeight : frame.clientWidth);
      at = next;
      range.value = at;
      if (calm.matches || !pull) bend = 0; else { bend = Math.max(-26, Math.min(26, bend + by * 0.6)); settle(); }
      draw();
    }
    const told = () => box.dispatchEvent(new CustomEvent("compare", { bubbles: true, detail: { at: Math.round(at) } }));
    const place = (event) => { const { left, top, width, height } = frame.getBoundingClientRect(); return down ? ((event.clientY - top) / height) * 100 : ((event.clientX - left) / width) * 100; };
    frame.addEventListener("pointerdown", (event) => {
      if (event.button || held || event.target.closest("button")) return;
      const by = event.target.closest(".compare-grip") ? at - place(event) : 0; // the handle does not jump under the finger
      held = { id: event.pointerId, by, from: at, mouse: event.pointerType !== "touch" };
      if (held.mouse) { event.preventDefault(); frame.setPointerCapture(event.pointerId); range.focus({ preventScroll: true, focusVisible: false }); move(place(event) + by, true); }
    });
    frame.addEventListener("pointermove", (event) => { if (held?.id === event.pointerId) { held.moved = true; if (!frame.hasPointerCapture(event.pointerId)) frame.setPointerCapture(event.pointerId); move(place(event) + held.by, true); } });
    // A finger that scrolls the page is taken over by the browser, and what little had moved goes back
    const end = (event) => {
      if (held?.id !== event.pointerId) return;
      const was = held;
      held = null;
      if (event.type === "pointercancel") return move(was.from, false);
      if (!was.moved) move(place(event) + was.by, true);
      if (Math.abs(at - was.from) >= 0.5) told();
    };
    frame.addEventListener("pointerup", end);
    frame.addEventListener("pointercancel", end);
    range.addEventListener("input", () => { move(Number(range.value), true); });
    range.addEventListener("change", told);
    reset.addEventListener("click", () => { move(start, true); told(); range.focus({ preventScroll: true }); });
    Object.defineProperty(box, "at", { configurable: true, get: () => Math.round(at), set(value) { move(Number(value) || 0, false); } });
    new ResizeObserver(draw).observe(frame);
    shape();
    draw();
  });
})();
