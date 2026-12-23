// Mentions: typing @ in a long text field lists people to name. Load after icons.js. Comments (thread.js) use it by themselves.
//   inkMentions(textarea, () => [{ id: "7", name: "Farid Hassan", photo: "farid.jpg", note: "Workshop" }])
//   The function may also get what was typed and give back a promise, to search on a server.
//   mentionsIn("Ask @Farid Hassan", people)      the people a text names, longest name first
//   writeMentions(element, "Ask @Farid Hassan", people, me)      writes the text with the names standing out; your own gets the highlighter
(() => {
  const make = (tag, className = "", text = "") => { const one = document.createElement(tag); if (className) one.className = className; one.textContent = text; return one; };
  const plain = (text) => text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const initials = (name) => { const parts = name.trim().split(/\s+/); return ((parts[0]?.[0] ?? "") + (parts.length > 1 ? parts.at(-1)[0] : parts[0]?.[1] ?? "")).toUpperCase(); };
  const TYPED = /(?:^|[\s(])@([^@\n]{0,40})$/;
  let count = 0;

  function split(text, people) {
    const names = people.map(({ name }) => name).filter(Boolean).sort((a, b) => b.length - a.length).map((name) => name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
    return names.length ? text.split(new RegExp(`(?<![\\p{L}\\p{N}])(@(?:${names.join("|")}))(?![\\p{L}\\p{N}])`, "u")) : [text];
  }
  window.mentionsIn = (text, people) => { const said = split(text, people).filter((_, i) => i % 2).map((one) => one.slice(1)); return people.filter(({ name }) => said.includes(name)); };
  window.writeMentions = (host, text, people, me) => {
    host.replaceChildren(...split(text, people).map((part, i) => (!(i % 2) ? document.createTextNode(part) : part.slice(1) === me ? make("mark", "mark mention", part) : make("strong", "mention", part))));
  };

  // Where the @ stands in a field: the same words in the same box, measured
  function spotOf(input, at) {
    const twin = make("div"), look = getComputedStyle(input), here = make("span", "", "@");
    for (const key of ["font", "letterSpacing", "lineHeight", "padding", "borderWidth", "borderStyle", "boxSizing", "textIndent", "wordSpacing"]) twin.style[key] = look[key];
    Object.assign(twin.style, { position: "fixed", top: "0", left: "0", visibility: "hidden", whiteSpace: "pre-wrap", overflowWrap: "break-word", width: `${input.offsetWidth}px` });
    twin.append(input.value.slice(0, at), here, input.value.slice(at + 1));
    document.body.append(twin);
    const box = input.getBoundingClientRect(), spot = { left: box.left + here.offsetLeft, top: box.top + here.offsetTop - input.scrollTop, high: here.offsetHeight };
    twin.remove();
    return spot;
  }

  window.inkMentions = (input, people) => {
    const list = make("div", "options mention-list"), id = `mention-${++count}`;
    list.popover = "manual";
    list.id = id;
    list.setAttribute("role", "listbox");
    list.setAttribute("aria-label", "People");
    input.setAttribute("aria-autocomplete", "list");
    input.setAttribute("aria-haspopup", "listbox");
    let found = [], active = 0, at = -1, turn = 0, refused = -1;

    const open = () => list.matches(":popover-open");
    function shut() { turn++; at = -1; input.removeAttribute("aria-activedescendant"); input.removeAttribute("aria-controls"); if (open()) list.hidePopover(); list.remove(); }
    function point(to) {
      active = (to + found.length) % found.length;
      [...list.children].forEach((one, i) => { one.classList.toggle("active", i === active); one.setAttribute("aria-selected", String(i === active)); });
      input.setAttribute("aria-activedescendant", `${id}-${active}`);
      list.children[active].scrollIntoView({ block: "nearest" });
    }
    function choose(person) {
      const end = input.selectionStart, from = at;
      shut();
      input.focus();
      input.setRangeText(`@${person.name} `, from, end, "end");
      if (input.value[input.selectionStart] === " ") input.setRangeText("", input.selectionStart, input.selectionStart + 1, "end");
      input.dispatchEvent(new Event("input", { bubbles: true }));
    }
    async function look() {
      const caret = input.selectionStart, typed = caret === input.selectionEnd && input.value.slice(0, caret).match(TYPED);
      if (!typed || document.activeElement !== input) { refused = -1; return shut(); }
      const from = caret - typed[1].length - 1, words = plain(typed[1]), mine = ++turn;
      if (from === refused) return;
      const all = await people(typed[1]);
      if (mine !== turn) return; // something newer was typed
      // Every part of a name counts, so "hass" finds Farid Hassan
      found = all.filter(({ name }) => { const one = plain(name); return one.startsWith(words) || one.split(/\s+/).some((part) => part.startsWith(words)); }).slice(0, 6);
      if (!found.length || (found.length === 1 && plain(found[0].name) === words.trim() && words.endsWith(" "))) return shut();
      at = from;
      list.replaceChildren(...found.map((person, i) => {
        const one = make("div"), avatar = make("span", "avatar small", initials(person.name)), text = make("span", "words", person.name);
        one.setAttribute("role", "option");
        one.id = `${id}-${i}`;
        avatar.setAttribute("aria-hidden", "true");
        if (person.photo) { const image = new Image(); image.alt = ""; image.onerror = () => image.remove(); image.src = person.photo; avatar.append(image); }
        if (person.note) text.append(make("small", "", person.note));
        one.append(avatar, text);
        one.addEventListener("pointerdown", (event) => event.preventDefault()); // the field keeps the keyboard
        one.addEventListener("pointermove", () => { if (active !== i) point(i); });
        one.addEventListener("click", () => choose(person));
        return one;
      }));
      if (!list.isConnected) (input.closest("dialog") ?? document.body).append(list);
      if (!open()) list.showPopover();
      input.setAttribute("aria-controls", id);
      const spot = spotOf(input, at), w = list.offsetWidth, h = list.offsetHeight, below = spot.top + spot.high + 4;
      Object.assign(list.style, { left: `${Math.max(6, Math.min(spot.left, innerWidth - w - 6))}px`, top: `${below + h > innerHeight - 6 ? Math.max(6, spot.top - h - 4) : below}px` });
      point(0);
    }
    input.addEventListener("input", look);
    input.addEventListener("click", look);
    input.addEventListener("keyup", ({ key }) => { if (["ArrowLeft", "ArrowRight", "Home", "End"].includes(key)) look(); });
    input.addEventListener("blur", shut);
    addEventListener("scroll", (event) => { if (open() && !list.contains(event.target)) shut(); }, true);
    // First in line, so Enter chooses a person before it sends anything
    input.addEventListener("keydown", (event) => {
      if (!open() || event.isComposing) return;
      const { key } = event;
      if (key === "ArrowDown" || key === "ArrowUp") point(active + (key === "ArrowDown" ? 1 : -1));
      else if ((key === "Enter" && !event.ctrlKey && !event.metaKey) || key === "Tab") choose(found[active]);
      else if (key === "Escape") { refused = at; shut(); }
      else return;
      event.preventDefault();
      event.stopImmediatePropagation();
    }, true);
  };
})();
