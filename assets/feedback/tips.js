// Tooltips. Load after icons.js.
//   data-tip="Counts from the day it was lent"   on anything people can point at or tab to
//   data-tip-side="right"                        top is the default; it flips by itself when there is no room
//   data-tip-keys="Ctrl K"                       a shortcut, after the words
//   data-tip-through                             on a crowded part: its tips never catch the pointer
//   data-tip-cut                                 shows the element's own text, only when it is cut short
// A button with only an icon shows its aria-label without being asked, and so do the buttons of a toolbar and the items of a collapsed sidebar.
// The tip is a drop of ink that grows out of the thing itself. Going to a neighbour it flows across instead of closing.
(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const SOME = "[data-tip], [data-tip-cut], .button.icon[aria-label], [role=\"toolbar\"] button[aria-label], .avatar[aria-label], .sidebar .sidebar-item, .sidebar h2 > button";
  const GAP = 9, ROOM = 8; // from the thing to the tip, and from the tip to the edge of the window

  const layer = document.createElement("div");
  layer.className = "tip";
  layer.popover = "manual";
  layer.innerHTML = '<svg aria-hidden="true"><path/></svg><span role="tooltip" id="tip-words"></span>';
  const path = layer.querySelector("path"), words = layer.querySelector("span");
  document.body.append(layer);

  let owner = null, side = "top", waiting = 0, leaving = 0, frame = 0, before = 0, last = -1e9, described = null;
  // Where the drop is and where it is going. u runs along the thing's side, v away from it
  const names = ["at", "edge", "tail", "wide", "high", "gap"];
  const now = {}, goal = {}, speed = {};
  let open = false;

  function textOf(thing) {
    if (thing.dataset.tip) return thing.dataset.tip;
    if ("tipCut" in thing.dataset) return thing.scrollWidth > thing.clientWidth ? thing.textContent.trim() : "";
    if (thing.matches(".sidebar-item, .sidebar h2 > button")) { const label = thing.querySelector("span"); return label && label.getBoundingClientRect().width < 8 ? thing.getAttribute("aria-label") ?? label.textContent.trim() : ""; }
    if (thing.matches('[aria-haspopup][aria-expanded="true"]')) return "";
    if (thing.hasAttribute("popovertarget") && document.getElementById(thing.getAttribute("popovertarget"))?.matches(":popover-open")) return ""; // its menu is open
    return thing.getAttribute("aria-label");
  }
  function aim(thing) {
    const box = thing.getBoundingClientRect();
    words.style.maxWidth = `${Math.min(260, innerWidth - 2 * ROOM)}px`;
    const { offsetWidth: w, offsetHeight: h } = words;
    const asked = thing.dataset.tipSide ?? (thing.matches(".sidebar-item, .sidebar h2 > button") ? "right" : "top");
    const fits = { top: box.top - GAP - h > ROOM, bottom: box.bottom + GAP + h < innerHeight - ROOM, right: box.right + GAP + w < innerWidth - ROOM, left: box.left - GAP - w > ROOM };
    const other = { top: "bottom", bottom: "top", right: "left", left: "right" };
    const to = fits[asked] ? asked : fits[other[asked]] ? other[asked] : fits.top ? "top" : "bottom";
    const flat = to === "top" || to === "bottom";
    const middle = flat ? box.left + box.width / 2 : box.top + box.height / 2;
    const half = (flat ? w : h) / 2, end = flat ? innerWidth : innerHeight;
    Object.assign(goal, {
      tail: middle, at: Math.max(ROOM + half, Math.min(end - ROOM - half, middle)),
      edge: box[to], wide: flat ? w : h, high: flat ? h : w, gap: GAP,
    });
    return to;
  }
  function draw() {
    const { at, edge, tail, wide, high, gap } = now;
    const away = side === "top" || side === "left" ? -1 : 1, flat = side === "top" || side === "bottom";
    const p = (u, v) => (flat ? `${u.toFixed(1)} ${(edge + away * v).toFixed(1)}` : `${(edge + away * v).toFixed(1)} ${u.toFixed(1)}`);
    const w = Math.max(5, wide) / 2, h = Math.max(5, high), g = Math.max(0, gap), r = Math.min(8, w, h / 2);
    const reach = Math.min(10, Math.max(0, w - r)), a = Math.max(at - w + r + reach, Math.min(at + w - r - reach, tail)), tip = Math.min(g, 3);
    const l = at - w, e = at + w, f = g + h;
    path.setAttribute("d", `M${p(l + r, g)}L${p(a - reach, g)}C${p(a - reach * 0.45, g)} ${p(a - reach * 0.4, tip)} ${p(a, tip)}C${p(a + reach * 0.4, tip)} ${p(a + reach * 0.45, g)} ${p(a + reach, g)}L${p(e - r, g)}Q${p(e, g)} ${p(e, g + r)}L${p(e, f - r)}Q${p(e, f)} ${p(e - r, f)}L${p(l + r, f)}Q${p(l, f)} ${p(l, f - r)}L${p(l, g + r)}Q${p(l, g)} ${p(l + r, g)}Z`);
    // The words sit in the middle of the drop and appear once there is room for them
    const middle = edge + away * (g + h / 2);
    const [x, y] = flat ? [at, middle] : [middle, at];
    words.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%)`;
    words.style.opacity = open ? Math.max(0, Math.min(1, (Math.min(wide / goal.wide, high / goal.high) - 0.82) * 6)) : 0;
  }
  function tick(time) {
    let left = Math.min(0.05, (time - (before || time)) / 1000);
    before = time;
    for (; left > 0; left -= 1 / 120) {
      for (const name of names) {
        // It rises as a drop first and spreads after, with a little give. Going back it gathers, then sinks
        const rising = open && name === "wide" && now.high < goal.high * 0.6;
        const to = rising ? Math.min(goal.wide, now.high * 0.8) : goal[name];
        const pull = !open ? (name === "wide" ? 1500 : 500) : name === "wide" ? 300 : 520, drag = !open ? (name === "wide" ? 78 : 45) : name === "wide" ? 27 : 40;
        speed[name] += ((to - now[name]) * pull - speed[name] * drag) / 120;
        now[name] += speed[name] / 120;
      }
    }
    draw();
    const still = names.every((name) => Math.abs(goal[name] - now[name]) < 0.15 && Math.abs(speed[name]) < 2);
    if (!open && now.wide < 9 && now.high < 9) { layer.hidePopover(); frame = 0; before = 0; return; }
    if (still) { Object.assign(now, goal); draw(); frame = 0; before = 0; } else frame = requestAnimationFrame(tick);
  }
  const wake = () => {
    if (calm.matches) { if (open) { Object.assign(now, goal); draw(); } else if (layer.matches(":popover-open")) layer.hidePopover(); return; }
    if (!frame) frame = requestAnimationFrame(tick);
  };

  // A button that changes its job while people point at it, such as Send and Stop, changes its tip too
  const renamed = new MutationObserver(() => { if (owner) show(owner); });

  function show(thing) {
    clearTimeout(waiting);
    clearTimeout(leaving);
    const text = textOf(thing);
    if (!text || !thing.isConnected) return hide();
    if (thing === owner && open && words.dataset.text === text) return;
    undescribe();
    words.textContent = words.dataset.text = text;
    if (thing.dataset.tipKeys) { const keys = document.createElement("kbd"); keys.textContent = thing.dataset.tipKeys; words.append(" ", keys); }
    const was = layer.matches(":popover-open");
    // Not while a menu is still opening or closing: the browser refuses, and that matters more than a name
    if (!was) try { layer.showPopover(); } catch { return hide(); }
    const to = aim(thing);
    if (!was || to !== side) {
      side = to;
      Object.assign(now, { at: goal.tail, tail: goal.tail, edge: goal.edge, wide: 6, high: 6, gap: 0 });
      for (const name of names) speed[name] = 0;
    }
    if (owner !== thing) { renamed.disconnect(); renamed.observe(thing, { attributes: true, attributeFilter: ["aria-label", "data-tip"] }); }
    owner = thing;
    open = true;
    layer.toggleAttribute("data-through", Boolean(thing.closest("[data-tip-through]")));
    // Only when it says more than the name does
    if (thing.dataset.tip && thing.getAttribute("aria-label") !== text && !thing.hasAttribute("aria-describedby")) { thing.setAttribute("aria-describedby", "tip-words"); described = thing; }
    wake();
  }
  function undescribe() { described?.removeAttribute("aria-describedby"); described = null; }
  function hide() {
    clearTimeout(waiting);
    clearTimeout(leaving);
    if (!open) return;
    open = false;
    owner = null;
    renamed.disconnect();
    last = performance.now();
    undescribe();
    Object.assign(goal, { at: goal.tail, wide: 5, high: 5, gap: 0 });
    wake();
  }

  document.addEventListener("pointerover", (event) => {
    if (event.pointerType === "touch" || event.buttons) return; // nor while something is being dragged
    if (layer.contains(event.target)) return clearTimeout(leaving); // people may move onto the tip to read it
    const thing = event.target.closest?.(SOME);
    if (thing && thing === owner) return clearTimeout(leaving);
    clearTimeout(waiting);
    if (!thing) { if (open) { clearTimeout(leaving); leaving = setTimeout(hide, 120); } return; }
    // A short wait, so tips do not flash while the pointer passes by. None when one is or was just open
    waiting = setTimeout(() => show(thing), open || performance.now() - last < 300 ? 40 : 380);
  });
  document.documentElement.addEventListener("pointerleave", hide);
  // Focus shows a tip only when a key brought it. Safari also gives it on a tap, and the tip would then catch the tap itself
  let pressing = false;
  document.addEventListener("pointerdown", () => { pressing = true; }, true);
  for (const type of ["click", "keydown", "pointercancel"]) document.addEventListener(type, () => { pressing = false; }, true);
  document.addEventListener("focusin", (event) => { const thing = event.target.closest?.(SOME); if (thing && !pressing && event.target.matches(":focus-visible")) show(thing); else if (open) hide(); });
  document.addEventListener("focusout", (event) => { if (owner?.contains(event.target)) hide(); });
  document.addEventListener("pointerdown", (event) => { if (event.pointerType !== "touch" || !event.target.closest?.("[data-tip]")) hide(); }, true);
  // On a touch screen, a tap shows a tip that explains something; names of icon buttons stay out of the way
  document.addEventListener("click", (event) => { const thing = event.target.closest?.("[data-tip]"); if (thing && matchMedia("(hover: none)").matches) { if (owner === thing) hide(); else show(thing); } });
  document.addEventListener("keydown", (event) => { if (event.key === "Escape" && open) hide(); }, true);
  addEventListener("scroll", () => { if (open) hide(); }, true);
  addEventListener("resize", hide);
  document.addEventListener("toggle", (event) => { if (event.target !== layer && event.newState === "open") hide(); }, true);
})();
