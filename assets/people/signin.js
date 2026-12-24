// Sign-in: a pen writes a signature as people type their email or name. Load after fields.js and pressure.js.
//   <div class="sign-in">
//     <form novalidate> … <input data-signs …> <input type="password" …> <button type="submit">Sign in</button> … </form>
//     <div class="sign-paper" aria-hidden="true"></div>
//   </div>
//   box.addEventListener("signin", (event) => { …ask the server with event.detail.form… });
//   box.accept(html)          the signature is finished, ink floods the paper, and html takes the place of the form
//   box.refuse("message")     shows the message under the password, and the ink of the signature dries
//
// Getting a card, a code by email and a forgotten password belong to the same visit, so they can share the paper. Put the forms
// in <div class="sign-forms">, each with a data-view="join". The first one shows, and the others are hidden:
//   <button type="button" data-go="forgot">     goes to another form, and so does box.go("forgot"). An email already typed goes along
//   data-hash on .sign-in                       the address follows, so the browser's back button works, and page.html#join opens that form
//   event.detail.view                           which form was sent. data-busy="Sending" on its button says what it is doing
//   box.ready()                                 the answer has come, and the form can be used again. box.go() does it too
//   box.refuse("message", "code")               shows the message under the field with that name
// Only the part before the @ is drawn, and never anything from the password. Each letter always makes the same stroke.
(() => {
  const NS = "http://www.w3.org/2000/svg";
  const calm = matchMedia("(prefers-reduced-motion: reduce)");

  const { signature, trace, ribbon, canWrite, brushWide } = window.pressurePen;

  function set(box) {
    const forms = [...box.querySelectorAll("form")], paper = box.querySelector(".sign-paper"), signs = [...box.querySelectorAll("[data-signs]")];
    let form = forms.find((one) => !one.hidden) ?? forms[0], input = form.querySelector("[data-signs]") ?? signs[0];
    const svg = document.createElementNS(NS, "svg");
    svg.innerHTML = '<g><path/><text/></g>';
    paper.append(svg);
    const [group] = svg.children, [wet, brush] = group.children;
    let trail = [], next = [], written = "";
    let shown = 0, goal = 0, scale = 1, wantScale = 1, middle = 0, wantMiddle = 0, frame = 0, before = 0, done = false;

    const ink = () => ribbon(trail, { upTo: shown, thin: 0.2 / scale, thick: Math.min(3, 0.88 * scale) / scale });
    function place() {
      const { clientWidth: w, clientHeight: h } = paper;
      if (!w) return;
      svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
      group.setAttribute("transform", `translate(${(w / 2 - middle * scale).toFixed(2)} ${(h * 0.58).toFixed(2)}) rotate(-4 ${(middle * scale).toFixed(1)} 0) scale(${scale.toFixed(4)}) skewX(-9)`);
      wet.style.strokeWidth = (0.7 / scale).toFixed(3);
      wet.setAttribute("d", ink());
    }
    function tick(time) {
      const by = Math.max(0, Math.min(0.05, (time - (before || time)) / 1000));
      before = time;
      // The pen catches up faster the further behind it is
      const far = goal - shown;
      shown = Math.abs(far) < 0.4 ? goal : shown + Math.sign(far) * Math.min(Math.abs(far), (90 + Math.abs(far) * 6) * by);
      if (shown === goal) trail = next;
      const soft = 1 - Math.exp(-by * 9);
      scale += (wantScale - scale) * soft;
      middle += (wantMiddle - middle) * soft;
      place();
      if (shown !== goal || Math.abs(wantScale - scale) > 0.002 || Math.abs(wantMiddle - middle) > 0.1) frame = requestAnimationFrame(tick);
      else { frame = 0; before = 0; }
    }
    function write(finish = false) {
      const typed = input.value.trim(), ours = canWrite(typed.split("@")[0]), text = ours ? typed : "";
      const { strokes, wide: drawn, letters } = signature(text, finish), wide = ours ? drawn : brushWide(typed.split("@")[0]);
      brush.textContent = ours ? "" : typed.split("@")[0];
      // When letters are taken away the pen goes back over the longer line, and only then forgets it
      next = letters ? trace(strokes, finish) : [];
      goal = next.at(-1)?.at ?? 0;
      let same = 0;
      while (same < text.length && text[same] === written[same]) same++;
      // Another name, such as one filled in by the browser: the pen carries on from the letters both have
      if (same < text.length && same < written.length) { shown = Math.min(shown, trace(signature(text.slice(0, same)).strokes).at(-1)?.at ?? 0); trail = next; }
      written = text;
      if (goal >= shown) trail = next;
      if (!ours) { trail = []; shown = 0; } // the brush takes over, so the pen leaves nothing behind
      const all = wide, { clientWidth: w, clientHeight: h } = paper;
      wantScale = w ? Math.min(h / 64, 3.4, (w - 48) / Math.max(50, all + 18)) : 1;
      wantMiddle = all / 2;
      if (shown < 1) { scale = wantScale; middle = wantMiddle; } // nothing drawn yet, so nothing to glide
      if (!letters && !shown) return place();
      if (calm.matches) { trail = next; shown = goal; scale = wantScale; middle = wantMiddle; return place(); }
      if (!frame) frame = requestAnimationFrame(tick);
    }
    // However fast someone types, the signature is worked out at most once a frame
    let asked = 0;
    for (const one of signs) one.addEventListener("input", () => { input = one; box.removeAttribute("data-dry"); if (!asked) asked = requestAnimationFrame(() => { asked = 0; if (!done) write(); }); });
    new ResizeObserver(() => { write(done); if (!shown && !goal) place(); }).observe(paper);

    // Caps Lock is behind many wrong passwords
    for (const password of box.querySelectorAll('input[type="password"]')) {
      const caps = document.createElement("span");
      caps.className = "hint";
      caps.setAttribute("role", "status");
      password.closest(".field").append(caps);
      for (const type of ["keydown", "keyup"]) password.addEventListener(type, (event) => { if (event.getModifierState) caps.textContent = event.getModifierState("CapsLock") ? "Caps Lock is on." : ""; });
      password.addEventListener("blur", () => { caps.textContent = ""; });
      password.addEventListener("input", () => box.removeAttribute("data-dry"));
    }

    const said = new Map(); // a button that waits -> its own words
    const busy = (on) => {
      const button = form.querySelector('[type="submit"]'), label = button?.lastChild;
      box.toggleAttribute("data-busy", on);
      if (!button || on === said.has(button)) return;
      button.setAttribute("aria-busy", String(on));
      if (on) { said.set(button, label.textContent); label.textContent = button.dataset.busy ?? "Signing in"; } else { label.textContent = said.get(button); said.delete(button); }
    };
    for (const one of forms) one.addEventListener("submit", (event) => {
      event.preventDefault();
      if (box.hasAttribute("data-busy")) return;
      busy(true);
      box.dispatchEvent(new CustomEvent("signin", { detail: { form: new FormData(one), view: one.dataset.view } }));
    });
    box.ready = () => busy(false);
    box.refuse = (message, name) => {
      const password = name ? form.elements[name] : form.querySelector('input[type="password"]');
      busy(false);
      box.setAttribute("data-dry", "");
      window.fieldError(password ?? input, message);
      password?.focus();
      password?.select();
    };

    // From one form to another. The way on comes in from the right, the way back from the left
    let leaving = null;
    box.go = (view, { quiet = false, from = false } = {}) => {
      const next = forms.find((one) => one.dataset.view === view), was = form;
      if (!next || next === form || done) return;
      busy(false);
      box.removeAttribute("data-dry");
      const on = forms.indexOf(next) > forms.indexOf(was) ? 1 : -1, typed = was.querySelector("[data-signs]")?.value, email = next.querySelector("[data-signs]");
      if (typed && email && email.value !== typed) { email.value = typed; email.dispatchEvent(new Event("input", { bubbles: true })); }
      form = next;
      if (box.hasAttribute("data-hash") && !from) history.pushState(null, "", next === forms[0] ? location.pathname + location.search : `#${view}`);
      const swap = () => {
        leaving = null;
        for (const one of forms) one.hidden = one !== form;
        const first = [...form.querySelectorAll("input:not([type=hidden], [type=checkbox])")].find((one) => !one.value) ?? form.querySelector("h1, h2, h3, h4");
        if (!quiet) { if (first?.matches("h1, h2, h3, h4")) first.tabIndex = -1; first?.focus({ preventScroll: true }); if (form.getBoundingClientRect().top < 0) form.scrollIntoView({ block: "start" }); }
        if (!calm.matches && !quiet) form.animate([{ opacity: 0, translate: `${on * 20}px 0` }, { opacity: 1, translate: "0 0" }], { duration: 260, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" });
      };
      if (leaving) return; // the one on its way out makes room for whichever was asked for last
      if (calm.matches || quiet) return swap();
      leaving = was.animate([{ opacity: 1, translate: "0 0" }, { opacity: 0, translate: `${on * -20}px 0` }], { duration: 130, easing: "ease-in", fill: "forwards" });
      const gone = leaving;
      gone.finished.then(() => { swap(); gone.cancel(); }, swap);
    };
    box.addEventListener("click", (event) => { const to = event.target.closest("[data-go]"); if (to) { event.preventDefault(); if (!box.hasAttribute("data-busy")) box.go(to.dataset.go); } });
    if (box.hasAttribute("data-hash")) {
      const read = (quiet) => box.go(location.hash.slice(1) || forms[0].dataset.view, { quiet, from: true });
      read(true);
      addEventListener("popstate", () => read(false));
    }
    box.accept = (html) => {
      done = true;
      box.removeAttribute("data-dry");
      write(true);
      const pour = () => {
        const flood = document.createElement("span");
        flood.className = "sign-flood";
        paper.append(flood);
        const area = paper.getBoundingClientRect(), pen = new DOMPoint(trail.at(-1)?.x ?? 0, trail.at(-1)?.y ?? 0).matrixTransform(wet.getScreenCTM());
        const x = pen.x - area.left, y = pen.y - area.top, far = Math.hypot(Math.max(x, area.width - x), Math.max(y, area.height - y));
        if (!calm.matches) flood.animate([{ clipPath: `circle(0 at ${x}px ${y}px)` }, { clipPath: `circle(${far + 4}px at ${x}px ${y}px)` }], { duration: 620, easing: "cubic-bezier(0.5, 0, 0.2, 1)" });
        const after = document.createElement("div");
        after.className = "sign-done";
        after.tabIndex = -1;
        after.innerHTML = html;
        busy(false);
        (form.closest(".sign-forms") ?? form).replaceWith(after);
        after.focus();
      };
      if (calm.matches) return pour();
      setTimeout(pour, 650); // the pen finishes first
    };
  }
  window.inkReady(".sign-in", set);
})();
