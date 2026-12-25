// Sortable list: things in an order people decide. Each is a bead on one ink thread; pull a bead and the thread comes along. Load after icons.js and dialogs.js.
//   <ol class="order" aria-label="What to repair first">
//     <li data-id="7"><strong>Belt sander</strong><span class="quiet">The cord is loose</span></li>
//   </ol>
//   ol has numbers, ul only beads        data-read on the list: it shows an order and nobody can change it
// Drag a row with the mouse, or its button with a finger. The button also opens a menu: up, down, to the top, to the bottom.
// Tab stops at one row, the arrow keys go on from there, and Shift with ↑ or ↓ moves the row.
//   list.addEventListener("move", (event) => { …event.detail.ids, .id, .from, .to… })     ids: all of them, in their new order. Then
//     event.detail.saved()            the bead dries
//     event.detail.failed("words")    the old order comes back, and people can try again
// Pressing a key many times is one change. Rows you add, remove or move from your own code are noticed.
(() => {
  const NS = "http://www.w3.org/2000/svg";
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const icon = (name) => `<svg class="glyph" aria-hidden="true"><use href="#icon-${name}"/></svg>`;
  const make = (tag, className = "", text = "") => { const one = document.createElement(tag); if (className) one.className = className; one.textContent = text; return one; };
  let count = 0;

  function set(list) {
    const able = !("read" in list.dataset), ranked = list.matches("ol");
    const rows = () => [...list.children].filter((one) => one.matches("li:not(.order-thread)") && !one.hidden), idOf = (row) => row.dataset.id ?? "", titleOf = (row) => (row.querySelector("strong, a") ?? row.querySelector(".order-words") ?? row).textContent.trim();
    const thread = make("li", "order-thread"), svg = document.createElementNS(NS, "svg"), line = document.createElementNS(NS, "path");
    thread.setAttribute("aria-hidden", "true");
    svg.append(line);
    thread.append(svg);
    list.setAttribute("role", "list"); // Safari forgets that it is one when it has no marks of its own
    list.prepend(thread);

    /* ---------- The menu ---------- */

    const menu = make("div", "menu"), grip = make("button", "button light icon order-grip"), said = make("p", "visually-hidden"), help = make("p", "", "Arrow keys go from row to row. With Shift they move the row.");
    let about = null;
    const steps = [["arrow-up", "Move up", () => -1], ["arrow-down", "Move down", () => 1], ["", "To the top", (at) => -at], ["", "To the bottom", (at, many) => many - 1 - at]];
    if (able) {
      Object.assign(menu, { id: `order-menu-${++count}`, popover: "auto" });
      menu.setAttribute("role", "menu");
      for (const [mark, words, by] of steps) {
        const item = make("button");
        item.type = "button";
        item.setAttribute("role", "menuitem");
        item.innerHTML = mark ? icon(mark) : '<svg class="glyph" aria-hidden="true"></svg>';
        item.append(make("span", "", words));
        item.addEventListener("click", () => { const all = rows(), at = all.indexOf(about), row = about; shift(row, at + by(at, all.length)); row.orderGrip.focus({ preventScroll: true }); });
        menu.append(item);
      }
      help.id = `order-help-${count}`;
      help.hidden = true;
      said.setAttribute("role", "status");
      list.after(said, help);
      (list.closest("dialog") ?? document.body).append(menu);
      grip.type = "button";
      grip.innerHTML = icon("drag");
      for (const [name, value] of [["popovertarget", menu.id], ["aria-haspopup", "menu"], ["aria-expanded", "false"], ["aria-describedby", help.id], ["data-tip", "Move"], ["data-tip-keys", "Shift \u2191 \u2193"]]) grip.setAttribute(name, value);
    }
    function take(row) {
      const all = rows(), at = all.indexOf(row);
      about = row;
      menu.at = row.orderGrip;
      menu.setAttribute("aria-label", `Move ${titleOf(row)}`);
      steps.forEach(([, , by], i) => { const to = by(at, all.length); menu.children[i].disabled = to === 0 || at + to < 0 || at + to >= all.length; });
    }
    menu.addEventListener("beforetoggle", (event) => about?.orderGrip.setAttribute("aria-expanded", String(event.newState === "open")));
    list.addEventListener("click", (event) => {
      const button = event.target.closest(".order-grip"), row = button?.closest("li");
      if (!row) return;
      // Open for another row: browsers take this button for a part of the open menu, and would only close it
      const other = menu.matches(":popover-open") && about !== row;
      if (other) { event.preventDefault(); about.orderGrip.setAttribute("aria-expanded", "false"); menu.hidePopover(); }
      take(row);
      if (other) menu.showPopover();
    });

    /* ---------- Rows ---------- */

    let here = null; // the row Tab stops at
    function dress(row) {
      if (!row.orderBead) {
        row.orderBead = make("span", "order-bead");
        row.orderBead.setAttribute("aria-hidden", "true");
        row.orderGrip = grip.cloneNode(true);
        row.orderGrip.tabIndex = -1;
      }
      if (row.firstElementChild !== row.orderBead) {
        const words = make("span", "order-words"); // what was in the row, together
        words.append(...[...row.childNodes].filter((node) => node !== row.orderBead && node !== row.orderGrip));
        row.replaceChildren(row.orderBead, words);
        if (able) row.append(row.orderGrip);
      }
      const title = titleOf(row);
      if (row.orderTitle !== title) { row.orderTitle = title; row.orderGrip.setAttribute("aria-label", `Move ${title}`); }
    }
    const number = (all) => all.forEach((row, i) => { const words = ranked ? String(i + 1) : ""; if (row.orderBead.textContent !== words) row.orderBead.textContent = words; });
    function refresh() {
      const all = rows();
      all.forEach(dress);
      if (!all.includes(here)) here = all[0] ?? null;
      for (const row of all) row.orderGrip.tabIndex = row === here ? 0 : -1;
      number(all);
      watch.takeRecords();
      draw();
    }

    /* ---------- The thread, and rows on springs ---------- */

    const springs = new WeakMap(), of = (row) => { if (!springs.has(row)) springs.set(row, { x: 0, y: 0, vx: 0, vy: 0, toX: 0, toY: 0 }); return springs.get(row); };
    let held = null, frame = 0, before = 0;
    const sway = (i) => Math.sin(i * 2.4 + 1) * 1.6; // nobody hangs a thread perfectly straight
    function draw() {
      const all = held?.all ?? rows();
      svg.toggleAttribute("hidden", all.length < 2);
      if (all.length < 2 || !list.offsetHeight) return;
      const dots = all.map((row) => { const { x, y } = of(row), bead = row.orderBead; return [row.offsetLeft + bead.offsetLeft + bead.offsetWidth / 2 + x, row.offsetTop + bead.offsetTop + bead.offsetHeight / 2 + y]; });
      line.setAttribute("d", `M${dots[0].map((n) => n.toFixed(1)).join(" ")}${dots.slice(1).map(([x, y], i) => { const [a, b] = dots[i], half = (y - b) * 0.45; return `C${(a + sway(i)).toFixed(1)} ${(b + half).toFixed(1)} ${(x + sway(i + 0.5)).toFixed(1)} ${(y - half).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`; }).join("")}`);
    }
    function tick(time) {
      let left = Math.min(0.05, (time - (before || time)) / 1000), still = true;
      before = time;
      const all = held?.all ?? rows();
      for (; left > 0; left -= 1 / 240) for (const row of all) {
        const one = of(row);
        if (row === held?.row) continue;
        one.vx += ((one.toX - one.x) * 520 - one.vx * 17) / 240; // sideways it twangs
        one.x += one.vx / 240;
        one.vy += ((one.toY - one.y) * 460 - one.vy * 38) / 240;
        one.y += one.vy / 240;
      }
      for (const row of all) {
        const one = of(row);
        if (row !== held?.row) {
          if (Math.abs(one.toX - one.x) + Math.abs(one.toY - one.y) < 0.15 && Math.abs(one.vx) + Math.abs(one.vy) < 4) { one.x = one.toX; one.y = one.toY; one.vx = one.vy = 0; } else still = false;
        }
        const now = one.x || one.y ? `${one.x.toFixed(2)}px ${one.y.toFixed(2)}px` : "";
        if (row.style.translate !== now) row.style.translate = now;
      }
      if (held) roll();
      draw();
      if (still && !held) { frame = 0; before = 0; } else frame = requestAnimationFrame(tick);
    }
    const wake = () => { if (!frame) frame = requestAnimationFrame(tick); };

    /* ---------- A new order ---------- */

    // Puts the rows in this order, and lets them glide there from where people see them now
    function put(all, now) {
      const seen = new Map(all.map((row) => [row, row.offsetTop + of(row).y])), active = list.contains(document.activeElement) ? document.activeElement : null;
      for (const row of all) list.append(row);
      watch.takeRecords();
      active?.focus({ preventScroll: true }); // a part that is moved loses the keyboard
      for (const row of all) { const one = of(row); one.y = calm.matches ? 0 : seen.get(row) - row.offsetTop; one.toY = one.toX = 0; if (calm.matches) { one.x = one.vx = one.vy = 0; row.style.translate = ""; } }
      number(all);
      if (now) for (const row of all) row.toggleAttribute("data-last", row === now);
      if (calm.matches) draw(); else { for (const row of all) { const one = of(row); row.style.translate = one.x || one.y ? `${one.x}px ${one.y}px` : ""; } draw(); wake(); }
    }
    let was = null, timer = 0, turn = 0; // the order before the change that is on its way
    function shift(row, to, wait = 0) {
      const all = rows(), from = all.indexOf(row);
      to = Math.max(0, Math.min(all.length - 1, to));
      if (from === to || from < 0) return;
      was ??= all;
      put(all.toSpliced(from, 1).toSpliced(to, 0, row), row);
      tell(row, to, wait);
    }
    function tell(row, to, wait) {
      said.textContent = `${titleOf(row)}, ${to + 1} of ${rows().length}.`;
      row.scrollIntoView({ block: "nearest", behavior: calm.matches ? "auto" : "smooth" });
      clearTimeout(timer);
      timer = setTimeout(() => send(row), wait);
    }
    function send(row) {
      const old = was, now = rows(), mine = ++turn;
      was = null;
      if (old.length === now.length && old.every((one, i) => one === now[i])) return;
      row.toggleAttribute("data-wet", true);
      row.removeAttribute("data-drying");
      const last = () => { row.removeAttribute("data-wet"); if (mine !== turn) return false; turn++; return true; }; // a later order has its own answer
      list.dispatchEvent(new CustomEvent("move", { bubbles: true, detail: { id: idOf(row), row, from: old.indexOf(row), to: now.indexOf(row), ids: now.map(idOf),
        saved: () => { if (!last()) return; row.toggleAttribute("data-drying", true); setTimeout(() => row.removeAttribute("data-drying"), 1000); },
        failed: (message = "Not saved. Check your connection.") => {
          if (!last()) return;
          put(old.filter((one) => one.isConnected), null);
          for (const one of rows()) one.removeAttribute("data-last");
          const text = `${titleOf(row)} went back to place ${old.indexOf(row) + 1}. ${message}`;
          if (window.notify) window.notify(text, { tone: "danger", action: "Try again", onAction: () => { was = rows(); put(now.filter((one) => one.isConnected), row); send(row); } }); else said.textContent = text;
        } } }));
    }

    /* ---------- Dragging ---------- */

    let waiting = null;
    function lift({ row, event }) {
      const all = rows();
      held = { row, all, first: all, tops: new Map(all.map((one) => [one, one.offsetTop])), x: event.clientX, y: event.clientY, clientX: event.clientX, clientY: event.clientY, scroll: list.getBoundingClientRect().top };
      for (let one = list.parentElement; one && one !== document.body && one !== document.documentElement; one = one.parentElement) if (/auto|scroll/.test(getComputedStyle(one).overflowY) && one.scrollHeight > one.clientHeight) { held.within = one; break; }
      held.gap = all.length > 1 ? Math.max(0, all[1].offsetTop - all[0].offsetTop - all[0].offsetHeight) : 0;
      row.toggleAttribute("data-lifted", true);
      list.toggleAttribute("data-dragging", true);
      if (menu.matches(":popover-open")) menu.hidePopover();
      navigator.vibrate?.(8);
      wake();
    }
    function aim() {
      const { row, all, tops, gap } = held, one = of(row), high = row.offsetHeight, others = all.filter((other) => other !== row);
      one.y = held.clientY - held.y + (held.scroll - list.getBoundingClientRect().top); // the page may have moved under the hand
      const aside = held.clientX - held.x;
      one.x = calm.matches ? 0 : Math.sign(aside) * 34 * (1 - Math.exp(-Math.abs(aside) / 60)); // the thread gives a little
      one.vx = one.vy = 0;
      const middle = tops.get(row) + one.y + high / 2;
      let top = held.first[0] ? tops.get(held.first[0]) : 0, index = 0;
      for (const other of others) { if (middle < top + other.offsetHeight / 2 + (index >= all.indexOf(row) ? high + gap : 0)) break; top += other.offsetHeight + gap; index++; }
      if (all[index] !== row) { held.all = others.toSpliced(index, 0, row); number(held.all); }
      top = tops.get(held.first[0]);
      for (const other of held.all) {
        const to = of(other);
        to.toY = top - tops.get(other);
        if (other !== row && calm.matches) to.y = to.toY;
        top += other.offsetHeight + gap;
      }
    }
    // Near the top or the bottom the page moves along, or the panel the list is in
    function roll() {
      const { within, clientY: y } = held, area = within?.getBoundingClientRect(), top = Math.max(0, area?.top ?? 0) + 56, low = Math.min(innerHeight, area?.bottom ?? innerHeight) - 56, by = y < top ? (y - top) / 5 : y > low ? (y - low) / 5 : 0;
      if (by) (within ?? window).scrollBy({ top: by, behavior: "instant" });
      aim();
    }
    function drop(back) {
      const { row, all, first } = held;
      held = null;
      row.removeAttribute("data-lifted");
      list.removeAttribute("data-dragging");
      const to = all.indexOf(row), changed = !back && all.some((one, i) => one !== first[i]);
      for (const one of all) { const spring = of(one); spring.toX = spring.toY = 0; }
      if (changed) { was ??= first; put(all, row); tell(row, to, 0); } else { number(first); if (calm.matches) put(first, null); else wake(); }
    }
    if (able) {
      list.addEventListener("pointerdown", (event) => {
        const row = event.target.closest("li"), onGrip = event.target.closest(".order-grip");
        if (!row || row.parentElement !== list || row === thread || held || event.button || rows().length < 2) return;
        if (!onGrip && (event.pointerType === "touch" || event.target.closest("a, button, input, select, textarea, label, .edit"))) return; // a finger on the row scrolls
        waiting = { row, event, id: event.pointerId };
      });
      list.addEventListener("pointermove", (event) => {
        if (event.pointerId !== waiting?.id) return;
        if (!held) {
          if (Math.hypot(event.clientX - waiting.event.clientX, event.clientY - waiting.event.clientY) < 5) return;
          list.setPointerCapture(event.pointerId);
          lift(waiting);
        }
        Object.assign(held, { clientX: event.clientX, clientY: event.clientY });
      });
      const end = (event) => {
        if (event.pointerId !== waiting?.id) return;
        waiting = null;
        if (!held) return;
        // The end of a drag is not a press on the button or on a link
        const stop = (click) => { click.preventDefault(); click.stopPropagation(); };
        addEventListener("click", stop, { capture: true, once: true });
        setTimeout(() => removeEventListener("click", stop, { capture: true }));
        aim();
        drop(event.type === "pointercancel");
      };
      list.addEventListener("pointerup", end);
      list.addEventListener("pointercancel", end);
      list.addEventListener("dragstart", (event) => event.preventDefault());
      list.addEventListener("selectstart", (event) => { if (held || waiting) event.preventDefault(); });
      document.addEventListener("keydown", (event) => { if (event.key === "Escape" && held) { event.preventDefault(); event.stopPropagation(); waiting = null; drop(true); } }, true);

      /* ---------- Keys ---------- */

      list.addEventListener("focusin", (event) => { const row = event.target.closest("li"); if (!row?.orderGrip || row === here) return; if (here) here.orderGrip.tabIndex = -1; here = row; row.orderGrip.tabIndex = 0; });
      list.addEventListener("keydown", (event) => {
        const { key, target } = event;
        if (!target.matches(".order-grip") || held || event.ctrlKey || event.metaKey || event.altKey) return;
        const all = rows(), at = all.indexOf(target.closest("li")), to = { ArrowUp: at - 1, ArrowDown: at + 1, Home: 0, End: all.length - 1 }[key];
        if (to === undefined) return;
        event.preventDefault();
        if (event.shiftKey) return shift(all[at], to, 500);
        const next = all[to];
        next?.orderGrip.focus({ preventScroll: true });
        next?.scrollIntoView({ block: "nearest" });
      });
    }

    const watch = new MutationObserver((changes) => { if (!held && changes.some(({ target, type }) => (type === "attributes" ? target.parentElement === list : target === list || (target.nodeType === 1 ? target : target.parentElement)?.closest(".order-words")))) refresh(); });
    watch.observe(list, { childList: true, subtree: true, characterData: true, attributeFilter: ["hidden"] });
    new ResizeObserver(() => { if (!frame) draw(); }).observe(list);
    refresh();
  }
  window.inkReady(".order", set);
})();
