// AI chat: the answer is written in wet ink that dries as it goes. Load after icons.js and fields.js.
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
// Your code answers. The event "ask" has detail.text, .files, .history [{ from: "you" or "ai", text, files }], .again, .signal (pass it to fetch: Stop aborts it) and:
//   .step("Reading the loan list")        what it is doing, until the first words come
//   .write("more words")                  as often as they arrive. The chat sets its own even pace
//   .done({ sources: [{ title, href, note }], follow: ["What to ask next"] })      both may be left out
//   .failed("words")                      keeps what was written and offers "Try again"
//   rate      detail.good is true, false or null, with detail.question and .answer
//   box.ask("words") asks by itself.  box.show([{ from, text, sources }]) brings back an old chat.  box.clear() starts again
// Answers may use **strong**, `code`, ==the words that matter most==, [1] for a source, [links](https://…), lists, headings, tables and
// ``` code blocks. Everything goes in as text, never as HTML.
(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)"), DRY = 900;
  const icon = (name) => `<svg class="glyph" aria-hidden="true"><use href="#icon-${name}"/></svg>`;
  const make = (tag, className = "", text = "") => { const one = document.createElement(tag); if (className) one.className = className; one.textContent = text; return one; };
  const press = (className, name, label) => { const one = make("button", className); one.type = "button"; if (name) { one.innerHTML = icon(name); one.setAttribute("aria-label", label); } else one.textContent = label; return one; };
  // Only real addresses: an answer must never be able to run something
  const safe = (href) => { try { const url = new URL(href, location.href); return ["http:", "https:", "mailto:"].includes(url.protocol) ? url.href : null; } catch { return null; } };
  const EAST = "[\\u3040-\\u30ff\\u3400-\\u9fff\\uac00-\\ud7af]"; // written without spaces, so every sign counts as a word
  const WORDS = new RegExp(`(\\s+|${EAST})`), GAP = new RegExp(`\\s|${EAST}`);
  const size = (bytes) => (bytes < 1e6 ? `${Math.max(1, Math.round(bytes / 1000))} KB` : `${(bytes / 1e6).toFixed(1)} MB`);
  let count = 0;

  // The AI's own face: a drop of ink with one pen line in it. People have pale circles, so the two are never mistaken
  function face(box, large) {
    const one = make("span", `avatar chat-ai${large ? " large" : ""}`);
    one.setAttribute("aria-hidden", "true");
    if (box.dataset.photo) { const photo = make("img"); photo.src = box.dataset.photo; photo.alt = ""; one.append(photo); }
    else one.innerHTML = '<i></i><i></i><svg viewBox="0 0 24 24"><path pathLength="1" d="M4.6 14.9c3.7.3 9.3-2.1 9.3-6 0-1.6-.9-2.6-2.2-2.6-2 0-3.2 2.5-3.2 5.4 0 3.5 1.6 5.6 4.1 5.6 2.5 0 4.7-1.5 6.6-4.1"/></svg>';
    return one;
  }

  // The browser's own service for turning speech into words, in the shape of box.listen
  const Ears = window.SpeechRecognition ?? window.webkitSpeechRecognition;
  const browserListens = (lang) => ({ signal, words }) => new Promise((done, stopped) => {
    const ears = new Ears();
    ears.lang = lang;
    ears.interimResults = true;
    ears.continuous = !matchMedia("(pointer: coarse)").matches; // phones repeat themselves when this is on
    ears.onresult = ({ results }) => words([...results].map((one) => one[0].transcript.trim()).join(" "));
    ears.onerror = ({ error }) => stopped(new Error({ "not-allowed": "The microphone is blocked. Allow it for this site in your browser, then try again.", "service-not-allowed": "The microphone is blocked. Allow it for this site in your browser, then try again.", "no-speech": "Nothing was heard. Try again, a little closer.", "audio-capture": "No microphone was found.", aborted: "" }[error] ?? "Your words could not be written down. Type them instead."));
    ears.onend = done;
    signal.addEventListener("abort", () => ears.stop());
    ears.start();
  });

  /* ---------- From plain words to a page ---------- */

  // What is not finished yet is closed for now, so no stars or brackets flash by
  function closed(text) {
    text = text.replace(/\[[^\]\n]*(\]\([^)\n]*)?$/, "").replace(/(^|[^*])\*$/, "$1").replace(/(^|[^=])=$/, "$1");
    for (const mark of ["**", "==", "`"]) if (text.split(mark).length % 2 === 0) text = text.endsWith(mark) ? text.slice(0, -mark.length) : text + mark;
    return text;
  }
  function blocks(text) {
    const found = [];
    let now = null;
    const put = (type, line) => { if (now?.type === type) now.lines.push(line); else found.push((now = { type, lines: [line] })); };
    for (const line of text.split("\n")) {
      if (now?.type === "code") { if (/^\s*```/.test(line)) now = null; else now.lines.push(line); continue; }
      const code = line.match(/^\s*```\s*(\S*)/);
      if (code) { found.push((now = { type: "code", lang: code[1], lines: [] })); continue; }
      if (!line.trim()) { if (now?.type === "p") now = null; continue; }
      const head = line.match(/^#{1,6}\s+(.*)/), dash = line.match(/^\s*[-*•]\s+(.*)/), number = line.match(/^\s*(\d+)[.)]\s+(.*)/);
      if (head) { put("h", head[1]); now = null; }
      else if (dash) put("ul", dash[1]);
      else if (number) { if (now?.type !== "ol") { put("ol", number[2]); now.start = number[1]; } else put("ol", number[2]); }
      else if (/^\s*\|.*\|?\s*$/.test(line)) put("table", line);
      else if (/^\s{2,}\S/.test(line) && (now?.type === "ul" || now?.type === "ol")) now.lines[now.lines.length - 1] += ` ${line.trim()}`;
      else put("p", line);
    }
    return found;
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
    const form = make("form", "chat-write"), field = make("div", "field"), label = make("label", "visually-hidden", "Your question"), input = make("textarea", "input"), send = make("button", "button icon"), problem = make("p", "error chat-problem");
    problem.setAttribute("role", "alert");
    form.noValidate = true;
    input.rows = 1;
    input.id = label.htmlFor = `chat-${++count}`;
    input.placeholder = box.dataset.placeholder ?? "Ask a question";
    input.setAttribute("enterkeyhint", "send");
    field.append(label, input);
    form.append(field, send);
    box.append(paper, latest, problem, form, said);
    if (box.dataset.note) form.after(make("p", "chat-note", box.dataset.note));

    let turns = [], live = null; // live: the answer being written now

    const button = () => {
      send.type = live ? "button" : "submit";
      send.innerHTML = icon(live ? "stop" : "send");
      send.setAttribute("aria-label", live ? "Stop" : "Send");
    };

    /* ---------- Files ---------- */

    // One file, as a picture or an icon with its name. The picture's address is given back when it is no longer shown
    function chip(file, remove) {
      const one = make("li", "chat-file"), name = make("span", "", file.name);
      if (file.type.startsWith("image/")) { const picture = make("img"); picture.alt = ""; picture.src = file.url ??= URL.createObjectURL(file); picture.addEventListener("error", () => picture.replaceWith(make("span", "chat-file-none"))); one.append(picture); }
      else one.insertAdjacentHTML("beforeend", icon("file"));
      one.append(name, make("small", "", size(file.size)));
      if (remove) { const off = press("button light icon", "close", `Remove ${file.name}`); off.addEventListener("click", remove); one.append(off); }
      return one;
    }
    const letGo = (files) => { for (const file of files) if (file.url) { URL.revokeObjectURL(file.url); delete file.url; } };
    let files = [];
    const tray = make("ul", "chat-files");
    tray.setAttribute("aria-label", "Files to send");
    tray.hidden = true;
    form.prepend(tray);
    const lay = () => {
      tray.hidden = !files.length;
      tray.replaceChildren(...files.map((file, i) => chip(file, () => { letGo([file]); files = files.filter((one) => one !== file); problem.textContent = ""; lay(); (tray.children[Math.min(i, files.length - 1)]?.querySelector("button") ?? input).focus(); })));
      follow();
    };
    if (box.dataset.files !== undefined) {
      const wanted = box.dataset.files.toLowerCase().split(",").map((one) => one.trim()).filter(Boolean), most = Number(box.dataset.max) || 10, many = Number(box.dataset.count) || 5;
      const fits = ({ name, type }) => !wanted.length || wanted.some((one) => (one.startsWith(".") ? name.toLowerCase().endsWith(one) : one.endsWith("/*") ? type.startsWith(one.slice(0, -1)) : type === one));
      const add = (list) => {
        const no = [];
        let added = 0;
        for (const file of list) {
          if (files.some((one) => one.name === file.name && one.size === file.size && one.lastModified === file.lastModified)) continue;
          if (!fits(file)) no.push(`${file.name} is a kind of file that cannot be sent here.`);
          else if (!file.size) no.push(`${file.name} is empty.`);
          else if (file.size > most * 1e6) no.push(`${file.name} is ${size(file.size)}. The limit is ${most} MB.`);
          else if (files.length >= many) { no.push(`Only ${many} files at a time.`); break; }
          else { files.push(file); added++; }
        }
        problem.textContent = no.length > 2 ? `${no.length} files cannot be sent. ${no[0]}` : no.join(" ");
        if (added) { lay(); said.textContent = added === 1 ? `${files.at(-1).name} added.` : `${added} files added.`; }
      };
      const attach = press("button light icon", "attach", "Add files"), picker = make("input");
      Object.assign(picker, { type: "file", multiple: many > 1, accept: wanted.join(","), hidden: true });
      attach.addEventListener("click", () => picker.click());
      picker.addEventListener("change", () => { add(picker.files); picker.value = ""; input.focus({ preventScroll: true }); });
      field.before(attach, picker);
      input.addEventListener("paste", (event) => { if (event.clipboardData?.files.length) { event.preventDefault(); add(event.clipboardData.files); } });
      // Anywhere on the chat will do for a drop
      const carries = (event) => event.dataTransfer?.types.includes("Files");
      box.addEventListener("dragover", (event) => { if (carries(event)) { event.preventDefault(); event.dataTransfer.dropEffect = "copy"; box.dataset.over = ""; } });
      box.addEventListener("dragleave", (event) => { if (!box.contains(event.relatedTarget)) delete box.dataset.over; });
      box.addEventListener("drop", (event) => { delete box.dataset.over; if (!carries(event)) return; event.preventDefault(); add(event.dataTransfer.files); input.focus({ preventScroll: true }); });
    }

    /* ---------- Voice ---------- */

    let hearing = null; // the listening that is going on now
    const quiet = () => { hearing?.end.abort(); hearing = null; }; // what still arrives after this is not written
    if (box.dataset.voice !== undefined) {
      const mic = press("button light icon chat-mic", "microphone", "Speak");
      let listen = box.listen ?? (Ears ? browserListens(box.dataset.voice || box.closest("[lang]")?.lang || navigator.language) : null);
      Object.defineProperty(box, "listen", { get: () => listen, set(how) { listen = how; mic.hidden = !how; } });
      mic.hidden = !listen;
      mic.setAttribute("aria-pressed", "false");
      field.after(mic);
      const write = (text) => { input.value = text; input.dispatchEvent(new Event("input", { bubbles: true })); input.scrollTop = input.scrollHeight; };
      mic.addEventListener("click", async () => {
        if (hearing) return hearing.end.abort(); // the last words may still come
        const mine = (hearing = { end: new AbortController() }), before = input.value.trimEnd(), hint = input.placeholder;
        problem.textContent = "";
        mic.setAttribute("aria-pressed", "true");
        input.placeholder = "Listening";
        said.textContent = "Listening.";
        try {
          await listen({ signal: mine.end.signal, words: (text) => {
            if (hearing !== mine) return;
            write(`${before}${before && text ? " " : ""}${text}`);
            if (!calm.matches) mic.animate([{ scale: 1 }, { scale: 1.12 }, { scale: 1 }], { duration: 260, easing: "ease-out" });
          } });
        } catch (error) { if (hearing === mine && !mine.end.signal.aborted) problem.textContent = error.message; }
        if (hearing === mine) { hearing = null; said.textContent = "Stopped listening."; input.focus({ preventScroll: true }); }
        if (!hearing) { mic.setAttribute("aria-pressed", "false"); input.placeholder = hint; }
      });
      // Typing takes over from speaking
      input.addEventListener("beforeinput", quiet);
    }

    /* ---------- Staying at the end ---------- */

    // It follows the words down, until people scroll up to read
    let stuck = true;
    const low = () => paper.scrollHeight - paper.scrollTop - paper.clientHeight < 32;
    const follow = () => { if (stuck) paper.scrollTop = paper.scrollHeight; latest.hidden = low(); };
    let was = 0;
    paper.addEventListener("scroll", () => { if (low()) stuck = true; else if (paper.scrollTop < was - 1) stuck = false; was = paper.scrollTop; latest.hidden = low(); }, { passive: true });
    latest.addEventListener("click", () => { stuck = true; paper.scrollTo({ top: paper.scrollHeight, behavior: calm.matches ? "auto" : "smooth" }); input.focus({ preventScroll: true }); });
    new ResizeObserver(follow).observe(paper);

    /* ---------- Writing the answer ---------- */

    // One line of words. born remembers when each word was written, so a word that is drawn again goes on drying where it was
    function line(text, turn, born, final) {
      const part = document.createDocumentFragment();
      const words = (host, text) => {
        for (const word of text.split(WORDS)) {
          if (!word) continue;
          const age = born && word.trim() ? performance.now() - (born[born.n] ??= performance.now()) : DRY;
          if (born && word.trim()) born.n++;
          if (age >= DRY || calm.matches) host.append(word);
          else { const wet = make("span", "chat-wet", word); wet.style.animationDelay = `${-Math.round(age)}ms`; host.append(wet); }
        }
      };
      for (const bit of text.split(/(\*\*.+?\*\*|`[^`]+`|==.+?==|\[\d+\](?!\()|\[[^\]]+\]\([^)\s]+\))/)) {
        const link = bit.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/), cite = bit.match(/^\[(\d+)\]$/);
        let host = part;
        if (/^\*\*.+\*\*$/.test(bit)) { host = make("strong"); words(host, bit.slice(2, -2)); }
        else if (/^`.+`$/.test(bit)) { host = make("code"); words(host, bit.slice(1, -1)); }
        else if (/^==.+==$/.test(bit)) {
          // The pen comes back for the words that matter once everything is written
          if (final) { host = make("mark", "mark"); const inside = make("span", "mark-words", bit.slice(2, -2)); host.append(inside); if (final === "now" && !calm.matches) { host.classList.add("inking"); host.style.setProperty("--wait", "200ms"); host.addEventListener("animationend", () => host.classList.remove("inking"), { once: true }); } }
          else words(part, bit.slice(2, -2));
        } else if (link && safe(link[2])) { host = make("a"); host.href = safe(link[2]); outside(host); words(host, link[1]); }
        else if (cite) {
          const source = turn.sources?.[cite[1] - 1], href = source && safe(source.href);
          host = make(href ? "a" : "span", "chat-cite", cite[1]);
          if (source) { host.setAttribute("aria-label", `Source ${cite[1]}: ${source.title}`); host.dataset.tip = source.title; host.dataset.noLine = ""; }
          if (href) { host.href = href; outside(host); } else if (source) { host.tabIndex = 0; host.setAttribute("role", "note"); }
        } else words(part, link ? link[1] : bit);
        if (host !== part) part.append(host);
      }
      return part;
    }
    // An address on another site opens beside the chat, so nothing is lost
    function outside(link) { if (new URL(link.href).origin !== location.origin) { link.target = "_blank"; link.rel = "noopener noreferrer"; } }

    function page(turn, { type, lines, lang, start }, born, final) {
      const fill = (tag, text) => { const one = make(tag); one.append(line(text, turn, born, final)); return one; };
      if (type === "code") {
        const box = make("div", "chat-code"), pre = make("pre"), copy = press("button secondary icon", "copy", "Copy the code");
        pre.tabIndex = 0;
        pre.append(make("code", "", lines.join("\n")));
        copy.addEventListener("click", () => copied(copy, lines.join("\n")));
        box.append(pre, copy);
        if (lang) box.prepend(make("span", "chat-lang", lang));
        return box;
      }
      if (type === "table") {
        const rows = lines.map((one) => one.trim().replace(/^\||\|$/g, "").split("|").map((cell) => cell.trim())).filter((cells) => !cells.every((cell) => /^:?-*:?$/.test(cell)));
        const wrap = make("div", "chat-table"), table = make("table"), head = make("thead"), body = make("tbody");
        rows.forEach((cells, i) => { const row = make("tr"); for (const cell of cells) row.append(fill(i ? "td" : "th", cell)); (i ? body : head).append(row); });
        wrap.tabIndex = 0;
        table.append(head, body);
        wrap.append(table);
        return wrap;
      }
      if (type === "ul" || type === "ol") { const one = make(type); if (start) one.start = start; one.append(...lines.map((text) => fill("li", text))); return one; }
      return type === "h" ? fill("h5", lines[0]) : fill("p", lines.join("\n"));
    }
    // Only the blocks that changed are drawn again
    function draw(turn, final) {
      const parts = blocks(final ? turn.text : turn.text.slice(0, turn.shown)), now = performance.now(), open = parts.at(-1);
      if (!final && open && open.type !== "code") open.lines.push(closed(open.lines.pop()));
      turn.drawn ??= [];
      turn.pen?.remove();
      parts.forEach((part, i) => {
        const key = JSON.stringify(part), old = turn.drawn[i];
        const damp = old?.born.some((at) => now - at < DRY + 200);
        if (old?.key === key && !damp && !final) return;
        const born = old?.born ?? [];
        born.n = 0;
        const node = page(turn, part, born, final);
        if (old) old.node.replaceWith(node); else turn.words.append(node);
        turn.drawn[i] = { key, node, born };
      });
      for (const extra of turn.drawn.splice(parts.length)) extra.node.remove();
      if (!final && turn.pen) { const last = turn.drawn.at(-1)?.node; let host = last?.matches("ul, ol") ? last.lastElementChild : last?.matches(".chat-code, .chat-table") ? null : last; if (host) host.append(turn.pen); }
    }

    function write(turn) {
      clearTimeout(turn.timer);
      const left = turn.text.length - turn.shown;
      if (left > 0) {
        if (calm.matches || document.hidden) turn.shown = turn.text.length;
        else {
          // Faster when a lot is waiting, and always up to the end of a word
          let to = turn.shown + Math.max(3, Math.ceil(left * 0.09));
          while (to < turn.text.length && !GAP.test(turn.text[to])) to++;
          if (to >= turn.text.length && !turn.over) { to = turn.text.length; while (to > turn.shown && !GAP.test(turn.text[to - 1])) to--; }
          turn.shown = Math.max(turn.shown, Math.min(to, turn.text.length));
        }
        draw(turn);
        follow();
      }
      if (turn.over && turn.shown >= turn.text.length) { turn.timer = setTimeout(() => finish(turn), calm.matches || !turn.text ? 0 : 260); return; }
      if (turn.shown < turn.text.length) turn.timer = setTimeout(() => write(turn), 45);
    }

    /* ---------- An answer from beginning to end ---------- */

    function answer(turn, again) {
      Object.assign(turn, { text: "", shown: 0, over: null, drawn: null, sources: null, follow: null, good: null });
      turn.item.replaceChildren(turn.face);
      turn.words = make("div", "chat-words");
      turn.pen = make("span", "chat-pen");
      turn.pen.setAttribute("aria-hidden", "true");
      const waiting = make("p", "chat-doing", "Thinking");
      turn.item.append(waiting, turn.words);
      turn.item.setAttribute("aria-busy", "true");
      for (const row of list.querySelectorAll(".chat-follow, [data-again]")) row.remove(); // they belong to the last answer only
      live = turn;
      button();
      said.textContent = "Writing an answer.";
      const stop = (turn.stop = new AbortController());
      const mine = (act) => (...given) => { if (turn.stop === stop && !turn.over) act(...given); };
      const detail = {
        text: turn.question, files: turn.files, again: Boolean(again), signal: stop.signal,
        history: turns.slice(0, turns.indexOf(turn)).flatMap((one) => [{ from: "you", text: one.question, files: one.files }, { from: "ai", text: one.text }]),
        step: mine((words) => { if (waiting.isConnected) { waiting.textContent = words; said.textContent = words; follow(); } }),
        write: mine((words) => { if (!words) return; waiting.remove(); turn.text += words; if (turn.text.length - turn.shown === words.length || !turn.shown) write(turn); }),
        done: mine(({ sources, follow } = {}) => { waiting.remove(); Object.assign(turn, turn.text.trim() ? { over: "done", sources, follow } : { over: "failed", message: "There was no answer." }); write(turn); }),
        failed: mine((message = "The answer did not arrive. Check your connection.") => { waiting.remove(); Object.assign(turn, { over: "failed", message }); write(turn); }),
      };
      follow();
      box.dispatchEvent(new CustomEvent("ask", { detail }));
    }
    function halt() {
      if (!live) return;
      const turn = live;
      turn.text = turn.text.slice(0, turn.shown).trimEnd();
      turn.over = "stopped";
      turn.item.querySelector(".chat-doing")?.remove();
      turn.stop.abort();
      write(turn);
    }
    function finish(turn, quiet) {
      const { item, over, sources, message } = turn;
      draw(turn, quiet ? "still" : "now");
      turn.pen = null;
      item.removeAttribute("aria-busy");
      if (over === "failed") { const words = make("p", "error", message); words.setAttribute("role", "alert"); item.append(words); }
      if (over === "stopped") item.append(make("p", "quiet chat-stopped", "You stopped this answer."));
      if (sources?.length) {
        const row = make("ol", "chat-sources");
        row.setAttribute("aria-label", "Sources");
        sources.forEach(({ title, href, note }, i) => {
          const one = make("li"), to = href && safe(href), name = make(to ? "a" : "span", "", title);
          if (to) { name.href = to; name.dataset.noLine = ""; outside(name); }
          const number = make("span", "chat-cite", String(i + 1));
          number.setAttribute("aria-hidden", "true");
          one.append(number, name);
          if (note) one.append(make("small", "", note));
          row.append(one);
        });
        item.append(row);
      }
      tools(turn);
      if (live === turn) { live = null; button(); }
      if (!quiet) {
        const plain = turn.words.innerText.trim();
        said.textContent = over === "failed" ? "" : over === "stopped" ? "Stopped." : plain.length > 700 ? `The answer is ready, ${plain.split(/\s+/).length} words.` : plain;
        if (!calm.matches) for (const part of item.querySelectorAll(".chat-sources > li, .chat-tools, .chat-follow > *")) part.animate([{ opacity: 0, translate: "0 6px" }, { opacity: 1, translate: "0 0" }], { duration: 260, delay: [...part.parentElement.children].indexOf(part) * 50, fill: "backwards", easing: "ease-out" });
      }
      follow();
    }
    async function copied(button, text) {
      try { await navigator.clipboard.writeText(text); } catch { said.textContent = "Copying is blocked here."; window.notify?.("Copying is blocked here. Select the words instead."); return; }
      const name = button.getAttribute("aria-label");
      button.innerHTML = icon("check");
      button.setAttribute("aria-label", "Copied");
      said.textContent = "Copied.";
      setTimeout(() => { button.innerHTML = icon("copy"); button.setAttribute("aria-label", name); }, 1600);
    }
    function tools(turn) {
      const row = make("div", "chat-tools"), last = turn === turns.at(-1);
      if (turn.text) { const copy = press("button light icon", "copy", "Copy the answer"); copy.addEventListener("click", () => copied(copy, turn.words.innerText.trim())); row.append(copy); }
      if (turn.over === "done") for (const [good, name, label] of [[true, "thumbs-up", "Good answer"], [false, "thumbs-down", "Bad answer"]]) {
        const thumb = press("button light icon", name, label);
        thumb.setAttribute("aria-pressed", "false");
        thumb.dataset.good = good;
        thumb.addEventListener("click", () => {
          turn.good = turn.good === good ? null : good;
          for (const one of row.querySelectorAll("[data-good]")) one.setAttribute("aria-pressed", String(one.dataset.good === String(turn.good)));
          box.dispatchEvent(new CustomEvent("rate", { detail: { good: turn.good, question: turn.question, answer: turn.text } }));
        });
        row.append(thumb);
      }
      if (last) { const again = turn.over === "done" ? press("button light icon", "refresh", "Try again") : press("button secondary", "", "Try again"); again.dataset.again = ""; again.addEventListener("click", () => { stuck = true; answer(turn, true); input.focus({ preventScroll: true }); }); row.append(again); }
      turn.item.append(row);
      if (last && turn.follow?.length) { const more = make("div", "chat-follow"); for (const words of turn.follow) { const one = press("button secondary", "", words); one.dataset.ask = ""; more.append(one); } turn.item.append(more); }
    }

    /* ---------- Asking ---------- */

    function question(text, sent = []) {
      const item = make("li", "chat-question"), words = make("p", "", text);
      item.append(make("span", "visually-hidden", "You asked:"));
      if (sent.length) { const row = make("ul", "chat-files"); row.setAttribute("aria-label", "Files"); row.append(...sent.map((file) => chip(file))); item.append(row); }
      if (text) item.append(words);
      const turn = { question: text, files: sent, item: make("li", "chat-answer"), face: face(box) };
      turn.item.append(turn.face);
      turn.item.setAttribute("aria-label", box.dataset.name ? `Answer from ${box.dataset.name}` : "Answer");
      list.append(item, turn.item);
      turns.push(turn);
      if (start) start.hidden = true;
      return { turn, words };
    }
    function ask(text, from, sent = []) {
      text = text.trim();
      if ((!text && !sent.length) || live) return;
      quiet();
      problem.textContent = "";
      const { turn, words } = question(text, sent);
      stuck = true;
      answer(turn);
      // The words go from where they were typed to where they stay
      if (from && text && !calm.matches) { const to = words.getBoundingClientRect(); words.animate([{ translate: `${from.left - to.left}px ${from.top - to.top}px`, backgroundColor: "transparent" }, { translate: "0 0" }], { duration: 340, easing: "cubic-bezier(0.3, 0.9, 0.3, 1)" }); }
    }
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (live || (!input.value.trim() && !files.length)) return input.focus();
      const text = input.value, from = input.getBoundingClientRect(), sent = files;
      quiet();
      files = [];
      lay();
      input.value = "";
      input.dispatchEvent(new Event("input", { bubbles: true }));
      ask(text, from, sent);
      input.focus({ preventScroll: true });
    });
    send.addEventListener("click", () => { if (live) { halt(); input.focus({ preventScroll: true }); } });
    input.addEventListener("keydown", (event) => {
      // On a touch keyboard, Enter is the only way to a new line
      if (event.key === "Enter" && !event.shiftKey && !event.isComposing && !matchMedia("(pointer: coarse)").matches) { event.preventDefault(); if (!live) form.requestSubmit(); }
      if (event.key === "Escape" && hearing) { event.preventDefault(); hearing.end.abort(); }
      else if (event.key === "Escape" && live) { event.preventDefault(); halt(); }
      if (event.key === "ArrowUp" && !input.value && turns.length) { event.preventDefault(); input.value = turns.at(-1).question; input.dispatchEvent(new Event("input", { bubbles: true })); }
    });
    box.addEventListener("click", (event) => { const one = event.target.closest("[data-ask]"); if (!one) return; const from = one.getBoundingClientRect(); ask(one.textContent, from); input.focus({ preventScroll: true }); });

    box.ask = (text, sent) => ask(text, null, [...(sent ?? [])]);
    box.clear = () => { if (live) { live.stop.abort(); clearTimeout(live.timer); live = null; } for (const one of turns) letGo(one.files); turns = []; quiet(); list.replaceChildren(); if (start) start.hidden = false; button(); said.textContent = ""; };
    box.show = (old) => {
      box.clear();
      let turn = null;
      const pairs = [];
      for (const { from, text, sources } of old) { if (from === "you") { ({ turn } = question(text)); turn.words = make("div", "chat-words"); turn.item.append(turn.words); Object.assign(turn, { text: "", over: "done" }); pairs.push(turn); } else if (turn) Object.assign(turn, { text, shown: text.length, sources }); }
      for (const one of pairs) finish(one, true);
      stuck = true;
      follow();
    };
    button();
  }
  document.querySelectorAll(".chat").forEach(set);
})();
