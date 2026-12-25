// Composer: where people write to an AI, with files, the records it should look at, and your own choices such as a model. Load after icons.js and fields.js.
//   <form class="composer" id="ask" data-label="Your question" data-placeholder="Ask about any tool">
//     <div class="composer-options"><select class="input" name="model" aria-label="Model" data-control>…</select>
//       <label class="check"><input type="checkbox" name="search"><span>Look at the web</span></label></div>
//   </form>
//   data-files="image/*,.pdf" adds a button for files, which can also be dropped or pasted. data-max="10" is the most MB for one, data-count="5" the most
//   data-context="Add a record" adds a button for things from your product. It sends "context": open your own list, then call detail.add({ id, title, note, icon })
//   data-voice writes down what people say; data-voice="ms-MY" sets the language. It uses the browser's own service, which may send the
//     sound to the browser's maker, and stays away where there is none (Firefox). To use yours:
//     form.listen = async ({ signal, words }) => { … words("all that was said so far") … }     signal: people pressed it again
//   data-enter="line" makes Enter a new line. Ctrl Enter always sends. On a touch keyboard Enter is always a new line
// "send" has detail.text, .files, .context, .options { model: "fast", search: true } and .signal, which Stop aborts. Answer it with one of:
//   detail.done()             the next one can be written
//   detail.failed("words")    everything comes back into the box. When something new is there already, a button brings it back
// Until then the button is Stop, and people can write on. "stop" is sent when they press it. preventDefault() on "send" leaves all of it to you: form.busy = true
//   form.text  form.context = [{ id, title }]  form.files  form.options  can be read and, all but options, set
(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)"), touch = matchMedia("(pointer: coarse)");
  const icon = (name) => `<svg class="glyph" aria-hidden="true"><use href="#icon-${name}"/></svg>`;
  const make = (tag, className = "", text = "") => { const one = document.createElement(tag); if (className) one.className = className; one.textContent = text; return one; };
  const press = (className, name, label) => { const one = make("button", className); one.type = "button"; one.innerHTML = icon(name); one.setAttribute("aria-label", label); return one; };
  const size = (bytes) => (bytes < 1e6 ? `${Math.max(1, Math.round(bytes / 1000))} KB` : `${(bytes / 1e6).toFixed(1)} MB`);
  let count = 0;

  // The browser's own service for turning speech into words, in the shape of form.listen
  const Ears = window.SpeechRecognition ?? window.webkitSpeechRecognition;
  const browserListens = (lang) => ({ signal, words }) => new Promise((done, stopped) => {
    const ears = new Ears();
    ears.lang = lang;
    ears.interimResults = true;
    ears.continuous = !touch.matches; // phones repeat themselves when this is on
    ears.onresult = ({ results }) => words([...results].map((one) => one[0].transcript.trim()).join(" "));
    ears.onerror = ({ error }) => stopped(new Error({ "not-allowed": "The microphone is blocked. Allow it for this site in your browser, then try again.", "service-not-allowed": "The microphone is blocked. Allow it for this site in your browser, then try again.", "no-speech": "Nothing was heard. Try again, a little closer.", "audio-capture": "No microphone was found.", aborted: "" }[error] ?? "Your words could not be written down. Type them instead."));
    ears.onend = done;
    signal.addEventListener("abort", () => ears.stop());
    ears.start();
  });

  // One file or record, as a picture or an icon with its name. A picture's address is given back when it is no longer shown
  function chip(thing, remove) {
    const file = thing instanceof Blob, name = file ? thing.name : thing.title, one = make("li", "composer-item"), note = file ? size(thing.size) : thing.note;
    if (file && thing.type.startsWith("image/")) { const picture = make("img"); picture.alt = ""; picture.src = thing.url ??= URL.createObjectURL(thing); picture.addEventListener("error", () => picture.replaceWith(make("span", "composer-none"))); one.append(picture); }
    else one.insertAdjacentHTML("beforeend", icon(file ? "file" : thing.icon ?? "bookmark"));
    one.append(make("span", "composer-name", name));
    if (note) one.append(make("small", "", note));
    if (remove) { const off = press("button light icon", "close", `Remove ${name}`); off.addEventListener("click", remove); one.append(off); }
    return one;
  }
  const letGo = (files) => { for (const file of files) if (file.url) { URL.revokeObjectURL(file.url); delete file.url; } };

  function set(form) {
    const told = form.dataset, area = form.closest(".chat") ?? form; // a file may be dropped anywhere on a chat
    const field = make("div", "field"), label = make("label", "visually-hidden", told.label ?? "Your question"), input = make("textarea", "input"), send = make("button", "button icon composer-send"), problem = make("p", "error composer-problem"), tray = make("ul", "composer-items"), said = make("p", "visually-hidden"), options = form.querySelector(".composer-options");
    const talks = told.talk !== undefined;
    let files = [], context = [], busy = false, sent = null, last = null;
    problem.setAttribute("role", "alert");
    said.setAttribute("role", "status");
    tray.setAttribute("aria-label", "Going with it");
    tray.hidden = true;
    form.noValidate = true;
    input.rows = 1;
    input.id = label.htmlFor = `composer-${++count}`;
    input.placeholder = told.placeholder ?? "Ask a question";
    input.setAttribute("enterkeyhint", told.enter === "line" ? "enter" : "send");
    field.append(label, input);
    form.prepend(problem, tray, field, send);
    form.append(said);
    const typed = () => input.dispatchEvent(new Event("input", { bubbles: true }));
    const moved = () => form.dispatchEvent(new CustomEvent("resized"));

    const look = () => {
      const now = busy ? "Stop" : talks && !input.value.trim() && !files.length ? "Talk" : "Send";
      form.toggleAttribute("data-busy", busy);
      if (send.getAttribute("aria-label") === now) return;
      send.type = now === "Send" ? "submit" : "button";
      const name = { Stop: "stop", Talk: "voice", Send: "send" }[now];
      if (send.querySelector("svg") && window.morphIcon) window.morphIcon(send, name); else send.innerHTML = icon(name);
      send.setAttribute("aria-label", now);
    };
    input.addEventListener("input", look);
    const wrong = (words, ...more) => { problem.replaceChildren(words, ...more); moved(); };

    /* ---------- What goes with it ---------- */

    function lay() {
      const things = [...context, ...files], leave = (thing, i) => {
        if (thing instanceof Blob) { letGo([thing]); files = files.filter((one) => one !== thing); } else context = context.filter((one) => one !== thing);
        wrong("");
        lay();
        said.textContent = `${thing.name ?? thing.title} removed.`;
        (tray.children[Math.min(i, tray.children.length - 1)]?.querySelector("button") ?? input).focus();
      };
      tray.hidden = !things.length;
      tray.replaceChildren(...things.map((thing, i) => chip(thing, () => leave(thing, i))));
      look();
      moved();
    }
    const add = (things) => {
      const fresh = things.filter((one) => !context.some((other) => other.id !== undefined && other.id === one.id));
      if (!fresh.length) return;
      context = [...context, ...fresh];
      lay();
      said.textContent = fresh.length === 1 ? `${fresh[0].title} added.` : `${fresh.length} things added.`;
    };
    if (told.context !== undefined) {
      const more = press("button light icon", "add", told.context || "Add something to look at");
      more.addEventListener("click", () => form.dispatchEvent(new CustomEvent("context", { bubbles: true, detail: { button: more, add: (...things) => { add(things.flat()); input.focus({ preventScroll: true }); } } })));
      field.before(more);
    }
    if (told.files !== undefined) {
      const wanted = told.files.toLowerCase().split(",").map((one) => one.trim()).filter(Boolean), most = Number(told.max) || 10, many = Number(told.count) || 5;
      const fits = ({ name, type }) => !wanted.length || wanted.some((one) => (one.startsWith(".") ? name.toLowerCase().endsWith(one) : one.endsWith("/*") ? type.startsWith(one.slice(0, -1)) : type === one));
      const take = (list) => {
        const no = [];
        let added = 0;
        for (const file of list) {
          if (files.some((one) => one.name === file.name && one.size === file.size && one.lastModified === file.lastModified)) continue;
          if (!fits(file)) no.push(`${file.name} is a kind of file that cannot be sent here.`);
          else if (!file.size) no.push(`${file.name} is empty.`);
          else if (file.size > most * 1e6) no.push(`${file.name} is ${size(file.size)}. The limit is ${most} MB.`);
          else if (files.length >= many) { no.push(`Only ${many} files at a time.`); break; }
          else { files = [...files, file]; added++; }
        }
        wrong(no.length > 2 ? `${no.length} files cannot be sent. ${no[0]}` : no.join(" "));
        if (added) { lay(); said.textContent = added === 1 ? `${files.at(-1).name} added.` : `${added} files added.`; }
      };
      const attach = press("button light icon", "attach", "Add files"), picker = make("input");
      Object.assign(picker, { type: "file", multiple: many > 1, accept: wanted.join(","), hidden: true });
      attach.addEventListener("click", () => picker.click());
      picker.addEventListener("change", () => { take([...picker.files]); picker.value = ""; input.focus({ preventScroll: true }); });
      field.before(attach, picker);
      input.addEventListener("paste", (event) => { if (event.clipboardData?.files.length) { event.preventDefault(); take([...event.clipboardData.files]); } });
      const carries = (event) => event.dataTransfer?.types.includes("Files");
      area.addEventListener("dragover", (event) => { if (carries(event)) { event.preventDefault(); event.dataTransfer.dropEffect = "copy"; area.dataset.over = ""; } });
      area.addEventListener("dragleave", (event) => { if (!area.contains(event.relatedTarget)) delete area.dataset.over; });
      area.addEventListener("drop", (event) => { delete area.dataset.over; if (!carries(event)) return; event.preventDefault(); take([...event.dataTransfer.files]); input.focus({ preventScroll: true }); });
    }

    /* ---------- Speaking ---------- */

    let hearing = null; // the listening that is going on now
    const quiet = () => { hearing?.end.abort(); hearing = null; }; // what still arrives after this is not written
    if (told.voice !== undefined) {
      const mic = press("button light icon composer-mic", "microphone", "Speak");
      let listen = form.listen ?? (Ears ? browserListens(told.voice || form.closest("[lang]")?.lang || navigator.language) : null);
      Object.defineProperty(form, "listen", { get: () => listen, set(how) { listen = how; mic.hidden = !how; } });
      mic.hidden = !listen;
      mic.setAttribute("aria-pressed", "false");
      field.after(mic);
      mic.addEventListener("click", async () => {
        if (hearing) return hearing.end.abort(); // the last words may still come
        const mine = (hearing = { end: new AbortController() }), before = input.value.trimEnd(), hint = input.placeholder;
        wrong("");
        mic.setAttribute("aria-pressed", "true");
        input.placeholder = "Listening";
        said.textContent = "Listening.";
        try {
          await listen({ signal: mine.end.signal, words: (text) => {
            if (hearing !== mine) return;
            input.value = `${before}${before && text ? " " : ""}${text}`;
            typed();
            input.scrollTop = input.scrollHeight;
            if (!calm.matches) mic.animate([{ scale: 1 }, { scale: 1.12 }, { scale: 1 }], { duration: 260, easing: "ease-out" });
          } });
        } catch (error) { if (hearing === mine && !mine.end.signal.aborted) wrong(error.message); }
        if (hearing === mine) { hearing = null; said.textContent = "Stopped listening."; input.focus({ preventScroll: true }); }
        if (!hearing) { mic.setAttribute("aria-pressed", "false"); input.placeholder = hint; }
      });
      // Typing takes over from speaking
      input.addEventListener("beforeinput", quiet);
    }

    /* ---------- Your own choices ---------- */

    if (options) form.insertBefore(options, said); // under the box, so the first line stays the same with and without them
    const chosen = () => Object.fromEntries([...(options?.querySelectorAll("select[name], input[name]") ?? [])].filter((one) => one.type !== "radio" || one.checked).map((one) => [one.name, one.type === "checkbox" ? one.checked : one.value]));

    /* ---------- Sending, and getting it back ---------- */

    const free = () => { busy = false; look(); };
    function put(back) {
      input.value = [input.value.trimEnd(), back.text].filter(Boolean).join("\n");
      files = [...back.files, ...files.filter((one) => !back.files.includes(one))];
      context = [...back.context, ...context.filter((one) => !back.context.some((other) => other === one || (other.id !== undefined && other.id === one.id)))];
      typed();
      lay();
    }
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (busy || (!input.value.trim() && !files.length)) return input.focus();
      quiet();
      const mine = (sent = { text: input.value.trim(), files, context, stop: new AbortController() }), from = input.getBoundingClientRect();
      last = mine.text || last;
      files = [];
      context = [];
      input.value = "";
      wrong("");
      typed();
      lay();
      const answer = (act) => (...given) => { if (sent !== mine) return; sent = null; free(); act(...given); };
      const detail = {
        text: mine.text, files: mine.files, context: mine.context, options: chosen(), signal: mine.stop.signal, from,
        done: answer(() => { letGo(mine.files); said.textContent = "Done."; }),
        failed: answer((words = "It was not sent. Check your connection.") => {
          const empty = !input.value.trim() && !files.length && !context.length;
          if (empty) { put(mine); wrong(words); if (form.contains(document.activeElement) || document.activeElement === document.body) { input.focus({ preventScroll: true }); input.setSelectionRange(input.value.length, input.value.length); } return; }
          // Something new is being written. What came back waits beside it
          const back = make("button", "button secondary size-s", "Bring back what you sent");
          back.type = "button";
          back.addEventListener("click", () => { wrong(""); put(mine); input.focus({ preventScroll: true }); });
          wrong(words, back);
        }),
      };
      busy = true;
      if (!form.dispatchEvent(new CustomEvent("send", { bubbles: true, cancelable: true, detail }))) { sent = null; busy = Boolean(form.held); }
      else if (sent === mine) said.textContent = "Sent.";
      look();
      input.focus({ preventScroll: true });
    });
    function stop() {
      const mine = sent;
      sent = null;
      if (mine) { free(); said.textContent = "Stopped."; }
      form.dispatchEvent(new CustomEvent("stop", { bubbles: true }));
      mine?.stop.abort();
    }
    send.addEventListener("click", () => { if (busy) { stop(); input.focus({ preventScroll: true }); } else if (send.type === "button") { quiet(); form.dispatchEvent(new CustomEvent("call")); } });
    input.addEventListener("keydown", (event) => {
      // Enter that ends a word in Chinese or Japanese is not for us. Safari says so only with the number 229
      if (event.isComposing || event.keyCode === 229) return;
      const strong = event.ctrlKey || event.metaKey, lines = told.enter === "line" || touch.matches;
      if (event.key === "Enter" && !event.shiftKey && !event.altKey && (strong || !lines)) { event.preventDefault(); if (!busy) form.requestSubmit(); }
      if (event.key === "Escape" && hearing) { event.preventDefault(); hearing.end.abort(); }
      else if (event.key === "Escape" && busy) { event.preventDefault(); stop(); }
      // An empty box brings back the last question, to ask it a little differently
      if (event.key === "ArrowUp" && !input.value && last) { event.preventDefault(); input.value = last; typed(); }
    });

    Object.defineProperties(form, {
      text: { get: () => input.value, set(words) { input.value = words ?? ""; typed(); } },
      files: { get: () => [...files], set(list) { files = [...(list ?? [])]; lay(); } },
      context: { get: () => [...context], set(list) { context = [...(list ?? [])]; lay(); } },
      options: { get: chosen },
      // Work that did not start here, such as an answer to a question people only pressed
      busy: { get: () => busy, set(on) { form.held = on; busy = on || Boolean(sent); look(); } },
    });
    Object.assign(form, { chip, field: input, quiet, problem: wrong });
    look();
    return form;
  }
  window.inkComposer = window.inkReady(".composer", set);
})();
