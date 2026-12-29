// Steps. Load after fields.js. Markup: references/components.md.
//   <nav class="steps" aria-label="Progress"><ol><li>Tool</li><li>Damage</li><li>Check</li></ol></nav>
// One line runs from step to step and ties a knot at each finished one; the drop at its end is where you are. When all is
// done the line ends as a tick. data-now="2" is the step being done, data-done="1" how many are finished, and
// data-failed="3" marks a step that stopped with a fault: change any of them and it redraws. .down runs from top to bottom.
//
// In a form.stepped, with one <section data-step> for each step, it also runs the form: a submit button goes on once the
// step's fields are right, [data-back] goes back, and only the last step really submits. Finished steps can be pressed.
//   form.go(2)      goes to a step        form.finish()   draws the tick, once the answer has been saved
//   an element with data-review in the last step lists every answer, with a way back to each
(() => {
  const NS = "http://www.w3.org/2000/svg";
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

  function line(nav) {
    const items = [...nav.querySelectorAll("li")];
    const down = nav.classList.contains("down");
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("class", "steps-line");
    svg.setAttribute("aria-hidden", "true");
    svg.innerHTML = '<path class="ahead"/><path class="ink"/><circle r="6"/>';
    const [ahead, ink, drop] = svg.children;
    nav.prepend(svg);
    const words = document.createElement("p");
    words.className = "steps-now";
    nav.append(words);
    for (const item of items) {
      const button = document.createElement("button");
      button.type = "button";
      button.append(...item.childNodes);
      const state = document.createElement("span");
      state.className = "visually-hidden";
      button.append(state);
      item.append(button);
    }

    let marks = [], lengths = [], total = 0, across = 0;
    let shown = null, at = null, frame = 0; // the length drawn, and where the drop is
    const point = (along, off = 0) => (down ? [across - off, along] : [along, across - off]);
    const say = (...pairs) => pairs.map((pair) => pair.map((n) => n.toFixed(1)).join(" ")).join(" ");
    const knot = (a) => `C${say(point(a + 14), point(a + 13, 16), point(a + 6, 16))}C${say(point(a - 2, 16), point(a - 1), point(a + 20))}`;
    const done = () => Number(nav.dataset.done ?? 0), now = () => Number(nav.dataset.now ?? 1);
    const failed = () => { const n = Number(nav.dataset.failed ?? 0); return n >= 1 && n <= items.length ? n : 0; };

    function measure() {
      const box = nav.getBoundingClientRect();
      if (!box.width) return false;
      across = down ? 20 : 20;
      marks = items.map((item) => { const one = item.getBoundingClientRect(); return down ? one.top - box.top + 11 : one.left - box.left + 7; });
      svg.setAttribute("width", box.width);
      svg.setAttribute("height", down ? box.height : 32);
      const probe = document.createElementNS(NS, "path");
      const long = (d) => { probe.setAttribute("d", d); return probe.getTotalLength(); };
      let d = `M${say(point(marks[0]))}`;
      lengths = [0];
      marks.forEach((mark, i) => {
        if (i < marks.length - 1) { d += `${knot(mark)}L${say(point(marks[i + 1]))}`; lengths.push(long(d)); }
        else d += down ? `L${say([across + 13, mark - 13])}` : `L${say([mark + 5, across + 6], [mark + 17, across - 9])}`;
      });
      ink.setAttribute("d", d);
      total = ink.getTotalLength();
      return true;
    }
    const goal = () => {
      const bad = failed();
      if (bad) return lengths[bad - 1];
      return done() >= items.length ? total : lengths[done()];
    };
    // On the end of the line, or inside the knot of an earlier step that is being changed
    const home = () => {
      const bad = failed();
      if (bad) { const { x, y } = ink.getPointAtLength(lengths[bad - 1]); return [x, y]; }
      if (now() > done()) { const { x, y } = ink.getPointAtLength(goal()); return [x, y]; }
      return point(marks[now() - 1] + 6, 8);
    };
    function draw() {
      ink.style.strokeDasharray = `${shown} ${total + 10}`;
      ink.style.visibility = shown > 0.1 ? "visible" : "hidden";
      drop.style.transform = `translate(${at[0].toFixed(1)}px, ${at[1].toFixed(1)}px)`;
      const end = ink.getPointAtLength(Math.min(shown, lengths.at(-1)));
      const from = down ? end.y : end.x;
      const rest = marks.filter((mark) => mark > from + 8);
      ahead.setAttribute("d", rest.length ? `M${say(point(from))}L${say(point(rest.at(-1)))}` + rest.map((mark) => `M${say(point(mark - 3.5))}a3.5 3.5 0 1 0 ${down ? "0 7a3.5 3.5 0 1 0 0 -7" : "7 0a3.5 3.5 0 1 0 -7 0"}`).join("") : "");
    }
    function update(still) {
      const bad = failed();
      const all = !bad && done() >= items.length;
      items.forEach((item, i) => {
        const button = item.firstElementChild, isFailed = bad === i + 1, finished = !isFailed && i < (bad ? Math.min(done(), bad - 1) : done());
        item.toggleAttribute("data-finished", finished);
        item.toggleAttribute("data-failed", isFailed);
        button.disabled = !finished || i === now() - 1 || !nav.closest("form.stepped") || all;
        if ((isFailed || (!bad && i === now() - 1)) && !all) button.setAttribute("aria-current", "step");
        else button.removeAttribute("aria-current");
        button.lastElementChild.textContent = isFailed ? ", failed" : finished ? ", done" : "";
      });
      const current = bad || now();
      const name = items[current - 1].firstElementChild.firstChild.textContent.trim();
      words.textContent = bad ? `Step ${bad} of ${items.length}: ${name}, failed` : all ? "All done" : `Step ${now()} of ${items.length}: ${name}`;
      nav.toggleAttribute("data-all", all);
      nav.toggleAttribute("data-has-failed", Boolean(bad));
      nav.toggleAttribute("data-earlier", !all && !bad && now() <= done());
      if (!marks.length && !measure()) return;
      cancelAnimationFrame(frame);
      const to = goal(), place = home();
      if (still || shown === null || calm.matches) { shown = to; at = place; return draw(); }
      // Moving on, the drop pulls the line behind it. To an earlier step it goes straight
      const from = shown, start = at, follows = bad || now() > done() || all, first = performance.now();
      const time = Math.min(1400, 420 + Math.abs(to - from) * 2.2);
      const step = (clock) => {
        const t = ease(Math.min(1, Math.max(0, (clock - first) / time)));
        shown = from + (to - from) * t;
        if (follows && Math.abs(to - from) > 1) { const { x, y } = ink.getPointAtLength(shown); at = [start[0] + (x - start[0]) * Math.min(1, t * 6), start[1] + (y - start[1]) * Math.min(1, t * 6)]; }
        else at = [start[0] + (place[0] - start[0]) * t, start[1] + (place[1] - start[1]) * t];
        draw();
        if (t < 1) frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    }
    new MutationObserver(() => update()).observe(nav, { attributes: true, attributeFilter: ["data-now", "data-done", "data-failed"] });
    new ResizeObserver(() => { if (measure()) { cancelAnimationFrame(frame); update(true); } }).observe(nav);
    document.fonts?.ready.then(() => { if (measure()) update(true); });
    update(true);
  }

  /* ---------- The form ---------- */

  const nameOf = (part) => { const copy = part.cloneNode(true); copy.querySelectorAll(".optional, .visually-hidden").forEach((one) => one.remove()); return copy.textContent.trim(); };
  function answerOf(field) {
    const input = field.querySelector("select, textarea, input");
    if (!input) return "";
    if (input.type === "file") return [...input.files].map((file) => file.name).join(", ");
    if (input.type === "radio" || input.type === "checkbox") return [...field.querySelectorAll("input:checked")].map((one) => nameOf(one.closest("label"))).join(", ");
    if (input.matches("select")) return [...input.selectedOptions].filter((option) => option.value).map((option) => option.text).join(", ");
    if (/^\d{4}-\d\d-\d\d$/.test(input.value)) return new Date(`${input.value}T00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
    return input.value.trim();
  }

  function run(form) {
    const nav = form.querySelector(".steps"), parts = [...form.querySelectorAll("[data-step]")];
    if (!nav || !parts.length) return;
    form.noValidate = true;
    const now = () => Number(nav.dataset.now ?? 1);

    function review() {
      const box = parts.at(-1).querySelector("[data-review]");
      if (!box) return;
      box.replaceChildren(...parts.slice(0, -1).flatMap((part, i) => [...part.querySelectorAll(".field")].map((field) => {
        const row = document.createElement("div"), name = document.createElement("dt"), answer = document.createElement("dd"), change = document.createElement("dd"), button = document.createElement("button");
        name.textContent = nameOf(field.querySelector("legend, label"));
        answer.textContent = answerOf(field) || "Not given";
        button.type = "button";
        button.className = "button secondary";
        button.textContent = "Change";
        button.setAttribute("aria-label", `Change ${name.textContent}`);
        button.addEventListener("click", () => form.go(i + 1, field));
        change.append(button);
        row.append(name, answer, change);
        return row;
      })));
    }
    form.go = (step, field) => {
      const from = now(), part = parts[step - 1];
      if (step === parts.length) review();
      parts.forEach((one) => { one.hidden = one !== part; });
      nav.dataset.now = step;
      const back = form.querySelector("[data-back]"), on = form.querySelector('[type="submit"]');
      if (back) back.hidden = step === 1;
      if (on) { on.dataset.last ??= on.textContent; on.textContent = step === parts.length ? on.dataset.last : "Continue"; }
      if (step === from) return;
      if (!calm.matches) part.animate([{ opacity: 0, translate: `${step > from ? 24 : -24}px 0` }, { opacity: 1, translate: "0 0" }], { duration: 260, easing: "ease-out" });
      const title = part.querySelector("h2, h3, h4, h5");
      const target = field?.querySelector("input, select, textarea, button") ?? title;
      if (target === title && title) title.tabIndex = -1;
      target?.focus({ preventScroll: true });
      if (nav.getBoundingClientRect().top < 0) nav.scrollIntoView({ block: "start", behavior: calm.matches ? "auto" : "smooth" });
    };
    form.finish = () => { nav.dataset.done = parts.length; };
    // fields.js has already stopped the submit if something in this step is wrong
    form.addEventListener("submit", (event) => {
      if (now() === parts.length) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      const next = now() + 1;
      nav.dataset.done = Math.max(Number(nav.dataset.done ?? 0), now());
      // After changing an earlier answer, go back to where the person was
      form.go(Math.max(next, Math.min(parts.length, Number(nav.dataset.done) + 1)));
    });
    form.addEventListener("click", (event) => {
      if (event.target.closest("[data-back]")) form.go(now() - 1);
      const item = event.target.closest(".steps li");
      if (item && !item.firstElementChild.disabled) form.go([...item.parentElement.children].indexOf(item) + 1);
    });
    form.go(now());
  }
  window.inkReady(".steps", line);
  window.inkReady("form.stepped", run);
})();
