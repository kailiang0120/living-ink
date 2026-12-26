// Collapsing sidebar. Load in <head> without defer, so a saved state applies before the page shows.
// data-folds on .sidebar-scroll lets each group under a heading fold: data-folds="closed" starts with only the group you are in
// open. What people fold is remembered. <h2 data-icon-name="users"> gives a group its icon, which stands for it when the sidebar is collapsed. foldSidebar() in a script right after the sidebar folds it before it is seen.
// A folder tree may be the list of a group. Collapsed it goes, and its group's icon opens the sidebar until something is chosen.
// Markup: references/components.md. On small screens the sidebar is a slide-in menu and never collapses.
(() => {
  const page = document.documentElement;
  const store = { get() { try { return localStorage.getItem("sidebar"); } catch { return null; } }, set(value) { try { localStorage.setItem("sidebar", value); } catch { /* private window */ } } };
  const folds = { get() { try { return JSON.parse(localStorage.getItem("sidebar-folds")) ?? {}; } catch { return {}; } }, set(value) { try { localStorage.setItem("sidebar-folds", JSON.stringify(value)); } catch { /* private window */ } } };
  let peek = () => false; // collapsed, a group of folders opens the sidebar first
  let settle = () => {}, folding = () => {}; // keep the ink on its item while the list moves, and draw it in or out when its group folds
  window.foldSidebar = () => {
    const host = document.querySelector(".sidebar-scroll[data-folds]");
    if (!host || host.dataset.folds === "ready") return;
    const closed = host.dataset.folds === "closed", chosen = folds.get();
    host.dataset.folds = "ready";
    host.querySelectorAll("h2 + ul").forEach((list, i) => {
      const heading = list.previousElementSibling, name = heading.textContent.trim(), button = document.createElement("button");
      list.id ||= `sidebar-group-${i + 1}`;
      button.type = "button";
      button.innerHTML = '<span></span><svg class="glyph" aria-hidden="true"><use href="#icon-chevron-down"/></svg>';
      button.querySelector("span").textContent = name;
      button.setAttribute("aria-label", name);
      if (heading.dataset.iconName) button.insertAdjacentHTML("afterbegin", `<svg class="glyph group-icon" aria-hidden="true"><use href="#icon-${heading.dataset.iconName}"/></svg>`);
      button.setAttribute("aria-controls", list.id);
      heading.replaceChildren(button);
      const show = (open) => { button.setAttribute("aria-expanded", String(open)); list.toggleAttribute("data-folded", !open); };
      show(Boolean(list.querySelector("[aria-current]")) || (chosen[name] ?? !closed));
      let moving;
      button.addEventListener("click", () => {
        if (peek(list, button) && !list.hasAttribute("data-folded")) return;
        const open = list.hasAttribute("data-folded"), was = list.offsetHeight; // part of the way, when it is pressed again while moving
        moving?.cancel();
        folds.set({ ...folds.get(), [name]: open });
        list.removeAttribute("data-folded");
        button.setAttribute("aria-expanded", String(open));
        const end = () => { moving = null; show(open); folding(list, open, true); settle(); };
        if (matchMedia("(prefers-reduced-motion: reduce)").matches) return end();
        folding(list, open);
        const space = getComputedStyle(list).marginBottom;
        const one = moving = list.animate({ marginBottom: open ? ["0px", space] : [space, "0px"], height: [`${was}px`, `${open ? list.offsetHeight : 0}px`], overflow: ["clip", "clip"] }, { duration: open ? 260 : 240, easing: "cubic-bezier(0.3, 0, 0.1, 1)" });
        one.onfinish = end;
        const follow = () => { if (moving !== one) return; settle(); requestAnimationFrame(follow); };
        requestAnimationFrame(follow);
      });
    });
  };
  if (store.get() === "collapsed") page.dataset.sidebar = "collapsed";

  const begin = () => window.inkReady && window.inkReady(".sidebar", (sidebar) => {
    window.foldSidebar();
    const toggles = [...document.querySelectorAll("[data-sidebar-toggle]")]; // the one in the sidebar, and any in the page
    const narrow = () => page.dataset.sidebar === "collapsed" && matchMedia("(min-width: 64.01rem)").matches;
    const folders = () => [...sidebar.querySelectorAll(".sidebar-scroll[data-folds] h2 + .tree")].map((list) => ({ list, heading: list.previousElementSibling }));

    function refresh() {
      const closed = page.dataset.sidebar === "collapsed";
      for (const toggle of toggles) {
        toggle.setAttribute("aria-expanded", String(!closed));
        toggle.setAttribute("aria-label", closed ? "Expand sidebar" : "Collapse sidebar");
      }
      for (const { heading, list } of folders()) heading.firstElementChild?.setAttribute("aria-expanded", String(!narrow() && !list.hasAttribute("data-folded")));
    }
    let again = () => {}; // draws the ink from its icon once more
    let rest = () => {}; // what the search does when the sidebar opens or closes
    let visit = null; // the button that opened it for a search or for the folders. It collapses again afterwards
    for (const toggle of toggles) toggle.addEventListener("click", () => { visit = null; turn(page.dataset.sidebar === "collapsed"); store.set(page.dataset.sidebar ?? "open"); });
    function turn(open) {
      // Folder trees close and open with the edge. Their names keep their width, so they are covered and not cut shorter and shorter
      const trees = matchMedia("(prefers-reduced-motion: reduce)").matches ? [] : [...sidebar.querySelectorAll(".sidebar-scroll .tree")], was = trees.map((one) => [one.offsetWidth, one.offsetHeight]);
      if (open) delete page.dataset.sidebar;
      else page.dataset.sidebar = "collapsed";
      trees.forEach((one, i) => {
        for (const move of one.getAnimations()) if (move.id === "edge") move.cancel();
        one.toggleAttribute("data-closing", !open && was[i][1] > 0);
        if (!open && was[i][0]) one.dataset.wide = was[i][0];
        const high = open ? one.offsetHeight : was[i][1], space = getComputedStyle(one).marginBottom, wide = one.dataset.wide ? { width: [`${one.dataset.wide}px`, `${one.dataset.wide}px`] } : {};
        const move = high && one.animate({ height: [`${high}px`, "0px"], marginBottom: [space, "0px"], overflow: ["clip", "clip"], ...wide }, { id: "edge", duration: 320, easing: "cubic-bezier(0.3, 0, 0.1, 1)", direction: open ? "reverse" : "normal" });
        if (move && !open) move.onfinish = () => one.removeAttribute("data-closing");
      });
      refresh();
      rest();
      if (open) again();
      // Folded groups show their icons in the narrow one, so the list is longer there: keep the current page in view
      const host = sidebar.querySelector(".sidebar-scroll"), here = host.querySelector("[aria-current]:not(.tree *)");
      if (here?.offsetHeight) { const box = here.getBoundingClientRect(), frame = host.getBoundingClientRect(); if (box.top < frame.top || box.bottom > frame.bottom) host.scrollTop += box.top - frame.top - frame.height / 2; }
      settle();
    }

    // Collapsed, the search is an icon. It opens the sidebar with the cursor in the field, for as long as the search takes
    const field = sidebar.querySelector(".sidebar-find input");
    if (field) {
      const find = document.createElement("button");
      find.type = "button";
      find.className = "find-open"; // it lies over the field, which has closed to a square
      find.setAttribute("aria-label", field.getAttribute("aria-label") ?? field.placeholder);
      find.dataset.tip = find.getAttribute("aria-label");
      find.dataset.tipSide = "right";
      field.after(find);
      rest = () => {
        const closed = page.dataset.sidebar === "collapsed" && matchMedia("(min-width: 64.01rem)").matches;
        field.tabIndex = closed ? -1 : 0;
        if (!closed) field.removeAttribute("aria-hidden");
        if (closed) field.setAttribute("aria-hidden", "true");
        if (closed && field.value) { field.value = ""; field.dispatchEvent(new Event("input", { bubbles: true })); }
      };
      rest();
      addEventListener("resize", () => rest());
      find.addEventListener("click", () => { visit = find; turn(true); field.focus({ preventScroll: true }); });
    }
    const leave = (back) => {
      if (!visit) return;
      const from = visit;
      visit = null;
      turn(false);
      if (back) from.focus();
    };
    sidebar.addEventListener("keydown", (event) => { if (event.key === "Escape" && visit) { event.preventDefault(); leave(true); } });
    sidebar.addEventListener("click", (event) => { if (event.target.closest("a.sidebar-item")) leave(); });
    sidebar.addEventListener("pick", () => leave(true)); // a file was chosen in a folder tree
    document.addEventListener("pointerdown", (event) => { if (!sidebar.contains(event.target)) leave(); });
    sidebar.addEventListener("focusout", (event) => { if (event.relatedTarget && !sidebar.contains(event.relatedTarget)) leave(); });
    // Folders without their names say nothing. So the icon of their group opens the sidebar, for as long as it takes to choose
    peek = (list, button) => {
      if (!list.matches(".tree") || !narrow()) return false;
      visit = button;
      turn(true);
      return true;
    };

    // Titles are removed from the finished squares, so each item keeps its name here. tips.js shows it beside the square
    for (const item of sidebar.querySelectorAll(".sidebar-scroll a")) {
      const [name, count] = [...item.querySelectorAll("span")].map((part) => part.textContent.trim());
      item.setAttribute("aria-label", count ? `${name}, ${count}` : name);
    }

    refresh();

    // The ink sits on the current page, and flows when that changes
    const host = sidebar.querySelector(".sidebar-scroll"), flow = window.inkFlow?.(host);
    if (!flow) return;
    // In a group with an icon, a line of ink runs down from the icon and then fills the item. It is drawn from the icon when an
    // item is chosen or its group opens, and goes back up when the group folds. While the page scrolls, it only follows along
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    const stem = document.createElementNS("http://www.w3.org/2000/svg", "svg"), line = stem.appendChild(document.createElementNS(stem.namespaceURI, "path"));
    stem.setAttribute("class", "sidebar-stem");
    stem.setAttribute("aria-hidden", "true");
    host.append(stem);
    const current = () => host.querySelector("[aria-current]:not(.tree *)"); // a folder tree draws its own ink
    const LINE = 0.6; // this part of the way is the line, the rest is the item
    let list = null, group = null, held = null, picked = null, closing = null, start = 0, end = 0, bare = false, out = 1, goal = 1, frame = 0;
    function paint() {
      const top = group?.offsetTop ?? 0, down = (start + end) / 2 - top, part = Math.min(1, out / LINE), fill = Math.max(0, (out - LINE) / (1 - LINE));
      const cut = closing && closing === list ? Math.max(0, end - list.offsetTop - list.offsetHeight) : 0; // never below a list that is closing
      const clip = fill < 1 || cut ? `inset(0 ${((1 - fill) * 100).toFixed(1)}% ${cut.toFixed(1)}px 0 round var(--radius))` : "";
      for (const layer of flow.layers) layer.style.clipPath = clip;
      const shown = !bare && held?.offsetHeight && group?.offsetHeight && down > 8 && part > 0;
      stem.style.display = shown ? "" : "none";
      if (!shown) return;
      stem.style.top = `${top}px`;
      stem.style.height = `${group.offsetHeight}px`;
      line.setAttribute("d", `M2 0V${(down - 8).toFixed(2)}Q2 ${down.toFixed(2)} 10 ${down.toFixed(2)}H15`);
      const long = part < 1 ? line.getTotalLength() : 0;
      line.style.strokeDasharray = long ? `${(long * part).toFixed(1)} ${(long + 9).toFixed(1)}` : "";
    }
    flow.painted = (from = 0, to = 0) => { start = from; end = to; paint(); };
    function draw(to, then) {
      if (to !== LINE) bare = false;
      cancelAnimationFrame(frame);
      goal = to;
      const from = out, first = performance.now(), time = (to ? 260 + Math.min(200, (end - (group?.offsetTop ?? end)) * 0.6) : 150) * Math.abs(to - from);
      const step = (now) => {
        const t = calm.matches || !time ? 1 : Math.min(1, Math.max(0, (now - first) / time));
        out = from + (to - from) * (to ? 1 - (1 - t) ** 2.4 : t * (2 - t));
        paint();
        if (t < 1) frame = requestAnimationFrame(step); else then?.();
      };
      step(first);
    }
    const move = (how) => {
      const here = picked ?? current();
      held = here;
      list = here?.closest("ul") ?? null;
      group = list?.previousElementSibling?.matches("[data-icon-name]") ? list : null;
      host.toggleAttribute("data-stepped", Boolean(group));
      flow.to(here, how);
      paint(); // a search may have hidden the item, and its line goes with it
      if (!goal && !closing && !picked && here?.offsetHeight) draw(1);
    };
    settle = () => move({ jump: true });
    folding = (which, open, done) => {
      if (!which.contains(picked ?? current())) return;
      closing = done ? null : which;
      if (done) { if (!open) { cancelAnimationFrame(frame); out = goal = 0; } return; }
      settle();
      draw(open ? 1 : 0);
    };
    // The sidebar opens: the ink leaves the square it filled, and comes down from the icon again
    again = () => {
      if (!group?.offsetHeight || !goal) return;
      bare = true;
      draw(LINE, () => { bare = false; out = 0; draw(1); });
    };
    out = 0;
    settle();
    draw(1);
    // Chosen by hand: back up to the icon, then straight down to the new one, whatever the page scrolls past on the way
    let later = 0;
    host.addEventListener("click", (event) => {
      const link = event.target.closest("a.sidebar-item");
      if (!link || event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || link.pathname !== location.pathname || !link.hash) return;
      if (link === (picked ?? current())) return;
      picked = link;
      clearTimeout(later);
      later = setTimeout(() => { picked = null; move(); }, 1600);
      draw(0, () => { settle(); draw(1); });
    }, true);
    new MutationObserver((changes) => { if (changes.some(({ target }) => target.matches("li, h2, ul"))) settle(); }).observe(host, { subtree: true, attributes: true, attributeFilter: ["hidden"] });
    new MutationObserver(() => { if (picked && !picked.hasAttribute("aria-current")) return; if (picked) { picked = null; clearTimeout(later); if (!goal) return; } move(); }).observe(host, { subtree: true, attributes: true, attributeFilter: ["aria-current"] });
  });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", begin); else begin();
})();
