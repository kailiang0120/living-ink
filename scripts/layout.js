// Finds layout mistakes by measuring a page. Run the whole file in the page: in the console, or with a coding agent's browser tool.
// Its last value is a list of words, one for each mistake. An empty list is what you want. Try it at 375 and 1280 wide, with panels, tabs and menus open.
// It reads only. scripts/check.mjs does not run it, because it needs a real page.
(() => {
  const found = [], box = (one) => one.getBoundingClientRect(), middle = (r) => r.top + r.height / 2;
  const seen = (one) => { const r = box(one); return r.width > 1 && r.height > 1 && one.checkVisibility?.({ opacityProperty: true, visibilityProperty: true }) !== false && !one.closest(".visually-hidden, [inert]"); };
  const name = (one) => { const words = (one.getAttribute("aria-label") || one.innerText || one.id || one.className?.baseVal || one.className || "").trim().replace(/\s+/g, " ").slice(0, 40); const part = one.closest("[id]"); return `${one.tagName.toLowerCase()} "${words}"${part ? ` in #${part.id}` : ""}`; };
  const all = (what) => [...document.querySelectorAll(what)].filter(seen);
  const framed = (style) => parseFloat(style.borderTopWidth) > 0 && parseFloat(style.borderBottomWidth) > 0 && style.borderTopColor !== "rgba(0, 0, 0, 0)";

  // A tab and its panel are one sheet
  for (const tabs of all(".tabs")) {
    let panel = tabs.nextElementSibling;
    while (panel && !(panel.matches(".tab-panel") && seen(panel))) panel = panel.nextElementSibling;
    const gap = panel ? box(panel).top - box(tabs).bottom : 0;
    if (Math.abs(gap) > 1.5) found.push(`The tabs of ${name(tabs)} are ${Math.round(gap)}px away from their panel. They must touch: take the gap or margin away`);
  }
  // A control alone in a box of one line stands in the middle of it
  for (const one of all("button, .button, a.button, .button > svg, .input-wrap > svg")) {
    const r = box(one);
    for (let up = one.parentElement, i = 0; up && i < 3; up = up.parentElement, i++) {
      const style = getComputedStyle(up), frame = box(up);
      if (!framed(style) && !up.matches(".button")) continue;
      if (frame.height <= Math.max(r.height * 2.2, 40) && frame.height > r.height && frame.height < 72 && Math.abs(middle(r) - middle(frame)) > 1.75) found.push(`${name(one)} is ${Math.round(Math.abs(middle(r) - middle(frame)) * 10) / 10}px off the middle of its box. Centre it`);
      break;
    }
  }
  // Controls beside each other stand on one line
  for (const one of all(".button, .input, .filter")) {
    const next = one.nextElementSibling;
    if (!next?.matches(".button, .input, .filter") || !seen(next)) continue;
    const a = box(one), b = box(next);
    if (b.left >= a.right - 1 && b.top < a.bottom && a.top < b.bottom && a.height < 48 && b.height < 48 && Math.abs(middle(a) - middle(b)) > 1.5) found.push(`${name(one)} and ${name(next)} are not on one line`);
  }
  // Words that are cut off without saying so
  for (const one of all(".button, .tabs > button, .filter > button, label, h1, h2, h3, h4, th")) if (one.scrollWidth > one.clientWidth + 2 && one.clientWidth && getComputedStyle(one).overflowX !== "visible" && getComputedStyle(one).textOverflow !== "ellipsis") found.push(`The words of ${name(one)} are cut off`);
  // Words that spill out of the box they stand in
  const words = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), range = document.createRange();
  while (words.nextNode()) {
    const text = words.currentNode, one = text.parentElement;
    if (!text.data.trim() || !seen(one) || one.closest("svg, script, style, textarea, select, [popover]")) continue;
    range.selectNodeContents(text);
    const r = range.getBoundingClientRect();
    for (let up = one; up && up !== document.body; up = up.parentElement) {
      const style = getComputedStyle(up);
      if (style.display === "inline" || style.display === "contents") continue;
      if (style.overflowX !== "visible" || style.position === "fixed") break;
      if (!framed(style) && style.backgroundColor === "rgba(0, 0, 0, 0)") continue;
      const frame = box(up), out = Math.max(r.right - frame.right, frame.left - r.left);
      if (out > 2) found.push(`The words "${text.data.trim().slice(0, 30)}" reach ${Math.round(out)}px out of ${name(up)}. Let the box grow with them`);
      break;
    }
  }
  const wide = document.documentElement.scrollWidth - innerWidth;
  if (wide > 0) found.push(`The page is ${wide}px wider than the screen`);
  return [...new Set(found)];
})();
