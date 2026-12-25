// On this page: a list of the headings of a long page, with one pen line beside it. The line is full of ink where people are reading.
//   <nav class="contents" data-for="guide" aria-label="On this page"></nav>      <article id="guide"> … h2, h3 … </article>
//   data-headings="h2"      which headings count, when not h2 and h3        data-skip on a heading leaves it out
//   --contents-top          how far from the top it stays, for a page with a top bar
// The list is written from the headings, and again when they change. A heading without an id gets one from its words.
// The ink covers every part in sight, and the name in strong is the one being read. On a phone it folds into one button.
(() => {
  const NS = "http://www.w3.org/2000/svg";
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const LEFT = 3, IN = 12; // where the line runs, and how far it moves in for a smaller heading
  const make = (tag, className = "", text = "") => { const one = document.createElement(tag); if (className) one.className = className; one.textContent = text; return one; };

  function set(nav) {
    const root = document.getElementById(nav.dataset.for);
    if (!root) return;
    const wanted = nav.dataset.headings ?? "h2, h3", list = make("ul"), button = make("button", "contents-now"), svg = document.createElementNS(NS, "svg");
    button.type = "button";
    button.innerHTML = '<span></span><svg class="glyph" aria-hidden="true"><use href="#icon-chevron-down"/></svg>';
    svg.setAttribute("aria-hidden", "true");
    svg.innerHTML = "<path/><path/>";
    list.id = `${nav.dataset.for}-contents`;
    button.setAttribute("aria-controls", list.id);
    button.setAttribute("aria-expanded", "false");
    const frame = make("div", "contents-list");
    frame.append(svg, list);
    nav.append(button, frame);
    const title = nav.getAttribute("aria-label") ?? "On this page", scroller = (() => { for (let one = root.parentElement; one && one !== document.body && one !== document.documentElement; one = one.parentElement) if (/auto|scroll/.test(getComputedStyle(one).overflowY)) return one; return null; })();

    let parts = [], chosen = null, now = null;
    const words = (head) => { const copy = head.cloneNode(true); copy.querySelectorAll("svg, button, .visually-hidden").forEach((one) => one.remove()); return copy.textContent.trim().replace(/\s+/g, " "); };
    function write() {
      const heads = [...root.querySelectorAll(wanted)].filter((head) => !("skip" in head.dataset) && !head.closest("[hidden], .contents") && words(head)), levels = [...new Set(heads.map((head) => Number(head.tagName[1])))].sort();
      const next = heads.map((head) => ({ head, words: words(head), level: levels.indexOf(Number(head.tagName[1])) }));
      if (parts.length === next.length && next.every((one, i) => one.head === parts[i].head && one.words === parts[i].words && one.level === parts[i].level)) return;
      const held = parts.find((one) => one.link === document.activeElement)?.head;
      for (const one of next) {
        if (!one.head.id) { const plain = one.words.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "") || "part"; let id = plain; for (let n = 2; document.getElementById(id); n++) id = `${plain}-${n}`; one.head.id = id; }
        const item = make("li");
        one.link = make("a", "", one.words);
        one.link.href = `#${encodeURIComponent(one.head.id)}`;
        one.link.dataset.noLine = "";
        item.style.setProperty("--level", one.level);
        item.append(one.link);
        one.item = item;
      }
      parts = next;
      now = chosen = null;
      list.replaceChildren(...parts.map((one) => one.item));
      parts.find((one) => one.head === held)?.link.focus({ preventScroll: true });
      nav.hidden = parts.length < 2;
      line();
      look();
    }

    /* ---------- The line ---------- */

    // It steps in beside a smaller heading. marks: how much of it is drawn at the top and the bottom of each row
    let marks = [], length = 0;
    function line() {
      if (!frame.offsetHeight || !parts.length) return;
      const [paper, ink] = svg.children, high = list.offsetHeight, x = (one) => LEFT + one.level * IN;
      let path = `M${x(parts[0])} 4`;
      marks = parts.map((one, i) => {
        const top = one.item.offsetTop, low = top + one.item.offsetHeight, before = parts[i - 1], start = before ? length : 0;
        if (before && before.level !== one.level) path += `C${x(before)} ${top + 1} ${x(one)} ${top - 1} ${x(one)} ${top + 6}`;
        path += `L${x(one)} ${i === parts.length - 1 ? high - 4 : low - (parts[i + 1].level === one.level ? 0 : 6)}`;
        paper.setAttribute("d", path);
        length = paper.getTotalLength();
        return [start, length];
      });
      svg.setAttribute("viewBox", `0 0 ${LEFT + 3 * IN} ${high}`);
      svg.style.height = `${high}px`;
      ink.setAttribute("d", path);
      if (now) aim(true);
    }
    // Two ends on springs: the one in front leaves first, so the ink stretches as it runs
    const ends = [{ at: 0, to: 0, v: 0 }, { at: 0, to: 0, v: 0 }];
    let moving = 0, before = 0, first = 0, last = 0;
    const paint = () => { const ink = svg.children[1].style; ink.strokeDasharray = `${Math.max(2, ends[1].at - ends[0].at).toFixed(1)} ${(length * 2 + 40).toFixed(0)}`; ink.strokeDashoffset = (-ends[0].at).toFixed(1); };
    function tick(time) {
      let left = Math.min(0.05, (time - (before || time)) / 1000);
      before = time;
      const down = ends[1].to + ends[0].to > ends[1].at + ends[0].at;
      for (; left > 0; left -= 1 / 240) ends.forEach((end, i) => { const ahead = Boolean(i) === down; end.v += ((end.to - end.at) * (ahead ? 420 : 190) - end.v * (ahead ? 38 : 26)) / 240; end.at += end.v / 240; });
      const still = ends.every((end) => Math.abs(end.to - end.at) < 0.2 && Math.abs(end.v) < 2);
      if (still) for (const end of ends) { end.at = end.to; end.v = 0; }
      paint();
      if (still) { moving = 0; before = 0; } else moving = requestAnimationFrame(tick);
    }
    function aim(jump) {
      if (!marks.length) return;
      ends[0].to = marks[first][0] + 3;
      ends[1].to = marks[last][1] - 3;
      if (jump || calm.matches) { cancelAnimationFrame(moving); moving = before = 0; for (const end of ends) { end.at = end.to; end.v = 0; } paint(); } else if (!moving) moving = requestAnimationFrame(tick);
    }

    /* ---------- Where people are ---------- */

    function look() {
      if (!parts.length || !root.offsetHeight) return;
      const area = scroller ? scroller.getBoundingClientRect() : { top: 0, bottom: innerHeight }, box = scroller ?? document.scrollingElement;
      const tops = parts.map((one) => one.head.getBoundingClientRect().top), end = root.getBoundingClientRect().bottom, margin = parseFloat(getComputedStyle(parts[0].head).scrollMarginTop) || 0;
      const edge = area.top + Math.max(margin, parseFloat(getComputedStyle(scroller ?? document.documentElement).scrollPaddingTop) || 0), reading = edge + Math.min(96, (area.bottom - edge) / 4);
      const seen = parts.map((_, i) => tops[i] < area.bottom - 8 && (tops[i + 1] ?? end) > edge + 8);
      let at = Math.max(0, tops.findLastIndex((top) => top <= reading));
      if (box.scrollTop + box.clientHeight >= box.scrollHeight - 2 && box.scrollTop > 0) at = parts.length - 1; // the last parts may be too short to reach the top
      if (chosen !== null) at = chosen;
      first = seen.indexOf(true);
      last = seen.lastIndexOf(true);
      if (first < 0) first = last = at;
      const jump = !now;
      if (now !== parts[at]) {
        now?.link.removeAttribute("aria-current");
        now = parts[at];
        now.link.setAttribute("aria-current", "true");
        button.firstChild.replaceChildren(make("span", "quiet", title), now.words);
        // A long list follows by itself, and the page does not
        if (frame.scrollHeight > frame.clientHeight + 1) { const row = now.item; if (row.offsetTop < frame.scrollTop + 24 || row.offsetTop + row.offsetHeight > frame.scrollTop + frame.clientHeight - 24) frame.scrollTo({ top: row.offsetTop - frame.clientHeight / 2, behavior: calm.matches ? "auto" : "smooth" }); }
      }
      aim(jump);
    }
    let asked = 0;
    const later = () => { asked ||= requestAnimationFrame(() => { asked = 0; look(); }); };
    addEventListener("scroll", (event) => { if (event.target === document || event.target === scroller) later(); }, { capture: true, passive: true });
    // A chosen part stays marked until people scroll by themselves
    for (const type of ["wheel", "touchmove", "keydown"]) addEventListener(type, (event) => { if (chosen !== null && (type !== "keydown" || /^(Arrow|Page|Home|End| )/.test(event.key))) { chosen = null; later(); } }, { passive: true });
    addEventListener("pointerdown", (event) => { if (!nav.contains(event.target)) chosen = null; }, { passive: true }); // such as on the scrollbar
    const open = (on) => { button.setAttribute("aria-expanded", String(on)); if (on) { line(); look(); } };
    list.addEventListener("click", (event) => {
      const at = parts.findIndex((one) => one.link === event.target.closest("a"));
      if (at < 0) return;
      chosen = at;
      if (button.offsetHeight) open(false);
      // In a panel that scrolls by itself only the panel moves. By itself, the browser would pull the page along too
      if (scroller && !event.ctrlKey && !event.metaKey && !event.shiftKey) {
        const { head, link } = parts[at];
        event.preventDefault();
        history.replaceState(history.state, "", link.hash);
        scroller.scrollBy({ top: head.getBoundingClientRect().top - scroller.getBoundingClientRect().top - (parseFloat(getComputedStyle(head).scrollMarginTop) || 0), behavior: calm.matches ? "auto" : "smooth" });
        head.tabIndex = -1; // the keyboard goes on from there
        head.focus({ preventScroll: true, focusVisible: false });
      }
      look();
    });
    button.addEventListener("click", () => open(button.getAttribute("aria-expanded") !== "true"));
    nav.addEventListener("keydown", (event) => { if (event.key === "Escape" && button.offsetHeight && button.getAttribute("aria-expanded") === "true") { event.preventDefault(); open(false); button.focus(); } });
    document.addEventListener("pointerdown", (event) => { if (button.getAttribute("aria-expanded") === "true" && !nav.contains(event.target)) open(false); });

    let wait = 0;
    new MutationObserver(() => { clearTimeout(wait); wait = setTimeout(write, 60); }).observe(root, { childList: true, subtree: true, characterData: true, attributeFilter: ["hidden"] });
    new ResizeObserver(() => { line(); later(); }).observe(list);
    new ResizeObserver(later).observe(root);
    write();
  }
  window.inkReady(".contents[data-for]", set);
})();
