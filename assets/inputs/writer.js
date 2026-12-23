// Writing editor: headings, bold, italic, lists, quotes, links and our own mark, in a field people already have. Load after icons.js, fields.js and tips.js.
//   <div class="field"><label for="note">Note</label><textarea class="input" id="note" name="note" data-writer></textarea></div>
// The textarea stays the field: it is sent with the form, and holds plain text with a few signs, never HTML:
//   # Heading   ## Smaller heading   - item   1. item   > quote   **bold**   *italic*   ==marked==   [words](https://…)
// To show it somewhere:  place.replaceChildren(written(text))      with { level: 2 } for the first heading level; 3 without it
//   data-saves     saves by itself, two seconds after the last key. Listen on the textarea and always answer:
//     textarea.addEventListener("autosave", ({ detail }) => { …detail.value… })     detail.saved()   detail.failed("words")
// Without the script it is an ordinary long text field. writer(element) sets up one that is not in the page yet
(() => {
  const make = (tag, className = "", text = "") => { const one = document.createElement(tag); if (className) one.className = className; one.textContent = text; return one; };
  const glyph = (name) => `<svg class="glyph" aria-hidden="true"><use href="#icon-${name}"/></svg>`;
  const calm = matchMedia("(prefers-reduced-motion: reduce)"), mac = /Mac|iPhone|iPad/.test(navigator.platform);

  /* ---------- The text: a list of blocks, each a list of letters that know how they are written ----------
     { type: "p" | "h" | "sub" | "ul" | "ol" | "quote", all: [{ c, b, i, k, a }] }     b bold, i italic, k marked, a address */

  const letters = (text, how = {}) => text.split("").map((c) => ({ ...how, c }));
  const block = (type = "p", all = []) => ({ type, all });
  const words = (one) => one.all.map(({ c }) => c).join("");
  // Only addresses that lead somewhere. Anything that could run is dropped, and its words stay
  function safe(address) {
    const text = String(address ?? "").trim();
    if (/^(\/(?!\/)|#)/.test(text)) return text;
    try { const url = new URL(text); return /^(https?|mailto|tel):$/.test(url.protocol) ? url.href : ""; } catch { return ""; }
  }

  function readLine(text) {
    const all = [], how = { b: false, i: false, k: false };
    const signs = [["**", "b"], ["==", "k"], ["*", "i"]];
    let link = null;
    const later = (sign, from) => { for (let i = from; i < text.length; i++) { if (text[i] === "\\") { i++; continue; } if (text.startsWith(sign, i)) return true; } return false; };
    for (let i = 0; i < text.length;) {
      if (link && i === link.end) { i = link.after; link = null; continue; }
      if (text[i] === "\\" && /[\\*=[\]#>.)-]/.test(text[i + 1] ?? "")) { all.push({ ...how, a: link?.href ?? "", c: text[i + 1] }); i += 2; continue; }
      if (text[i] === "[" && !link) {
        const found = /^\[((?:\\.|[^\]\\])+)\]\(([^)\s]+)\)/.exec(text.slice(i));
        if (found) { link = { end: i + 1 + found[1].length, after: i + found[0].length, href: safe(found[2]) }; i++; continue; }
      }
      const sign = signs.find(([one, key]) => text.startsWith(one, i) && (how[key] ? !/\s/.test(text[i - 1] ?? " ") : /\S/.test(text[i + one.length] ?? " ") && later(one, i + one.length + 1)));
      if (sign) { how[sign[1]] = !how[sign[1]]; i += sign[0].length; continue; }
      all.push({ ...how, a: link?.href ?? "", c: text[i++] });
    }
    return all;
  }
  const starts = [[/^## +/, "sub"], [/^#{1,6} +/, "h"], [/^[-•] +/, "ul"], [/^\d+[.)] +/, "ol"], [/^> ?/, "quote"]];
  function fromText(text) {
    const found = [];
    let now = null;
    const raw = [];
    for (const line of String(text ?? "").replace(/\r\n?/g, "\n").split("\n")) {
      if (!line.trim()) { now = null; continue; }
      const start = starts.find(([sign]) => sign.test(line));
      if (start) {
        const rest = line.replace(start[0], "");
        if (start[1] === "quote" && now?.type === "quote") now.lines.push(rest);
        else raw.push((now = { type: start[1], lines: [rest] }));
      } else if (now && (now.type === "p" || (/^ {2}/.test(line) && (now.type === "ul" || now.type === "ol")))) now.lines.push(now.type === "p" ? line : line.slice(2));
      else raw.push((now = { type: "p", lines: [line] }));
    }
    for (const { type, lines } of raw) found.push(block(type, readLine(lines.join("\n"))));
    return found.length ? found : [block()];
  }

  // A sign cannot stand beside a space, so spaces at the edge of bold words are not bold
  function tidy(all) {
    const out = all.map((one) => ({ ...one }));
    for (const key of ["b", "i", "k"]) for (let i = 0; i < out.length;) {
      if (!out[i][key]) { i++; continue; }
      let end = i;
      while (end < out.length && out[end][key]) end++;
      for (let j = i; j < end && /\s/.test(out[j].c); j++) out[j][key] = false;
      for (let j = end - 1; j >= i && /\s/.test(out[j].c); j--) out[j][key] = false;
      i = end;
    }
    return out;
  }
  const sign = { b: "**", i: "*", k: "==" };
  const lines = new WeakMap();
  function line(all) { if (!lines.has(all)) lines.set(all, spell(all)); return lines.get(all); }
  function spell(all) {
    let text = "", href = "", open = [];
    const list = tidy(all), runs = (key, i) => { let end = i; while (list[end]?.[key] && (list[end].a || "") === href) end++; return end; };
    // Signs close in the reverse order they opened, as other readers of such text expect. The longest opens first
    const turn = (next, i) => {
      const first = open.findIndex((key) => !next[key]), shut = first < 0 ? [] : open.splice(first);
      text += shut.reverse().map((key) => sign[key]).join("");
      for (const key of ["k", "b", "i"].filter((one) => next[one] && !open.includes(one)).sort((x, y) => runs(y, i) - runs(x, i))) { open.push(key); text += sign[key]; }
    };
    const shutLink = () => { if (href) text += `](${href.replace(/\(/g, "%28").replace(/\)/g, "%29").replace(/\s/g, "%20")})`; };
    list.forEach((one, i) => {
      if ((one.a || "") !== href) { turn({}, i); shutLink(); href = one.a || ""; if (href) text += "["; }
      turn(one, i);
      text += /[\\*[]/.test(one.c) || (one.c === "]" && href) || (one.c === "=" && (list[i + 1]?.c === "=" || list[i - 1]?.c === "=")) ? `\\${one.c}` : one.c;
    });
    turn({}, list.length);
    shutLink();
    return text;
  }
  function toText(blocks) {
    let out = "", was = null, n = 0;
    for (const one of blocks) {
      if (!words(one).trim()) { was = null; continue; }
      const lines = line(one.all).replace(/^\n+|\n+$/g, "").split("\n").filter((each) => each.trim());
      n = one.type === "ol" && was === "ol" ? n + 1 : 1;
      const plain = (each) => each.replace(/^(\s*)([#>-])(?=[\s#>]|$)/, "$1\\$2").replace(/^(\s*\d+)([.)])(?=\s)/, "$1\\$2").replace(/^•/, "-");
      const said = { p: () => lines.map(plain).join("\n"), h: () => `# ${lines.join(" ")}`, sub: () => `## ${lines.join(" ")}`, quote: () => lines.map((each) => `> ${each}`).join("\n"), ul: () => `- ${lines.join("\n  ")}`, ol: () => `${n}. ${lines.join("\n  ")}` }[one.type]();
      out += (out ? (was === one.type && (was === "ul" || was === "ol") ? "\n" : "\n\n") : "") + said;
      was = one.type;
    }
    return out;
  }

  /* ---------- From letters to the page, and back ---------- */

  const alike = (x, y) => ["b", "i", "k"].every((key) => Boolean(x[key]) === Boolean(y[key])) && (x.a || "") === (y.a || "");
  function build(blocks, { level = 3, editing = false } = {}) {
    const page = document.createDocumentFragment();
    let list = null;
    for (const { type, all } of blocks) {
      const host = document.createElement({ h: `h${level}`, sub: `h${Math.min(6, level + 1)}`, quote: "blockquote", ul: "li", ol: "li" }[type] ?? "p");
      host.dataset.type = type;
      for (let i = 0; i < all.length;) {
        let end = i + 1;
        while (end < all.length && alike(all[i], all[end])) end++;
        const { b, i: slant, k, a } = all[i];
        let into = host;
        const inside = (one) => { into.append(one); into = one; };
        if (a) { const one = make("a"); one.href = a; if (editing) one.dataset.noLine = ""; else if (/^https?:/.test(a) && new URL(a).origin !== location.origin) one.rel = "noopener noreferrer"; inside(one); }
        if (k) inside(make("mark", "mark"));
        if (b) inside(make("strong"));
        if (slant) inside(make("em"));
        all.slice(i, end).map(({ c }) => c).join("").split("\n").forEach((part, n) => { if (n) into.append(make("br")); if (part) into.append(part); });
        if (a && !editing && all[end]?.a !== a) into.closest("a").insertAdjacentHTML("beforeend", glyph("arrow-right"));
        i = end;
      }
      if (editing && (!all.length || all.at(-1).c === "\n")) host.append(make("br")); // an empty line needs something to stand on
      if (type === "ul" || type === "ol") { if (list?.localName !== type) page.append((list = make(type))); list.append(host); } else { list = null; page.append(host); }
    }
    return page;
  }
  window.written = (text, more) => { const page = make("div", "written"); page.append(build(fromText(text).filter((one) => words(one).trim()), more)); return page; };

  // Reads anything: our own page, what a browser made of it, or what was pasted from elsewhere
  const boxes = /^(P|DIV|H[1-6]|LI|BLOCKQUOTE|UL|OL|SECTION|ARTICLE|HEADER|FOOTER|MAIN|TABLE|TBODY|THEAD|TR|PRE|DL|DT|DD|FIGURE|FIGCAPTION|HR|ADDRESS|ASIDE|NAV|FORM)$/;
  function fromPage(root, foreign = false) {
    const found = [];
    let now = null;
    const open = (type) => { now = block(type); found.push(now); return now; };
    function walk(node, how, type) {
      if (node.nodeType === 3) {
        const text = foreign && how.pre !== true ? node.data.replace(/[\s\u200b]+/g, " ") : node.data.replace(/\u00a0/g, " ").replace(/[\u200b\ufeff]/g, "");
        if (!text || (foreign && !now && !text.trim())) return;
        if (!now) open(type);
        const { pre, heavy, ...plain } = how;
        now.all.push(...letters(text, plain));
        return;
      }
      if (node.nodeType !== 1 || /^(SCRIPT|STYLE|TEMPLATE|HEAD|TITLE|META|SVG|IMG|BUTTON|SELECT|TEXTAREA)$/i.test(node.nodeName)) return;
      if (node.nodeName === "BR") { if (!now) open(type); now.all.push({ ...how, c: "\n" }); return; }
      const next = { ...how }, name = node.nodeName, weight = node.style?.fontWeight;
      if (/^(B|STRONG)$/.test(name) && weight !== "normal" || (foreign && (weight === "bold" || Number(weight) >= 600))) next.b = !how.heavy;
      if (/^(I|EM)$/.test(name) || (foreign && node.style?.fontStyle === "italic")) next.i = true;
      if (name === "MARK") next.k = true;
      if (name === "PRE") next.pre = true;
      if (name === "A") next.a = safe(node.getAttribute("href"));
      if (!boxes.test(name)) { for (const child of node.childNodes) walk(child, next, type); return; }
      const kind = name === "LI" ? (node.parentElement?.nodeName === "OL" ? "ol" : "ul") : name === "BLOCKQUOTE" ? "quote" : /^H[1-6]$/.test(name) ? (node.dataset?.type ?? (/^H[12]$/.test(name) ? "h" : "sub")) : type !== "p" ? type : "p";
      const leaf = ![...node.children].some((child) => boxes.test(child.nodeName));
      now = null;
      if (leaf && (!foreign || node.textContent.trim())) open(kind);
      for (const child of node.childNodes) walk(child, foreign && /^H[1-6]$/.test(name) ? { ...next, b: false, heavy: true } : next, kind);
      if (name === "TD" || name === "TH") now?.all.push({ c: " " });
      now = null;
    }
    for (const child of root.childNodes) walk(child, {}, "p");
    for (const one of found) {
      // The last break of a block only holds its line open
      if (one.all.at(-1)?.c === "\n") one.all.pop();
      if (foreign) { while (/\s/.test(one.all[0]?.c ?? "")) one.all.shift(); while (/\s/.test(one.all.at(-1)?.c ?? "")) one.all.pop(); }
    }
    const kept = foreign ? found.filter((one) => one.all.length) : found;
    return kept.length ? kept : [block()];
  }

  /* ---------- One editor ---------- */

  let count = 0;
  function set(area) {
    if (area.dataset.writer === "on") return;
    area.dataset.writer = "on";
    const id = `writer-${++count}`, box = make("div", "input writer"), tools = make("div", "writer-tools"), page = make("div", "writer-page written"), said = make("span", "visually-hidden");
    said.setAttribute("role", "status");
    page.id = `${id}-page`;
    page.contentEditable = String(!(area.disabled || area.readOnly));
    page.setAttribute("role", "textbox");
    page.setAttribute("aria-multiline", "true");
    page.spellcheck = true;
    if (area.placeholder) { page.dataset.placeholder = area.placeholder; page.setAttribute("aria-placeholder", area.placeholder); }
    const label = area.labels?.[0];
    if (label) { label.id ||= `${id}-label`; page.setAttribute("aria-labelledby", label.id); label.addEventListener("click", (event) => { event.preventDefault(); focus(); }); } else page.setAttribute("aria-label", area.getAttribute("aria-label") ?? "Text");
    if (area.disabled) box.toggleAttribute("data-off", true);

    tools.setAttribute("role", "toolbar");
    tools.setAttribute("aria-label", "Text style");
    tools.setAttribute("aria-controls", page.id);
    const key = (letter) => `${mac ? "⌘" : "Ctrl"} ${letter}`, buttons = {};
    for (const group of [[["h", "heading", "Heading"], ["b", "bold", "Bold", key("B")], ["i", "italic", "Italic", key("I")], ["k", "mark", "Mark"], ["a", "link", "Link"]], [["ul", "list", "List"], ["ol", "list-numbers", "Numbered list"], ["quote", "quote", "Quote"]], [["undo", "undo", "Undo", key("Z")], ["redo", "redo", "Redo", mac ? "⌘ Shift Z" : "Ctrl Y"]]]) {
      const holder = make("div", "writer-group");
      for (const [name, picture, words, keys] of group) {
        const one = buttons[name] = make("button");
        one.type = "button";
        one.setAttribute("aria-label", words);
        if (keys) { one.dataset.tipKeys = keys; one.setAttribute("aria-keyshortcuts", keys.replace("⌘", "Meta").replace("Ctrl", "Control").replaceAll(" ", "+")); }
        one.innerHTML = glyph(picture);
        if (name !== "undo" && name !== "redo" && name !== "a") one.setAttribute("aria-pressed", "false");
        one.tabIndex = -1;
        one.disabled = area.disabled || area.readOnly;
        // The words stay chosen while a button is pressed
        one.addEventListener("pointerdown", (event) => event.preventDefault());
        one.addEventListener("mousedown", (event) => event.preventDefault());
        one.addEventListener("click", () => press(name));
        holder.append(one);
      }
      tools.append(holder);
    }
    const row = Object.values(buttons);
    row[0].tabIndex = 0;
    tools.addEventListener("keydown", (event) => {
      const at = row.indexOf(document.activeElement), to = { ArrowRight: (at + 1) % row.length, ArrowLeft: (at + row.length - 1) % row.length, Home: 0, End: row.length - 1 }[event.key];
      if (at < 0 || to === undefined) { if (event.key === "Escape" && at >= 0) { event.stopPropagation(); focus(); } return; }
      event.preventDefault();
      row[at].tabIndex = -1;
      row[to].tabIndex = 0;
      row[to].focus();
    });

    // The address of a link, in a row under the buttons: a card would cover the words, and sit under a phone's keyboard
    const ask = make("div", "writer-link");
    ask.hidden = true;
    ask.innerHTML = `<div class="field"><label for="${id}-address">Address</label><input class="input" id="${id}-address" type="text" inputmode="url" autocomplete="off" autocapitalize="off" spellcheck="false"></div>`;
    const address = ask.querySelector("input"), add = make("button", "button", "Add link"), off = make("button", "button light", "Remove link"), cancel = make("button", "button light", "Cancel");
    for (const one of [add, off, cancel]) one.type = "button";
    const askRow = make("div", "row");
    askRow.append(add, off, cancel);
    ask.append(askRow);

    box.append(tools, ask, page);
    area.hidden = true;
    area.after(box);
    box.after(said);

    /* ---------- Where the caret is: [block, letter] ---------- */

    let chosen = [[0, 0], [0, 0]], pending = null, writing = false, mine = false, began = null;
    // Reading a long text takes a while, so what was read is kept until the page changes
    let read = null, leafs = null;
    const stale = () => { read = leafs = null; };
    const leaves = () => leafs ??= [...page.querySelectorAll("p, h1, h2, h3, h4, h5, h6, li, blockquote, div")].filter((one) => !one.querySelector("p, h1, h2, h3, h4, h5, h6, li, blockquote, div"));
    function size(node) { if (node.nodeType === 3) return node.data.length; if (node.nodeName === "BR") return 1; let many = 0; for (const child of node.childNodes) many += size(child); return many; }
    function place(node, offset) {
      const all = leaves(), at = all.findIndex((one) => one.contains(node));
      if (at < 0) {
        const range = document.createRange();
        range.setStart(node, offset);
        const next = all.findIndex((one) => range.comparePoint(one, 0) >= 0);
        return next < 0 ? [Math.max(0, all.length - 1), all.length ? size(all.at(-1)) : 0] : [next, 0];
      }
      let many = 0;
      const count = (one) => {
        if (one === node) { if (one.nodeType === 3) many += offset; else for (const child of [...one.childNodes].slice(0, offset)) many += size(child); return true; }
        if (!one.contains(node)) { many += size(one); return false; }
        for (const child of one.childNodes) if (count(child)) return true;
        return false;
      };
      count(all[at]);
      return [at, many];
    }
    function inside() { const pick = getSelection(); return pick.rangeCount && page.contains(pick.anchorNode) && page.contains(pick.focusNode) ? pick : null; }
    // Both ends, in reading order
    function where() {
      const pick = inside();
      if (pick) { const [a, b] = [place(pick.anchorNode, pick.anchorOffset), place(pick.focusNode, pick.focusOffset)]; chosen = a[0] < b[0] || (a[0] === b[0] && a[1] <= b[1]) ? [a, b] : [b, a]; }
      return chosen;
    }
    function spot([at, letter]) {
      const host = leaves()[at] ?? page.lastElementChild ?? page;
      let left = letter;
      const find = (node) => {
        for (const [i, child] of [...node.childNodes].entries()) {
          if (child.nodeType === 3) { if (left <= child.data.length) return [child, left]; left -= child.data.length; }
          else if (child.nodeName === "BR") { if (!left) return [node, i]; left--; }
          else { const found = find(child); if (found) return found; }
        }
        return null;
      };
      return find(host) ?? [host, host.childNodes.length];
    }
    function choose([a, b]) {
      chosen = [a, b];
      const [from, to] = [spot(a), spot(b)];
      getSelection().setBaseAndExtent(...from, ...to);
    }
    function focus() { page.focus({ preventScroll: true }); if (!inside()) choose(chosen); }

    /* ---------- Changing ---------- */

    // Only the block that changed is read again
    const known = new WeakMap();
    function now() {
      if (read) return read;
      if (strange()) return (read = fromPage(page));
      return (read = leaves().map((one) => {
        const html = one.innerHTML, was = known.get(one);
        const all = was?.html === html ? was.all : fromPage({ childNodes: [one] })[0].all;
        known.set(one, { html, all });
        return block(one.closest("ul, ol") ? one.parentElement.localName : one.dataset.type, all);
      }));
    }
    const copy = (blocks) => blocks.map(({ type, all }) => ({ type, all: [...all] }));
    const past = [], ahead = [];
    let last = 0, lastKind = "";
    function snap(kind) {
      const time = performance.now();
      if (kind === "typing" && lastKind === "typing" && time - last < 900) { last = time; return; }
      last = time;
      lastKind = kind;
      past.push({ blocks: now(), chosen: where() });
      if (past.length > 200) past.shift();
      ahead.length = 0;
    }
    function draw(blocks, at) { page.replaceChildren(build(blocks, { editing: true })); stale(); if (at) choose(at); }
    // Anything the buttons, Enter or a paste does goes through here: change the letters, then draw them
    function change(how, kind = "change") {
      const at = where();
      snap(kind);
      const blocks = copy(now()), next = how(blocks, at[0], at[1]);
      draw(blocks.length ? blocks : [block()], next ?? at);
      after();
      page.querySelector(":scope [data-type]") && seen();
      return true;
    }
    // Keeps the caret in sight in a long text
    function seen() {
      const pick = inside(), at = pick && (pick.focusNode.nodeType === 1 ? pick.focusNode.childNodes[pick.focusOffset] ?? pick.focusNode : pick.focusNode), host = at && (at.nodeType === 1 ? at : at.parentElement).closest?.("[data-type]");
      if (host && page.contains(document.activeElement)) host.scrollIntoView({ block: "nearest" });
    }
    function step(from, to, words) {
      const one = from.pop();
      if (!one) return;
      to.push({ blocks: now(), chosen: where() });
      lastKind = "";
      draw(one.blocks, one.chosen);
      after();
      said.textContent = words;
    }
    function cut(blocks, [a, m], [b, n]) {
      const rest = blocks[b].all.slice(n);
      blocks[a].all = [...blocks[a].all.slice(0, m), ...rest];
      blocks.splice(a + 1, b - a);
    }
    const spans = ([a, m], [b, n]) => a !== b || m !== n;
    const style = (blocks, [at, letter]) => { const one = blocks[at].all[letter - 1] ?? {}, next = blocks[at].all[letter]; return { b: one.b, i: one.i, k: one.k, a: one.a && next?.a === one.a ? one.a : "" }; };
    function put(text, how) {
      change((blocks, a, b) => {
        const look = how ?? style(blocks, a);
        cut(blocks, a, b);
        blocks[a[0]].all.splice(a[1], 0, ...letters(text, look));
        const to = [a[0], a[1] + text.length];
        return [to, to];
      }, "typing");
    }
    function each(blocks, a, b, act) { for (let i = a[0]; i <= b[0]; i++) for (let n = i === a[0] ? a[1] : 0, end = i === b[0] ? b[1] : blocks[i].all.length; n < end; n++) blocks[i].all[n] = act(blocks[i].all[n]); }
    function paint(name) {
      const [a, b] = where(), blocks = now();
      if (!spans(a, b)) { const look = pending ?? style(blocks, a); pending = { ...look, [name]: !look[name] }; show(); return; }
      let all = true;
      each(blocks, a, b, (one) => { if (!one[name] && one.c.trim()) all = false; return one; });
      change((next) => { each(next, a, b, (one) => ({ ...one, [name]: !all })); });
      if (name === "k" && !all && !calm.matches) for (const mark of page.querySelectorAll("mark")) if (getSelection().containsNode(mark, true)) { mark.classList.add("writer-inking"); mark.addEventListener("animationend", () => mark.classList.remove("writer-inking"), { once: true }); }
    }
    function shape(type) { change((blocks, a, b) => { const some = blocks.slice(a[0], b[0] + 1), all = some.every((one) => one.type === type || (type === "h" && one.type === "sub")); for (const one of some) one.type = all ? "p" : type; }); }
    function press(name) {
      if (page.contentEditable !== "true") return;
      if (name === "undo") step(past, ahead, "Undone."); else if (name === "redo") step(ahead, past, "Done again.");
      else if (name === "a") return asking();
      else if (["b", "i", "k"].includes(name)) paint(name); else shape(name);
      focus();
    }

    /* ---------- Links ---------- */

    // In a link, the whole of it
    function link(blocks, [a, m], [b, n]) {
      const all = blocks[a].all, href = (all[m]?.a && all[m - 1]?.a === all[m].a ? all[m].a : all[m - 1]?.a) || (spans([a, m], [b, n]) ? all[m]?.a : "");
      if (!href || a !== b) return null;
      let from = all[m]?.a === href ? m : m - 1, to = from;
      while (all[from - 1]?.a === href) from--;
      while (all[to]?.a === href) to++;
      return { href, at: [[a, from], [a, to]] };
    }
    function asking() {
      const at = where(), found = link(now(), ...at);
      if (found) chosen = found.at;
      const held = chosen;
      ask.hidden = false;
      off.hidden = !found;
      add.textContent = found ? "Save link" : "Add link";
      address.value = found?.href ?? "";
      window.fieldError?.(address, "");
      if (window.Highlight && CSS.highlights && spans(...held)) { const range = document.createRange(); range.setStart(...spot(held[0])); range.setEnd(...spot(held[1])); CSS.highlights.set("writer", new Highlight(range)); }
      address.focus();
      address.select();
      ask.held = held;
    }
    function answered(act) {
      ask.hidden = true;
      window.CSS?.highlights?.delete("writer");
      page.focus({ preventScroll: true });
      choose(ask.held);
      if (act) change(act);
    }
    const whole = (text) => safe(/^[^\s@/:]+@[^\s@/]+\.[^\s@/]+$/.test(text) ? `mailto:${text}` : /^([a-z][a-z\d+.-]*:|\/|#)/i.test(text) ? text : /^[^\s/]+\.[^\s/]{2,}/.test(text) ? `https://${text}` : "");
    function adding() {
      const text = address.value.trim(), href = whole(text);
      if (!href) { window.fieldError?.(address, "Use a web or email address, such as example.com."); address.focus(); return; }
      answered((blocks, a, b) => {
        if (spans(a, b)) { each(blocks, a, b, (one) => ({ ...one, a: href })); return [b, b]; }
        const shown = text.replace(/^(https?:\/\/|mailto:)/, "").replace(/\/$/, "");
        blocks[a[0]].all.splice(a[1], 0, ...letters(shown, { ...style(blocks, a), a: href }));
        return [[a[0], a[1] + shown.length], [a[0], a[1] + shown.length]];
      });
    }
    add.addEventListener("click", adding);
    off.addEventListener("click", () => answered((blocks, a, b) => { each(blocks, a, b, (one) => ({ ...one, a: "" })); }));
    cancel.addEventListener("click", () => answered());
    ask.addEventListener("keydown", (event) => {
      if (event.key === "Escape") { event.preventDefault(); event.stopPropagation(); answered(); }
      if (event.key === "Enter" && event.target === address && !event.isComposing) { event.preventDefault(); adding(); }
    });
    // This small field is not an answer of the form around it
    for (const type of ["input", "change"]) address.addEventListener(type, (event) => event.stopPropagation());

    /* ---------- Typing ---------- */

    page.addEventListener("beforeinput", (event) => {
      const { inputType: type, cancelable } = event;
      if (event.isComposing || type === "insertCompositionText" || !cancelable) { if (!writing) snap("typing"); return; }
      const stop = (act) => { event.preventDefault(); act(); }, [a, b] = where(), wide = spans(a, b);
      if (type === "historyUndo") return stop(() => press("undo"));
      if (type === "historyRedo") return stop(() => press("redo"));
      if (type === "formatBold") return stop(() => paint("b"));
      if (type === "formatItalic") return stop(() => paint("i"));
      if (type.startsWith("format")) return stop(() => {});
      if (type === "insertParagraph") return stop(() => change((blocks, from, to) => {
        cut(blocks, from, to);
        const one = blocks[from[0]];
        // Enter in an empty item ends the list
        if (!one.all.length && one.type !== "p") { one.type = "p"; return [[from[0], 0], [from[0], 0]]; }
        const rest = one.all.splice(from[1]), heading = one.type === "h" || one.type === "sub";
        blocks.splice(from[0] + 1, 0, block(heading && !rest.length ? "p" : one.type, rest));
        return [[from[0] + 1, 0], [from[0] + 1, 0]];
      }));
      if (type === "insertLineBreak") return stop(() => put("\n"));
      if (type.startsWith("delete")) {
        const blocks = now(), all = wide && !a[0] && !a[1] && b[0] === blocks.length - 1 && b[1] >= blocks[b[0]].all.length;
        if (all || a[0] !== b[0]) return stop(() => change((next, from, to) => { cut(next, from, to); if (all) next[0].type = "p"; return [from, from]; })); // nothing left: start plain
        if (!wide && /Backward$/.test(type) && a[1] === 0) return stop(() => {
          if (blocks[a[0]].type !== "p") change((next) => { next[a[0]].type = "p"; });
          else if (a[0] > 0) change((next) => { const long = next[a[0] - 1].all.length; cut(next, [a[0] - 1, long], a); return [[a[0] - 1, long], [a[0] - 1, long]]; });
        });
        if (!wide && /Forward$/.test(type) && a[1] >= blocks[a[0]].all.length) return stop(() => { if (blocks[a[0] + 1]) change((next) => { cut(next, a, [a[0] + 1, 0]); }); });
      }
      if (type === "insertText" && event.data) {
        const blocks = now(), before = blocks[a[0]].all[a[1] - 1], edge = !wide && before?.a && blocks[a[0]].all[a[1]]?.a !== before.a;
        if (pending || edge || (wide && a[0] !== b[0])) { const how = pending; pending = null; return stop(() => { put(event.data, how ?? undefined); signs(event.data); }); }
      }
      snap("typing");
    });
    page.addEventListener("compositionstart", () => { snap("typing"); writing = true; began = { at: where()[0], how: pending }; pending = null; });
    page.addEventListener("compositionend", () => {
      writing = false;
      stale();
      const { at, how } = began ?? {}, to = where()[1];
      began = null;
      clean();
      if (how && at[0] === to[0] && to[1] > at[1]) { const blocks = copy(now()); each(blocks, at, to, (one) => ({ ...one, ...how })); draw(blocks, [to, to]); }
      after();
    });
    page.addEventListener("input", (event) => {
      stale();
      if (writing || event.isComposing) { after(); return; }
      clean();
      signs(event.data);
      after();
    });
    // A browser may leave its own marks behind. Then the page is drawn again from the letters
    const fine = /^(P|H[1-6]|UL|OL|LI|BLOCKQUOTE|STRONG|EM|MARK|A|BR)$/;
    const strange = () => !page.firstChild || [...page.childNodes].some((one) => one.nodeType !== 1 || !/^(P|H[1-6]|UL|OL|BLOCKQUOTE)$/.test(one.nodeName) || (/^(UL|OL)$/.test(one.nodeName) && [...one.childNodes].some((item) => item.nodeName !== "LI"))) || [...page.querySelectorAll("*")].some((one) => !fine.test(one.nodeName) || one.hasAttribute("style")) || leaves().some((one) => !one.dataset.type || !one.firstChild);
    function clean() {
      if (!strange()) return;
      const at = where();
      draw(now(), at);
    }
    // "- " at the start of a line makes a list, "# " a heading, and so on
    function signs(data) {
      if (data !== " ") return;
      const [[at, letter]] = where(), blocks = now(), one = blocks[at];
      if (one.type !== "p") return;
      const text = words(one).slice(0, letter), type = { "# ": "h", "## ": "sub", "- ": "ul", "* ": "ul", "1. ": "ol", "1) ": "ol", "> ": "quote" }[text];
      if (type) change((next) => { next[at].type = type; next[at].all.splice(0, letter); return [[at, 0], [at, 0]]; });
    }

    page.addEventListener("keydown", (event) => {
      // Not every browser says that this one is a new line, not a new paragraph
      if (event.key === "Enter" && event.shiftKey && !event.isComposing) { event.preventDefault(); if (page.isContentEditable) put("\n"); return; }
      if (event.isComposing || !(event.ctrlKey || event.metaKey) || event.altKey) return;
      const name = { b: "b", i: "i", z: event.shiftKey ? "redo" : "undo", y: "redo" }[event.key.toLowerCase()];
      if (!name || (event.shiftKey && name !== "redo")) return;
      event.preventDefault();
      press(name);
    });

    page.addEventListener("paste", (event) => {
      event.preventDefault();
      const { clipboardData: data } = event, html = data.getData("text/html"), text = data.getData("text/plain");
      if (!html && !text) { said.textContent = "Only words can be pasted here."; return; }
      const [a, b] = where(), href = /^\S+$/.test(text.trim()) && /^https?:/i.test(text.trim()) ? safe(text) : "";
      // An address on chosen words makes them a link
      if (href && spans(a, b) && a[0] === b[0]) { change((blocks, from, to) => { each(blocks, from, to, (one) => ({ ...one, a: href })); return [to, to]; }); return; }
      const come = href ? [block("p", letters(href.replace(/^https?:\/\//, "").replace(/\/$/, ""), { a: href }))] : html ? fromPage(new DOMParser().parseFromString(html, "text/html").body, true) : text.replace(/\r\n?/g, "\n").replace(/\n+$/, "").split(/\n\s*\n/).map((part) => block("p", letters(part)));
      insert(come);
    });
    function insert(come) {
      change((blocks, from, to) => {
        cut(blocks, from, to);
        const one = blocks[from[0]], rest = one.all.splice(from[1]), first = come.shift(), bare = !one.all.length;
        if (bare && first.type !== "p") one.type = first.type;
        one.all.push(...first.all);
        blocks.splice(from[0] + 1, 0, ...come);
        const end = blocks[from[0] + come.length], long = end.all.length, at = [from[0] + come.length, long];
        end.all.push(...rest);
        return [at, at];
      });
    }
    page.addEventListener("dragstart", (event) => event.preventDefault());
    page.addEventListener("drop", (event) => { event.preventDefault(); const text = event.dataTransfer.getData("text/plain"); if (text) { page.focus(); insert(text.replace(/\r\n?/g, "\n").split(/\n\s*\n/).map((part) => block("p", letters(part)))); } });

    /* ---------- The buttons and the field behind ---------- */

    function show() {
      const [a, b] = where(), blocks = now();
      if (!blocks[a[0]] || !blocks[b[0]]) return;
      let look = pending;
      if (!look) { if (spans(a, b)) { look = { b: true, i: true, k: true }; let any = false; each(blocks, a, b, (one) => { if (one.c.trim()) { any = true; for (const name of ["b", "i", "k"]) if (!one[name]) look[name] = false; } return one; }); if (!any) look = {}; } else look = style(blocks, a); }
      const types = new Set(blocks.slice(a[0], b[0] + 1).map((one) => (one.type === "sub" ? "h" : one.type)));
      for (const name of ["b", "i", "k"]) buttons[name].setAttribute("aria-pressed", String(Boolean(look[name])));
      for (const name of ["h", "ul", "ol", "quote"]) buttons[name].setAttribute("aria-pressed", String(types.size === 1 && types.has(name)));
      for (const [name, list] of [["undo", past], ["redo", ahead]]) buttons[name].setAttribute("aria-disabled", String(!list.length));
    }
    function after() {
      const blocks = now(), text = toText(blocks);
      page.toggleAttribute("data-empty", blocks.length === 1 && blocks[0].type === "p" && !blocks[0].all.length);
      show();
      if (area.value === text) return;
      mine = true;
      area.value = text;
      area.dispatchEvent(new Event("input", { bubbles: true }));
      mine = false;
      later();
    }
    function load() {
      const blocks = fromText(area.value);
      past.length = ahead.length = 0;
      lastKind = "";
      chosen = [[0, 0], [0, 0]];
      pending = null;
      page.replaceChildren(build(blocks, { editing: true }));
      stale();
      page.toggleAttribute("data-empty", !area.value.trim());
      show();
    }
    document.addEventListener("selectionchange", () => {
      if (!page.isConnected || !inside() || writing) return;
      const was = String(chosen);
      where();
      if (String(chosen) !== was) { pending = null; show(); }
    });
    // Someone else changed the field: the save bar, a draft, or your own code
    area.addEventListener("input", () => { if (!mine) load(); });
    area.form?.addEventListener("reset", () => setTimeout(load));
    // The buttons stay in sight above a long text, under whatever bar the page has
    page.addEventListener("focusin", () => { const bar = [...document.querySelectorAll(".menu-bar, .topbar")].find((one) => one.offsetHeight && getComputedStyle(one).position === "sticky"); box.style.setProperty("--bar", `${bar?.offsetHeight ?? 0}px`); });
    page.addEventListener("focusout", (event) => { if (box.contains(event.relatedTarget)) return; area.dispatchEvent(new Event("change", { bubbles: true })); area.dispatchEvent(new FocusEvent("focusout", { bubbles: true })); });
    page.addEventListener("click", (event) => { const link = event.target.closest("a"); if (link && (event.ctrlKey || event.metaKey)) open(link.href, "_blank", "noopener"); });
    box.addEventListener("pointerdown", (event) => { if (event.target === box) { event.preventDefault(); focus(); } });
    area.focus = focus;
    const mirror = () => { for (const name of ["aria-invalid", "aria-describedby"]) { const value = area.getAttribute(name); if (value === null) page.removeAttribute(name); else page.setAttribute(name, value); } if (area.required) page.setAttribute("aria-required", "true"); };
    new MutationObserver(mirror).observe(area, { attributes: true, attributeFilter: ["aria-invalid", "aria-describedby"] });
    mirror();
    load();
    // As we would write it, so nothing looks changed before anyone has typed
    const own = toText(now());
    if (area.value !== own) area.value = own;

    /* ---------- Saving by itself ---------- */

    let wait = 0, since = 0, sending = false, state = "";
    const foot = area.dataset.saves === undefined ? null : make("p", "writer-foot");
    if (foot) box.append(foot);
    const clock = () => new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
    const warn = (event) => { event.preventDefault(); event.returnValue = ""; };
    function tell(next, text) {
      state = next;
      foot.dataset.state = next;
      foot.replaceChildren(make("span", next === "failed" ? "error" : "", text));
      if (next === "failed") { const again = make("button", "button light", "Try again"); again.type = "button"; again.addEventListener("click", () => { send(); focus(); }); foot.append(again); said.textContent = text; }
      if (next === "wet" || next === "failed" || next === "saving") addEventListener("beforeunload", warn); else removeEventListener("beforeunload", warn);
    }
    function later() {
      if (!foot) return;
      const time = performance.now();
      if (state !== "wet" && !sending) { since = time; if (state !== "failed") tell("wet", "Not saved yet"); else state = "wet"; }
      clearTimeout(wait);
      if (!sending) wait = setTimeout(send, Math.max(0, Math.min(2000, since + 10000 - time))); // and every 10 seconds while someone keeps writing
    }
    function send() {
      clearTimeout(wait);
      if (sending) return;
      sending = true;
      const value = area.value;
      tell("saving", "Saving…");
      let over = false;
      const end = () => { if (over) return false; over = true; sending = false; return true; };
      area.dispatchEvent(new CustomEvent("autosave", { bubbles: true, detail: {
        value,
        saved: () => { if (!end()) return; if (area.value !== value) { state = ""; later(); } else tell("saved", `Saved at ${clock()}`); },
        failed: (message = "Not saved. Your words are still here.") => { if (end()) tell("failed", message); },
      } }));
    }
    if (foot) {
      foot.append(make("span", "", "Saves by itself"));
      document.addEventListener("visibilitychange", () => { if (document.hidden && state === "wet") send(); });
    }
  }

  const ready = window.inkReady("textarea[data-writer]", set);
  window.writer = (root = document) => { if (root.matches?.("textarea[data-writer]")) ready(root); root.querySelectorAll("textarea[data-writer]").forEach(ready); };
})();
