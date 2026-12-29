// Rating: stars drawn by hand, and ink that runs across them. Load after fields.js.
//   <div class="field"><label for="tool">How was the tool?</label>
//     <input type="range" class="rating" id="tool" name="tool" min="0" max="5" value="0" data-names="Broken, Poor, Fine, Good, Like new"></div>
//   data-names    a word for each star, said beside them and to a screen reader
//   step="0.5"    half stars          required    0 is not an answer. Say what is wrong in data-error
//   min="0" lets people take their answer back: press the same star again
// Only to show one:
//   <span class="rating" data-value="4.3">128 reviews</span>      data-max, if it is not 5
// The real input stays there unseen, so the arrow keys, forms and fillForm() work as usual. After setting a value from code, send "input".
(() => {
  const NS = "http://www.w3.org/2000/svg", UNIT = 24;
  const make = (tag, className = "", text = "") => { const one = document.createElement(tag); if (className) one.className = className; one.textContent = text; return one; };
  const some = (n) => { const x = Math.sin(n * 12.9898) * 43758.5453; return x - Math.floor(x) - 0.5; };
  // Five points, no two alike. The same place in the row always gets the same star
  function star(i) {
    let path = "";
    for (let k = 0; k < 10; k++) {
      const far = k % 2 ? 4.5 + some(i * 10 + k) * 0.5 : 9.4 + some(i * 10 + k) * 1.1, turn = (k * Math.PI) / 5 - Math.PI / 2 + some(i * 10 + k + 50) * 0.09;
      path += `${k ? "L" : "M"}${(UNIT * i + 12 + far * Math.cos(turn)).toFixed(2)} ${(12.7 + far * Math.sin(turn)).toFixed(2)}`;
    }
    return `${path}Z`;
  }
  function row(many, kind) {
    const svg = document.createElementNS(NS, "svg"), path = document.createElementNS(NS, "path");
    svg.setAttribute("class", `rating-${kind}`);
    svg.setAttribute("viewBox", `0 0 ${UNIT * many} ${UNIT}`);
    path.setAttribute("d", Array.from({ length: many }, (_, i) => star(i)).join(""));
    svg.append(path);
    return svg;
  }
  function stars(many) {
    const box = make("span", "rating-stars"), layers = ["paper", "water", "ink"].map((kind) => row(many, kind));
    box.setAttribute("aria-hidden", "true");
    box.style.setProperty("--many", many);
    box.append(...layers);
    // How far the ink has run: inside a star it stops with the slant of a brush
    const reach = (layer, value) => {
      const whole = Math.floor(value + 0.001), part = value - whole, at = whole * UNIT + (part > 0.001 ? 2.4 + part * 19.2 : 0), x = (n) => `${((n / (UNIT * many)) * 100).toFixed(2)}%`;
      layer.style.clipPath = `polygon(0 0, ${x(at + 1.4)} 0, ${x(at - 1.4)} 100%, 0 100%)`;
    };
    return { box, ink: (value) => reach(layers[2], value), water: (value) => reach(layers[1], value) };
  }

  function show(box) {
    const many = Number(box.dataset.max) || 5, value = Math.max(0, Math.min(many, Number(box.dataset.value) || 0)), drawn = stars(many), number = make("span", "rating-number", String(value));
    number.append(make("span", "visually-hidden", ` of ${many}`));
    drawn.ink(value);
    drawn.water(0);
    box.prepend(drawn.box, number, " ");
  }

  function set(input) {
    if (!input.hasAttribute("max")) input.max = 5;
    if (!input.hasAttribute("min")) input.min = 0;
    if (!input.hasAttribute("value")) input.setAttribute("value", input.min); // or the browser starts in the middle
    const many = Number(input.max), least = Number(input.min), step = Number(input.step) || 1, names = input.dataset.names?.split(",").map((name) => name.trim());
    const wrap = make("div", "rating-box"), drawn = stars(many), said = make("span", "rating-words"), nameOf = (value) => names?.[Math.ceil(value) - 1] ?? "";
    said.setAttribute("aria-hidden", "true");
    input.before(wrap);
    wrap.append(drawn.box, input, said);

    let over = null, held = null; // the star under the pointer, and the press
    function draw() {
      const value = Number(input.value), seen = over ?? value;
      drawn.ink(Math.min(value, seen));
      drawn.water(Math.max(value, seen));
      said.textContent = seen ? nameOf(seen) || `${seen} of ${many}` : input.dataset.none ?? "";
      said.toggleAttribute("data-over", over !== null && over !== value);
      input.setAttribute("aria-valuetext", value ? `${value} of ${many}${nameOf(value) ? `, ${nameOf(value)}` : ""}` : "Not rated");
      input.setCustomValidity(input.hasAttribute("required") && !value ? "Choose a star." : "");
    }
    const at = (event) => { const { left, width } = drawn.box.getBoundingClientRect(); return Math.max(step, least, Math.min(many, Math.ceil((((event.clientX - left) / width) * many) / step - 0.001) * step)); };
    drawn.box.addEventListener("pointerdown", (event) => {
      if (event.button || input.disabled) return;
      event.preventDefault();
      drawn.box.setPointerCapture(event.pointerId);
      held = { id: event.pointerId, first: at(event), moved: false };
      over = held.first;
      draw();
    });
    drawn.box.addEventListener("pointermove", (event) => {
      if (input.disabled || (event.pointerType === "touch" && !held)) return;
      const now = at(event);
      if (held && now !== held.first) held.moved = true;
      if (now !== over) { over = now; draw(); }
    });
    const end = (event) => {
      if (event.pointerId !== held?.id) return;
      const { moved } = held, value = over;
      held = over = null;
      if (event.type === "pointerup") {
        const next = !moved && value === Number(input.value) && least === 0 ? 0 : value; // the same star again takes the answer back
        input.focus({ preventScroll: true, focusVisible: false });
        if (next !== Number(input.value)) { input.value = next; for (const type of ["input", "change"]) input.dispatchEvent(new Event(type, { bubbles: true })); }
      }
      draw();
    };
    drawn.box.addEventListener("pointerup", end);
    drawn.box.addEventListener("pointercancel", end);
    drawn.box.addEventListener("pointerleave", () => { if (!held && over !== null) { over = null; draw(); } });
    input.addEventListener("input", draw);
    input.addEventListener("change", draw);
    input.form?.addEventListener("reset", () => setTimeout(draw));
    draw();
  }
  window.inkReady(".rating", (one) => { if (one.matches("input")) set(one); else show(one); });

  /* ---------- Quick feedback (.helpful) ---------- */

  function helpful(box) {
    const buttons = [...box.querySelectorAll("button[data-vote]")];
    const follow = box.querySelector("[data-followup]");
    const form = follow?.matches("form") ? follow : follow?.querySelector("form");
    const status = box.querySelector('[role="status"]') ?? (() => {
      const one = make("span", "helpful-thanks");
      one.setAttribute("role", "status");
      one.hidden = true;
      box.append(one);
      return one;
    })();
    function finish(value, note = "") {
      const held = follow?.contains(document.activeElement);
      if (follow) follow.hidden = true;
      status.hidden = false;
      status.innerHTML = '<svg class="glyph" aria-hidden="true"><use href="#icon-check"/></svg><span></span>';
      status.lastElementChild.textContent = box.dataset.thanks || "Thanks for your feedback.";
      if (held) { status.tabIndex = -1; status.focus({ preventScroll: true }); } // the button they pressed is gone
      box.dispatchEvent(new CustomEvent("helpful", { bubbles: true, detail: { value, note } }));
    }
    for (const btn of buttons) {
      btn.addEventListener("click", () => {
        const value = btn.dataset.vote;
        for (const other of buttons) other.setAttribute("aria-pressed", String(other === btn));
        if (value === "no" && follow) {
          status.hidden = true;
          follow.hidden = false;
          follow.querySelector("textarea, input")?.focus();
        } else {
          finish(value);
        }
      });
    }
    form?.addEventListener("submit", (event) => {
      event.preventDefault();
      const input = form.querySelector("textarea, input");
      finish("no", input?.value.trim() ?? "");
      if (input) input.value = "";
    });
  }
  window.inkReady(".helpful", helpful);
})();
