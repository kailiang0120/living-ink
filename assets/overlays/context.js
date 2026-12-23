// Right-click menu: the actions of a row, file or card, opened where people point. Load after dialogs.js, which runs the menu itself.
//   <tr data-context="loan-menu"> … <button popovertarget="loan-menu" aria-label="More actions, belt sander"> … </tr>
//   <div class="menu" id="loan-menu" popover role="menu" aria-label="Loan">…the usual items…</div>
// One menu serves every row. menu.about is the row, card or file it is open for, whichever way it was opened:
//   menu.addEventListener("click", (event) => { if (event.target.closest('[role="menuitem"]')) act(menu.about) })
//   menu.addEventListener("beforetoggle", …)   the place to change an item before it shows
// It opens with the right button, the Menu key, Shift+F10 and a long press. Nobody can see that it is there, so the same
// menu always has a button in sight as well. Links, fields and selected text keep the browser's own menu, and so does Shift with the right button.
(() => {
  const OWN = 'a[href], input, textarea, select, [contenteditable]:not([contenteditable="false"]), audio, video';
  const HOLD = 480, SLIP = 10; // ms to hold a finger still, and how far it may slip
  let menu = null, before = null, touched = false, chosen = false, byKey = -Infinity; // when a key last opened it

  const partAt = (target) => (target.closest?.(OWN) ? null : target.closest?.("[data-context]"));
  const menuOf = (part) => part && document.getElementById(part.dataset.context);

  // The menu hangs from a point of the row, so it stays there when the page scrolls. It has no size of its own; the 4px
  // bring the menu closer to the pointer than it would be to a button
  function pointOn(part, x, y) {
    const box = part.getBoundingClientRect(), across = x - box.left, down = y - box.top;
    return { offsetWidth: 0, getBoundingClientRect() { const { left, top } = part.getBoundingClientRect(); return { left: left + across, right: left + across, top: top + down + 4, bottom: top + down - 4 }; } };
  }
  function open(part, at) {
    const next = menuOf(part);
    if (!next) return false;
    close();
    if (next.matches(":popover-open")) next.hidePopover();
    before = document.activeElement;
    // The browser closes its own kind of popover when the button or finger that opened it is let go
    next.popover = "manual";
    next.about = part;
    next.at = at;
    menu = next;
    part.setAttribute("data-context-open", "");
    next.showPopover();
    return true;
  }
  function close(back = true) {
    if (!menu) return;
    if (!back) before = null;
    menu.hidePopover();
  }
  document.addEventListener("beforetoggle", (event) => {
    const { target } = event;
    if (target !== menu || event.newState !== "closed") return;
    const from = before;
    menu.about.removeAttribute("data-context-open");
    menu = before = null;
    if (from?.isConnected && target.contains(document.activeElement)) from.focus({ preventScroll: true });
    // Its button opens it the usual way again
    queueMicrotask(() => { if (!target.matches(":popover-open")) { target.at = null; target.popover = "auto"; } });
  }, true);
  document.addEventListener("focusin", ({ target }) => { if (menu && !menu.contains(target)) close(false); });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menu) { event.preventDefault(); event.stopPropagation(); return close(); }
    // The button in sight says which row it is about too
    if (event.key === "ArrowDown") about(event.target);
    if (event.key !== "ContextMenu" && !(event.key === "F10" && event.shiftKey)) return;
    const part = menu ? null : partAt(event.target);
    if (!menu && !menuOf(part)) return;
    event.preventDefault();
    byKey = performance.now(); // some browsers still send their own event after it
    if (part) open(part, event.target);
  }, true);
  function about(target) {
    const button = target.closest?.("[popovertarget]"), own = button && document.getElementById(button.getAttribute("popovertarget"));
    if (own?.matches(".menu") && own !== menu) own.about = button.closest("[data-context]");
  }
  addEventListener("click", (event) => about(event.target), true);

  // Text that was selected before the press. On a Mac the press itself selects the word under it, and that does not count
  function onSelection({ clientX: x, clientY: y }) {
    const selection = getSelection();
    if (!selection.rangeCount || selection.isCollapsed) return false;
    return [...selection.getRangeAt(0).getClientRects()].some((box) => x >= box.left && x <= box.right && y >= box.top && y <= box.bottom);
  }
  document.addEventListener("contextmenu", (event) => {
    const byKeyboard = performance.now() - byKey < 1000;
    byKey = -Infinity;
    if (byKeyboard || menu?.contains(event.target) || (touched && menu)) return event.preventDefault();
    const part = partAt(event.target);
    if (!part || event.shiftKey || chosen || !menuOf(part)) return;
    event.preventDefault();
    getSelection().removeAllRanges();
    open(part, pointOn(part, event.clientX, event.clientY));
  });

  // A finger that stays where it is. iPhones have no event of their own for it
  let hold = 0, start = null;
  const letGo = () => { clearTimeout(hold); start = null; };
  document.addEventListener("pointerdown", (event) => {
    byKey = -Infinity;
    touched = event.pointerType === "touch";
    chosen = onSelection(event);
    if (menu && !menu.contains(event.target)) close(false);
    letGo();
    const part = touched && event.isPrimary && !chosen ? partAt(event.target) : null;
    if (!menuOf(part)) return;
    const { clientX: x, clientY: y } = event;
    start = { x, y };
    hold = setTimeout(() => {
      if (!open(part, pointOn(part, x, y))) return;
      // Letting go must not press what is under the finger
      const stop = (click) => { click.preventDefault(); click.stopImmediatePropagation(); };
      addEventListener("click", stop, true);
      const end = () => { for (const type of ["pointerup", "pointercancel"]) removeEventListener(type, end, true); setTimeout(() => removeEventListener("click", stop, true), 350); };
      for (const type of ["pointerup", "pointercancel"]) addEventListener(type, end, true);
    }, HOLD);
  }, true);
  document.addEventListener("pointermove", (event) => { if (start && Math.hypot(event.clientX - start.x, event.clientY - start.y) > SLIP) letGo(); }, { capture: true, passive: true });
  for (const type of ["pointerup", "pointercancel", "scroll"]) document.addEventListener(type, letGo, true);
})();
