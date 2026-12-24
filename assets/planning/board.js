// Board: cards that move between stages. A lifted card leaves a damp mark, and ink flows ahead to where it will land. Load after icons.js and dialogs.js.
//   <section class="board" aria-label="Repairs">
//     <div class="board-column" data-id="doing" data-limit="3"><h4>In repair</h4>
//       <ul class="board-cards" data-none="Nothing in repair.">
//         <li class="board-card" data-id="7"><strong>Belt sander</strong><p>The cord is loose.</p></li>
//       </ul></div>
//   </section>
// Drag with a mouse or pen, or hold a finger on a card and then drag. The button on each card moves it from a menu, and
// Shift with an arrow key moves it straight away. data-limit does not stop a card; it says when a stage holds too much.
//   box.addEventListener("move", (event) => { …event.detail.id, .from, .to, .index… })     then
//     event.detail.saved()            the card dries
//     event.detail.failed("words")    it goes back to where it was, and people can try again
//   box.refresh()                     after you add or remove cards yourself
(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const ease = "cubic-bezier(0.2, 0.8, 0.2, 1)";
  const icon = (name, more = "") => `<svg class="glyph ${more}" aria-hidden="true"><use href="#icon-${name}"/></svg>`;
  const make = (tag, className = "", text = "") => { const one = document.createElement(tag); if (className) one.className = className; one.textContent = text; return one; };
  let count = 0;

  function set(box) {
    const columns = [...box.querySelectorAll(".board-column")], listOf = (column) => column.querySelector(".board-cards");
    const nameOf = (column) => column.querySelector(".board-name").textContent, titleOf = (card) => card.querySelector("strong, h5, a").textContent.trim();
    const cardsIn = (list) => [...list.children].filter((one) => one.matches(".board-card"));
    const said = make("p", "visually-hidden"), ink = make("div", "board-ink");
    said.setAttribute("role", "status");
    ink.setAttribute("aria-hidden", "true");
    ink.hidden = true;
    box.append(ink, said);

    for (const column of columns) {
      const head = column.querySelector("h2, h3, h4, h5"), name = make("span", "board-name", head.textContent.trim());
      head.replaceChildren(name, make("span", "board-count"));
      head.id ||= `board-${++count}`;
      listOf(column).setAttribute("aria-labelledby", head.id);
    }

    /* ---------- Cards and counts ---------- */

    function tally() {
      for (const column of columns) {
        const many = cardsIn(listOf(column)).length, limit = Number(column.dataset.limit) || 0, label = column.querySelector(".board-count");
        label.innerHTML = limit ? `<span aria-hidden="true">${many}/${limit}</span><span class="visually-hidden">, ${many} of at most ${limit}${many > limit ? ", too many" : ""}</span>` : `<span aria-hidden="true">${many}</span><span class="visually-hidden">, ${many} ${many === 1 ? "card" : "cards"}</span>`;
        column.toggleAttribute("data-over", Boolean(limit) && many > limit);
      }
    }
    function dress(card) {
      if (card.querySelector(":scope > .board-move")) return;
      const id = `board-menu-${++count}`, button = make("button", "button light icon board-move"), menu = make("div", "menu");
      button.type = "button";
      button.innerHTML = icon("drag");
      button.setAttribute("popovertarget", id);
      button.setAttribute("aria-haspopup", "menu");
      button.setAttribute("aria-label", `Move ${titleOf(card)}`);
      button.dataset.tip = "Move";
      button.dataset.tipKeys = "Shift \u2190 \u2192";
      Object.assign(menu, { id, popover: "auto" });
      menu.setAttribute("role", "menu");
      menu.setAttribute("aria-label", `Move ${titleOf(card)} to`);
      for (const column of columns) {
        const item = make("button");
        item.type = "button";
        item.setAttribute("role", "menuitemradio");
        item.append(make("span", "", nameOf(column)));
        item.insertAdjacentHTML("beforeend", icon("check", "tick"));
        item.addEventListener("click", () => { if (card.closest(".board-column") !== column) shift(card, column, cardsIn(listOf(column)).length); });
        menu.append(item);
      }
      menu.addEventListener("beforetoggle", () => { [...menu.querySelectorAll("[role]")].forEach((item, i) => item.setAttribute("aria-checked", String(columns[i] === card.closest(".board-column")))); });
      card.append(button);
      (box.closest("dialog") ?? document.body).append(menu);
      card.boardMenu = menu;
    }

    // Changes the page, and lets the other cards glide to their new places
    function glide(change, but) {
      const cards = [...box.querySelectorAll(".board-card")].filter((card) => card !== but), before = new Map(cards.map((card) => { const { left, top } = card.getBoundingClientRect(); return [card, [left, top]]; }));
      change();
      if (calm.matches) return;
      for (const [card, [left, top]] of before) {
        const now = card.getBoundingClientRect(), x = left - now.left, y = top - now.top;
        if (Math.abs(x) + Math.abs(y) > 1) card.animate([{ translate: `${x}px ${y}px` }, { translate: "0 0" }], { duration: 240, easing: ease });
      }
    }

    /* ---------- The ink that runs ahead ---------- */

    // Each edge has its own spring. The one in front leaves first, so the ink stretches as it runs
    const edges = { left: { at: 0, to: 0, v: 0 }, right: { at: 0, to: 0, v: 0 }, top: { at: 0, to: 0, v: 0 }, bottom: { at: 0, to: 0, v: 0 } };
    let frame = 0, before = 0, way = { x: 1, y: 1 };
    function paint() {
      ink.style.transform = `translate(${edges.left.at.toFixed(1)}px, ${edges.top.at.toFixed(1)}px)`;
      ink.style.width = `${Math.max(6, edges.right.at - edges.left.at).toFixed(1)}px`;
      ink.style.height = `${Math.max(6, edges.bottom.at - edges.top.at).toFixed(1)}px`;
    }
    function tick(time) {
      let left = Math.min(0.05, (time - (before || time)) / 1000);
      before = time;
      const ahead = { left: way.x < 0, right: way.x > 0, top: way.y < 0, bottom: way.y > 0 };
      for (; left > 0; left -= 1 / 240) for (const [name, edge] of Object.entries(edges)) {
        edge.v += ((edge.to - edge.at) * (ahead[name] ? 760 : 330) - edge.v * (ahead[name] ? 48 : 30)) / 240;
        edge.at += edge.v / 240;
      }
      const all = Object.values(edges), still = all.every((edge) => Math.abs(edge.to - edge.at) < 0.2 && Math.abs(edge.v) < 3);
      if (still) for (const edge of all) { edge.at = edge.to; edge.v = 0; }
      paint();
      if (still) { frame = 0; before = 0; } else frame = requestAnimationFrame(tick);
    }
    function flow(to, jump) {
      const area = box.getBoundingClientRect(), at = to.getBoundingClientRect(), x = at.left - area.left - box.clientLeft + box.scrollLeft, y = at.top - area.top - box.clientTop + box.scrollTop;
      way = { x: Math.sign(x - edges.left.to), y: Math.sign(y - edges.top.to) };
      Object.assign(edges.left, { to: x });
      Object.assign(edges.right, { to: x + at.width });
      Object.assign(edges.top, { to: y });
      Object.assign(edges.bottom, { to: y + at.height });
      if (jump || calm.matches) { for (const edge of Object.values(edges)) { edge.at = edge.to; edge.v = 0; } paint(); } else if (!frame) frame = requestAnimationFrame(tick);
      ink.hidden = false;
    }
    function soak() {
      cancelAnimationFrame(frame);
      frame = before = 0;
      ink.hidden = true;
    }

    /* ---------- Saving ---------- */

    const spot = (card) => ({ column: card.closest(".board-column"), index: cardsIn(card.parentElement).indexOf(card) });
    function put(card, column, index) {
      const list = listOf(column), others = cardsIn(list).filter((one) => one !== card);
      list.insertBefore(card, others[index] ?? null);
      tally();
    }
    function save(card, was) {
      const now = spot(card);
      if (now.column === was.column && now.index === was.index) return;
      card.saving = (card.saving ?? 0) + 1;
      const turn = card.saving, before = box.querySelector(".board-card[data-last]");
      before?.removeAttribute("data-last");
      card.toggleAttribute("data-last", true);
      card.toggleAttribute("data-wet", true);
      card.removeAttribute("data-drying");
      const words = now.column === was.column ? `${titleOf(card)}, place ${now.index + 1} of ${cardsIn(card.parentElement).length} in ${nameOf(now.column)}.` : `${titleOf(card)} moved to ${nameOf(now.column)}.`;
      said.textContent = words + (now.column.hasAttribute("data-over") ? ` ${nameOf(now.column)} now has too many.` : "");
      const last = () => { if (turn !== card.saving) return false; card.saving++; card.removeAttribute("data-wet"); return true; }; // a later move has its own answer
      box.dispatchEvent(new CustomEvent("move", { detail: { id: card.dataset.id, card, from: was.column.dataset.id, to: now.column.dataset.id, index: now.index,
        saved: () => { if (!last()) return; card.toggleAttribute("data-drying", true); setTimeout(() => card.removeAttribute("data-drying"), 1000); },
        failed: (message = "Not saved. Check your connection.") => {
          if (!last()) return;
          if (card.hasAttribute("data-last") && before !== card) { card.removeAttribute("data-last"); before?.toggleAttribute("data-last", true); } // it never moved
          glide(() => put(card, was.column, was.index));
          const text = `${titleOf(card)} went back to ${nameOf(was.column)}. ${message}`;
          if (window.notify) window.notify(text, { tone: "danger", action: "Try again", onAction: () => shift(card, now.column, now.index) }); else said.textContent = text;
        } } }));
    }
    function shift(card, column, index) {
      const was = spot(card);
      glide(() => put(card, column, index));
      save(card, was);
      card.querySelector(".board-move").focus({ preventScroll: true });
      card.scrollIntoView({ block: "nearest", inline: "nearest", behavior: calm.matches ? "auto" : "smooth" });
    }

    /* ---------- Dragging ---------- */

    let held = null; // { card, was, gap, damp, x, y: where in the card it is held }
    let waiting = null;

    function lift(card, event) {
      const at = card.getBoundingClientRect(), was = spot(card), size = `${at.height}px`;
      const gap = make("li", "board-gap"), damp = make("li", "board-damp");
      for (const one of [gap, damp]) { one.style.height = size; one.setAttribute("aria-hidden", "true"); }
      card.before(gap);
      held = { card, was, gap, damp, x: event.clientX - at.left, y: event.clientY - at.top, high: at.height, wide: at.width, clientX: event.clientX, clientY: event.clientY, turn: 0 };
      Object.assign(card.style, { width: `${at.width}px`, height: size, left: `${at.left}px`, top: `${at.top}px` });
      card.toggleAttribute("data-lifted", true);
      box.toggleAttribute("data-dragging", true);
      card.boardMenu.matches(":popover-open") && card.boardMenu.hidePopover();
      flow(gap, true);
      navigator.vibrate?.(8);
      roll();
    }
    function drag(event) {
      const { card, x, y } = held, fast = event.clientX - held.clientX;
      Object.assign(held, { clientX: event.clientX, clientY: event.clientY });
      held.turn += (Math.max(-4, Math.min(4, fast * 0.35)) - held.turn) * 0.25; // it swings a little with the hand
      Object.assign(card.style, { left: `${event.clientX - x}px`, top: `${event.clientY - y}px`, rotate: calm.matches ? "" : `${held.turn.toFixed(2)}deg` });
      aim();
    }
    // Where the card would land: the column under its middle, above the first card whose middle is lower
    function aim() {
      const { card, gap, damp, was } = held, middle = held.clientX - held.x + held.wide / 2, height = held.clientY - held.y + held.high / 2;
      let column = null, least = Infinity;
      for (const one of columns) { const { left, right } = one.getBoundingClientRect(), far = Math.max(left - middle, 0, middle - right); if (far < least) { least = far; column = one; } }
      const list = listOf(column), others = cardsIn(list).filter((one) => one !== card), space = parseFloat(getComputedStyle(list).rowGap) || 0;
      let top = list.getBoundingClientRect().top, index = 0;
      for (const one of others) { if (height < top + one.offsetHeight / 2) break; top += one.offsetHeight + space; index++; }
      if (gap.parentElement === list && held.index === index) return;
      held.index = index;
      glide(() => {
        list.insertBefore(gap, others[index] ?? null);
        // In its own stage the place closes up. From another stage the damp mark shows where it came from
        if (column === was.column) damp.remove(); else if (!damp.isConnected) listOf(was.column).insertBefore(damp, cardsIn(listOf(was.column)).filter((one) => one !== card)[was.index] ?? null);
      }, card);
      for (const one of columns) one.toggleAttribute("data-aim", one === column);
      flow(gap);
    }
    // Near an edge, the board or the page moves along
    function roll() {
      if (!held) return;
      const area = box.getBoundingClientRect(), near = 48, push = (from, to, at) => (at < from + near ? at - from - near : at > to - near ? at - to + near : 0) / 5;
      const x = box.scrollWidth > box.clientWidth ? push(Math.max(0, area.left), Math.min(innerWidth, area.right), held.clientX) : 0, y = push(0, innerHeight, held.clientY);
      if (x) box.scrollLeft += x;
      if (y) scrollBy({ top: y, behavior: "instant" });
      if (x || y) aim();
      requestAnimationFrame(roll);
    }
    function drop(back) {
      const { card, gap, damp, was, index } = held, from = card.getBoundingClientRect(), turn = held.turn;
      held = null;
      glide(() => {
        if (back || index === undefined) put(card, was.column, was.index); else { gap.before(card); }
        gap.remove();
        damp.remove();
        card.removeAttribute("data-lifted");
        for (const name of ["width", "height", "left", "top", "rotate"]) card.style[name] = "";
      }, card);
      tally();
      box.removeAttribute("data-dragging");
      columns.forEach((one) => one.removeAttribute("data-aim"));
      const to = card.getBoundingClientRect();
      if (calm.matches) soak();
      else {
        flow(card);
        card.animate([{ translate: `${from.left + (from.width - to.width) / 2 - to.left}px ${from.top + (from.height - to.height) / 2 - to.top}px`, rotate: `${turn}deg` }, { translate: "0 0", rotate: "0deg" }], { duration: 220, easing: ease }).onfinish = () => { if (!held) soak(); };
      }
      card.scrollIntoView({ block: "nearest", inline: "nearest", behavior: calm.matches ? "auto" : "smooth" }); // on a phone the board stays with the card
      save(card, was);
    }

    box.addEventListener("pointerdown", (event) => {
      const card = event.target.closest(".board-card");
      if (!card || held || event.button || event.target.closest("button, input, textarea, select, [role=menu], .edit")) return;
      waiting = { card, id: event.pointerId, x: event.clientX, y: event.clientY, event };
      // A finger scrolls first. Holding still for a moment picks the card up
      if (event.pointerType === "touch") waiting.timer = setTimeout(() => { const { card: one, id, event: first } = waiting; one.setPointerCapture(id); lift(one, first); }, 350);
    });
    box.addEventListener("pointermove", (event) => {
      if (event.pointerId !== waiting?.id) return;
      if (held) return drag(event);
      const far = Math.hypot(event.clientX - waiting.x, event.clientY - waiting.y);
      if (event.pointerType === "touch") { if (far > 8) { clearTimeout(waiting.timer); waiting = null; } return; }
      if (far < 5) return;
      waiting.card.setPointerCapture(event.pointerId);
      lift(waiting.card, waiting.event);
      drag(event);
    });
    const end = (event) => {
      if (event.pointerId !== waiting?.id) return;
      clearTimeout(waiting.timer);
      waiting = null;
      if (!held) return;
      // A link in the card is not followed at the end of a drag
      const stop = (click) => { click.preventDefault(); click.stopPropagation(); };
      addEventListener("click", stop, { capture: true, once: true });
      setTimeout(() => removeEventListener("click", stop, { capture: true }));
      drop(event.type === "pointercancel");
    };
    box.addEventListener("pointerup", end);
    box.addEventListener("pointercancel", end);
    box.addEventListener("dragstart", (event) => event.preventDefault());
    box.addEventListener("contextmenu", (event) => { if (held) event.preventDefault(); });
    box.addEventListener("touchmove", (event) => { if (held) event.preventDefault(); }, { passive: false });
    document.addEventListener("keydown", (event) => { if (event.key === "Escape" && held) { event.preventDefault(); waiting = null; drop(true); } });

    /* ---------- Keys ---------- */

    box.addEventListener("keydown", (event) => {
      const card = event.target.closest(".board-card"), step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key];
      if (!card || !step || !event.shiftKey || held || event.target.matches("input, textarea")) return;
      event.preventDefault();
      const now = spot(card), column = columns[columns.indexOf(now.column) + step[0]], many = cardsIn(listOf(now.column)).length;
      if (step[0]) { if (column) shift(card, column, Math.min(now.index, cardsIn(listOf(column)).length)); }
      else if (now.index + step[1] >= 0 && now.index + step[1] < many) shift(card, now.column, now.index + step[1]);
    });

    box.refresh = () => { box.querySelectorAll(".board-card").forEach(dress); tally(); };
    box.refresh();
  }
  window.inkReady(".board", set);
})();
