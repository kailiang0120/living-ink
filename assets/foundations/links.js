// Links: point at one and a pen writes a line under its words, from left to right, as a hand would. It lifts off when you leave.
// Every link inside a text gets it by itself; buttons, menus and links with a shape of their own do not. data-no-line leaves it out.
// It is as neat as --tidy says, from 0 to 1.
// Reached with the keyboard, a link is a block of ink instead, which is easier to find.
(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const NS = "http://www.w3.org/2000/svg";
  let on = null, seed = 0;

  // The lines its words stand on, without the icon
  function rows(link) {
    const walk = document.createTreeWalker(link, NodeFilter.SHOW_TEXT), found = [];
    for (let node; (node = walk.nextNode());) {
      if (!node.textContent.trim() || node.parentElement.closest(".visually-hidden, svg")) continue;
      const range = document.createRange();
      range.selectNodeContents(node);
      for (const { left, right, top, bottom, width } of range.getClientRects()) {
        if (width < 2) continue;
        const last = found.at(-1);
        if (last && Math.abs(last.bottom - bottom) < 4) { last.left = Math.min(last.left, left); last.right = Math.max(last.right, right); } else found.push({ left, right, top, bottom });
      }
    }
    return found;
  }
  // One stroke: it lands heavy, wanders a little, and thins out as the pen leaves the paper
  function stroke(x, y, w, size, rough) {
    const some = (n) => { const a = Math.sin((n + seed * 7.3) * 12.9898) * 43758.5453; return a - Math.floor(a); };
    const many = Math.max(3, Math.round(w / 32)), upper = [], lower = [], tilt = (some(1) - 0.6) * 3 * rough + (some(1) - 0.6) * 0.7;
    for (let i = 0; i <= many; i++) {
      const t = i / many, at = x + w * t, mid = y + tilt * t + (some(i + 5) - 0.5) * size * (0.03 + 0.4 * rough), half = size * (0.07 - 0.032 * t + (some(i + 40) - 0.5) * 0.035) * (i ? 1 : 0.7);
      upper.push([at, mid - half]);
      lower.unshift([at, mid + half]);
    }
    const through = (dots) => dots.slice(1).map(([bx, by], i) => { const [ax, ay] = dots[i], m = (ax + bx) / 2; return `C${m.toFixed(1)} ${ay.toFixed(2)} ${m.toFixed(1)} ${by.toFixed(2)} ${bx.toFixed(1)} ${by.toFixed(2)}`; }).join("");
    return `M${upper[0].map((n) => n.toFixed(2)).join(" ")}${through(upper)}L${lower[0].map((n) => n.toFixed(2)).join(" ")}${through(lower)}Z`;
  }
  const isText = (link) => link && !("noLine" in link.dataset) && !link.matches(".button") && getComputedStyle(link).display === "inline" && !link.querySelector("img, video");

  function write(link) {
    link.querySelector(":scope > .link-line")?.remove();
    const lines = rows(link);
    if (!lines.length) return;
    seed = (seed + 1) % 90; // nobody writes the same line twice
    const svg = document.createElementNS(NS, "svg"), look = getComputedStyle(link), size = parseFloat(look.fontSize), tidy = Number(look.getPropertyValue("--tidy") || 0.7);
    svg.setAttribute("class", "link-line");
    svg.setAttribute("aria-hidden", "true");
    link.append(svg);
    const from = svg.getBoundingClientRect();
    let wait = 0;
    for (const { left, right, bottom, top } of lines) {
      const path = document.createElementNS(NS, "path"), w = right - left + 2;
      path.setAttribute("d", stroke(left - from.left - 1, top - from.top + (bottom - top) / 2 + size * 0.6, w, size, 1 - Math.max(0, Math.min(1, tidy))));
      svg.append(path);
      if (calm.matches) continue;
      const time = Math.min(700, 220 + w * 2);
      path.animate([{ clipPath: "inset(-3px 100% -3px -3px)" }, { clipPath: "inset(-3px 42% -3px -3px)", offset: 0.5 }, { clipPath: "inset(-3px -3px -3px -3px)" }], { duration: time, delay: wait, easing: "cubic-bezier(0.4, 0.1, 0.4, 1)", fill: "backwards" });
      wait += time + 50; // the hand moves to the next line
    }
  }
  function lift(link) {
    const svg = link.querySelector(":scope > .link-line");
    if (!svg) return;
    if (calm.matches) return svg.remove();
    for (const path of svg.children) path.animate([{ clipPath: getComputedStyle(path).clipPath === "none" ? "inset(-3px -3px -3px 0%)" : getComputedStyle(path).clipPath }, { clipPath: "inset(-3px -3px -3px 101%)" }], { duration: 200, easing: "ease-in", fill: "forwards" });
    setTimeout(() => svg.remove(), 200);
  }
  document.addEventListener("pointerover", (event) => {
    if (event.pointerType === "touch") return;
    const link = event.target.closest?.("a[href]") ?? null;
    if (link === on) return;
    if (on) lift(on);
    on = isText(link) ? link : null;
    if (on) write(on);
  });
  document.documentElement.addEventListener("pointerleave", () => { if (on) lift(on); on = null; });
})();

// A link to a place on the same page glides there. Only the link does: arriving from another page, going back and moving
// with the keyboard are at once, and the wheel and the finger stay the browser's own
(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)"), page = document.documentElement;
  let timer = 0;
  document.addEventListener("click", (event) => {
    const link = event.target.closest?.("a[href]");
    if (!link || event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || (link.target && link.target !== "_self") || calm.matches) return;
    if (!link.hash || link.href.split("#")[0] !== location.href.split("#")[0]) return;
    page.style.scrollBehavior = "smooth";
    clearTimeout(timer);
    timer = setTimeout(() => { page.style.scrollBehavior = ""; }, 100); // it has set off by then, and keeps going
  });
})();
