// Sources: numbers in a text that open the source behind them. Load after icons.js. The chat and answers use it by themselves.
//   <div class="cited">
//     <p>The sander is six days late <a href="#loans" data-cite="loans">[1]</a>.</p>
//     <ol class="sources"><li data-id="loans" data-from="Loan list" data-date="2026-12-24" data-quote="Belt sander, due 17 December">
//       <a href="/loans">Loans due today</a></li></ol>
//   </div>
//   data-cite may name several: data-cite="loans bookings". Without scripts the list and the links are still there.
// Or from your code, which also knows what your server sent:
//   const cites = inkSources(box, [{ id, title, href, from, date, note, quote }])      only title is needed
//     cites.set(list)  other sources, and every data-cite in the box follows     cites.show("loans")  opens one     cites.mark("loans")  a number to put in a text
//   "source" is sent from the box when one is opened: detail.id, .source and .mark. preventDefault() keeps our card away, to open your own panel
// The numbers follow your list. A name that is not in it gets a "?" that says so: nothing here ever makes up a source.
(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)"), phone = matchMedia("(max-width: 40rem)"), GAP = 10, ROOM = 8, MANY = 5;
  const make = (tag, className = "", text = "") => { const one = document.createElement(tag); if (className) one.className = className; one.textContent = text; return one; };
  const icon = (name) => `<svg class="glyph" aria-hidden="true"><use href="#icon-${name}"/></svg>`;
  const press = (name, label) => { const one = make("button", "button light icon"); one.type = "button"; one.innerHTML = icon(name); one.setAttribute("aria-label", label); return one; };
  // Only real addresses: a source must never be able to run something
  const safe = (href) => { try { const url = new URL(href, location.href); return href && ["http:", "https:", "mailto:"].includes(url.protocol) ? url.href : null; } catch { return null; } };
  const lang = document.documentElement.lang === "en" ? "en-GB" : document.documentElement.lang || undefined;
  const day = (date) => (/^\d{4}-\d{2}-\d{2}$/.test(date ?? "") ? new Intl.DateTimeFormat(lang, { timeZone: "UTC", day: "numeric", month: "short", year: "numeric" }).format(new Date(`${date}T00:00:00Z`)) : date);
  const about = (source) => [source.from, day(source.date), source.note].filter(Boolean).join(", ");
  function link(source, className) {
    const to = safe(source.href), one = make(to ? "a" : "span", className, source.title);
    if (!to) return one;
    one.href = to;
    one.dataset.noLine = "";
    if (new URL(to).origin !== location.origin) { one.target = "_blank"; one.rel = "noopener noreferrer"; } // beside this page, so nothing is lost
    return one;
  }

  /* ---------- The card: one for the whole page ---------- */

  let card = null, now = null; // now: { of, i, from } what is open, and the number that opened it
  function build() {
    card = make("div", "source-card");
    card.popover = "auto";
    card.id = "source-card";
    card.tabIndex = -1;
    card.setAttribute("role", "dialog");
    card.setAttribute("aria-labelledby", "source-card-title");
    card.addEventListener("toggle", (event) => {
      if (event.newState === "open" || !now) return;
      const { of, i, from } = now, lost = document.activeElement === document.body || card.contains(document.activeElement);
      now = null;
      of.light(-1);
      from?.setAttribute("aria-expanded", "false");
      if (lost) (from?.isConnected ? from : of.box.querySelector(`.cite[data-at="${i}"]`))?.focus({ preventScroll: true }); // an answer that is still being written draws its numbers again
    });
    card.addEventListener("keydown", (event) => {
      const way = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
      if (!way || event.altKey || event.ctrlKey || event.metaKey) return;
      event.preventDefault();
      turn(way);
    });
    addEventListener("resize", place);
    addEventListener("scroll", (event) => { if (!card.contains(event.target)) place(); }, { capture: true, passive: true });
  }
  // It hangs on its number by a short neck of ink. On a phone it is a sheet at the bottom, where the thumb is
  function place() {
    if (!now || !card.matches(":popover-open")) return;
    card.removeAttribute("style");
    if (phone.matches) return;
    const from = now.from?.isConnected ? now.from : now.of.box.querySelector(`.cite[data-at="${now.i}"]`), box = from?.getBoundingClientRect();
    if (!box || box.bottom < 0 || box.top > innerHeight) return card.hidePopover();
    const { offsetWidth: wide, offsetHeight: high } = card, below = innerHeight - box.bottom - GAP - ROOM, above = box.top - GAP - ROOM, up = high > below && above > below;
    const left = Math.max(ROOM, Math.min(box.left - 20, innerWidth - wide - ROOM));
    card.style.maxHeight = `${Math.max(120, up ? above : below)}px`;
    card.style.left = `${left}px`;
    card.style.top = `${up ? box.top - GAP - Math.min(high, Math.max(120, above)) : box.bottom + GAP}px`;
    card.style.setProperty("--neck", `${Math.max(12, Math.min(wide - 12, box.left + box.width / 2 - left))}px`);
    card.dataset.side = up ? "top" : "bottom";
  }
  function turn(way) {
    const { of, i } = now, next = i + way;
    if (next < 0 || next >= of.all.length) return;
    fill(of, next);
    place();
    card.focus({ preventScroll: true });
  }
  function fill(of, i) {
    const source = of.all[i], top = make("div", "source-top"), said = make("span", "", of.all.length > 1 ? `Source ${i + 1} of ${of.all.length}` : "Source"), title = make("strong", "source-title", source.title), more = about(source), to = safe(source.href);
    now.i = i;
    of.light(i);
    title.id = "source-card-title";
    top.append(said);
    if (of.all.length > 1) for (const [way, name, label] of [[-1, "chevron-left", "Previous source"], [1, "chevron-right", "Next source"]]) {
      const button = press(name, label);
      button.disabled = !of.all[i + way];
      button.addEventListener("click", () => turn(way));
      top.append(button);
    }
    const close = press("close", "Close");
    close.addEventListener("click", () => card.hidePopover());
    top.append(close);
    const body = make("div", "source-body");
    body.append(title);
    if (more) body.append(make("p", "quiet", more));
    if (source.quote) {
      const quote = make("blockquote", "", source.quote);
      quote.insertAdjacentHTML("afterbegin", '<svg aria-hidden="true" viewBox="0 0 6 100" preserveAspectRatio="none"><path pathLength="1" d="M3 0C2 24 4.2 42 3.2 60S2.2 86 3 100"/></svg>');
      body.append(quote);
    }
    if (to) {
      const open = link({ ...source, title: "Open the source" }, "button secondary");
      open.insertAdjacentHTML("beforeend", icon(open.target ? "external" : "arrow-right"));
      body.append(open);
    }
    card.replaceChildren(top, body);
    card.scrollTop = 0;
  }
  function show(of, i, from) {
    if (!of.all[i]) return;
    const source = of.all[i], told = new CustomEvent("source", { bubbles: true, cancelable: true, detail: { id: source.id ?? String(i + 1), source, mark: from } });
    if (!of.box.dispatchEvent(told)) return;
    if (!card) build();
    if (now && now.from === from && card.matches(":popover-open")) return card.hidePopover();
    if (card.matches(":popover-open")) card.hidePopover();
    const home = of.box.closest("dialog") ?? document.body; // what is behind a dialog cannot be used
    if (card.parentElement !== home) home.append(card);
    // After the press that asked for it, or that press would close it again
    setTimeout(() => {
      now = { of, i, from };
      fill(of, i);
      from?.setAttribute("aria-expanded", "true");
      card.showPopover();
      place();
      card.focus({ preventScroll: true });
      if (!calm.matches) card.animate(phone.matches ? [{ translate: "0 40%", opacity: 0 }, { translate: "0 0", opacity: 1 }] : [{ scale: 0.6, opacity: 0 }, { scale: 1, opacity: 1 }], { duration: 220, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" });
    });
  }

  /* ---------- One text and its sources ---------- */

  const boxes = new WeakMap();
  window.inkSources = (box, list = []) => {
    if (boxes.has(box)) return boxes.get(box).set(list);
    const of = { box, all: [], light };
    let below = null; // the list under the text, once there is one
    const find = (ref) => { const named = of.all.findIndex((one) => one.id !== undefined && String(one.id) === String(ref)); return named >= 0 ? named : /^\d+$/.test(ref) && of.all[ref - 1] ? ref - 1 : -1; };
    // Everything that belongs to one source is inked together: its numbers in the text and its line in the list
    function light(i) { for (const one of box.querySelectorAll(".cite, .sources > li")) one.toggleAttribute("data-lit", i >= 0 && Number(one.dataset.at) === i); }
    // waiting: the sources are still to come, so a name that is not known yet is not wrong
    function mark(ref, waiting) {
      const i = find(ref), source = of.all[i];
      if (!source) {
        const none = make("span", "cite", waiting ? (/^\d+$/.test(ref) ? ref : "·") : "?");
        if (!waiting) { none.dataset.missing = ""; none.dataset.tip = "No source was given for this"; none.tabIndex = 0; none.setAttribute("role", "note"); none.setAttribute("aria-label", "No source was given for this"); }
        return none;
      }
      const one = make("button", "cite", String(i + 1));
      one.type = "button";
      one.dataset.at = i;
      one.setAttribute("aria-label", `Source ${i + 1}: ${source.title}`);
      one.setAttribute("aria-haspopup", "dialog");
      one.setAttribute("aria-expanded", "false");
      return one;
    }
    function rows() {
      const row = make("ol", "sources");
      row.setAttribute("aria-label", "Sources");
      of.all.forEach((source, i) => {
        const one = make("li"), number = make("span", "cite", String(i + 1)), more = about(source), words = make("span", "source-words");
        number.setAttribute("aria-hidden", "true");
        one.dataset.at = i;
        words.append(link(source));
        if (more) words.append(" ", make("small", "", more));
        one.append(number, words);
        row.append(one);
      });
      if (of.all.length > MANY + 1) {
        const rest = [...row.children].slice(MANY), last = make("li", "source-more"), all = make("button", "button secondary", `Show all ${of.all.length} sources`);
        all.type = "button";
        for (const one of rest) one.hidden = true;
        all.addEventListener("click", () => { for (const one of rest) one.hidden = false; last.remove(); (rest[0].querySelector("a") ?? row).focus?.({ preventScroll: true }); });
        last.append(all);
        row.append(last);
      }
      return row;
    }
    const at = (event) => event.target.closest?.(".cite, .sources > li")?.dataset.at;
    box.addEventListener("click", (event) => { const one = event.target.closest(".cite[data-at]"); if (one?.matches("button")) show(of, Number(one.dataset.at), one); });
    for (const type of ["pointerover", "focusin"]) box.addEventListener(type, (event) => { if (!now) light(Number(at(event) ?? -1)); });
    for (const type of ["pointerleave", "focusout"]) box.addEventListener(type, () => { if (!now) light(-1); });
    const cites = {
      mark, rows,
      get list() { return of.all; },
      set(next) {
        of.all = (next ?? []).filter(Boolean);
        for (const one of box.querySelectorAll("[data-cite]")) {
          const all = one.dataset.cite.split(/\s+/).filter(Boolean).map((ref) => { const mark = cites.mark(ref); mark.dataset.cite = ref; return mark; });
          one.replaceWith(...all);
        }
        if (below) { const fresh = rows(); below.replaceWith(fresh); below = fresh; }
        return cites;
      },
      under(list) { below = list; },
      show: (ref) => { const i = find(ref); show(of, i, box.querySelector(`button.cite[data-at="${i}"]`)); },
    };
    boxes.set(box, cites);
    return cites.set(list);
  };

  // Written in the page: the list is read, the names in the text become numbers, and the list is drawn again
  window.inkReady(".cited", (box) => {
    const list = box.querySelector(".sources"), known = [...(list?.children ?? [])].map((item) => {
      const to = item.querySelector("a");
      return { id: item.dataset.id, title: (to ?? item).textContent.trim(), href: to?.getAttribute("href"), from: item.dataset.from, date: item.dataset.date, note: item.dataset.note, quote: item.dataset.quote };
    });
    const cites = window.inkSources(box);
    if (list) cites.under(list);
    cites.set(known);
  });
})();
