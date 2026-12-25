// Conversations: the list beside a chat. Find one, start one, rename, pin and delete. Load after icons.js, flow.js, dialogs.js and notices.js.
//   const list = inkConversations(box, { today: "2026-12-25", current: "c1", items: [{ id: "c1", title: "Late sanders", at: "2026-12-25T09:40+08:00" }] });
// One conversation is { id, title, at, pinned, draft: true, note: "one line under the title" }. Only id is needed.
//   at        when it was last used, with its offset. The newest is on top, and two of the same moment keep your order
//   today     "2026-12-25", or a function that gives it: the day it is for the person who looks. Without it nothing is called Today or
//             Yesterday, and there are only months. This list never takes the zone of the computer for theirs
//   day(item) the day a conversation belongs to. It is the date written in "at" when you leave this out, so write "at" in their zone
//   load      async ({ next, words, signal }) => ({ items, next })     a page at a time instead of "items". "next" is whatever your server needs
//             to go on, and comes back as you gave it. Leave it out on the last page
//   searches: true     your server searches too, and load() gets the words. Without it the list looks through what it has, and says when there is more
//   undo      how long a deleted one can come back, in ms (10000)        new: false     no button for a new one        label     its name
// The events are on the box. What takes time goes in detail.until(promise): the row is wet until it is over, and goes back when it fails.
//   open      .id  .from  .until     another one was chosen. Keep what is written in the old one before you show the new one.
//             preventDefault() stays. id is null when the open one was deleted
//   new       .from  .until          make it, then list.add({ id, title, at }, { current: true })
//   rename    .id  .title  .was  .until             pin     .id  .pinned  .until
//   remove    .id  .item  .leaving  .until          comes when the time to undo is over, and not before. Until then nothing is deleted on your
//             server, and they can press Undo. When the page closes it comes at once with .leaving: use fetch(…, { keepalive: true })
//   list.show(id)   list.add(item)   list.update({ id, title, at, draft })   list.drop(id)   list.refresh()     loads again
//   list.flush()    ends every wait for Undo now, before people sign out     list.items   list.current   list.waiting
// It keeps no chats: it holds only the names it was given, in this page.
(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)"), PAGE = 50, DAY = 864e5;
  const make = (tag, className = "", text = "") => { const one = document.createElement(tag); if (className) one.className = className; one.textContent = text; return one; };
  const icon = (name) => `<svg class="glyph" aria-hidden="true"><use href="#icon-${name}"/></svg>`;
  const press = (className, words, name) => { const one = make("button", className); one.type = "button"; if (name) one.innerHTML = icon(name); one.append(words); return one; };
  const plain = (words) => words.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
  const lang = document.documentElement.lang === "en" ? "en-GB" : document.documentElement.lang || "en-GB";
  const says = Object.fromEntries(Object.entries({ month: { month: "long", year: "numeric" }, short: { day: "numeric", month: "short" }, old: { day: "numeric", month: "short", year: "numeric" } }).map(([key, how]) => [key, new Intl.DateTimeFormat(lang, { ...how, timeZone: "UTC" })]));
  const count = (day) => Date.parse(`${day}T00:00Z`);
  let made = 0;

  window.inkConversations = (box, options = {}) => {
    box.conversations?.stop();
    const { load, searches = false, undo = 10000, label = "Conversations" } = options, key = `conversations-${++made}`, ends = new AbortController(), { signal } = ends;
    const head = make("div", "conversations-head"), find = make("input", "input"), fresh = press("button secondary", "New", "add"), scroll = make("div", "conversations-scroll"), body = make("div", "conversations-list"), tail = make("div", "conversations-tail"), end = make("i", "conversations-end"), said = make("p", "visually-hidden");
    const all = new Map(), rows = new Map(), leaving = new Map(), gone = new Set(); // what we know, what is drawn, what can still come back, what is deleted
    let order = 0, current = options.current ?? null, words = "", found = null, next, state = "ready", wrong = "", shown = PAGE, editing = null, drawing = false, turn = 0, stop = null, foundNext, timer = 0, stay = null;

    const known = (item) => ({ title: "", ...all.get(item.id), ...item, order: all.get(item.id)?.order ?? ++order });
    const take = (items) => { for (const item of items ?? []) if (!gone.has(item.id) && !leaving.has(item.id)) all.set(item.id, known(item)); };
    const nameOf = (item) => item.title?.trim() || "Untitled", today = () => (typeof options.today === "function" ? options.today() : options.today);
    const dayOf = (item) => { const day = options.day ? options.day(item) : item.at?.slice(0, 10); return /^\d{4}-\d\d-\d\d$/.test(day ?? "") ? day : ""; };
    const tell = (type, detail, cancelable = false) => { let wait; const event = new CustomEvent(type, { bubbles: true, cancelable, detail: { ...detail, until: (promise) => { wait = promise; } } }); const go = box.dispatchEvent(event); return { go, wait }; };
    const say = (text) => { said.textContent = ""; setTimeout(() => { said.textContent = text; }, 60); };

    /* ---------- Which ones, in which order ---------- */

    function groupOf(item) {
      if (item.pinned) return "Pinned";
      const day = dayOf(item), now = today();
      if (!day) return "No date";
      if (now) {
        const ago = Math.round((count(now) - count(day)) / DAY);
        if (ago <= 0) return "Today";
        if (ago === 1) return "Yesterday";
        if (ago <= 7) return "Last 7 days";
        if (ago <= 30) return "Last 30 days";
      }
      return says.month.format(count(day));
    }
    function wanted() {
      const parts = plain(words).split(/\s+/).filter(Boolean);
      let some = words && searches && found ? found.map((id) => all.get(id)).filter(Boolean) : [...all.values()];
      if (parts.length && !(searches && found)) some = some.filter((item) => { const text = plain(`${nameOf(item)} ${item.note ?? ""}`); return parts.every((part) => text.includes(part)); });
      const when = (item) => Date.parse(item.at) || 0, days = new Map(some.map((item) => [item, dayOf(item)]));
      return some.sort((a, b) => Boolean(b.pinned) - Boolean(a.pinned) || (a.pinned ? 0 : days.get(b).localeCompare(days.get(a))) || when(b) - when(a) || a.order - b.order);
    }

    /* ---------- One row ---------- */

    function rowOf(item) {
      let row = rows.get(item.id);
      if (!row) {
        const li = make("li", "conversations-row"), open = press("conversations-open", ""), title = make("strong"), small = make("small"), more = press("button light icon conversations-more", "", "more");
        open.append(title, small);
        open.tabIndex = more.tabIndex = -1;
        for (const [name, value] of [["popovertarget", menu.id], ["aria-haspopup", "menu"], ["aria-expanded", "false"], ["data-tip", "More"]]) more.setAttribute(name, value);
        li.append(open, more);
        li.dataset.id = item.id;
        row = { id: item.id, li, open, title, small, more };
        rows.set(item.id, row);
        open.addEventListener("click", () => choose(item.id));
      }
      const { open, title, small, more, li } = row, name = nameOf(item), day = dayOf(item), now = today(), time = /T(\d\d:\d\d)/.exec(item.at ?? "")?.[1];
      title.textContent = name;
      const when = !day ? "" : day === now && time && !options.day ? time : (now ?? "").slice(0, 4) === day.slice(0, 4) || !now ? says.short.format(count(day)) : says.old.format(count(day));
      small.replaceChildren(...(item.draft ? [make("b", "", "Draft")] : []), ...(item.note ? [make("span", "", item.note)] : []), ...(when ? [make("time", "", when)] : []));
      if (when) small.lastChild.dateTime = item.at ?? day;
      more.setAttribute("aria-label", `More about ${name}`);
      li.toggleAttribute("data-wet", Boolean(item.wet));
      if (item.id === current) open.setAttribute("aria-current", "true"); else open.removeAttribute("aria-current");
      return row;
    }

    /* ---------- The list ---------- */

    const visible = () => [...body.querySelectorAll(".conversations-row")].map((li) => rows.get(li.dataset.id) ?? [...rows.values()].find((row) => row.li === li));
    const at = (one) => [...rows.values()].find((row) => row.li.contains(one));
    function draw({ moved = false } = {}) {
      const held = document.activeElement, inside = body.contains(held), was = inside && at(held), index = inside ? visible().indexOf(was) : -1, top = scroll.scrollTop;
      const before = moved && !calm.matches ? new Map(visible().map(({ li }) => [li, li.getBoundingClientRect().top])) : null;
      const some = wanted(), groups = new Map();
      for (const item of some.slice(0, shown)) { const name = groupOf(item); if (!groups.has(name)) groups.set(name, []); groups.get(name).push(rowOf(item).li); }
      drawing = true;
      let i = 0;
      const parts = [...groups].flatMap(([name, lines]) => { const title = make("h3", "", name), ul = make("ul"); title.id = `${key}-g${++i}`; ul.setAttribute("aria-labelledby", title.id); ul.append(...lines); return [title, ul]; });
      body.replaceChildren(...parts, ...flow.layers);
      drawing = false;
      for (const id of rows.keys()) if (!all.has(id)) rows.delete(id);
      scroll.scrollTop = top;
      const waits = state === "loading", more = words && searches ? foundNext : next, none = !some.length;
      box.dataset.state = waits && none ? "loading" : wrong && none ? "wrong" : none ? (words ? "nothing" : "empty") : "ready";
      scroll.setAttribute("aria-busy", String(waits));
      find.parentElement.hidden = !all.size && !words && !next;
      // Under the list: what is still coming, or why there is nothing
      const under = [];
      if (waits) { const lines = make("div", "conversations-wait"); lines.setAttribute("aria-hidden", "true"); lines.append(...Array.from({ length: none ? 5 : 2 }, () => make("i"))); under.push(lines, make("p", none ? "visually-hidden" : "visually-hidden", "Loading conversations…")); }
      else if (wrong) { const words_ = make("p", "error", wrong); words_.setAttribute("role", "alert"); under.push(words_, press("button secondary", "Try again", "refresh")); under[1].dataset.do = "again"; }
      else if (none && words) { under.push(make("p", "", `Nothing is called “${words}”.`), press("button secondary", "Clear search")); under[1].dataset.do = "clear"; }
      else if (none) under.push(make("p", "", options.empty ?? "No conversations yet. What you ask will be kept here."));
      if (!waits && !wrong && more !== undefined && some.length <= shown) {
        if (words && !searches) under.push(make("p", "quiet", `Only the ${all.size} newest were searched.`));
        under.push(press("button secondary", words && !searches ? "Search older ones" : "Show older ones"));
        under.at(-1).dataset.do = "older";
      }
      if (some.length > shown) under.push(end);
      const kept = tail.contains(held) ? held.dataset?.do : null;
      tail.replaceChildren(...under);
      rove(inside && was?.li.isConnected ? was.open : null);
      if (inside && was?.li.isConnected && document.activeElement !== held) held.focus({ preventScroll: true });
      else if (inside && !was?.li.isConnected) { const now = visible(); (now[Math.min(Math.max(index, 0), now.length - 1)]?.open ?? (find.parentElement.hidden ? fresh : find)).focus({ preventScroll: true }); }
      else if (kept && document.activeElement !== held) (tail.querySelector(`[data-do="${kept}"]`) ?? visible().at(-1)?.open ?? find).focus({ preventScroll: true });
      const mine = rows.get(current)?.li;
      flow.to(mine?.isConnected ? mine : null, { jump: !moved });
      if (before) for (const { li } of visible()) { const by = before.has(li) ? before.get(li) - li.getBoundingClientRect().top : null; if (by && Math.abs(by) < 600) li.animate([{ translate: `0 ${by}px` }, { translate: "0 0" }], { duration: 240, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" }); else if (by === null) li.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160 }); }
    }

    /* ---------- From the server ---------- */

    async function fetchMore({ again = false } = {}) {
      if (!load) return draw();
      stop?.abort();
      const mine = stop = new AbortController(), asked = searches ? words : "", from = again ? undefined : asked ? foundNext : next;
      state = "loading";
      wrong = "";
      draw();
      try {
        const page = await load({ next: from, words: asked, signal: mine.signal });
        if (mine.signal.aborted) return;
        // Loaded again from the start: what the server no longer has goes, except what is still being made here
        if (again && !asked) { const ids = new Set((page.items ?? []).map((item) => item.id)); for (const [id, item] of all) if (!ids.has(id) && !item.wet && id !== current) all.delete(id); order = 0; for (const item of page.items ?? []) if (all.has(item.id)) all.get(item.id).order = ++order; }
        take(page.items);
        if (asked) { found = [...new Set([...(from === undefined ? [] : found ?? []), ...(page.items ?? []).map((item) => item.id)])]; foundNext = page.next ?? undefined; } else next = page.next ?? undefined;
        state = "ready";
        if (from !== undefined) shown = Math.max(shown, wanted().length);
        if (words) tellFound();
      } catch (error) {
        if (mine.signal.aborted) return;
        state = "ready";
        wrong = error?.shown ?? "The conversations could not be loaded. Check your connection.";
      }
      draw();
    }
    const tellFound = () => { const many = wanted().length; say(many ? `${many} ${many === 1 ? "conversation" : "conversations"} found.` : `Nothing is called “${words}”.`); };

    /* ---------- What people do ---------- */

    async function choose(id) {
      if (id === current) return;
      const from = current, mine = ++turn, { go, wait } = tell("open", { id, from }, true);
      if (!go) return false;
      mark(id);
      if (!wait) return true;
      const item = all.get(id);
      wet(item, true);
      try { await wait; } catch (error) {
        if (mine === turn) { mark(from); if (item) window.notify(error?.shown ?? `“${nameOf(item)}” could not be opened.`, { tone: "danger", action: "Try again", onAction: () => choose(id) }); }
      }
      wet(item, false);
      return true;
    }
    function mark(id) {
      rows.get(current)?.open.removeAttribute("aria-current");
      current = id;
      const row = rows.get(id);
      row?.open.setAttribute("aria-current", "true");
      flow.to(row?.li.isConnected ? row.li : null);
      if (!body.contains(document.activeElement)) rove();
    }
    function wet(item, on) { if (!item || !all.has(item.id)) return; all.set(item.id, { ...all.get(item.id), wet: on }); rows.get(item.id)?.li.toggleAttribute("data-wet", on); }
    function change(id, some, more) { if (!all.has(id)) return; all.set(id, { ...all.get(id), ...some }); draw(more); }

    async function rename(id, title) {
      const was = all.get(id)?.title;
      if (!title || title === was) return;
      const { wait } = tell("rename", { id, title, was });
      change(id, { title, wet: Boolean(wait) });
      try { await wait; } catch (error) { change(id, { title: was }); window.notify(error?.shown ?? `It is still called “${was || "Untitled"}”. The new name was not saved.`, { tone: "danger", action: "Try again", onAction: () => edit(id, title) }); }
      wet(all.get(id), false);
    }
    async function pin(id) {
      const pinned = !all.get(id).pinned, { wait } = tell("pin", { id, pinned });
      change(id, { pinned, wet: Boolean(wait) }, { moved: true });
      show(id);
      say(pinned ? "Pinned." : "No longer pinned.");
      try { await wait; } catch (error) { change(id, { pinned: !pinned }, { moved: true }); window.notify(error?.shown ?? `“${nameOf(all.get(id))}” was not ${pinned ? "pinned" : "unpinned"}.`, { tone: "danger", action: "Try again", onAction: () => all.has(id) && pin(id) }); }
      wet(all.get(id), false);
    }
    // Deleted here at once, and on the server only when nobody wants it back any more
    async function remove(id) {
      const item = all.get(id), open = id === current;
      if (open && !tell("open", { id: null, from: id }, true).go) return;
      if (open) { ++turn; mark(null); }
      const back = () => { gone.delete(id); leaving.delete(id); all.set(id, { ...item, wet: false }); draw({ moved: true }); };
      all.delete(id);
      const close = window.notify(`“${nameOf(item).length > 40 ? `${nameOf(item).slice(0, 38).trim()}…` : nameOf(item)}” is deleted.`, { action: "Undo", time: undo, onAction: () => { back(); if (open && current === null) choose(id); show(id); (rows.get(id)?.open ?? find).focus(); }, onClose: async () => {
        leaving.delete(id);
        gone.add(id);
        const { wait } = tell("remove", { id, item: { ...item }, leaving: away });
        try { await wait; } catch (error) { back(); window.notify(error?.shown ?? `“${nameOf(item)}” was not deleted, so it is back.`, { tone: "danger", action: "Try again", onAction: () => all.has(id) && remove(id) }); }
      } });
      leaving.set(id, close);
      draw({ moved: true });
    }
    let away = false;
    const flush = () => { for (const close of [...leaving.values()]) close(); };
    addEventListener("pagehide", () => { away = true; flush(); away = false; }, { signal });

    function edit(id, title) {
      const row = rows.get(id);
      if (!row?.li.isConnected) return;
      editing?.(false);
      const input = make("input", "input"), was = all.get(id).title ?? "";
      input.value = title ?? was;
      input.maxLength = 200;
      input.autocomplete = "off";
      input.setAttribute("aria-label", `New name for ${nameOf(all.get(id))}`);
      row.li.dataset.edit = "";
      row.open.hidden = row.more.hidden = true;
      row.li.prepend(input);
      input.focus();
      input.select();
      let over = false;
      const finish = editing = (keep, back = false) => {
        if (over) return;
        over = true;
        editing = null;
        drawing = true;
        input.remove();
        drawing = false;
        delete row.li.dataset.edit;
        row.open.hidden = row.more.hidden = false;
        if (back) row.open.focus();
        if (keep) rename(id, input.value.trim().replace(/\s+/g, " "));
        if (current === id) flow.to(row.li, { jump: true });
      };
      input.addEventListener("keydown", (event) => { event.stopPropagation(); if (event.isComposing || !["Enter", "Escape"].includes(event.key)) return; event.preventDefault(); finish(event.key === "Enter", true); });
      input.addEventListener("blur", () => { if (!drawing) setTimeout(() => { if (document.hasFocus() && document.activeElement !== input) finish(true); }); });
      if (current === id) flow.to(row.li, { jump: true });
    }
    async function start() {
      const from = current, { go, wait } = tell("new", { from }, true);
      if (!go || !wait) return;
      fresh.setAttribute("aria-busy", "true");
      try { await wait; } catch (error) { window.notify(error?.shown ?? "A new conversation could not be started.", { tone: "danger", action: "Try again", onAction: start }); }
      fresh.removeAttribute("aria-busy");
    }

    /* ---------- One menu for all of them ---------- */

    const menu = make("div", "menu");
    let about = null;
    Object.assign(menu, { id: `${key}-menu`, popover: "auto" });
    menu.setAttribute("role", "menu");
    const acts = [["edit", "Rename", "F2", () => edit(about)], ["pin", "Pin", "", () => pin(about)], ["delete", "Delete", "Del", () => remove(about)]].map(([name, text, keys, run]) => {
      const item = press("", "", name);
      item.setAttribute("role", "menuitem");
      item.append(make("span", "", text));
      if (keys) item.append(make("kbd", "", keys));
      item.addEventListener("click", () => setTimeout(() => all.has(about) && run())); // after the menu has given the focus back
      return item;
    });
    menu.append(...acts);
    (box.closest("dialog") ?? document.body).append(menu);
    const moreOf = () => rows.get(about)?.more;
    menu.addEventListener("beforetoggle", (event) => moreOf()?.setAttribute("aria-expanded", String(event.newState === "open")));
    body.addEventListener("click", (event) => {
      const button = event.target.closest(".conversations-more"), row = button && at(button);
      if (!row) return;
      // Open for another one: browsers take this button for a part of the open menu, and would only close it
      const other = menu.matches(":popover-open") && about !== row.id;
      if (other) { event.preventDefault(); moreOf()?.setAttribute("aria-expanded", "false"); menu.hidePopover(); }
      about = row.id;
      menu.at = button;
      menu.setAttribute("aria-label", nameOf(all.get(about)));
      acts[1].innerHTML = `${icon(all.get(about).pinned ? "pin-off" : "pin")}<span>${all.get(about).pinned ? "Unpin" : "Pin"}</span>`;
      if (other) menu.showPopover();
    });

    /* ---------- The keyboard ---------- */

    function rove(to) {
      const some = visible(), kept = some.some((row) => row.open === stay) ? stay : null, one = to ?? kept ?? some.find((row) => row.id === current)?.open ?? some[0]?.open;
      for (const row of rows.values()) { row.open.tabIndex = row.open === one ? 0 : -1; }
      stay = one ?? null;
    }
    body.addEventListener("focusin", ({ target }) => { if (!drawing && target.matches(".conversations-open")) rove(target); });
    body.addEventListener("keydown", (event) => {
      const row = at(event.target);
      if (!row || event.altKey || event.ctrlKey || event.metaKey || !event.target.matches("button")) return;
      const some = visible(), i = some.indexOf(row), go = (one) => { event.preventDefault(); one?.focus(); };
      if (event.key === "ArrowDown") { if (i === some.length - 1 && wanted().length > shown) { shown += PAGE; draw(); } go(visible()[i + 1]?.open); }
      else if (event.key === "ArrowUp") go(i ? some[i - 1].open : find);
      else if (event.key === "Home") go(some[0].open);
      else if (event.key === "End") go(some.at(-1).open);
      else if (event.key === "ArrowRight") go(row.more);
      else if (event.key === "ArrowLeft") go(row.open);
      else if (event.key === "F2") { event.preventDefault(); edit(row.id); }
      else if (event.key === "Delete" && !event.repeat) { event.preventDefault(); remove(row.id); }
    });

    /* ---------- Search ---------- */

    function look(text) {
      const now = text.trim().replace(/\s+/g, " ");
      if (now === words) return;
      words = now;
      found = null;
      foundNext = undefined;
      shown = PAGE;
      wrong = "";
      scroll.scrollTop = 0;
      clearTimeout(timer);
      stop?.abort();
      state = searches && words ? "loading" : "ready";
      draw();
      if (searches && words) timer = setTimeout(fetchMore, 250);
      else if (words) timer = setTimeout(tellFound, 500);
      else if (load && !all.size) fetchMore();
    }
    find.type = "search";
    find.placeholder = "Search";
    find.autocomplete = "off";
    find.setAttribute("aria-label", `Search ${label.toLowerCase()}`);
    find.addEventListener("input", () => look(find.value));
    find.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && find.value) { event.preventDefault(); event.stopPropagation(); find.value = ""; look(""); }
      if (event.key === "ArrowDown") { event.preventDefault(); visible()[0]?.open.focus(); }
    });
    tail.addEventListener("click", ({ target }) => {
      const act = target.closest("[data-do]")?.dataset.do;
      if (act === "clear") { find.value = ""; look(""); find.focus(); }
      if (act === "older" || act === "again") fetchMore();
    });
    fresh.addEventListener("click", start);
    fresh.setAttribute("aria-label", "New conversation");
    const looks = new IntersectionObserver((news) => { if (news.at(-1).isIntersecting) { shown += PAGE; draw(); } });

    /* ---------- From outside ---------- */

    function show(id) { const i = wanted().findIndex((item) => item.id === id); if (i >= shown) { shown = i + 10; draw(); } rows.get(id)?.li.scrollIntoView?.({ block: "nearest" }); }
    const search = make("div", "conversations-find");
    search.innerHTML = icon("search");
    search.append(find);
    box.classList.add("conversations");
    if (!box.hasAttribute("aria-label") && !box.hasAttribute("aria-labelledby")) box.setAttribute("aria-label", label);
    if (!box.hasAttribute("role") && box.matches("div, section")) box.setAttribute("role", "region");
    said.setAttribute("role", "status");
    head.append(search);
    if (options.new !== false) head.append(fresh);
    scroll.append(body, tail);
    box.replaceChildren(head, scroll, said);
    const flow = window.inkFlow(body);
    looks.observe(end);
    const size = new ResizeObserver(() => { const mine = rows.get(current)?.li; if (mine?.isConnected) flow.to(mine, { jump: true }); });
    size.observe(body);
    take(options.items);

    const list = {
      show: (id) => { ++turn; if (id !== current) { mark(id); show(id); } },
      add: (item, { current: now = false } = {}) => { gone.delete(item.id); if (!item.at && !all.has(item.id)) console.warn(`Conversation "${item.id}" has no "at", so it goes under "No date".`); all.set(item.id, known(item)); if (now) { ++turn; current = item.id; } draw(); if (now) show(item.id); },
      update: (item) => { if (all.has(item.id)) change(item.id, item); },
      drop: (id) => { if (all.delete(id)) { if (current === id) current = null; draw(); } },
      refresh: () => fetchMore({ again: true }),
      flush,
      stop: () => { flush(); stop?.abort(); ends.abort(); looks.disconnect(); size.disconnect(); menu.remove(); },
      get items() { return wanted().map(({ order: _, wet: __, ...item }) => item); },
      get current() { return current; },
      get waiting() { return [...leaving.keys()]; },
    };
    box.conversations = list;
    if (load && !options.items) fetchMore(); else { next = options.next; draw(); if (current) show(current); }
    return list;
  };
})();
