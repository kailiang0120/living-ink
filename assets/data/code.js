// Code block: code, logs and differences, in one ink. What matters is written with more pressure, not in more colours.
//   <figure class="listing" data-lang="html" data-title="index.html" data-numbers data-mark="3, 5-7"><pre><code>…</code></pre></figure>
//   data-lang: html, js, css, json or sh. diff marks lines that start with + and -. Anything else is left plain.
//   data-title names it, data-numbers counts the lines, data-mark points at some of them, data-wrap breaks long lines. All may be left out.
// Load after icons.js. It is a function too:
//   inkCode.make("code", { lang, title })      a new figure
//   inkCode.lines("code", "js")                only the drawn lines, to put in a <code>
//   inkCode.copy(button, "words")              copies, and the button says so
(() => {
  const words = "as async await break case catch class const continue default delete do else export extends finally for from function if import in instanceof let new null of return static super switch this throw true false try typeof undefined var void while yield";
  const js = [["c", /\/\/[^\n]*|\/\*[^]*?\*\//], ["s", /"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\.|[^`\\])*`/], ["k", new RegExp(`\\b(?:${words.replaceAll(" ", "|")})\\b`)]];
  const rules = {
    js, ts: js, javascript: js, typescript: js,
    css: [["c", /\/\*[^]*?\*\//], ["s", /"[^"\n]*"|'[^'\n]*'/], ["k", /@[\w-]+|--[\w-]+(?=\s*:)|[\w-]+(?=\s*:\s)/]],
    json: [["k", /"(?:\\.|[^"\\])*"(?=\s*:)/], ["s", /"(?:\\.|[^"\\])*"/]],
    sh: [["c", /(?:^|\s)#[^\n]*/], ["s", /"[^"\n]*"|'[^'\n]*'/], ["k", /^\s*[\w.-]+/m]],
    sql: [["c", /--[^\n]*/], ["s", /'[^'\n]*'/], ["k", /\b(?:select|from|where|and|or|not|is|null|like|join|left|on|order|group|by|limit|insert|into|values|update|set|delete|as|in|desc|asc)\b/i]],
  };
  rules.bash = rules.shell = rules.powershell = rules.sh;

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
    const icon = button.querySelector("svg"), was = button.dataset.was ??= button.getAttribute("aria-label") ?? "", old = '<svg class="glyph" aria-hidden="true"><use href="#icon-copy"/></svg>';
    if (icon) icon.outerHTML = old.replace("copy", "check");
    button.setAttribute("aria-label", "Copied");
    clearTimeout(button.timer);
    button.timer = setTimeout(() => { const now = button.querySelector("svg"); if (now) now.outerHTML = old; if (was) button.setAttribute("aria-label", was); else button.removeAttribute("aria-label"); }, 1600);
    return true;
  }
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
    button.addEventListener("click", () => copy(button, lang === "diff" ? code.textContent.split("\n").filter((one) => !one.startsWith("-")).map((one) => one.replace(/^[+ ]/, "")).join("\n") : code.textContent));
    if (title) { const head = document.createElement("figcaption"); head.textContent = title; box.prepend(head); }
    if (!title && !text.includes("\n")) box.dataset.short = ""; // on a single line the button stands in the middle
    box.append(button);
  }
  window.inkCode = Object.assign(window.inkReady(".listing", set), { lines, copy, make(text, { lang = "", title = "", ...more } = {}) { const box = document.createElement("figure"); box.className = "listing"; Object.assign(box.dataset, { lang, ...(title && { title }), ...more }); box.innerHTML = "<pre><code></code></pre>"; box.querySelector("code").textContent = text; window.inkCode(box); return box; } });
})();
