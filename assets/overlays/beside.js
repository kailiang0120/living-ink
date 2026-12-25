// Side panel: one record beside its list. Load after icons.js. Markup: references/components.md.
//   <div class="beside" id="loans">
//     <div class="beside-list"> …a table or list with a <button class="open-row" data-key="418">Belt sander</button> in each row… </div>
//     <dialog class="beside-panel"> <header><h3></h3> …</header> <div class="beside-body"></div> </dialog>
//   </div>
//   document.querySelector("#loans").fill = (key, panel) => { …put the record in the panel… }
// The panel's edge is a line of ink that bulges towards the open row, and flows along as another is chosen. The list stays
// usable: arrow keys on a row, or the two arrows in the panel, go to the next record. Escape closes. On a phone the panel
// covers the screen. beside.show(key) and beside.close() do the same from code; "closed" is sent when it closes.
(() => {
  const NS = "http://www.w3.org/2000/svg";
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const wide = matchMedia("(min-width: 48.01rem)");

  function set(box) {
    const list = box.querySelector(".beside-list"), panel = box.querySelector(".beside-panel");
    const title = panel.querySelector("header :is(h2, h3, h4)");
    title.tabIndex = -1;
    title.id ||= `${box.id || "beside"}-title`;
    panel.setAttribute("aria-labelledby", title.id);
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("class", "beside-edge");
    svg.setAttribute("aria-hidden", "true");
    svg.innerHTML = '<path class="bulge"/><path class="edge"/>';
    const [bulge, edge] = svg.children;
    box.append(svg);

    const buttons = () => [...list.querySelectorAll(".open-row")].filter((one) => one.offsetParent);
    const rowOf = (button) => button.closest("tr, li") ?? button;
    let key = null, frame = 0, before = 0;
    let y = 0, speed = 0, deep = 0, reach = 0, closing = false; // where the bulge is, how deep, and how much of the edge is drawn

    // The same record may be there twice, such as in a board and in a table that takes turns with it. The one in sight counts
    const current = () => { const all = [...list.querySelectorAll(`.open-row[data-key="${CSS.escape(key ?? "")}"]`)]; return all.find((one) => one.offsetParent) ?? all[0]; };
    const unmark = () => { for (const one of list.querySelectorAll(".open-row[aria-expanded]")) { one.removeAttribute("aria-expanded"); rowOf(one).removeAttribute("data-open"); } };
    function goal() {
      const button = current();
      if (!button?.offsetParent) return null;
      const row = rowOf(button).getBoundingClientRect(), frameBox = box.getBoundingClientRect(), listBox = list.getBoundingClientRect();
      const middle = (row.top + row.bottom) / 2;
      return { y: middle - frameBox.top, seen: middle > listBox.top + 8 && middle < listBox.bottom - 8 };
    }
    function draw() {
      const h = box.clientHeight, x = panel.getBoundingClientRect().left - box.getBoundingClientRect().left - box.clientLeft;
      const top = y - (y + 2) * reach, bottom = y + (h + 2 - y) * reach;
      const d = deep * Math.max(0.35, 1 - Math.abs(speed) / 2600), half = 20 + Math.min(16, Math.abs(speed) / 90); // it stretches as it runs
      const bump = `C${x} ${y - half * 0.45} ${x - d} ${y - half * 0.5} ${x - d} ${y}C${x - d} ${y + half * 0.5} ${x} ${y + half * 0.45} ${x} ${y + half}`;
      edge.setAttribute("d", `M${x} ${Math.min(top, y - half)}V${y - half}${bump}V${Math.max(bottom, y + half)}`);
      bulge.setAttribute("d", `M${x + 1} ${y - half}H${x}${bump}H${x + 1}Z`);
      svg.style.opacity = Math.min(1, reach * 6);
    }
    function tick(time) {
      let left = Math.min(0.05, (time - (before || time)) / 1000);
      before = time;
      const to = goal();
      const depth = closing || !to?.seen ? 0 : 12, open = closing ? 0 : 1;
      for (; left > 0; left -= 1 / 120) {
        if (to) { speed += ((to.y - y) * 210 - speed * 24) / 120; y += speed / 120; }
        deep += (depth - deep) * (12 / 120);
        reach += (open - reach) * ((closing ? 16 : 8) / 120);
      }
      const still = (!to || (Math.abs(to.y - y) < 0.2 && Math.abs(speed) < 2)) && Math.abs(depth - deep) < 0.05 && Math.abs(open - reach) < 0.002 && !panel.getAnimations().length && !box.getAnimations().length;
      if (still) { if (to) y = to.y; speed = 0; deep = depth; reach = open; }
      draw();
      if (still) { frame = 0; before = 0; } else frame = requestAnimationFrame(tick);
    }
    const wake = () => {
      if (!wide.matches || !panel.open) return;
      if (calm.matches) { const to = goal(); if (to) y = to.y; deep = to?.seen ? 12 : 0; reach = 1; return draw(); }
      if (!frame) frame = requestAnimationFrame(tick);
    };

    const next = panel.querySelector("[data-next]"), last = panel.querySelector("[data-previous]");
    let seeking = 0;
    box.show = (to, { focus = true } = {}) => {
      const from = current();
      const fresh = !panel.open;
      const back = !fresh && from && buttons().indexOf(from) > buttons().findIndex((one) => one.dataset.key === String(to));
      unmark();
      key = String(to);
      const button = current();
      if (button) { button.setAttribute("aria-expanded", "true"); rowOf(button).setAttribute("data-open", ""); }
      box.fill?.(key, panel);
      const all = buttons(), at = all.indexOf(button);
      if (last) last.disabled = at <= 0;
      if (next) next.disabled = at < 0 || at === all.length - 1;
      closing = false;
      if (fresh) {
        if (wide.matches) { const held = document.activeElement; panel.show(); if (!focus) (button ?? held)?.focus({ preventScroll: true }); const to = goal(); y = to?.y ?? 0; speed = deep = reach = 0; }
        else panel.showModal();
        box.setAttribute("data-beside", "");
      } else if (!calm.matches) {
        panel.querySelector(".beside-body")?.animate([{ opacity: 0, translate: `0 ${back ? -14 : 14}px` }, { opacity: 1, translate: "0 0" }], { duration: 220, easing: "ease-out" });
      }
      if (focus) title.focus({ preventScroll: true });
      // It may have been opened from a search or a notice, and the list has just become narrower. That takes a moment
      clearTimeout(seeking);
      seeking = setTimeout(() => { if (panel.open && button?.offsetParent) rowOf(button).scrollIntoView({ block: "nearest", inline: "nearest", behavior: calm.matches ? "auto" : "smooth" }); }, fresh && !calm.matches ? 340 : 0);
      wake();
    };
    let ending = 0;
    box.close = () => {
      if (!panel.open || closing) return;
      const button = current(), at = buttons().indexOf(button), inside = panel.contains(document.activeElement) || !wide.matches;
      closing = true;
      box.removeAttribute("data-beside");
      const end = () => {
        if (!closing) return;
        clearTimeout(ending);
        closing = false;
        panel.close();
        svg.style.opacity = 0;
        unmark();
        // A record that was deleted hands the focus to the one that took its place
        if (inside) { const all = buttons(); (all.includes(button) ? button : all[Math.min(Math.max(at, 0), all.length - 1)])?.focus({ preventScroll: true }); }
        key = null;
        box.dispatchEvent(new CustomEvent("closed"));
      };
      if (calm.matches) return end();
      if (wide.matches && !frame) frame = requestAnimationFrame(tick);
      ending = setTimeout(end, 280);
    };

    list.addEventListener("click", (event) => {
      let button = event.target.closest(".open-row");
      // The whole row opens it, except its own controls and text someone is selecting
      if (!button && !event.target.closest("a, button, input, label, select") && !String(getSelection())) button = event.target.closest("tr, li")?.querySelector(".open-row");
      if (!button) return;
      if (button.dataset.key === key && !closing) box.close();
      else box.show(button.dataset.key, { focus: !wide.matches });
    });
    list.addEventListener("keydown", (event) => {
      const button = event.target.closest(".open-row"), step = { ArrowDown: 1, ArrowUp: -1 }[event.key], now = document.activeElement;
      // A board has its own arrow keys. The panel goes along with them
      if (button && event.defaultPrevented && now !== button && now.matches(".open-row") && panel.open && !event.shiftKey) return box.show(now.dataset.key, { focus: false });
      if (!button || !step || event.defaultPrevented || event.shiftKey || event.ctrlKey || event.metaKey || event.altKey) return;
      const to = buttons()[buttons().indexOf(button) + step];
      if (!to) return;
      event.preventDefault();
      to.focus();
      if (panel.open) box.show(to.dataset.key, { focus: false });
    });
    const go = (step) => { const to = buttons()[buttons().indexOf(current()) + step]; if (to) { box.show(to.dataset.key, { focus: false }); to.scrollIntoView({ block: "nearest" }); } };
    next?.addEventListener("click", () => go(1));
    last?.addEventListener("click", () => go(-1));
    panel.querySelector("[data-close]")?.addEventListener("click", () => box.close());
    box.addEventListener("keydown", (event) => { if (event.key === "Escape" && panel.open && !event.defaultPrevented) { event.preventDefault(); box.close(); } });
    panel.addEventListener("cancel", (event) => { event.preventDefault(); box.close(); });
    new ResizeObserver(wake).observe(box);
    new ResizeObserver(wake).observe(panel);
    list.addEventListener("scroll", wake, true);
    // A sorted or filtered list moves the open row
    new MutationObserver(wake).observe(list, { childList: true, subtree: true });
    // Turning a tablet: open it again in the way that fits
    wide.addEventListener("change", () => { if (!panel.open) return; panel.close(); if (wide.matches) { panel.show(); wake(); } else { svg.style.opacity = 0; panel.showModal(); } });
  }
  window.inkReady(".beside", set);
})();
