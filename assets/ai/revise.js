// Suggested changes: what an AI would change in a text or a record, to accept or reject one by one. Load after icons.js.
//   <section class="revise" id="edit" aria-label="Suggested changes"></section>
//   const review = inkRevise(document.querySelector("#edit"), { text: "What is there now", changes: [
//     { id: "day", from: "soon", to: "by Friday", why: "Gives a day" } ] })
//   from has to be in the text exactly once. When it is there more often, say which one with at: how many letters come before it.
//     from: "" with an at puts something in, and to: "" takes something out
//   { text, becomes: "the whole new text" }     finds the changes by itself, for a model that writes everything again
//   { record: { due: "2026-12-17" }, fields: { due: "Due back" }, changes: [{ field: "due", from, to, why }] }     the same for a record.
//     A field may be { label, show: (value) => "17 December" }. The values themselves can be anything JSON can hold
// Nothing is changed for people. Only what they accepted is in the result, and only when they press "Use":
//   "use"     detail.text or detail.record, .values (only the changed fields), .taken, .left and .open (ids), .base (what it was made from), and
//             detail.done("words")  detail.failed("words")  detail.clash(now), when your server finds that somebody else was first
//   "decide"  after every answer: detail.ids, .state ("taken", "left" or "open"), and .text or .record so far. preventDefault() takes it back
// When the text or the record has changed in the meantime, say so. What still fits stays, and what does not is asked again:
//   review.now(text or record)     gives back the ids that no longer fit         current: async () => text     is asked by itself before "use"
//   review.result  review.states  review.undo()        inkRevise.changes(before, after)     only the list
// To choose between two whole answers use versus.js. This is for one text of which people keep some and take some.
(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)"), MUCH = 4e6, BEADS = 24;
  const make = (tag, className = "", text = "") => { const one = document.createElement(tag); if (className) one.className = className; one.textContent = text; return one; };
  const button = (className, words) => { const one = make("button", `button ${className}`, words); one.type = "button"; return one; };
  const press = (name, label) => { const one = button("light icon", ""); one.innerHTML = `<svg class="glyph" aria-hidden="true"><use href="#icon-${name}"/></svg>`; one.setAttribute("aria-label", label); return one; };
  const many = (n, one, more) => `${n} ${n === 1 ? one : more}`;
  const same = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
  const short = (text, most = 90) => { const one = text.replace(/\s+/g, " ").trim(); return one.length > most ? `${one.slice(0, most).trimEnd()}…` : one; };
  // Only when they differ: new words under a finger that is already down would lose the press
  const write = (part, words) => { if (part.textContent !== words) part.textContent = words; };
  let count = 0;

  /* ---------- What differs between two texts ---------- */

  // Words, spaces and signs. Chinese, Japanese and Korean have no spaces, so there every letter stands alone
  const PIECE = /[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]|(?:(?![\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af])[\p{L}\p{M}\p{N}_'’-])+|\s+|[^]/gu;
  const pieces = (text) => text.match(PIECE) ?? [], sentences = (text) => text.match(/[^\n.!?。！？]*[\n.!?。！？]+\s*|[^\n.!?。！？]+$/g) ?? [];
  // Which pieces of a are kept in b, by their longest common row. Gives [from, to, from, to] in pieces
  function pairs(a, b) {
    const wide = b.length + 1, all = new Uint32Array((a.length + 1) * wide), found = [];
    for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) all[i * wide + j] = a[i] === b[j] ? all[(i + 1) * wide + j + 1] + 1 : Math.max(all[(i + 1) * wide + j], all[i * wide + j + 1]);
    let i = 0, j = 0, open = null;
    const shut = () => { if (open) { found.push([open[0], i, open[1], j]); open = null; } };
    while (i < a.length || j < b.length) {
      if (i < a.length && j < b.length && a[i] === b[j]) { shut(); i++; j++; continue; }
      open ??= [i, j];
      if (j >= b.length || (i < a.length && all[(i + 1) * wide + j] >= all[i * wide + j + 1])) i++; else j++;
    }
    shut();
    return found;
  }
  // Sentences and lines that both texts have exactly once, in the order both have them. Gives [piece in a, piece in b]
  function anchors(a, b) {
    const once = (list) => { const at = new Map(); list.forEach((one, i) => at.set(one, at.has(one) ? -1 : i)); return at; }, first = once(a), second = once(b);
    const row = [...first].filter(([one, i]) => i >= 0 && one.trim() && (second.get(one) ?? -1) >= 0).map(([one, i]) => ({ i, j: second.get(one) })), ends = [];
    for (const one of row) { // the longest row that goes up in both
      let low = 0, high = ends.length;
      while (low < high) { const mid = (low + high) >> 1; if (ends[mid].j < one.j) low = mid + 1; else high = mid; }
      one.before = ends[low - 1];
      ends[low] = one;
    }
    const found = [];
    for (let one = ends.at(-1); one; one = one.before) found.unshift([one.i, one.j]);
    return found;
  }
  // [{ s, e, s2, e2 }] in letters: s to e in the old text became s2 to e2 in the new one
  function parts(before, after, at = 0, at2 = 0) {
    const a = pieces(before), b = pieces(after), size = (list) => list.reduce((sum, one) => sum + one.length, 0), where = (list, start) => { const all = [start]; for (const one of list) all.push(all.at(-1) + one.length); return all; };
    let head = 0, tail = 0;
    while (head < a.length && head < b.length && a[head] === b[head]) head++;
    while (tail < a.length - head && tail < b.length - head && a[a.length - 1 - tail] === b[b.length - 1 - tail]) tail++;
    const mid = a.slice(head, a.length - tail), mid2 = b.slice(head, b.length - tail), from = at + size(a.slice(0, head)), from2 = at2 + size(b.slice(0, head));
    if (!mid.length && !mid2.length) return [];
    if (mid.length * mid2.length > MUCH) { // too long to go word by word: what stands between two equal sentences is short again
      const x = mid.join(""), y = mid2.join(""), p = sentences(x), q = sentences(y), u = where(p, 0), v = where(q, 0), all = anchors(p, q), found = [];
      if (!all.length) return [{ s: from, e: from + x.length, s2: from2, e2: from2 + y.length }];
      let i = 0, j = 0;
      for (const [k, l] of [...all, [p.length, q.length]]) { found.push(...parts(x.slice(u[i], u[k]), y.slice(v[j], v[l]), from + u[i], from2 + v[j])); i = k + 1; j = l + 1; }
      return found;
    }
    const p = where(mid, from), q = where(mid2, from2);
    return pairs(mid, mid2).map(([i, i2, j, j2]) => ({ s: p[i], e: p[i2], s2: q[j], e2: q[j2] }));
  }
  // People decide about thoughts, not about words: changes with only a word between them are one
  function changes(before, after) {
    const all = [];
    for (const one of parts(before, after)) {
      const last = all.at(-1), between = last && before.slice(last.e, one.s);
      if (last && !between.includes("\n") && (between.match(/[\p{L}\p{N}]+/gu) ?? []).length <= 1) { last.e = one.e; last.e2 = one.e2; } else all.push({ ...one });
    }
    return all.map(({ s, e, s2, e2 }, i) => ({ id: String(i + 1), at: s, from: before.slice(s, e), to: after.slice(s2, e2) }));
  }

  /* ---------- One review ---------- */

  function inkRevise(box, given) {
    const isText = given.record === undefined, key = `revise-${++count}`;
    let base = isText ? String(given.text ?? "") : { ...given.record }, now = null, past = [], later = null, busy = false, over = false, turn = 0;
    const labelOf = (field) => given.fields?.[field]?.label ?? (typeof given.fields?.[field] === "string" ? given.fields[field] : field.replace(/[_-]+/g, " ").replace(/^./, (one) => one.toUpperCase()));
    const say = (field, value) => given.fields?.[field]?.show?.(value) ?? (value === null || value === undefined || value === "" || (Array.isArray(value) && !value.length) ? "Empty" : value === true ? "Yes" : value === false ? "No" : Array.isArray(value) ? value.join(", ") : typeof value === "object" ? JSON.stringify(value) : String(value));

    const all = (given.changes ?? (isText && given.becomes !== undefined ? changes(base, String(given.becomes)) : [])).map((one, i) => ({ id: String(one.id ?? i + 1), field: one.field, from: one.from ?? "", to: one.to ?? (isText ? "" : null), why: one.why ?? "", at: one.at, state: "open", clash: "", lost: "" }));
    if (isText) {
      for (const one of all) {
        one.from = String(one.from);
        one.to = String(one.to);
        const first = one.at ?? (one.from ? base.indexOf(one.from) : -1);
        if (first < 0 || base.slice(first, first + one.from.length) !== one.from) one.lost = "These words are not in the text any more.";
        else if (one.at === undefined && base.indexOf(one.from, first + 1) >= 0) one.lost = "These words are there more than once, so it is not clear which ones are meant.";
        else {
          // The pen strikes only what is really different, not the words around it
          const a = pieces(one.from), b = pieces(one.to);
          let head = 0, tail = 0;
          while (head < a.length && head < b.length && a[head] === b[head]) head++;
          while (tail < a.length - head && tail < b.length - head && a[a.length - 1 - tail] === b[b.length - 1 - tail]) tail++;
          one.s = first + a.slice(0, head).join("").length;
          one.old = a.slice(head, a.length - tail).join("");
          one.fresh = b.slice(head, b.length - tail).join("");
          one.e = one.s + one.old.length;
        }
      }
      order();
    } else for (const one of all) { one.old = given.changes[all.indexOf(one)].from === undefined ? base[one.field] : one.from; one.fresh = one.to; if (!same(base[one.field], one.old)) { one.clash = "changed"; one.was = one.old; one.old = base[one.field]; } }
    for (const one of all) if (!one.lost && (isText ? one.old === one.fresh : same(one.old, one.fresh))) one.gone = true; // it says what is already there
    function order() {
      all.sort((a, b) => (a.s ?? Infinity) - (b.s ?? Infinity) || a.e - b.e);
      let end = -1;
      for (const one of all) { if (one.lost || one.gone) continue; if (one.s < end || (one.s === end && one.s === one.e)) one.lost = "It is about the same words as another change."; else end = one.e; }
    }

    const live = () => all.filter((one) => !one.lost && !one.gone), ids = (state) => live().filter((one) => one.state === state).map((one) => one.id);
    function result(list = live()) {
      const taken = list.filter((one) => one.state === "taken");
      if (!isText) return { ...base, ...Object.fromEntries(taken.map((one) => [one.field, one.fresh])) };
      let text = "", at = 0;
      for (const one of taken) { text += base.slice(at, one.s) + one.fresh; at = one.e; }
      return text + base.slice(at);
    }
    const soFar = () => (isText ? { text: result() } : { record: result(), values: Object.fromEntries(live().filter((one) => one.state === "taken").map((one) => [one.field, one.fresh])) });

    /* ---------- What people see ---------- */

    const room = make("div", "revise-room"), beads = make("div", "revise-beads"), page = make("div", isText ? "revise-text" : "revise-rows"), bar = make("div", "revise-bar"), told = make("div", "revise-told"), step = make("span", "revise-step"), why = make("p", "revise-why"), lost = make("div", "revise-lost"), foot = make("div", "revise-foot"), sum = make("p", "revise-sum"), wrong = make("p", "error"), said = make("p", "visually-hidden");
    const back = press("chevron-left", "Previous change"), next = press("chevron-right", "Next change"), no = button("secondary", "Reject"), yes = button("", "Accept"), undo = button("light", "Undo"), noAll = button("secondary", ""), yesAll = button("secondary", ""), use = button("revise-use", "");
    said.setAttribute("role", "status");
    wrong.setAttribute("role", "alert");
    beads.setAttribute("aria-hidden", "true");
    page.tabIndex = -1;
    page.setAttribute("role", "group");
    page.setAttribute("aria-label", isText ? "The text with its changes" : "The fields with their changes");
    bar.setAttribute("role", "group");
    bar.setAttribute("aria-label", "This change");
    told.id = `${key}-told`;
    for (const one of [no, yes]) one.setAttribute("aria-describedby", told.id);
    told.append(step, why);
    bar.append(back, next, told, no, yes);
    foot.append(sum, undo, noAll, yesAll, use);
    room.append(beads, page, ...(isText ? [bar] : []), lost, foot, wrong, said);

    const seen = (text) => (text.trim() ? text : text.replace(/\n/g, "↵\n").replace(/^ +$/, "␣")); // a line break that goes is otherwise nothing to look at
    const fromTo = (one) => { const [a, b] = isText ? [one.old, one.fresh].map((text) => (text.trim() ? short(text) : text && (text.includes("\n") ? "a line break" : "a space"))) : [say(one.field, one.old), say(one.field, one.fresh)]; return !isText ? `${labelOf(one.field)}, from “${short(a)}” to “${short(b)}”` : !a ? `Add “${b}”` : !b ? `Take out “${a}”` : `Replace “${a}” with “${b}”`; };
    const STATE = { open: "", taken: "Accepted", left: "Rejected" };
    const clashed = (one) => (one.clash ? isText ? "The words here have changed since this was suggested." : `This has changed since. It was “${short(say(one.field, one.was))}” when this was suggested.` : "");

    const reason = (one) => (one.clash ? `${clashed(one)}${one.why ? ` Suggested because: ${one.why}` : ""}` : one.why);

    // The page is built once for each text; after that only the states change
    function build() {
      const list = live();
      if (!list.includes(now)) now = list.find((one) => one.state === "open") ?? list[0] ?? null;
      if (isText) {
        const inside = [];
        let at = 0;
        for (const one of list) {
          const mark = (one.mark = make("span", "revise-mark"));
          inside.push(base.slice(at, one.s), mark);
          if (one.old) mark.append(make("del", "", seen(one.old)));
          if (one.fresh) mark.append(make("ins", "", seen(one.fresh)));
          mark.dataset.id = one.id;
          mark.setAttribute("role", "group");
          mark.addEventListener("click", () => { if (!String(getSelection())) go(one, true); });
          mark.addEventListener("focus", () => { if (now !== one) go(one); });
          at = one.e;
        }
        inside.push(base.slice(at));
        page.replaceChildren(...inside);
      } else page.replaceChildren(...list.map((one) => {
        const row = (one.mark = make("div", "revise-row")), name = make("strong", "", labelOf(one.field)), words = make("p", "revise-values"), about = make("p", "revise-why"), acts = make("div", "revise-acts");
        row.dataset.id = one.id;
        row.setAttribute("role", "group");
        name.id = `${key}-${one.id}`;
        about.id = `${name.id}-why`;
        row.setAttribute("aria-labelledby", name.id);
        words.append(make("del", "", say(one.field, one.old)), " ", make("ins", "", say(one.field, one.fresh)));
        one.no = button("secondary", "Reject");
        one.yes = button("secondary", "Accept");
        for (const [act, state] of [[one.no, "left"], [one.yes, "taken"]]) { act.setAttribute("aria-describedby", `${name.id} ${about.id}`); act.addEventListener("click", () => { now = one; decide([one], one.state === state ? "open" : state); }); act.addEventListener("focus", () => { now = one; look(); }); }
        one.about = about;
        acts.append(one.no, one.yes);
        row.append(name, words, about, acts);
        return row;
      }));
      if (!list.length) page.append(...(isText ? [] : [make("p", "quiet", "There is nothing to change.")]));
      const nowhere = all.filter((one) => one.lost);
      lost.hidden = !nowhere.length;
      const items = make("ul");
      for (const one of nowhere) { const item = make("li"); item.append(make("span", "revise-lost-words", `“${short(one.from, 160)}” → “${short(one.to, 160)}”`), " ", make("small", "", one.lost)); items.append(item); }
      lost.replaceChildren(make("p", "", `${many(nowhere.length, "change", "changes")} could not be placed, so ${nowhere.length === 1 ? "it is" : "they are"} not used:`), items);
      look();
    }
    function look() {
      const list = live(), open = ids("open").length, taken = ids("taken").length, at = list.indexOf(now), free = list.filter((one) => one.state === "open" && !one.clash).length, shut = busy || over;
      box.dataset.state = over ? "done" : busy ? "busy" : "open";
      if (busy) box.setAttribute("aria-busy", "true"); else box.removeAttribute("aria-busy");
      list.forEach((one, i) => {
        one.mark.dataset.state = one.state;
        one.mark.toggleAttribute("data-clash", Boolean(one.clash) && one.state === "open");
        if (isText) {
          one.mark.toggleAttribute("data-now", one === now && !over);
          if (over) one.mark.removeAttribute("tabindex"); else one.mark.tabIndex = one === now ? 0 : -1;
          one.mark.setAttribute("aria-label", [`Change ${i + 1} of ${list.length}`, STATE[one.state], fromTo(one), clashed(one)].filter(Boolean).join(". "));
        } else {
          one.no.setAttribute("aria-pressed", String(one.state === "left"));
          one.yes.setAttribute("aria-pressed", String(one.state === "taken"));
          write(one.yes, one.clash && one.state !== "taken" ? "Replace anyway" : "Accept");
          one.yes.classList.toggle("secondary", one.state !== "taken");
          write(one.about, reason(one));
          for (const act of [one.no, one.yes]) { act.disabled = shut; act.tabIndex = one === now && act === (one.last ?? one.yes) ? 0 : -1; }
        }
      });
      beads.hidden = !list.length || list.length > BEADS;
      if (!beads.hidden) { while (beads.children.length < list.length) beads.append(make("i")); while (beads.children.length > list.length) beads.lastChild.remove(); list.forEach((one, i) => { beads.children[i].dataset.state = one.state; beads.children[i].toggleAttribute("data-now", isText && one === now && !over); }); }
      bar.hidden = !now || over;
      if (now && isText) {
        step.textContent = `${at + 1} of ${list.length}${now.state === "open" ? "" : `, ${STATE[now.state].toLowerCase()}`}`;
        write(why, reason(now) || fromTo(now));
        if (why.scrollHeight > why.clientHeight + 1) why.tabIndex = 0; else why.removeAttribute("tabindex"); // a long one can be scrolled with the keys
        told.toggleAttribute("data-clash", Boolean(now.clash));
        back.disabled = next.disabled = list.length < 2 || shut;
        no.disabled = yes.disabled = shut;
        no.setAttribute("aria-pressed", String(now.state === "left"));
        yes.setAttribute("aria-pressed", String(now.state === "taken"));
        write(yes, now.clash && now.state !== "taken" ? "Replace anyway" : "Accept");
      }
      undo.hidden = !past.length || over;
      noAll.hidden = !open || over || list.length < 2;
      yesAll.hidden = !free || over || list.length < 2;
      use.hidden = over || !list.length;
      const rest = open < list.length ? "the rest" : "all";
      write(noAll, `Reject ${rest}`);
      write(yesAll, `Accept ${free < open ? `the other ${free === 1 ? "one" : free}` : rest}`);
      write(use, taken ? `Use ${many(taken, "change", "changes")}` : "Keep it as it is");
      use.disabled = shut || (!taken && open > 0);
      undo.disabled = noAll.disabled = yesAll.disabled = shut;
      if (!over) sum.textContent = !list.length ? "There is nothing to change." : open ? `${open} to decide${taken ? `. Only what you accepted is used` : ""}.` : `${taken} accepted, ${list.length - taken} rejected.`;
    }
    function go(one, focus) {
      if (!one || over) return;
      now = one;
      look();
      if (focus) { one.mark.focus({ preventScroll: true }); }
      const { top, bottom } = one.mark.getBoundingClientRect(), under = bar.getBoundingClientRect().height + 16;
      if (top < 80 || bottom > innerHeight - under) one.mark.scrollIntoView({ block: "center", behavior: calm.matches ? "auto" : "smooth" });
    }
    const turnTo = (way, focus) => { const list = live(), at = list.indexOf(now); go(list[(at + way + list.length) % list.length], focus); };

    /* ---------- Deciding ---------- */

    function decide(list, state) {
      list = list.filter((one) => one.state !== state);
      if (!list.length || busy || over) return;
      const before = list.map((one) => [one, one.state]), put = (rows) => { for (const [one, was] of rows) one.state = was; };
      for (const one of list) one.state = state;
      if (!box.dispatchEvent(new CustomEvent("decide", { bubbles: true, cancelable: true, detail: { ids: list.map((one) => one.id), state, ...soFar() } }))) { put(before); return look(); }
      past.push(before);
      wrong.textContent = "";
      for (const one of list) { one.mark.removeAttribute("data-just"); void one.mark.offsetWidth; one.mark.dataset.just = ""; }
      const word = { taken: "accepted", left: "rejected", open: "open again" }[state], held = room.contains(document.activeElement) ? document.activeElement : null;
      // On to the next one that is still open. The keyboard stays where people press
      if (isText && list.length === 1 && state !== "open") { const row = live(), at = row.indexOf(list[0]), to = [...row.slice(at + 1), ...row.slice(0, at)].find((one) => one.state === "open"); if (to) go(to, held?.classList.contains("revise-mark")); else look(); }
      else look();
      said.textContent = list.length > 1 ? `${many(list.length, "change", "changes")} ${word}.` : `${word[0].toUpperCase()}${word.slice(1)}.${isText && now !== list[0] ? ` Next: ${fromTo(now)}.` : ""}`;
      if (held && (held.hidden || held.disabled)) (use.disabled ? page : use).focus({ preventScroll: true });
    }
    function takeBack() {
      const last = past.pop();
      if (!last || busy || over) return;
      for (const [one, was] of last) one.state = was;
      now = last[0][0];
      box.dispatchEvent(new CustomEvent("decide", { bubbles: true, detail: { ids: last.map(([one]) => one.id), state: last[0][1], undone: true, ...soFar() } }));
      look();
      said.textContent = `Undone. ${many(last.length, "change", "changes")}.`;
      if (undo.hidden && (document.activeElement === undo || document.activeElement === document.body)) (isText ? now.mark : now.yes).focus({ preventScroll: true });
      if (isText) go(now);
    }
    back.addEventListener("click", () => turnTo(-1));
    next.addEventListener("click", () => turnTo(1));
    no.addEventListener("click", () => decide([now], now.state === "left" ? "open" : "left"));
    yes.addEventListener("click", () => decide([now], now.state === "taken" ? "open" : "taken"));
    undo.addEventListener("click", takeBack);
    noAll.addEventListener("click", () => decide(live().filter((one) => one.state === "open"), "left"));
    yesAll.addEventListener("click", () => decide(live().filter((one) => one.state === "open" && !one.clash), "taken")); // what clashes is asked one by one
    room.addEventListener("keydown", (event) => {
      if (event.isComposing || event.altKey || event.shiftKey) return;
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "z") { if (past.length) { event.preventDefault(); takeBack(); } return; }
      if (event.ctrlKey || event.metaKey || over) return;
      const list = live(), at = list.indexOf(now), end = { Home: 0, End: list.length - 1 }[event.key];
      if (isText && event.target.classList.contains("revise-mark")) {
        const way = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key], state = { Enter: "taken", Delete: "left", Backspace: "left" }[event.key];
        if (way) turnTo(way, true); else if (end !== undefined) go(list[end], true); else if (state) decide([now], now.state === state ? "open" : state); else return;
        event.preventDefault();
      } else if (!isText && event.target.closest(".revise-acts")) {
        const way = { ArrowDown: 1, ArrowUp: -1 }[event.key], side = { ArrowLeft: "no", ArrowRight: "yes" }[event.key], which = event.target === now.no ? "no" : "yes", to = way ? list[at + way] : end !== undefined ? list[end] : now;
        if ((!way && !side && end === undefined) || !to) return;
        event.preventDefault();
        to.last = to[side ?? which];
        to.last.focus();
      }
    });

    /* ---------- Somebody else was faster ---------- */

    function follow(fresh) {
      const found = [];
      if (isText) {
        fresh = String(fresh ?? "");
        if (fresh === base) return found;
        const moved = parts(base, fresh);
        const to = (at) => { let by = 0; for (const one of moved) if (one.e <= at) by = one.e2 - one.e; return at + by; };
        for (const one of live()) {
          const hits = moved.filter((part) => part.s <= one.e && part.e >= one.s);
          if (!hits.length) { const by = to(one.s) - one.s; one.s += by; one.e += by; continue; }
          const s = Math.min(one.s, hits[0].s), e = Math.max(one.e, hits.at(-1).e), s2 = hits[0].s <= one.s ? hits[0].s2 : to(s), e2 = hits.at(-1).e >= one.e ? hits.at(-1).e2 : hits.at(-1).e2 + (e - hits.at(-1).e);
          const wanted = base.slice(s, one.s) + one.fresh + base.slice(one.e, e), there = fresh.slice(s2, e2);
          if (there === wanted) { one.gone = true; continue; } // it has been made already
          Object.assign(one, { s: s2, e: e2, was: one.old, old: there, fresh: wanted, clash: "changed", state: "open" });
          found.push(one.id);
        }
        base = fresh;
        order();
      } else {
        for (const one of live()) {
          const there = fresh[one.field];
          if (same(there, one.old)) continue;
          if (same(there, one.fresh)) { one.gone = true; continue; }
          Object.assign(one, { was: one.clash ? one.was : one.old, old: there, clash: "changed", state: "open" });
          found.push(one.id);
        }
        base = { ...fresh };
      }
      past = []; // what was there before cannot be brought back into another text
      now = all.find((one) => one.id === found[0] && !one.lost) ?? now;
      build();
      if (found.length) said.textContent = `${isText ? "The text" : "The record"} has changed. Look at ${many(found.length, "change", "changes")} again.`;
      return found;
    }
    const CLASH = (n) => `${isText ? "The text" : "The record"} changed while you were reading. Nothing was saved. Look at ${n ? many(n, "change", "changes") : "the changes"} again.`;

    use.addEventListener("click", async () => {
      if (busy || over) return;
      later = null;
      const mine = ++turn, free = () => { busy = false; look(); };
      busy = true;
      wrong.textContent = "";
      look();
      if (given.current) {
        const before = new Set(ids("taken"));
        let fresh;
        try { fresh = await given.current(); } catch { if (mine === turn) { free(); wrong.textContent = "It could not be checked whether this is still up to date. Try again."; } return; }
        if (mine !== turn) return;
        const found = follow(fresh).filter((id) => before.has(id));
        if (found.length) { free(); wrong.textContent = CLASH(found.length); return (isText ? now?.mark : now?.yes)?.focus({ preventScroll: true }); }
        look();
      }
      const once = (act) => (...more) => { if (mine === turn && busy) { free(); act(...more); } };
      const detail = {
        ...soFar(), base, taken: ids("taken"), left: ids("left"), open: ids("open"),
        done: once((words) => {
          over = true;
          const list = live(), n = ids("taken").length;
          for (const one of list) if (one.state === "open") one.state = "left";
          look();
          sum.textContent = said.textContent = words ?? (n ? `${many(n, "change", "changes")} used.` : "It stays as it was.");
          page.focus({ preventScroll: true });
        }),
        failed: once((words = "It was not saved. Your answers are still here, so you can try again.") => { if (later) follow(later[0]); wrong.textContent = words; use.focus({ preventScroll: true }); }),
        clash: once((fresh) => { const found = follow(fresh); wrong.textContent = CLASH(found.length); (isText ? now?.mark : now?.yes)?.focus({ preventScroll: true }); }),
      };
      box.dispatchEvent(new CustomEvent("use", { bubbles: true, detail }));
    });

    box.classList.add("revise");
    if (!box.hasAttribute("role") && box.tagName !== "SECTION") box.setAttribute("role", "group");
    box.replaceChildren(room);
    build();
    return {
      now(fresh) { if (over) return []; if (busy) { later = [fresh]; return []; } return follow(fresh); }, // while it is being saved the answer to that counts
      undo: takeBack,
      get result() { return result(); },
      get states() { return Object.fromEntries(all.filter((one) => !one.gone).map((one) => [one.id, one.lost ? "lost" : one.state])); },
    };
  }
  inkRevise.changes = changes;
  window.inkRevise = inkRevise;
})();
