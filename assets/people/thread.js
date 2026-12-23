// Comments and activity: one ink line runs down the history to the person writing. Load after icons.js, fields.js, dialogs.js and notices.js.
//   <section class="thread" data-me="Mei Tan" aria-label="Comments and activity">
//     <ol class="thread-list">
//       <li class="event"><p><strong>Priya Raman</strong> asked for a repair.</p><time>20 Dec, 09:12</time></li>     .ok, .warn or .danger colours its dot
//       <li class="comment" data-id="7"><span class="avatar" aria-hidden="true">PR</span>
//         <div class="comment-body"><header><strong>Priya Raman</strong><time>20 Dec, 09:20</time></header><p class="comment-text">The cord is loose.</p>
//           <ol class="replies"> …more .comment, one level only… </ol></div></li>
//     </ol>
//   </section>
//   data-mine on a .comment lets people edit and delete it. data-photo gives the writer's picture. data-fold="4" folds a long history.
// Your code saves things. Each event has detail.item, and all but the last two have detail.saved(time, id) and detail.failed("words"):
//   comment   detail.text, and detail.parent when it is a reply     edit   detail.text     remove     restore (Undo was pressed)
//   People to name with @: <script type="application/json" class="thread-people">[{ "id": "7", "name": "Farid Hassan" }]</script>, or box.people = […].
//   comment and edit then have detail.mentions, the people the words name.
//   box.add({ name, photo, text, time, id, parent })     something from someone else;  { name, event: "checked the cord.", time, tone } for activity
// Until saved() is called the words are wet. Text always goes in as text, never as HTML.
(() => {
  const NS = "http://www.w3.org/2000/svg";
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const ease = "cubic-bezier(0.3, 0.9, 0.3, 1)";
  const icon = (name) => `<svg class="glyph" aria-hidden="true"><use href="#icon-${name}"/></svg>`;
  const make = (tag, className = "", text = "") => { const one = document.createElement(tag); if (className) one.className = className; one.textContent = text; return one; };
  const initials = (name) => { const parts = name.trim().split(/\s+/); return (parts.length > 1 ? [...parts[0]][0] + [...parts.at(-1)][0] : [...(parts[0] ?? "")].slice(0, 2).join("")).toUpperCase(); };
  let count = 0;

  function avatarOf(name, photo, small) {
    const avatar = make("span", `avatar${small ? " small" : ""}`, initials(name));
    avatar.setAttribute("aria-hidden", "true"); // the name is beside it
    if (photo) { const image = new Image(); image.alt = ""; image.onerror = () => image.remove(); image.src = photo; avatar.append(image); }
    return avatar;
  }

  function set(box) {
    const list = box.querySelector(".thread-list"), me = box.dataset.me ?? "";
    let people = JSON.parse(box.querySelector(".thread-people")?.textContent || "[]");
    const say = (words, text) => { if (window.writeMentions) window.writeMentions(words, text, people, me); else words.textContent = text; };
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("class", "thread-line");
    svg.setAttribute("aria-hidden", "true");
    svg.innerHTML = '<path/><path class="folded"/><path class="tail" pathLength="1"/><path class="wet" pathLength="1"/>';
    const [line, dotted, tail, wet] = svg.children;
    const said = make("p", "visually-hidden");
    said.setAttribute("role", "status");
    box.prepend(svg);
    box.append(said);

    /* ---------- The line ---------- */

    // From one point to the next, bowed by under two pixels, always the same way
    const bow = (x, from, to, n) => { const off = Math.sin(n * 12.9898 + 4) * 1.7, far = (to - from) / 3; return `C${(x + off).toFixed(2)} ${(from + far).toFixed(1)} ${(x - off).toFixed(2)} ${(to - far).toFixed(1)} ${x} ${to.toFixed(1)}`; };
    function draw() {
      const area = box.getBoundingClientRect();
      if (!area.width) return;
      // Layout positions, so something still moving does not bend the line
      const middle = (part) => { let x = part.offsetWidth / 2, y = part.offsetHeight / 2; for (let one = part; one && one !== box; one = one.offsetParent) { x += one.offsetLeft; y += one.offsetTop; } return { x, y, half: part.offsetWidth / 2 }; };
      const spots = [];
      let d = "", folded = "", branches = "", n = 0;
      for (const item of list.children) {
        if (!item.offsetHeight) continue;
        const mark = item.querySelector(":scope > :is(.avatar, .dot, .thread-more-dot)");
        if (!mark) continue;
        const here = { ...middle(mark), more: item.matches(".thread-more") }, last = spots.at(-1);
        if (last) { const part = `M${last.x} ${last.y.toFixed(1)}${bow(here.x, last.y, here.y, ++n)}`; if (last.more || here.more) folded += part; else d += part; }
        spots.push(here);
        for (const one of item.querySelectorAll(".replies .avatar")) {
          const { x, y, half } = middle(one), end = x - half - 3, turn = Math.min(18, end - here.x);
          branches += `M${here.x} ${(y - 26).toFixed(1)}C${here.x} ${(y - 6).toFixed(1)} ${(here.x + 4).toFixed(1)} ${y.toFixed(1)} ${(here.x + turn).toFixed(1)} ${y.toFixed(1)}H${end.toFixed(1)}`;
        }
      }
      const pen = middle(writer.querySelector(".avatar")), last = spots.at(-1);
      line.setAttribute("d", d + branches || "M0 0");
      dotted.setAttribute("d", folded || "M0 0");
      const end = last ? `M${last.x} ${last.y.toFixed(1)}${bow(pen.x, last.y, pen.y, n + 1)}` : "M0 0";
      tail.setAttribute("d", end);
      wet.setAttribute("d", end);
    }
    // The line to your own picture fills as you write
    const fill = (words) => { wet.style.strokeDashoffset = String(1 - (words ? Math.min(1, 0.15 + words.length / 60) : 0)); wet.style.opacity = words ? "1" : "0"; };

    // Changes the page, and lets everything that moved glide from where it was
    function glide(change) {
      const parts = [...list.querySelectorAll("li"), writer], before = new Map(parts.map((part) => [part, part.getBoundingClientRect().top]));
      change();
      draw();
      if (calm.matches) return;
      for (const [part, top] of before) {
        if (!part.isConnected || part.parentElement.closest("li")) continue; // a reply moves with its comment
        const by = top - part.getBoundingClientRect().top;
        if (Math.abs(by) > 1) part.animate([{ translate: `0 ${by}px` }, { translate: "0 0" }], { duration: 300, easing: ease });
      }
    }

    /* ---------- Writing ---------- */

    function writing({ label, send, value = "", placeholder = "", small, picture = true, onSend, onCancel }) {
      const form = make("form", "thread-write"), id = `thread-${++count}`;
      form.noValidate = true;
      if (picture) form.append(avatarOf(me, box.dataset.photo, small));
      const field = make("div", "field"), name = make("label", "visually-hidden", label), input = make("textarea", "input");
      Object.assign(input, { id, rows: 1, placeholder, value });
      name.htmlFor = id;
      field.append(name, input);
      const actions = make("div", "actions"), button = make("button", "button", send);
      button.type = "submit";
      button.dataset.tip = "Send from the keyboard";
      button.dataset.tipKeys = "Ctrl Enter";
      if (onCancel) { const cancel = make("button", "button light", "Cancel"); cancel.type = "button"; cancel.addEventListener("click", onCancel); actions.append(cancel); }
      actions.append(button);
      form.append(field, actions);
      window.inkMentions?.(input, () => people.filter((one) => one.name !== me));
      form.addEventListener("submit", (event) => {
        event.preventDefault();
        const text = input.value.trim();
        window.fieldError?.(input, text ? "" : "Write something first.");
        if (text) onSend(text, input); else input.focus();
      });
      input.addEventListener("input", () => { if (input.value.trim()) window.fieldError?.(input, ""); });
      input.addEventListener("keydown", (event) => {
        if (event.key === "Enter" && (event.ctrlKey || event.metaKey) && !event.isComposing) { event.preventDefault(); form.requestSubmit(); }
        // Escape never throws written words away
        if (event.key === "Escape" && onCancel && input.value.trim() === value.trim()) { event.preventDefault(); event.stopPropagation(); onCancel(); }
      });
      return form;
    }

    const writer = writing({ label: "Your comment", send: "Comment", placeholder: "Write a comment", onSend: (text, input) => {
      const from = input.getBoundingClientRect();
      input.value = "";
      fill("");
      const item = comment({ name: me, photo: box.dataset.photo, text, mine: true });
      glide(() => list.append(item));
      land(item, from);
      submit(item, text);
      input.focus();
    } });
    writer.classList.add("thread-pen");
    const mainInput = writer.querySelector("textarea");
    mainInput.addEventListener("input", () => fill(mainInput.value.trim()));
    list.after(writer);

    /* ---------- A comment ---------- */

    function comment({ name, photo, text, time = "", id, mine, small }) {
      const item = make("li", "comment"), body = make("div", "comment-body"), header = make("header");
      if (id) item.dataset.id = id;
      if (mine) item.toggleAttribute("data-mine", true);
      header.append(make("strong", "", name), make("time", "", time));
      body.append(header, make("p", "comment-text"));
      say(body.lastChild, text);
      item.append(avatarOf(name, photo, small), body);
      dress(item);
      return item;
    }
    const bodyOf = (item) => item.querySelector(":scope > .comment-body");
    const textOf = (item) => bodyOf(item).querySelector(":scope > .comment-text");
    const timeOf = (item) => bodyOf(item).querySelector(":scope > header > time");
    const nameOf = (item) => bodyOf(item).querySelector(":scope > header > strong").textContent;
    const repliesOf = (item) => bodyOf(item).querySelector(":scope > .replies");

    const dry = (item) => { item.toggleAttribute("data-drying", true); item.removeAttribute("data-wet"); setTimeout(() => item.removeAttribute("data-drying"), 1000); };
    const talkOf = (item) => { if (!repliesOf(item)) bodyOf(item).querySelector(":scope > .comment-tools").after(make("ol", "replies")); return repliesOf(item); };

    // The buttons under a comment
    function dress(item) {
      const tools = make("div", "comment-tools"), name = nameOf(item), top = item.parentElement?.closest(".comment") ?? item;
      const reply = make("button", "button light", "Reply");
      reply.type = "button";
      reply.dataset.reply = "";
      reply.append(make("span", "visually-hidden", ` to ${name}`));
      tools.append(reply);
      if (item.hasAttribute("data-mine")) {
        const id = `thread-menu-${++count}`, more = make("button", "button light icon"), menu = make("div", "menu");
        more.type = "button";
        more.innerHTML = icon("more");
        more.setAttribute("popovertarget", id);
        more.setAttribute("aria-haspopup", "menu");
        more.setAttribute("aria-label", "More for your comment");
        Object.assign(menu, { id, popover: "auto" });
        menu.setAttribute("role", "menu");
        menu.setAttribute("aria-label", "Your comment");
        menu.innerHTML = `<button type="button" role="menuitem" data-edit>${icon("edit")}<span>Edit</span></button><button type="button" role="menuitem" data-remove>${icon("delete")}<span>Delete</span></button>`;
        tools.append(more, menu);
      }
      textOf(item).after(tools);
    }

    // The words stay where they were typed, and the end of the line swells into a wet drop
    function land(item, from) {
      if (calm.matches) return;
      const words = textOf(item), to = words.getBoundingClientRect(), avatar = item.querySelector(":scope > .avatar");
      if (from) words.animate([{ translate: `${from.left + 11 - to.left}px ${from.top + 4 - to.top}px` }, { translate: "0 0" }], { duration: 320, easing: ease });
      else words.animate([{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0)" }], { duration: 420, easing: "ease-out" });
      avatar.animate([{ scale: 0.15 }, { scale: 1.18, offset: 0.55 }, { scale: 1 }], { duration: 460, easing: "ease-out" });
      tail.animate([{ strokeDasharray: "0 1" }, { strokeDasharray: "1 0" }], { duration: 420, easing: "ease-out" }); // the line grows on to the next place to write
    }

    // Sends an event, and keeps the comment wet until the answer comes. "again" sends the same thing once more
    function submit(item, text, { type = "comment", undo } = {}) {
      const parent = item.parentElement.closest(".comment");
      const old = timeOf(item).textContent;
      bodyOf(item).querySelector(":scope > .comment-failed")?.remove();
      item.removeAttribute("data-failed");
      item.toggleAttribute("data-wet", true);
      timeOf(item).textContent = type === "edit" ? "Saving" : "Sending";
      let over = false;
      const saved = (time = "Just now", id) => {
        if (over) return;
        over = true;
        dry(item);
        if (id) item.dataset.id = id;
        timeOf(item).textContent = type === "edit" ? `${old.replace(/, edited$/, "")}, edited` : time;
        said.textContent = type === "edit" ? "Comment saved." : "Comment sent.";
      };
      const failed = (message = type === "edit" ? "Not saved. Check your connection." : "Not sent. Check your connection.") => {
        if (over) return;
        over = true;
        item.removeAttribute("data-wet");
        item.toggleAttribute("data-failed", true);
        timeOf(item).textContent = type === "edit" ? old : "";
        const row = make("div", "comment-failed"), again = make("button", "button light", "Try again"), drop = make("button", "button light", type === "edit" ? "Undo the edit" : "Delete");
        again.type = drop.type = "button";
        const words = make("span", "error", message);
        words.setAttribute("role", "alert");
        row.append(words, again, drop);
        again.addEventListener("click", () => { glide(() => submit(item, text, { type, undo })); mainInput.focus({ preventScroll: true }); });
        drop.addEventListener("click", () => { glide(() => { if (undo) { undo(); row.remove(); item.removeAttribute("data-failed"); } else item.remove(); }); tidy(); mainInput.focus({ preventScroll: true }); });
        glide(() => textOf(item).after(row));
      };
      box.dispatchEvent(new CustomEvent(type, { detail: { item, text, parent, mentions: window.mentionsIn?.(text, people) ?? [], saved, failed } }));
    }

    /* ---------- Replying, editing and deleting ---------- */

    const tidy = () => { for (const replies of list.querySelectorAll(".replies")) if (!replies.children.length) replies.remove(); draw(); };

    function reply(item) {
      const top = item.parentElement.closest(".comment") ?? item; // one level only: a reply to a reply joins the same talk
      const open = bodyOf(top).querySelector(":scope > .thread-write");
      if (open) return open.querySelector("textarea").focus();
      const button = item.querySelector("[data-reply]");
      const close = () => { glide(() => form.remove()); button.focus(); };
      const form = writing({ label: `Your reply to ${nameOf(item)}`, send: "Reply", placeholder: `Reply to ${nameOf(item)}`, small: true, onCancel: close, onSend: (text, input) => {
        const from = input.getBoundingClientRect(), answer = comment({ name: me, photo: box.dataset.photo, text, mine: true, small: true });
        glide(() => { form.remove(); talkOf(top).append(answer); });
        land(answer, from);
        submit(answer, text);
        button.focus({ preventScroll: true });
      } });
      glide(() => bodyOf(top).append(form));
      form.querySelector("textarea").focus();
    }

    function edit(item) {
      const words = textOf(item), old = words.textContent, tools = words.parentElement.querySelector(":scope > .comment-tools");
      const close = () => { glide(() => { form.remove(); words.hidden = tools.hidden = false; }); tools.querySelector(".icon").focus({ preventScroll: true }); };
      const form = writing({ label: "Edit your comment", send: "Save", value: old, picture: false, onCancel: close, onSend: (text) => {
        close();
        if (text === old) return;
        say(words, text);
        submit(item, text, { type: "edit", undo: () => say(words, old) });
        draw();
      } });
      glide(() => { words.hidden = tools.hidden = true; words.after(form); });
      const input = form.querySelector("textarea");
      input.focus();
      input.setSelectionRange(old.length, old.length);
    }

    function remove(item) {
      const holder = item.parentElement, next = item.nextElementSibling, words = textOf(item), old = words.textContent, talk = repliesOf(item);
      const next2 = (item.nextElementSibling ?? item.previousElementSibling)?.querySelector("[data-reply]");
      // Answers to a deleted comment stay, so they need something to hang from
      if (talk) glide(() => { item.setAttribute("data-gone", ""); words.textContent = "This comment was deleted."; });
      else glide(() => item.remove());
      const parted = !talk && !holder.children.length ? holder.parentElement : null;
      tidy();
      (next2 ?? mainInput).focus({ preventScroll: true });
      const detail = { item, id: item.dataset.id };
      box.dispatchEvent(new CustomEvent("remove", { detail }));
      window.notify?.("Comment deleted.", { action: "Undo", onAction: () => {
        glide(() => {
          if (talk) { item.removeAttribute("data-gone"); say(words, old); return; }
          if (parted && !holder.isConnected) { const other = parted.querySelector(":scope > .replies"); if (other) return other.prepend(item); parted.append(holder); }
          holder.insertBefore(item, next?.parentElement === holder ? next : null);
        });
        item.querySelector("[data-reply]").focus({ preventScroll: true });
        box.dispatchEvent(new CustomEvent("restore", { detail }));
      } });
    }

    box.addEventListener("click", (event) => {
      const button = event.target.closest("[data-reply], [data-edit], [data-remove]"), item = button?.closest(".comment");
      if (!item) return;
      if (button.matches("[data-reply]")) reply(item); else if (button.matches("[data-edit]")) edit(item); else remove(item);
    });

    /* ---------- From other people ---------- */

    function activity({ name, event, time = "", tone }) {
      const item = make("li", `event${tone ? ` ${tone}` : ""}`), words = make("p");
      words.append(make("strong", "", name), ` ${event}`);
      item.append(make("span", "dot"), words, make("time", "", time));
      return item;
    }
    box.add = (entry) => {
      const parent = entry.parent && (entry.parent instanceof Element ? entry.parent : list.querySelector(`[data-id="${CSS.escape(entry.parent)}"]`));
      const item = entry.event ? activity(entry) : comment({ ...entry, small: Boolean(parent) });
      glide(() => { if (parent) talkOf(parent).append(item); else list.append(item); });
      if (entry.event) { if (!calm.matches) item.querySelector(".dot").animate([{ scale: 0 }, { scale: 1.6, offset: 0.5 }, { scale: 1 }], { duration: 420 }); }
      else { land(item); item.toggleAttribute("data-wet", true); setTimeout(() => dry(item), 700); }
      said.textContent = entry.event ? `${entry.name} ${entry.event}` : `${entry.name} commented.`;
      return item;
    };

    /* ---------- What is already there ---------- */

    for (const item of list.querySelectorAll(".event")) if (!item.querySelector(".dot")) item.prepend(make("span", "dot"));
    for (const item of list.querySelectorAll(".comment")) if (!bodyOf(item).querySelector(":scope > .comment-tools")) dress(item);
    const name = () => { for (const words of list.querySelectorAll(".comment-text")) say(words, words.textContent); };
    Object.defineProperty(box, "people", { get: () => people, set: (all) => { people = all; name(); } });
    name();
    // A long history keeps how it began and what is new
    const keep = Number(box.dataset.fold), middle = keep ? [...list.children].slice(1, -keep) : [];
    if (middle.length > 1) {
      const row = make("li", "thread-more"), button = make("button", "button light", `Show ${middle.length} earlier`);
      button.type = "button";
      row.append(make("span", "thread-more-dot"), button);
      for (const item of middle) item.toggleAttribute("data-folded", true);
      middle[0].before(row);
      button.addEventListener("click", () => {
        glide(() => { for (const item of middle) item.removeAttribute("data-folded"); row.remove(); });
        if (!calm.matches) middle.forEach((item, i) => item.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, delay: Math.min(i, 8) * 45, fill: "backwards" }));
        middle[0].tabIndex = -1;
        middle[0].focus({ preventScroll: true });
      });
    }
    fill("");
    new ResizeObserver(draw).observe(box);
    document.fonts?.ready.then(draw);
  }
  document.querySelectorAll(".thread").forEach(set);
})();
