// An AI's answer, written in wet ink that dries as it goes. The chat and the comparison of answers write with it. Load after icons.js and sources.js.
//   <div id="reply" aria-label="Answer"></div>
//   const answer = inkAnswer(document.querySelector("#reply"))
//     answer.write("more words")          as often as they arrive. It sets its own even pace
//     await answer.done({ sources })      nothing more will come. Ready when the last word is written
//     answer.done({ cut: true })          the same, when it broke off: a mark that was never closed does not stay as signs
//     answer.stop()                       ends at the word people have seen
//     answer.show("text", { sources })    one from before, all at once      answer.text      answer.plain, without the signs
// Answers may use **strong**, `code`, ==the words that matter most==, [links](https://…), lists, headings, tables and ``` code blocks.
// [1] is the first source and [^loans] the one whose id is "loans" (see sources.js). Everything goes in as text, never as HTML.
(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)"), DRY = 900, REACH = "a[href], button, [tabindex]";
  const make = (tag, className = "", text = "") => { const one = document.createElement(tag); if (className) one.className = className; one.textContent = text; return one; };
  const press = (className, name, label) => { const one = make("button", className); one.type = "button"; one.innerHTML = `<svg class="glyph" aria-hidden="true"><use href="#icon-${name}"/></svg>`; one.setAttribute("aria-label", label); return one; };
  // Only real addresses: an answer must never be able to run something
  const safe = (href) => { try { const url = new URL(href, location.href); return ["http:", "https:", "mailto:"].includes(url.protocol) ? url.href : null; } catch { return null; } };
  const EAST = "[\\u3040-\\u30ff\\u3400-\\u9fff\\uac00-\\ud7af]"; // written without spaces, so every sign counts as a word
  const WORDS = new RegExp(`(\\s+|${EAST})`), GAP = new RegExp(`\\s|${EAST}`);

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

  window.inkAnswer = (words, { sources = [], changed = () => {} } = {}) => {
    const cites = window.inkSources(words, sources), pen = make("span", "chat-pen");
    let text = "", shown = 0, over = false, short = false, drawn = [], timer = 0, ready = null;
    pen.setAttribute("aria-hidden", "true");
    words.classList.add("chat-words");
    words.replaceChildren();

    // One line of words. born remembers when each word was written, so a word that is drawn again goes on drying where it was
    function line(text, born, final) {
      const part = document.createDocumentFragment();
      const put = (host, text) => {
        for (const word of text.split(WORDS)) {
          if (!word) continue;
          const age = born && word.trim() ? performance.now() - (born[born.n] ??= performance.now()) : DRY;
          if (born && word.trim()) born.n++;
          if (age >= DRY || calm.matches) host.append(word);
          else { const wet = make("span", "chat-wet", word); wet.style.animationDelay = `${-Math.round(age)}ms`; host.append(wet); }
        }
      };
      for (const bit of text.split(/(\*\*.+?\*\*|`[^`]+`|==.+?==|\[(?:\d+|\^[^\]\s]+)\](?!\()|\[[^\]]+\]\([^)\s]+\))/)) {
        const link = bit.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/), cite = bit.match(/^\[(?:(\d+)|\^([^\]\s]+))\]$/);
        let host = part;
        if (/^\*\*.+\*\*$/.test(bit)) { host = make("strong"); put(host, bit.slice(2, -2)); }
        else if (/^`.+`$/.test(bit)) { host = make("code"); put(host, bit.slice(1, -1)); }
        else if (/^==.+==$/.test(bit)) {
          // The pen comes back for the words that matter once everything is written
          if (final) { host = make("mark", "mark"); const inside = make("span", "mark-words", bit.slice(2, -2)); host.append(inside); if (final === "now" && !calm.matches) { host.classList.add("inking"); host.style.setProperty("--wait", "200ms"); host.addEventListener("animationend", () => host.classList.remove("inking"), { once: true }); } }
          else put(part, bit.slice(2, -2));
        } else if (link && safe(link[2])) { host = make("a"); host.href = safe(link[2]); outside(host); put(host, link[1]); }
        else if (cite) host = cites.mark(cite[1] ?? cite[2], !final);
        else put(part, link ? link[1] : bit);
        if (host !== part) part.append(host);
      }
      return part;
    }
    // An address on another site opens beside the chat, so nothing is lost
    function outside(link) { if (new URL(link.href).origin !== location.origin) { link.target = "_blank"; link.rel = "noopener noreferrer"; } }

    function page({ type, lines, lang, start }, born, final) {
      const fill = (tag, text) => { const one = make(tag); one.append(line(text, born, final)); return one; };
      if (type === "code") {
        const box = make("div", "chat-code"), pre = make("pre"), copy = press("button secondary icon", "copy", "Copy the code");
        pre.tabIndex = 0;
        const code = make("code", "", lines.join("\n"));
        if (window.inkCode) code.replaceChildren(inkCode.lines(lines.join("\n"), lang)); // code.js is optional here
        pre.append(code);
        copy.addEventListener("click", () => window.inkAnswer.copy(copy, lines.join("\n")));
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
    function draw(final) {
      const held = words.contains(document.activeElement) ? [...words.querySelectorAll(REACH)].indexOf(document.activeElement) : -1; // what is drawn again keeps the keyboard
      const parts = blocks(final ? text : text.slice(0, shown)), now = performance.now(), open = parts.at(-1);
      if ((!final || short) && open && open.type !== "code") open.lines.push(closed(open.lines.pop()));
      pen.remove();
      parts.forEach((part, i) => {
        const key = JSON.stringify(part), old = drawn[i];
        const damp = old?.born.some((at) => now - at < DRY + 200);
        if (old?.key === key && !damp && !final) return;
        const born = old?.born ?? [];
        born.n = 0;
        const node = page(part, born, final);
        if (old) old.node.replaceWith(node); else words.append(node);
        drawn[i] = { key, node, born };
      });
      for (const extra of drawn.splice(parts.length)) extra.node.remove();
      if (!final) { const last = drawn.at(-1)?.node; let host = last?.matches("ul, ol") ? last.lastElementChild : last?.matches(".chat-code, .chat-table") ? null : last; if (host) host.append(pen); }
      if (held >= 0 && !words.contains(document.activeElement)) words.querySelectorAll(REACH)[held]?.focus({ preventScroll: true });
    }


    function write() {
      clearTimeout(timer);
      timer = 0;
      const left = text.length - shown;
      if (left > 0) {
        if (calm.matches || document.hidden) shown = text.length;
        else {
          // Faster when a lot is waiting, and always up to the end of a word
          let to = shown + Math.max(3, Math.ceil(left * 0.09));
          while (to < text.length && !GAP.test(text[to])) to++;
          if (to >= text.length && !over) { to = text.length; while (to > shown && !GAP.test(text[to - 1])) to--; }
          shown = Math.max(shown, Math.min(to, text.length));
        }
        draw();
        changed();
      }
      if (over && shown >= text.length) timer = setTimeout(() => finish("now"), calm.matches || !text ? 0 : 260);
      else if (shown < text.length) timer = setTimeout(write, 45);
    }
    // Everything is there: the numbers find their sources, and the pen marks what matters
    function finish(how) {
      timer = 0;
      draw(how);
      pen.remove();
      changed();
      ready?.();
    }
    const end = () => new Promise((done) => { over = true; ready = done; if (!timer) write(); });
    return {
      cites,
      get text() { return text; },
      get plain() { return words.innerText.trim(); },
      write(more) { if (over || !more) return; text += more; if (!timer) write(); },
      done({ sources: list, cut } = {}) { if (list) cites.set(list); short = Boolean(cut); return end(); },
      stop() { short = true; text = text.slice(0, shown).trimEnd(); shown = Math.min(shown, text.length); return end(); },
      show(all, { sources: list } = {}) { clearTimeout(timer); if (list) cites.set(list); text = all; shown = text.length; over = true; finish("still"); },
    };
  };

  // Copies, and the button says so for a moment
  window.inkAnswer.copy = async (button, text, say = () => {}) => {
    try { await navigator.clipboard.writeText(text); } catch { say("Copying is blocked here."); window.notify?.("Copying is blocked here. Select the words instead."); return; }
    const name = button.getAttribute("aria-label");
    if (name === "Copied") return;
    window.morphIcon?.(button, "check");
    button.setAttribute("aria-label", "Copied");
    say("Copied.");
    setTimeout(() => { window.morphIcon?.(button, "copy"); button.setAttribute("aria-label", name); }, 1600);
  };
})();
