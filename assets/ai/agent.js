// What an AI is doing, on one line of ink: wet at the step it is on, dry behind it. It also asks people before it acts.
// The chat makes its own (detail.step, .allow and .choose). By itself: load after icons.js.
//   <div class="agent" id="work" role="group" aria-label="Weekly stock check"></div>
//   const run = inkAgent(document.querySelector("#work"))
//   const step = run.step("Reading the loan list")      ends the step before it. run.step("…", { beside: true }) leaves that one running
//     step.detail("text")  what is inside, opened by a press.  step.write("more") adds to it, for words that keep coming
//     step.done("6 loans").  step.failed("The printer did not answer")
//   await run.allow({ title: "Send 3 reminders?", words, list: ["Farah Idris"], yes: "Send", no: "Do not send", danger: true })     true or false
//   await run.choose({ title: "Which day suits you?", options: ["Friday", { value: "sat", label: "Saturday", hint: "Until 1 pm" }],
//     several: true, other: "Another day", skip: "Decide for me" })     a value, a list of them for several, their own words for other, null for skip
//   run.done() folds it to one line.  run.stop() ends it early: a question still open is then rejected, like a fetch that was aborted
//   run.show([{ title, note, state: "done" | "failed" | "stopped" | "yes" | "no", detail }], { open: true })     one from before
// allow() asks the person. It guards nothing: your server decides what this AI may do. All words go in as text, never as HTML.
(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const make = (tag, className = "", text = "") => { const one = document.createElement(tag); if (className) one.className = className; one.textContent = text; return one; };
  const press = (className, text) => { const one = make("button", `button ${className}`.trim(), text); one.type = "button"; return one; };
  const states = { running: "Working on it", done: "Done", failed: "Did not work", stopped: "Stopped", asking: "Needs your answer", yes: "Allowed", no: "Not allowed" };
  // Four bends, so no two steps next to each other have the same line
  const bends = ["M6 0C4.6 22 7.2 40 6.4 58S5 84 6 100", "M6 0C7.6 18 4.9 38 5.5 60S7 86 6 100", "M6 0C5.2 30 7.4 46 6.8 66S5.6 90 6 100", "M6 0C6.8 26 4.6 48 5.2 70S6.6 92 6 100"];
  const lasted = (ms) => { const s = Math.max(1, Math.round(ms / 1000)); return s < 60 ? `${s} ${s === 1 ? "second" : "seconds"}` : `${Math.round(s / 60)} ${Math.round(s / 60) === 1 ? "minute" : "minutes"}`; };
  let count = 0;

  window.inkAgent = (box, { say: tell, changed = () => {} } = {}) => {
    box.replaceChildren();
    box.classList.add("agent");
    const sum = make("button", "agent-sum"), fold = make("div", "agent-fold"), list = make("ol"), name = make("span"), id = `agent-${++count}`;
    sum.type = "button";
    sum.hidden = true;
    sum.innerHTML = '<svg class="glyph" aria-hidden="true"><use href="#icon-chevron-right"/></svg>';
    sum.append(name);
    sum.setAttribute("aria-controls", id);
    fold.id = id;
    fold.append(list);
    box.append(sum, fold);
    let say = tell;
    if (!say) { const said = make("p", "visually-hidden"); said.setAttribute("role", "status"); box.append(said); say = (words) => { said.textContent = words; }; }

    const steps = [], began = performance.now();
    let over = false, asked = 0, live = null;

    function open(on) {
      sum.setAttribute("aria-expanded", String(on));
      box.toggleAttribute("data-folded", !on);
      fold.inert = !on;
    }
    open(true);
    sum.addEventListener("click", () => { open(box.hasAttribute("data-folded")); });
    // Folded, the line still says what is going on
    function sums() {
      const now = steps.findLast(({ state }) => state === "running"), many = (state) => steps.filter((one) => one.state === state).length, failed = many("failed"), no = many("no"), yes = many("yes");
      const words = [`${steps.length} ${steps.length === 1 ? "step" : "steps"}${over.time ? `, ${over.time}` : ""}.`, failed && make("strong", "", `${failed} did not work.`), yes && `You allowed ${yes}.`, no && `You did not allow ${no}.`, over.stopped && "Stopped."];
      name.replaceChildren(...(now && !over ? [now.title] : words.filter(Boolean).flatMap((one, i) => (i ? [" ", one] : [one]))));
    }

    function put(title, state, { note = "", detail } = {}) {
      const item = make("li", "agent-step"), body = make("div", "agent-body"), head = make("div", "agent-head"), words = make("span", "agent-name", title), side = make("span", "agent-note"), is = make("span", "visually-hidden");
      item.innerHTML = `<svg class="agent-line" viewBox="0 0 12 100" preserveAspectRatio="none" aria-hidden="true"><path d="${bends[steps.length % 4]}"/></svg><i class="agent-dot" aria-hidden="true"><b></b><b></b></i>`;
      head.append(words, side, is);
      body.append(head);
      item.append(body);
      const step = { title, item, body, state };
      let inside = null;
      step.set = (next, text = "") => {
        step.state = item.dataset.state = next;
        side.textContent = text || (next === "failed" ? states.failed : "");
        is.textContent = `. ${states[next]}.`;
        sums();
        changed();
      };
      const holder = () => {
        if (inside) return inside;
        const button = make("button", "agent-more"), wrap = make("div", "agent-detail"), key = `${id}-${steps.indexOf(step)}`;
        button.type = "button";
        button.setAttribute("aria-expanded", "false");
        button.setAttribute("aria-controls", key);
        button.innerHTML = '<svg class="glyph" aria-hidden="true"><use href="#icon-chevron-right"/></svg>';
        words.replaceWith(button);
        button.prepend(words);
        wrap.id = key;
        wrap.hidden = true;
        inside = make("pre");
        inside.tabIndex = 0;
        inside.setAttribute("aria-label", title);
        wrap.append(inside);
        body.append(wrap);
        button.addEventListener("click", () => { wrap.hidden = !wrap.hidden; button.setAttribute("aria-expanded", String(!wrap.hidden)); if (!wrap.hidden && step.state === "running") inside.scrollTop = inside.scrollHeight; });
        return inside;
      };
      step.api = {
        detail: (text) => { holder().textContent = text; return step.api; },
        write: (text) => { const at = holder(), end = at.scrollHeight - at.scrollTop - at.clientHeight < 24; at.append(text); if (end) at.scrollTop = at.scrollHeight; return step.api; },
        done: (text) => { if (step.state === "running") step.set("done", text); return step.api; },
        failed: (text) => { if (step.state === "running") { step.set("failed", text); say(`${title}: ${text || states.failed}.`); } return step.api; },
      };
      if (!over) { steps.push(step); list.append(item); }
      step.set(state, note);
      if (detail) step.api.detail(detail);
      if (!over && !calm.matches && state !== "past") item.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240, easing: "ease-out" });
      return step;
    }
    const settle = (state = "done") => { for (const step of steps) if (step.state === "running") step.set(state); };
    const gone = () => new DOMException("It was stopped before there was an answer.", "AbortError");

    // A question holds the line until someone answers
    function ask(title, fill) {
      if (over) return Promise.reject(gone());
      settle();
      open(true);
      const since = performance.now(), step = put(title, "asking"), card = make("div", "agent-ask"), key = `${id}-ask-${steps.length}`;
      step.item.querySelector(".agent-name").id = key;
      card.setAttribute("role", "group");
      card.setAttribute("aria-labelledby", key);
      step.body.append(card);
      say(`${states.asking}: ${title}`);
      box.toggleAttribute("data-asking", true);
      return new Promise((answer, stopped) => {
        const close = () => {
          const held = card.contains(document.activeElement);
          asked += performance.now() - since;
          live = null;
          card.remove();
          box.removeAttribute("data-asking");
          if (held) { list.tabIndex = -1; list.focus({ preventScroll: true }); }
        };
        live = () => { close(); step.set("stopped", "Not answered"); stopped(gone()); };
        // A press meant for something else, just as the question arrives, must not answer it
        fill(card, (value, state, note) => { if (performance.now() - since < 400) return; close(); step.set(state, note); say(note); answer(value); });
        changed();
      });
    }

    const run = {
      step(title, { beside } = {}) {
        if (!beside) settle();
        const step = put(title, "running");
        if (!over) say(title);
        return step.api;
      },
      allow: ({ title, words, list: names, yes = "Allow", no = "Do not allow", danger }) => ask(title, (card, answer) => {
        if (words) card.append(make("p", "", words));
        if (names?.length) { const all = make("ul"); all.append(...names.map((one) => make("li", "", one))); card.append(all); }
        const row = make("div", "row"), good = press(danger ? "danger" : "", yes), bad = press("secondary", no);
        good.addEventListener("click", () => answer(true, "yes", "You allowed it"));
        bad.addEventListener("click", () => answer(false, "no", "You did not allow it"));
        row.append(good, bad);
        card.append(row);
      }),
      choose: ({ title, words, options, several, other, skip }) => ask(title, (card, answer) => {
        const all = options.map((one) => (typeof one === "object" ? one : { value: one, label: one })), row = make("div", "row");
        if (words) card.append(make("p", "", words));
        const holder = make("div", "agent-options");
        for (const { value, label, hint } of all) {
          if (several) {
            const line = make("label", "check"), input = make("input"), text = make("span", "", label);
            input.type = "checkbox";
            input.addEventListener("change", ready);
            if (hint) text.append(make("small", "", hint));
            line.append(input, text);
            holder.append(line);
          } else {
            const button = make("button", "agent-option", label);
            button.type = "button";
            if (hint) button.append(make("small", "", hint));
            button.addEventListener("click", () => answer(value, "done", label));
            holder.append(button);
          }
        }
        card.append(holder);
        let own = null, next = null;
        if (other) {
          const field = make("div", "field"), label = make("label", "", other);
          own = make("input", "input");
          own.id = `${id}-own-${steps.length}`;
          own.autocomplete = "off";
          label.htmlFor = own.id;
          field.append(label, own);
          own.addEventListener("input", ready);
          own.addEventListener("keydown", (event) => { if (event.key === "Enter" && !event.isComposing && !next.disabled) { event.preventDefault(); next.click(); } });
          card.append(field);
        }
        function ready() { if (next) next.disabled = !own?.value.trim() && !holder.querySelector(":checked"); }
        if (several || other) {
          next = press("", "Continue");
          next.disabled = true;
          next.addEventListener("click", () => {
            const words = own?.value.trim(), ticked = several ? all.filter((_, i) => holder.querySelectorAll("input")[i].checked) : [];
            answer(several ? [...ticked.map(({ value }) => value), ...(words ? [words] : [])] : words, "done", [...ticked.map(({ label }) => label), words].filter(Boolean).join(", "));
          });
          row.append(next);
        }
        if (skip) { const none = press("secondary", skip); none.addEventListener("click", () => answer(null, "done", skip)); row.append(none); }
        if (row.children.length) card.append(row);
      }),
      get steps() { return steps.map(({ title, state, item }) => ({ title, state, note: item.querySelector(".agent-note").textContent, detail: item.querySelector("pre")?.textContent })); },
      done({ stay } = {}) {
        if (over) return;
        settle();
        over = { time: lasted(performance.now() - began - asked) };
        end(stay);
      },
      stop() {
        if (over) return;
        live?.();
        settle("stopped");
        over = { stopped: true };
        end(true);
      },
      show(old, { open: stay } = {}) {
        for (const { title, state = "done", note, detail } of old) put(title, state, { note, detail });
        over = {};
        end(stay);
      },
    };
    function end(stay) {
      box.toggleAttribute("data-over", true);
      sum.hidden = !steps.length;
      sums();
      // Someone reading a detail keeps it open. Someone who only answered goes along to the folded line
      const at = document.activeElement, moves = at === list && !stay;
      open(Boolean(stay) || (fold.contains(at) && !moves));
      if (moves && steps.length) sum.focus({ preventScroll: true });
      changed();
    }
    return run;
  };
})();
