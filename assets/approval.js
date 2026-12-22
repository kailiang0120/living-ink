// Approval: people sign on the paper, and the signature goes to its place in the trail. Load after fields.js and pressure.js.
//   <section class="approval">
//     <div class="approval-ask"> …what is being approved…
//       <ol class="approval-trail">
//         <li data-signed="Priya Raman"><span class="approval-role">Asked by</span><strong>Priya Raman</strong><time>21 Dec 2026, 09:12</time></li>
//         <li data-here><span class="approval-role">Approve</span><strong>Mei Tan</strong><time></time></li>
//       </ol></div>
//     <form class="approval-sign" novalidate>
//       <div class="sign-pad" data-name="Mei Tan"></div>
//       <div class="field" data-reason hidden> …a textarea with required and data-error… </div>
//       <div class="actions"><button class="button secondary" type="button" data-send-back>Send back</button><button class="button" type="submit">Approve</button></div>
//     </form>
//   </section>
//   box.addEventListener("approve", (event) => { …save event.detail.svg, .how ("drawn" or "typed")… });   then
//     box.finish("22 Dec 2026, 14:05", html)     the signature goes to its place, and html takes the place of the form
//     box.refuse("message")                      something went wrong; the signature stays
//   box.addEventListener("sendback", (event) => { …event.detail.reason… });   then box.finish(null, html)
(() => {
  const NS = "http://www.w3.org/2000/svg";
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const { signature, trace, ribbon, nameInk, canWrite, brushWide, LEAN } = window.pressurePen;
  const icon = (name) => `<svg class="glyph" aria-hidden="true"><use href="#icon-${name}"/></svg>`;
  let count = 0;

  function pad(host) {
    const id = `sign-pad-${++count}`;
    host.setAttribute("role", "group");
    host.setAttribute("aria-label", "Your signature");
    host.innerHTML = `<div class="sign-pad-paper"><svg aria-hidden="true"><g></g></svg><p class="sign-pad-hint" aria-hidden="true">Sign here</p></div>
      <div class="sign-pad-tools">
        <button class="button light" type="button" data-typed aria-pressed="false">${icon("type")}<span>Type it instead</span></button>
        <button class="button light icon" type="button" data-undo aria-label="Undo the last stroke" disabled>${icon("undo")}</button>
        <button class="button light icon" type="button" data-clear aria-label="Clear the signature" disabled>${icon("close")}</button>
      </div>
      <div class="field" hidden><label for="${id}">Your full name</label><input class="input" id="${id}" autocomplete="name" spellcheck="false"></div>
      <span class="error" id="${id}-error" hidden></span><span class="visually-hidden" role="status"></span>`;
    const paper = host.firstElementChild, svg = paper.firstElementChild, all = svg.firstElementChild;
    const [typed, undo, clear] = host.querySelectorAll(".sign-pad-tools button"), field = host.querySelector(".field"), input = field.querySelector("input");
    const error = host.querySelector(".error"), said = host.querySelector("[role=status]");
    let strokes = [], now = null, frame = 0, how = "drawn";

    const changed = (words) => {
      const empty = !all.childElementCount;
      host.toggleAttribute("data-signed", !empty);
      undo.disabled = how === "typed" || !strokes.length;
      clear.disabled = empty;
      if (words) said.textContent = words;
      if (!empty) fail("");
    };
    const fail = (message) => { error.textContent = message; error.hidden = !message; host.toggleAttribute("data-wrong", Boolean(message)); };

    /* Drawing. Slow is thick and wet, quick is thin and dry; a real pen's own pressure counts when there is one */
    const spot = (event) => { const { x, y } = new DOMPoint(event.clientX, event.clientY).matrixTransform(svg.getScreenCTM().inverse()); return { x, y, time: event.timeStamp, press: event.pointerType === "pen" ? event.pressure : null }; };
    function add(point) {
      const last = now.points.at(-1);
      // Follow the hand a little behind, which takes the shake out
      const x = last.x + (point.x - last.x) * 0.6, y = last.y + (point.y - last.y) * 0.6, far = Math.hypot(x - last.x, y - last.y);
      if (far < 1.2) return;
      const pace = far / Math.max(1, point.time - last.time); // pixels each millisecond
      const want = point.press ?? 1 / (1 + pace * 1.6) + (y > last.y ? 0.15 : -0.1);
      now.points.push({ x, y, time: point.time, force: last.force + (Math.max(0.05, Math.min(1, want)) - last.force) * 0.25 });
    }
    function shape(points, lifted) {
      if (points.length < 2) { const { x, y } = points[0]; return `M${x - 2} ${y}a2 2 0 1 0 4 0a2 2 0 1 0 -4 0`; } // a dot, as on an i
      const end = points.length - 1;
      let at = 0;
      return ribbon(points.map((point, i) => {
        const a = points[Math.max(0, i - 1)], b = points[Math.min(end, i + 1)], size = Math.hypot(b.x - a.x, b.y - a.y) || 1;
        if (i) at += Math.hypot(point.x - a.x, point.y - a.y);
        return { ...point, at: at / 3, dry: Math.max(0, 0.6 - point.force) * 1.3, start: !i, lands: true, nx: -(b.y - a.y) / size, ny: (b.x - a.x) / size, force: point.force * Math.min(1, 0.4 + i / 5) * (lifted ? Math.min(1, (end - i) / 6) : 1) };
      }), { thin: 0.6, thick: 2.2 });
    }
    paper.addEventListener("pointerdown", (event) => {
      if (how === "typed" || now || event.button || host.closest("[data-busy]")) return;
      event.preventDefault();
      paper.setPointerCapture(event.pointerId);
      if (!strokes.length) svg.setAttribute("viewBox", `0 0 ${paper.clientWidth} ${paper.clientHeight}`); // the paper may change size later; the drawing scales with it
      const path = document.createElementNS(NS, "path");
      all.append(path);
      now = { path, pointer: event.pointerId, points: [{ ...spot(event), force: 0.5 }] };
      path.setAttribute("d", shape(now.points));
      changed();
    });
    paper.addEventListener("pointermove", (event) => {
      if (event.pointerId !== now?.pointer) return;
      const each = event.getCoalescedEvents?.() ?? [];
      for (const one of each.length ? each : [event]) add(spot(one));
      if (!frame) frame = requestAnimationFrame(() => { frame = 0; now?.path.setAttribute("d", shape(now.points)); });
    });
    const lift = (event) => {
      if (event.pointerId !== now?.pointer) return;
      now.path.setAttribute("d", shape(now.points, true));
      strokes.push(now);
      now = null;
      changed("Signature drawn.");
    };
    paper.addEventListener("pointerup", lift);
    paper.addEventListener("pointercancel", lift);

    /* Typing, for a keyboard or for anyone who would rather not draw */
    let shown = 0, goal = 0, trail = [], line = null, before = 0;
    const write = () => { line.setAttribute("d", ribbon(trail, { upTo: shown, thin: 0.2 / line.scale, thick: 0.88 })); };
    function follow(time) {
      const by = Math.min(0.05, (time - (before || time)) / 1000), far = goal - shown;
      before = time;
      shown = Math.abs(far) < 0.5 ? goal : shown + Math.sign(far) * Math.min(Math.abs(far), (90 + Math.abs(far) * 6) * by);
      if (!line) { frame = 0; return; }
      write();
      if (shown !== goal) frame = requestAnimationFrame(follow); else { frame = 0; before = 0; }
    }
    function type() {
      const text = input.value.trim(), ours = canWrite(text), { strokes: name, wide } = ours ? signature(text, true) : { wide: brushWide(text) };
      const had = all.textContent;
      all.replaceChildren();
      line = null;
      if (text && !ours) {
        const w = paper.clientWidth, h = paper.clientHeight, scale = Math.min(h / 64, 2.8, (w - 48) / (wide + 12));
        svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
        const word = document.createElementNS(NS, "text");
        word.setAttribute("transform", `translate(${w / 2 - (wide / 2) * scale} ${h * 0.62}) scale(${scale}) rotate(-4)`);
        word.setAttribute("font-family", "KaiTi, STKaiti, serif"); // it is saved with the signature, for places without our CSS
        word.setAttribute("font-size", 26);
        word.textContent = text;
        all.append(word);
        shown = goal = 0;
        if (!calm.matches && had !== text) word.animate([{ clipPath: `inset(-20% ${text.startsWith(had) && had ? 100 * (1 - had.length / text.length) : 100}% -20% 0)` }, { clipPath: "inset(-20% 0 -20% 0)" }], { duration: 420, easing: "ease-out" });
      } else if (text) {
        const w = paper.clientWidth, h = paper.clientHeight, scale = Math.min(h / 64, 2.8, (w - 48) / (wide + 12));
        svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
        const lean = document.createElementNS(NS, "g");
        lean.setAttribute("transform", `translate(${w / 2 - (wide / 2) * scale} ${h * 0.62}) scale(${scale}) ${LEAN}`);
        line = document.createElementNS(NS, "path");
        line.scale = scale;
        lean.append(line);
        all.append(lean);
        trail = trace(name, true);
        goal = trail.at(-1).at;
        shown = Math.min(shown, goal);
        if (calm.matches) { shown = goal; write(); } else if (!frame) frame = requestAnimationFrame(follow);
      } else shown = 0;
      changed();
    }
    input.addEventListener("input", type);
    typed.addEventListener("click", () => {
      how = how === "typed" ? "drawn" : "typed";
      host.reset();
      typed.setAttribute("aria-pressed", String(how === "typed"));
      typed.lastElementChild.textContent = how === "typed" ? "Draw it instead" : "Type it instead";
      field.hidden = how !== "typed";
      host.toggleAttribute("data-typing", how === "typed");
      if (how === "typed") { input.value = host.dataset.name ?? ""; input.focus(); input.select(); type(); }
    });
    undo.addEventListener("click", () => { strokes.pop()?.path.remove(); changed("Last stroke removed."); if (undo.disabled) typed.focus(); });
    clear.addEventListener("click", () => { host.reset(); said.textContent = "Signature cleared."; (how === "typed" ? input : typed).focus(); });
    host.reset = () => { all.replaceChildren(); strokes = []; line = null; shown = 0; input.value = ""; fail(""); changed(); };
    // A slip of the hand is not a signature
    host.check = () => {
      const box = all.childElementCount && all.getBBox(), ok = how === "typed" ? /\p{L}/u.test(input.value) : Boolean(box) && box.width > 36;
      if (!ok) { fail(how === "typed" ? "Type your full name." : box ? "That is very small. Sign again, a little larger." : "Sign on the paper, or type your name."); (how === "typed" ? input : typed).focus(); }
      return ok;
    };
    host.read = () => {
      if (line) { shown = goal; write(); }
      const { x, y, width, height } = all.getBBox();
      return { how, name: input.value.trim() || host.dataset.name, svg: `<svg xmlns="${NS}" class="ink-name" viewBox="${[x - 2, y - 2, width + 4, height + 4].map((n) => n.toFixed(1)).join(" ")}" aria-hidden="true">${all.innerHTML}</svg>`, from: all.getBoundingClientRect() };
    };
    input.setAttribute("aria-describedby", error.id);
    typed.setAttribute("aria-describedby", error.id);
  }

  function set(box) {
    for (const row of box.querySelectorAll("[data-signed]")) row.insertAdjacentHTML("beforeend", nameInk(row.dataset.signed));
    const form = box.querySelector(".approval-sign");
    if (!form) return;
    const host = form.querySelector(".sign-pad"), reason = form.querySelector("[data-reason]"), back = form.querySelector("[data-send-back]"), send = form.querySelector('[type="submit"]');
    pad(host);
    const label = send.lastChild, words = label.textContent, backWords = back?.textContent;
    let returning = false, held = null;
    const busy = (on) => { form.toggleAttribute("data-busy", on); send.setAttribute("aria-busy", String(on)); };
    // Sending back asks for a reason, not for a signature
    back?.addEventListener("click", () => {
      if (form.hasAttribute("data-busy")) return;
      returning = !returning;
      reason.hidden = !returning;
      host.hidden = returning;
      back.textContent = returning ? "Cancel" : backWords;
      label.textContent = returning ? "Send back" : words;
      if (returning) reason.querySelector("textarea").focus();
    });
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (form.hasAttribute("data-busy")) return;
      if (!returning) { if (!host.check()) return; held = host.read(); }
      busy(true);
      const { from, ...detail } = held ?? {};
      box.dispatchEvent(returning ? new CustomEvent("sendback", { detail: { reason: reason.querySelector("textarea").value.trim() } }) : new CustomEvent("approve", { detail }));
    });
    box.refuse = (message) => { busy(false); const error = host.querySelector(":scope > .error"); error.textContent = message; error.hidden = false; send.focus(); };
    box.finish = (time, html) => {
      const row = box.querySelector("[data-here]"), after = document.createElement("div");
      after.className = "approval-done";
      after.tabIndex = -1;
      after.innerHTML = html;
      busy(false);
      row.removeAttribute("data-here");
      if (time) {
        row.dataset.signed = held.name;
        row.querySelector("time").textContent = time;
        row.insertAdjacentHTML("beforeend", held.svg);
      } else row.dataset.returned = "";
      const mine = row.querySelector(".ink-name"), { from } = held ?? {};
      form.replaceWith(after);
      after.focus({ preventScroll: true });
      if (!mine || calm.matches) return;
      // The same ink, from the paper to its place
      const to = mine.getBoundingClientRect(), size = from.width / to.width;
      for (const part of after.children) part.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, delay: 480, fill: "backwards" }); // once the ink has gone by
      mine.animate([{ transform: `translate(${from.x - to.x}px, ${from.y - to.y}px) scale(${size})` }, { transform: "none" }], { duration: 700, easing: "cubic-bezier(0.6, 0, 0.2, 1)" });
    };
  }
  document.querySelectorAll(".approval").forEach(set);
})();
