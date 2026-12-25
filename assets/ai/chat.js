// Chat with an AI: the answer is written in wet ink that dries as it goes. Load after icons.js, fields.js, sources.js, answer.js, composer.js and agent.js.
//   <section class="chat" aria-label="Ask the tool library">
//     <div class="chat-start"><h4>What do you need to know?</h4><button type="button" data-ask>Which tools are late today?</button></div>
//   </section>
//   data-placeholder and data-note set the words in and under the writing box.
//   data-name="Tool helper" names the AI to screen readers, and data-photo="helper.svg" replaces its drop of ink.
//   data-files="image/*,.pdf" adds a button for files, which can also be dropped or pasted. data-max="10" is the most MB for one,
//     data-count="5" the most files. They arrive as detail.files.
//   data-voice adds a button that writes down what people say; data-voice="ms-MY" sets the language. It uses the browser's own
//     service, which may send the sound to the browser's maker, and stays away where there is none (Firefox). To use yours:
//     box.listen = async ({ signal, words }) => { … words("all that was said so far") … }     signal: people pressed it again
//   data-context="Add a record" adds a button for things from your product, and <div class="composer-options"> in the chat holds your own choices,
//     such as a model. Both are in composer.js, which is the writing box. They arrive as detail.context and detail.options.
//   data-talk turns the send button into "Talk" while the box is empty, if voice.js is there. The event "talk" then has the call (see
//     voice.js), and what was said stays in the chat. data-talk="words" sets the note under it.
// Your code answers. The event "ask" has detail.text, .files, .history [{ from: "you" or "ai", text, files }], .again, .signal (pass it to fetch: Stop aborts it) and:
//   .step("Reading the loan list")        what it is doing. Every step stays, folded into one line once the words come. It gives back
//     .detail("text"), .write("more"), .done("6 loans") and .failed("words"). See agent.js
//   await .allow({ title: "Send 3 reminders?", yes: "Send" })      true or false. Stop rejects it, as it does fetch
//   await .choose({ title: "Which day?", options: ["Friday", "Saturday"] })
//   .write("more words")                  as often as they arrive. The chat sets its own even pace
//   .done({ sources: [{ id, title, href, from, date, quote }], follow: ["What to ask next"] })      both may be left out
//   .failed("words")                      keeps what was written and offers "Try again"
//   rate      detail.good is true, false or null, with detail.question and .answer
//   box.ask("words") asks by itself.  box.show([{ from, text, sources }]) brings back an old chat, with steps: [{ title, note }] if it had any.  box.clear() starts again
// What an answer may hold is in answer.js: **strong**, lists, tables, code, ==the words that matter most==, and [1] or [^id] for a source.
(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)"), EASE = "ease-out";
  const icon = (name) => `<svg class="glyph" aria-hidden="true"><use href="#icon-${name}"/></svg>`;
  const make = (tag, className = "", text = "") => { const one = document.createElement(tag); if (className) one.className = className; one.textContent = text; return one; };
  const press = (className, name, label) => { const one = make("button", className); one.type = "button"; if (name) { one.innerHTML = icon(name); one.setAttribute("aria-label", label); } else one.textContent = label; return one; };
  let faces = 0;

  // The AI's own face: a drop of ink with one wave of the pen in it. data-photo puts your own picture there. People have pale circles, so the two are never mistaken
  function face(box, large) {
    const one = make("span", `avatar chat-ai${large ? " large" : ""}`);
    one.setAttribute("aria-hidden", "true");
    if (box.dataset.photo) { const photo = make("img"); photo.src = box.dataset.photo; photo.alt = ""; one.append(photo); }
    else one.innerHTML = `<i></i><i></i><svg viewBox="2.4 1.4 34.8 34.8"><mask id="chat-wave-${++faces}" maskUnits="userSpaceOnUse" x="0" y="0" width="40" height="40"><path class="chat-pen-way" pathLength="1" d="M7.6 21.4C9.4 13.6 13.6 10.4 15.6 15.6C17.2 20 17.4 27.2 21 24.6C23.8 22.6 23.6 14.4 26.6 15.4C28.8 16.2 28.6 20.6 32.2 18.6"/></mask><path class="chat-wave" mask="url(#chat-wave-${faces})" d="M9.4 21.9Q10.0 19.8 10.3 18.9Q10.6 18.0 10.9 17.3Q11.2 16.6 11.5 16.1Q11.9 15.6 12.2 15.2Q12.5 14.9 12.7 14.8Q12.9 14.6 13.0 14.6Q13.1 14.6 13.2 14.6Q13.3 14.7 13.5 14.9Q13.7 15.1 14.0 15.6Q14.2 16.2 14.4 16.8Q14.6 17.4 14.8 18.1Q15.0 18.8 15.2 19.6Q15.3 20.3 15.5 21.1Q15.7 21.8 15.9 22.5Q16.1 23.2 16.4 23.9Q16.7 24.5 17.1 25.1Q17.5 25.7 18.1 26.1Q18.8 26.5 19.6 26.5Q20.4 26.5 21.1 26.2Q21.9 25.8 22.4 25.3Q23.0 24.7 23.3 24.1Q23.7 23.4 24.0 22.7Q24.3 22.1 24.5 21.4Q24.7 20.7 25.0 20.0Q25.2 19.3 25.3 18.7Q25.5 18.2 25.7 17.7Q25.9 17.2 26.0 17.0Q26.1 16.7 26.1 16.7Q26.1 16.6 26.2 16.6Q26.3 16.5 26.4 16.6Q26.5 16.6 26.7 16.7Q26.9 16.9 27.1 17.1Q27.3 17.3 27.6 17.6Q27.8 17.9 28.0 18.2Q28.3 18.5 28.6 18.8Q28.8 19.1 29.2 19.3Q29.5 19.5 30.0 19.6Q30.4 19.7 30.9 19.6Q31.4 19.5 31.9 19.3L32.4 19.1A0.51 0.51 0 0 0 32.0 18.1Q31.1 18.5 30.8 18.5Q30.5 18.5 30.3 18.5Q30.1 18.4 29.9 18.2Q29.8 18.1 29.6 17.8Q29.5 17.6 29.3 17.3Q29.2 17.0 29.0 16.7Q28.9 16.3 28.7 15.9Q28.5 15.6 28.2 15.2Q27.9 14.9 27.4 14.6Q26.9 14.3 26.2 14.2Q25.5 14.1 24.8 14.5Q24.2 14.8 23.8 15.4Q23.3 15.9 23.0 16.5Q22.7 17.1 22.5 17.8Q22.3 18.4 22.1 19.1Q21.9 19.8 21.7 20.4Q21.5 21.0 21.2 21.6Q21.0 22.1 20.8 22.5Q20.6 22.9 20.3 23.2Q20.1 23.4 19.9 23.5Q19.6 23.7 19.6 23.7Q19.7 23.7 19.6 23.6Q19.6 23.6 19.5 23.4Q19.3 23.1 19.1 22.7Q19.0 22.2 18.8 21.6Q18.6 21.0 18.4 20.3Q18.2 19.6 18.1 18.9Q17.9 18.1 17.7 17.3Q17.5 16.6 17.2 15.8Q17.0 15.0 16.6 14.2Q16.2 13.5 15.6 12.9Q15.1 12.3 14.3 11.9Q13.6 11.6 12.8 11.6Q12.0 11.7 11.3 12.0Q10.6 12.3 10.0 12.9Q9.4 13.4 8.8 14.1Q8.3 14.8 7.8 15.7Q7.3 16.6 6.9 17.6Q6.4 18.6 6.1 19.8L5.8 20.9A1.89 1.89 0 0 0 9.4 21.9Z"/></svg>`;
    return one;
  }

  function set(box) {
    const paper = make("div", "chat-paper"), list = make("ol", "chat-list"), start = box.querySelector(".chat-start"), said = make("p", "visually-hidden"), latest = press("button secondary icon chat-latest", "arrow-down", "Go to the latest");
    paper.tabIndex = 0;
    paper.setAttribute("role", "region");
    paper.setAttribute("aria-label", "Conversation");
    said.setAttribute("role", "status");
    latest.hidden = true;
    if (start) { start.prepend(face(box, true)); paper.append(start); }
    paper.append(list);
    // The writing box is a composer (composer.js). What is set on the chat goes on to it
    const form = make("form", "composer"), talks = box.dataset.talk !== undefined && Boolean(window.inkVoice), options = box.querySelector(".composer-options");
    Object.assign(form.dataset, Object.fromEntries(["files", "max", "count", "voice", "context", "enter", "placeholder"].filter((name) => box.dataset[name] !== undefined).map((name) => [name, box.dataset[name]])), talks ? { talk: "" } : {});
    if (options) form.append(options);
    if (box.listen) form.listen = box.listen;
    box.append(paper, latest, form, said);
    if (box.dataset.note) form.after(make("p", "chat-note", box.dataset.note));
    window.inkComposer(form);
    const input = form.field;
    if (form.dataset.voice !== undefined) Object.defineProperty(box, "listen", { configurable: true, get: () => form.listen, set(how) { form.listen = how; } });

    let turns = [], live = null; // live: the answer being written now
    const letGo = (files) => { for (const file of files) if (file.url) { URL.revokeObjectURL(file.url); delete file.url; } };
    form.addEventListener("resized", () => follow());

    /* ---------- Staying at the end ---------- */

    // It follows the words down, until people scroll up to read
    let stuck = true;
    const low = () => paper.scrollHeight - paper.scrollTop - paper.clientHeight < 32;
    const follow = () => { if (stuck) paper.scrollTop = paper.scrollHeight; latest.hidden = low(); };
    let was = 0;
    paper.addEventListener("scroll", () => { if (low()) stuck = true; else if (paper.scrollTop < was - 1) stuck = false; was = paper.scrollTop; latest.hidden = low(); }, { passive: true });
    latest.addEventListener("click", () => { stuck = true; paper.scrollTo({ top: paper.scrollHeight, behavior: calm.matches ? "auto" : "smooth" }); input.focus({ preventScroll: true }); });
    new ResizeObserver(follow).observe(paper);
    new ResizeObserver(() => box.style.setProperty("--write", `${box.clientHeight - form.offsetTop}px`)).observe(form); // the button to the latest stays above it

    /* ---------- An answer from beginning to end ---------- */

    function answer(turn, again) {
      Object.assign(turn, { over: null, follow: null, good: null });
      turn.item.replaceChildren(turn.face);
      turn.words = make("div", "chat-words");
      turn.answer = window.inkAnswer(turn.words, { changed: follow });
      const waiting = make("p", "chat-doing", "Thinking"), doing = make("div");
      doing.setAttribute("role", "group");
      doing.setAttribute("aria-label", "What it did");
      doing.hidden = true;
      turn.item.append(waiting, doing, turn.words);
      const work = (turn.work = window.inkAgent(doing, { say: (words) => { said.textContent = words; }, changed: () => { turn.item.toggleAttribute("data-asking", doing.hasAttribute("data-asking")); follow(); } }));
      const begin = () => { waiting.remove(); doing.hidden = false; };
      turn.item.setAttribute("aria-busy", "true");
      for (const row of list.querySelectorAll(".chat-follow, [data-again]")) row.remove(); // they belong to the last answer only
      live = turn;
      form.busy = true;
      said.textContent = "Writing an answer.";
      const stop = (turn.stop = new AbortController());
      const mine = (act) => (...given) => { if (turn.stop === stop && !turn.over) act(...given); };
      const detail = {
        text: turn.question, files: turn.files, context: turn.context, options: turn.options ?? form.options, again: Boolean(again), signal: stop.signal,
        history: turns.slice(0, turns.indexOf(turn)).flatMap((one) => [{ from: "you", text: one.question, files: one.files }, { from: "ai", text: one.answer.text }]),
        step: (words, options) => { if (turn.stop === stop && !turn.over) begin(); return work.step(words, options); },
        allow: (question) => { if (turn.stop === stop && !turn.over) begin(); return work.allow(question); },
        choose: (question) => { if (turn.stop === stop && !turn.over) begin(); return work.choose(question); },
        write: mine((words) => { if (!words) return; waiting.remove(); if (!turn.answer.text) work.done(); turn.answer.write(words); }),
        done: mine(({ sources, follow } = {}) => { waiting.remove(); work.done(); Object.assign(turn, turn.answer.text.trim() ? { over: "done", follow } : { over: "failed", message: "There was no answer." }); turn.answer.done({ sources }).then(() => finish(turn, stop)); }),
        failed: mine((message = "The answer did not arrive. Check your connection.") => { waiting.remove(); work.stop(); Object.assign(turn, { over: "failed", message }); turn.answer.done({ cut: true }).then(() => finish(turn, stop)); }),
      };
      follow();
      box.dispatchEvent(new CustomEvent("ask", { detail }));
    }
    function halt() {
      if (!live) return;
      const turn = live;
      turn.over = "stopped";
      turn.item.querySelector(".chat-doing")?.remove();
      turn.stop.abort();
      turn.work.stop();
      turn.answer.stop().then(() => finish(turn, turn.stop));
    }
    // stop belongs to one try. After "Try again" or clear() an earlier one has nothing left to finish
    function finish(turn, stop, quiet) {
      const { item, over, message } = turn;
      if (turn.stop !== stop || !item.isConnected) return;
      item.removeAttribute("aria-busy");
      if (over === "failed") { const words = make("p", "error", message); words.setAttribute("role", "alert"); item.append(words); }
      if (over === "stopped") item.append(make("p", "quiet chat-stopped", "You stopped this answer."));
      if (turn.answer.cites.list.length) item.append(turn.answer.cites.rows());
      tools(turn);
      if (live === turn) { live = null; form.busy = false; }
      if (!quiet) {
        const { plain } = turn.answer;
        said.textContent = over === "failed" ? "" : over === "stopped" ? "Stopped." : plain.length > 700 ? `The answer is ready, ${plain.split(/\s+/).length} words.` : plain;
        if (!calm.matches) for (const part of item.querySelectorAll(".sources > li, .chat-tools, .chat-follow > *")) part.animate([{ opacity: 0, translate: "0 6px" }, { opacity: 1, translate: "0 0" }], { duration: 260, delay: [...part.parentElement.children].indexOf(part) * 50, fill: "backwards", easing: EASE });
      }
      follow();
    }
    function tools(turn) {
      const row = make("div", "chat-tools"), last = turn === turns.at(-1);
      if (turn.answer.text) { const copy = press("button light icon", "copy", "Copy the answer"); copy.addEventListener("click", () => window.inkAnswer.copy(copy, turn.answer.plain, (words) => { said.textContent = words; })); row.append(copy); }
      if (turn.over === "done") for (const [good, name, label] of [[true, "thumbs-up", "Good answer"], [false, "thumbs-down", "Bad answer"]]) {
        const thumb = press("button light icon", name, label);
        thumb.setAttribute("aria-pressed", "false");
        thumb.dataset.good = good;
        thumb.addEventListener("click", () => {
          turn.good = turn.good === good ? null : good;
          for (const one of row.querySelectorAll("[data-good]")) one.setAttribute("aria-pressed", String(one.dataset.good === String(turn.good)));
          box.dispatchEvent(new CustomEvent("rate", { detail: { good: turn.good, question: turn.question, answer: turn.answer.text } }));
        });
        row.append(thumb);
      }
      if (last) { const again = turn.over === "done" ? press("button light icon", "refresh", "Try again") : press("button secondary", "", "Try again"); again.dataset.again = ""; again.addEventListener("click", () => { stuck = true; answer(turn, true); input.focus({ preventScroll: true }); }); row.append(again); }
      turn.item.append(row);
      if (last && turn.follow?.length) { const more = make("div", "chat-follow"); for (const words of turn.follow) { const one = press("button secondary", "", words); one.dataset.ask = ""; more.append(one); } turn.item.append(more); }
    }

    /* ---------- Asking ---------- */

    function question(text, sent = [], context = []) {
      const item = make("li", "chat-question"), words = make("p", "", text);
      item.append(make("span", "visually-hidden", "You asked:"));
      if (sent.length || context.length) { const row = make("ul", "composer-items"); row.setAttribute("aria-label", "Sent with it"); row.append(...[...context, ...sent].map((thing) => form.chip(thing))); item.append(row); }
      if (text) item.append(words);
      const turn = { question: text, files: sent, context, item: make("li", "chat-answer"), face: face(box) };
      turn.item.append(turn.face);
      turn.item.setAttribute("aria-label", box.dataset.name ? `Answer from ${box.dataset.name}` : "Answer");
      list.append(item, turn.item);
      turns.push(turn);
      if (start) start.hidden = true;
      return { turn, words };
    }
    function ask(text, from, { files = [], context = [], options } = {}) {
      text = text.trim();
      if ((!text && !files.length) || live) return;
      form.quiet();
      form.problem("");
      const { turn, words } = question(text, files, context);
      turn.options = options;
      stuck = true;
      answer(turn);
      // The words go from where they were typed to where they stay
      if (from && text && !calm.matches) { const to = words.getBoundingClientRect(); words.animate([{ translate: `${from.left - to.left}px ${from.top - to.top}px`, backgroundColor: "transparent" }, { translate: "0 0" }], { duration: 340, easing: "cubic-bezier(0.3, 0.9, 0.3, 1)" }); }
    }
    form.addEventListener("send", (event) => {
      event.preventDefault(); // its answer is written here, so the chat says when it is over
      event.stopPropagation();
      ask(event.detail.text, event.detail.from, event.detail);
    });
    form.addEventListener("stop", (event) => { event.stopPropagation(); halt(); });
    form.addEventListener("call", () => talk());
    // Talking takes the place of the paper. Afterwards the words are in the chat like any others
    function talk() {
      const room = make("div", "voice chat-talk");
      room.setAttribute("role", "group");
      room.setAttribute("aria-label", "Talking");
      Object.assign(room.dataset, { name: box.dataset.name ?? "The AI", note: box.dataset.talk || "Answers can be wrong. Check them before you act." });
      box.append(room);
      window.inkVoice(room);
      for (const part of [paper, form]) part.inert = true;
      const back = () => { for (const part of [paper, form]) part.inert = false; room.remove(); stuck = true; follow(); input.focus({ preventScroll: true }); };
      const leave = press("button light icon voice-leave", "close", "Back to the chat");
      leave.addEventListener("click", () => { room.end(); if (room.isConnected) back(); });
      room.prepend(leave);
      room.addEventListener("talkend", ({ detail }) => { bring(detail.words); if (!detail.failed) back(); });
      room.start();
    }
    box.addEventListener("click", (event) => { const one = event.target.closest("[data-ask]"); if (!one) return; const from = one.getBoundingClientRect(); ask(one.textContent, from); input.focus({ preventScroll: true }); });

    box.ask = (text, files) => ask(text, null, { files: [...(files ?? [])] });
    box.clear = () => { if (live) { live.stop.abort(); live.work.stop(); live = null; form.busy = false; } for (const one of turns) letGo(one.files); turns = []; form.quiet(); list.replaceChildren(); if (start) start.hidden = false; said.textContent = ""; };
    box.show = (old) => {
      box.clear();
      bring(old);
    };
    function bring(old) {
      if (!old.length) return;
      for (const row of list.querySelectorAll(".chat-follow, [data-again]")) row.remove();
      let turn = null;
      const pairs = [];
      for (const { from, text, sources, steps } of old) { if (from === "you") { ({ turn } = question(text)); turn.words = make("div", "chat-words"); turn.item.append(turn.words); turn.answer = window.inkAnswer(turn.words); turn.over = "done"; pairs.push(turn); } else if (turn) { turn.answer.show(text, { sources }); if (steps?.length) { const doing = make("div"); doing.setAttribute("role", "group"); doing.setAttribute("aria-label", "What it did"); turn.words.before(doing); window.inkAgent(doing, { say: () => {} }).show(steps); } } }
      for (const one of pairs) finish(one, one.stop, true);
      stuck = true;
      follow();
    }
  }
  window.inkReady(".chat", set);
})();
