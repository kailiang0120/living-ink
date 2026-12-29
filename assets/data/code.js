// Code block: code, logs and differences, in one ink. What matters is written with more pressure, not in more colours.
//   <figure class="listing" data-lang="html" data-title="index.html" data-numbers data-mark="3, 5-7"><pre><code>…</code></pre></figure>
//   data-lang: html, js, css, json or sh. diff marks lines that start with + and -. Anything else is left plain.
//   data-title names it, data-numbers counts the lines, data-mark points at some of them, data-pin lets people select lines to copy, data-wrap breaks long lines. All may be left out.
//   Wrap two or more figures in .listing-tabs to show them as tabs sharing one sheet.
// Load after icons.js. It is a function too:
//   inkCode.make("code", { lang, title })      a new figure
//   inkCode.lines("code", "js")                only the drawn lines, to put in a <code>
//   inkCode.copy(button, "words")              copies, and the button says so
(() => {
  const words = "as async await break case catch class const continue default delete do else export extends false finally for from function if import in instanceof let new null of return static super switch this throw true try typeof undefined var void while yield";
  const js = [
    ["c", /\/\/[^\n]*|\/\*[^]*?\*\//],
    ["s", /"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\.|[^`\\])*`/],
    ["k", new RegExp(`\\b(?:${words.replaceAll(" ", "|")})\\b`)],
  ];
  const rules = {
    js, ts: js, javascript: js, typescript: js,
    css: [["c", /\/\*[^]*?\*\//], ["s", /"[^"\n]*"|'[^'\n]*'/], ["k", /@[\w-]+|--[\w-]+(?=\s*:)|[\w-]+(?=\s*:\s)/]],
    json: [["k", /"(?:\\.|[^"\\])*"(?=\s*:)/], ["s", /"(?:\\.|[^"\\])*"/]],
    sh: [["c", /(?:^|\s)#[^\n]*/], ["s", /"[^"\n]*"|'[^'\n]*'/], ["k", /^\s*[\w.-]+/m]],
    sql: [["c", /--[^\n]*/], ["s", /'[^'\n]*'/], ["k", /\b(?:select|from|where|and|or|not|is|null|like|join|left|on|order|group|by|limit|insert|into|values|update|set|delete|as|in|desc|asc)\b/i]],
  };
  rules.bash = rules.shell = rules.powershell = rules.sh;
  let tabIds = 0;

  function pieces(text, lang) {
    if (lang === "html" || lang === "xml") {
      const out = [];
      // Comments, a whole script or style in its own language, then tags with what is inside them
      for (const part of text.split(/(<!--[^]*?-->|<(script|style)\b[^>]*>[^]*?<\/\2>|<\/?[a-z][^>]*>)/i).filter((one, i) => i % 3 !== 2 && one)) {
        const whole = /^(<(script|style)\b[^>]*>)([^]+)(<\/\2>)$/i.exec(part);
        if (part.startsWith("<!--")) out.push(["c", part]);
        else if (whole) out.push(...pieces(whole[1], "tag"), ...pieces(whole[3], /json/.test(whole[1]) ? "json" : whole[2].toLowerCase() === "style" ? "css" : "js"), ...pieces(whole[4], "tag"));
        else if (/^<\/?[a-z]/i.test(part)) out.push(...pieces(part, "tag"));
        else out.push(["", part]);
      }
      return out;
    }
    const some = lang === "tag" ? [["k", /^<\/?[\w-]+/], ["s", /"[^"]*"/]] : rules[lang];
    if (!some) return [["", text]];
    const all = new RegExp(some.map(([, rule]) => `(${rule.source})`).join("|"), [...new Set(`g${some.map(([, rule]) => rule.flags).join("")}`)].join("")), out = [];
    let at = 0;
    for (const found of text.matchAll(all)) { if (found.index > at) out.push(["", text.slice(at, found.index)]); out.push([some[found.slice(1).findIndex((one) => one !== undefined)][0], found[0]]); at = found.index + found[0].length; }
    if (at < text.length) out.push(["", text.slice(at)]);
    return out;
  }
  function lines(text, lang = "", { mark = "" } = {}) {
    const all = document.createDocumentFragment(), marked = new Set(mark.split(",").flatMap((one) => { const [a, b = a] = one.split("-").map(Number); return a ? Array.from({ length: b - a + 1 }, (_, i) => a + i) : []; }));
    let line = null, n = 0;
    const next = () => { if (line) all.append("\n"); line = document.createElement("span"); line.className = "line"; if (marked.has(++n)) line.dataset.is = "marked"; all.append(line); };
    next();
    for (const [kind, piece] of pieces(text.replace(/\r/g, ""), lang.toLowerCase())) piece.split("\n").forEach((part, i) => {
      if (i) next();
      if (!part) return;
      if (kind) { const one = document.createElement("span"); one.className = `code-${kind}`; one.textContent = part; line.append(one); } else line.append(part);
    });
    if (lang === "diff") for (const one of all.children) { const sign = one.textContent[0]; if (sign === "+" || sign === "-") one.dataset.is = sign === "+" ? "new" : "old"; }
    return all;
  }
  async function copy(button, text) {
    try { await navigator.clipboard.writeText(text); } catch { window.notify?.("Copying is blocked here. Select the words instead."); return false; }
    const was = button.dataset.was ??= button.getAttribute("aria-label") ?? "";
    window.morphIcon?.(button, "check");
    button.setAttribute("aria-label", "Copied");
    clearTimeout(button.timer);
    button.timer = setTimeout(() => { window.morphIcon?.(button, "copy"); if (was) button.setAttribute("aria-label", was); else button.removeAttribute("aria-label"); }, 1600);
    return true;
  }
  const copyLabel = (count) => (count ? `Copy ${count} ${count === 1 ? "line" : "lines"}` : "Copy the code");

  function set(box) {
    const pre = box.querySelector("pre"), code = pre?.querySelector("code");
    if (!code || box.dataset.ready) return;
    box.dataset.ready = "true";
    const { lang, title, mark } = box.dataset, text = code.textContent.replace(/^\n|\s+$/g, ""), button = document.createElement("button");
    code.replaceChildren(lines(text, lang, { mark }));
    pre.tabIndex = 0;
    pre.setAttribute("role", "region");
    pre.setAttribute("aria-label", title || "Code");
    button.type = "button";
    button.className = "button secondary icon";
    button.setAttribute("aria-label", "Copy the code");
    button.innerHTML = '<svg class="glyph" aria-hidden="true"><use href="#icon-copy"/></svg>';
    const plain = (one) => (lang === "diff" ? one.replace(/^[-+ ]/, "") : one); // the sign of a difference is not code
    const textOf = () => {
      const pinned = [...code.querySelectorAll(".line[data-pinned]")];
      if (pinned.length) return pinned.map((one) => plain(one.textContent)).join("\n");
      return lang === "diff" ? code.textContent.split("\n").filter((one) => !one.startsWith("-")).map(plain).join("\n") : code.textContent;
    };
    box.getCode = textOf;
    box.pinnedCount = () => code.querySelectorAll(".line[data-pinned]").length;
    button.addEventListener("click", () => copy(button, textOf()));
    if ("pin" in box.dataset) {
      const toggleLine = (line) => {
        const pinned = line.toggleAttribute("data-pinned");
        line.setAttribute("aria-pressed", String(pinned));
        const n = box.pinnedCount();
        const label = copyLabel(n);
        button.dataset.was = label;
        button.setAttribute("aria-label", label);
        box.dispatchEvent(new CustomEvent("pinchange", { bubbles: true, detail: { count: n } }));
      };
      // One stop for the Tab key, and arrows from line to line
      const all = [...code.querySelectorAll(".line")];
      const reach = (line) => { for (const one of all) one.tabIndex = one === line ? 0 : -1; };
      for (const line of all) {
        line.setAttribute("role", "button");
        line.setAttribute("aria-pressed", "false");
        if (!line.textContent.trim()) line.setAttribute("aria-label", "Empty line");
      }
      reach(all[0]);
      code.addEventListener("focusin", (event) => { const line = event.target.closest(".line"); if (line) reach(line); });
      code.addEventListener("click", (event) => {
        const line = event.target.closest(".line");
        if (line && getSelection().isCollapsed) toggleLine(line); // dragging over words selects them, as in any text
      });
      code.addEventListener("keydown", (event) => {
        const at = all.indexOf(event.target.closest(".line"));
        if (at < 0 || event.altKey || event.ctrlKey || event.metaKey) return;
        const to = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: all.length - 1 }[event.key];
        if (to === undefined && event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        if (to === undefined) toggleLine(all[at]);
        else all[to]?.focus();
      });
    }
    if (title && !box.closest(".listing-tabs")) { const head = document.createElement("figcaption"); head.textContent = title; box.prepend(head); }
    if (!title && !text.includes("\n")) box.dataset.short = ""; // on a single line the button stands in the middle
    box.append(button);
  }
  function tabs(wrap) {
    const panels = [...wrap.querySelectorAll(":scope > figure.listing")];
    if (panels.length < 2) return;
    const bar = document.createElement("div");
    bar.className = "listing-tabs-bar";
    const nav = document.createElement("div");
    nav.className = "listing-tabs-nav";
    nav.setAttribute("role", "tablist");
    const slide = document.createElement("span");
    slide.className = "slide";
    slide.setAttribute("aria-hidden", "true");
    nav.append(slide);
    const copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "button secondary icon";
    copyBtn.setAttribute("aria-label", "Copy the code");
    copyBtn.innerHTML = '<svg class="glyph" aria-hidden="true"><use href="#icon-copy"/></svg>';
    bar.append(nav, copyBtn);
    wrap.prepend(bar);

    let current = 0;
    const groupId = ++tabIds;
    const buttons = panels.map((panel, i) => {
      const btn = document.createElement("button");
      const tabId = `code-tab-${groupId}-${i}`;
      const panelId = panel.id || `code-panel-${groupId}-${i}`;
      panel.id = panelId;
      panel.setAttribute("role", "tabpanel");
      panel.setAttribute("aria-labelledby", tabId);
      btn.id = tabId;
      btn.type = "button";
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-controls", panelId);
      btn.setAttribute("aria-selected", String(i === 0));
      btn.tabIndex = i === 0 ? 0 : -1;
      btn.textContent = panel.dataset.title || panel.dataset.lang || `Tab ${i + 1}`;
      nav.append(btn);
      return btn;
    });
    const syncCopy = () => {
      const n = panels[current]?.pinnedCount?.() ?? panels[current]?.querySelectorAll(".line[data-pinned]").length ?? 0;
      const label = copyLabel(n);
      copyBtn.dataset.was = label;
      copyBtn.setAttribute("aria-label", label);
    };
    const place = (animate) => {
      const btn = buttons[current];
      if (!btn || !nav.clientWidth) return;
      const box = nav.getBoundingClientRect(), to = btn.getBoundingClientRect();
      const left = to.left - box.left + nav.scrollLeft;
      slide.classList.toggle("still", !animate || !slide.style.left);
      slide.classList.toggle("back", left < parseFloat(slide.style.left));
      slide.style.left = `${left}px`;
      slide.style.right = `${nav.clientWidth - left - to.width}px`;
    };
    const show = (i, animate = true) => {
      current = (i + panels.length) % panels.length;
      panels.forEach((panel, k) => { panel.hidden = k !== current; });
      buttons.forEach((btn, k) => { btn.setAttribute("aria-selected", String(k === current)); btn.tabIndex = k === current ? 0 : -1; });
      wrap.toggleAttribute("data-first", current === 0);
      syncCopy();
      place(animate);
    };
    buttons.forEach((btn, i) => {
      btn.addEventListener("click", () => show(i));
      btn.addEventListener("keydown", (event) => {
        const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: panels.length - 1 }[event.key];
        if (to === undefined) return;
        event.preventDefault();
        show(to);
        buttons[current].focus({ preventScroll: true });
      });
    });
    copyBtn.addEventListener("click", () => copy(copyBtn, panels[current].getCode?.() ?? panels[current].querySelector("code")?.textContent ?? ""));
    wrap.addEventListener("pinchange", syncCopy);
    const resize = new ResizeObserver(() => place(false));
    for (const one of [nav, ...buttons]) resize.observe(one);
    show(0, false);
  }
  window.inkReady(".listing-tabs", tabs);
  window.inkCode = Object.assign(window.inkReady(".listing", set), { lines, copy, make(text, { lang = "", title = "", ...more } = {}) { const box = document.createElement("figure"); box.className = "listing"; Object.assign(box.dataset, { lang, ...(title && { title }), ...more }); box.innerHTML = "<pre><code></code></pre>"; box.querySelector("code").textContent = text; window.inkCode(box); return box; } });
})();
