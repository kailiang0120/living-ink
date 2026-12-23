// Folder tree. One line of ink runs from the top folder to the chosen file; when that changes, it goes back only as far as it must.
//   <ul class="tree" aria-label="Files">
//     <li data-open><span>Repairs</span><ul><li aria-current="true"><span>Cord.pdf</span><small>2 MB</small></li></ul></li>
//     <li data-load><span>Old loans</span></li>
//   </ul>
//   data-open          the folder starts open
//   data-load          its contents are fetched when it opens, with the "open" event
//   data-icon-name     another icon for a file, such as "image"
//   data-pick="folders" on the tree: people choose a folder, such as where to move something
// A name may be a link: <li><a href="…">Rules.pdf</a></li>
//   "pick" event: detail.item, detail.name, detail.path (names from the top)
//   "open" event, for data-load: detail.item, then detail.fill("<li>…</li>") or detail.failed("Why, and what to do.")
//   tree.choose(li) chooses from code and opens the folders around it
(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const make = (tag, name, words) => { const one = document.createElement(tag); if (name) one.className = name; if (words) one.textContent = words; return one; };
  const icon = (name, more = "") => `<svg class="glyph ${more}" aria-hidden="true"><use href="#icon-${name}"/></svg>`;
  let ids = 0;

  function start(tree) {
    const folders = tree.dataset.pick === "folders";
    const inner = (item) => item.querySelector(":scope > .tree-fold > ul");
    const isFolder = (item) => item.hasAttribute("aria-expanded");
    const isOpen = (item) => item.getAttribute("aria-expanded") === "true";
    const above = (item) => { const up = item.parentElement.closest(".tree li"); return tree.contains(up) ? up : null; };
    const nameOf = (item) => item.querySelector(":scope > .tree-row > .tree-name").textContent.trim();
    const chainOf = (item) => { const all = []; for (let one = item; one; one = above(one)) all.unshift(one); return all; };
    let chosen = null;

    /* ---------- The rows ---------- */

    function prepare(list, level) {
      if (level > 1) list.setAttribute("role", "group");
      const items = [...list.children].filter((one) => one.matches("li"));
      for (const item of items) {
        const name = item.querySelector(":scope > :is(span, a)"), note = item.querySelector(":scope > small"), under = item.querySelector(":scope > ul"), folder = Boolean(under) || "load" in item.dataset;
        const row = make("div", "tree-row");
        row.dataset.animate = "";
        name.classList.add("tree-name");
        name.id ||= `tree-${++ids}`;
        name.dataset.tipCut = "";
        if (name.matches("a")) name.tabIndex = -1;
        row.innerHTML = folder ? icon("folder", "is-shut") + icon("folder-open", "is-open") : icon(item.dataset.iconName ?? "file");
        row.append(name);
        if (note) row.append(note); else if (under) row.append(make("small", "", String(under.children.length)));
        item.setAttribute("role", "treeitem");
        item.setAttribute("aria-level", level);
        item.setAttribute("aria-labelledby", name.id);
        item.setAttribute("aria-selected", "false");
        item.tabIndex = -1;
        item.prepend(row);
        if (folder) {
          const fold = make("div", "tree-fold");
          fold.append(under ?? make("ul"));
          fold.firstChild.setAttribute("role", "group");
          item.append(fold);
          item.setAttribute("aria-expanded", String("open" in item.dataset && Boolean(under)));
          prepare(fold.firstChild, level + 1);
        }
      }
      const now = items.find((one) => one.hasAttribute("aria-current"));
      if (now) { now.removeAttribute("aria-current"); chosen = now; }
    }

    /* ---------- The ink ---------- */

    let links = [], aim = [], end = null, shown = 0, frame = 0, before = 0;
    const same = () => { let n = 0; while (n < links.length && n < aim.length && links[n].item === aim[n]) n++; return n; };
    // The curve is the one the pale lines take, so the ink covers them exactly
    function measure() {
      let long = 0;
      for (const link of links) {
        const y = link.item.offsetTop + link.item.firstElementChild.offsetHeight / 2;
        if (y !== link.y) { link.y = y; link.line.setAttribute("d", `M2 0V${y - 8}Q2 ${y} 10 ${y}H15`); link.long = link.line.getTotalLength(); }
        link.from = long;
        long += link.long;
      }
      return long;
    }
    function paint() {
      for (const link of links) {
        const part = Math.max(0, Math.min(link.long, shown - link.from));
        link.line.style.visibility = part > 0.2 ? "" : "hidden";
        link.line.style.strokeDasharray = `${part.toFixed(2)} ${(link.long + 20).toFixed(2)}`;
      }
    }
    function tick(time) {
      const passed = Math.min(0.05, (time - (before || time)) / 1000);
      before = time;
      let full = measure();
      const kept = same(), back = kept < links.length;
      const to = back ? (kept ? links[kept - 1].from + links[kept - 1].long : 0) : full;
      const step = calm.matches ? Infinity : passed * (260 + Math.abs(to - shown) * 13);
      shown = Math.abs(to - shown) <= step ? to : shown + Math.sign(to - shown) * step;
      if (shown === to && back) { // back at the folder both share: the rest of the way is new
        for (const link of links.splice(kept)) link.svg.remove();
      }
      if (shown === to && links.length < aim.length) {
        for (const item of aim.slice(links.length)) {
          const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg"), line = document.createElementNS("http://www.w3.org/2000/svg", "path");
          svg.setAttribute("class", "tree-ink");
          svg.setAttribute("aria-hidden", "true");
          svg.append(line);
          item.parentElement.parentElement.append(svg);
          links.push({ item, svg, line });
        }
        full = measure();
        if (calm.matches) shown = full;
      }
      paint();
      if (shown === full && links.length === aim.length && same() === aim.length) {
        frame = 0; before = 0;
        end?.setAttribute(end === chosen ? "data-inked" : "data-holds", "");
      } else frame = requestAnimationFrame(tick);
    }
    // The ink stops at the first closed folder on the way, which then says the chosen file is inside
    function run() {
      const chain = chosen ? chainOf(chosen) : [], shut = chain.findIndex((one) => one !== chosen && !isOpen(one));
      const seen = shut < 0 ? chain : chain.slice(0, shut + 1);
      if (end !== seen.at(-1) || (end === chosen) !== (shut < 0)) for (const one of tree.querySelectorAll("[data-inked], [data-holds]")) { one.removeAttribute("data-inked"); one.removeAttribute("data-holds"); }
      end = seen.at(-1) ?? null;
      aim = seen.slice(1);
      if (!frame) { before = 0; if (calm.matches) tick(0); else frame = requestAnimationFrame(tick); }
    }

    /* ---------- Opening, choosing, moving ---------- */

    function wait(item) {
      const list = inner(item), say = (words, wrong) => {
        const line = make("li", `tree-says${wrong ? " error" : ""}`);
        line.setAttribute("role", "none");
        line.append(make("span", "", words));
        line.firstChild.setAttribute("role", wrong ? "alert" : "status");
        list.replaceChildren(line);
        return line;
      };
      if (item.hasAttribute("aria-busy")) return;
      item.setAttribute("aria-busy", "true");
      say("Opening…");
      const done = () => item.removeAttribute("aria-busy");
      tree.dispatchEvent(new CustomEvent("open", { detail: {
        item,
        fill(rows) {
          done();
          delete item.dataset.load;
          const held = list.contains(document.activeElement);
          if (typeof rows === "string") list.innerHTML = rows; else list.replaceChildren(...rows);
          const many = list.children.length;
          prepare(list, Number(item.getAttribute("aria-level")) + 1);
          if (!many) say("Nothing in here yet");
          if (!item.querySelector(":scope > .tree-row > small")) item.firstElementChild.append(make("small", "", String(many)));
          if (held) focus(item);
          run();
        },
        failed(words) {
          done();
          const again = make("button", "button light", "Try again");
          again.type = "button";
          again.addEventListener("click", (event) => { event.stopPropagation(); focus(item); wait(item); });
          say(words, true).append(again);
        },
      } }));
    }
    function open(item, yes = !isOpen(item)) {
      if (!isFolder(item) || isOpen(item) === yes) return;
      if (!yes && item !== document.activeElement && item.contains(document.activeElement)) focus(item);
      item.setAttribute("aria-expanded", String(yes));
      if (yes && "load" in item.dataset) wait(item);
      run();
    }
    function focus(item, quiet) {
      for (const one of tree.querySelectorAll('li[tabindex="0"]')) one.tabIndex = -1;
      item.tabIndex = 0;
      if (!quiet) item.focus();
    }
    function choose(item, say = true) {
      for (const one of chainOf(item).slice(0, -1)) open(one, true);
      chosen?.setAttribute("aria-selected", "false");
      item.setAttribute("aria-selected", "true");
      const changed = chosen !== item;
      chosen = item;
      focus(item, true);
      run();
      if (say && changed) tree.dispatchEvent(new CustomEvent("pick", { bubbles: true, detail: { item, name: nameOf(item), path: chainOf(item).map(nameOf) } }));
    }
    const press = (item) => {
      if (!isFolder(item)) choose(item);
      else if (!folders) open(item);
      else if (chosen === item) open(item);
      else { choose(item); open(item, true); }
    };
    tree.choose = (item) => choose(item, false);

    tree.addEventListener("click", (event) => {
      const row = event.target.closest(".tree-row");
      if (!row) return;
      const item = row.parentElement;
      focus(item);
      if (folders && isFolder(item) && event.target.closest(".glyph")) open(item); else press(item);
    });

    let typed = "", clock = 0;
    tree.addEventListener("keydown", (event) => {
      const item = event.target;
      if (!item.matches("[role=treeitem]") || event.ctrlKey || event.metaKey || event.altKey) return;
      const all = [...tree.querySelectorAll("[role=treeitem]")].filter((one) => chainOf(one).slice(0, -1).every(isOpen)), at = all.indexOf(item);
      let to = null;
      if (event.key === "ArrowDown") to = all[at + 1];
      else if (event.key === "ArrowUp") to = all[at - 1];
      else if (event.key === "Home") to = all[0];
      else if (event.key === "End") to = all.at(-1);
      else if (event.key === "ArrowRight") { if (isFolder(item)) { if (isOpen(item)) to = inner(item).querySelector("[role=treeitem]"); else open(item, true); } }
      else if (event.key === "ArrowLeft") { if (isFolder(item) && isOpen(item)) open(item, false); else to = above(item); }
      else if (event.key === "Enter" || (event.key === " " && !typed)) { const link = item.querySelector(":scope > .tree-row > a"); if (link) link.click(); else press(item); }
      else if (event.key.length === 1) {
        clearTimeout(clock);
        clock = setTimeout(() => { typed = ""; }, 600);
        typed += event.key.toLowerCase();
        const from = typed.length > 1 ? at : at + 1;
        to = [...all.slice(from), ...all.slice(0, from)].find((one) => nameOf(one).toLowerCase().startsWith(typed));
      } else return;
      event.preventDefault();
      if (to) focus(to);
    });

    tree.setAttribute("role", "tree");
    prepare(tree, 1);
    const first = chosen;
    chosen = null;
    if (first) choose(first, false); else if (tree.firstElementChild) focus(tree.firstElementChild, true);
    // A folder opening further up moves the rest down: the ink keeps to its row
    new ResizeObserver(() => { if (links.length && !frame) { const all = shown === links.at(-1).from + links.at(-1).long, full = measure(); if (all) shown = full; paint(); } }).observe(tree);
  }

  const wake = () => document.querySelectorAll("ul.tree:not([role])").forEach(start);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", wake); else wake();
})();
