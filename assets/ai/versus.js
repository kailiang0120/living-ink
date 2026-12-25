// Two answers beside each other, to choose one: two models, or two versions of the same answer. Load after icons.js and answer.js.
//   <section class="versus" id="two" aria-label="Two answers"></section>
//   const [first, second] = inkVersus(document.querySelector("#two"), [{ id: "short", name: "Version 1", note: "Short" }, { id: "full", name: "Version 2", note: "With reasons" }])
//     first.write("more words")  await first.done({ sources })  first.failed("words")  first.stop()  first.show("text", { sources })
//     first.doing("Reading the loan list")  what it is doing for them, until the first words come     first.reset()  empty again, to write it anew
//   "choose" is sent when people take one: detail.id, .text, .name. When they take it back, id is null. preventDefault() leaves it unchosen
//   "again" is sent by "Try again" on one that failed: detail.id and .side, already reset, so you can write to it at once
//   box.chosen = "short" or null can be read and set. Setting it sends nothing
//   data-choose="Use this answer" sets the words on the button. data-differences marks what only one of them says, for two versions of one text
// On a phone they follow each other, each under its own name. Nothing is chosen for people, and the one not chosen stays there to read.
(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)"), BLOCKS = "p, h5, li, tr, pre";
  const make = (tag, className = "", text = "") => { const one = document.createElement(tag); if (className) one.className = className; one.textContent = text; return one; };
  const button = (className, words) => { const one = make("button", `button ${className}`, words); one.type = "button"; return one; };
  const plain = (one) => one.innerText.replace(/\s+/g, " ").trim().toLowerCase();
  let count = 0;

  window.inkVersus = (box, answers) => {
    const said = make("p", "visually-hidden"), foot = make("div", "versus-foot"), key = `versus-${++count}`, take = box.dataset.choose ?? "Use this answer";
    let chosen = null;
    said.setAttribute("role", "status");
    const sides = answers.map(({ id, name, note }, at) => {
      const item = make("article", "versus-side"), head = make("header"), title = make("h4", "", ""), called = make("span", "versus-name", name), state = make("p", "versus-state"), fold = make("div", "versus-fold"), words = make("div"), under = make("div", "versus-under"), whole = button("secondary versus-whole", "Show the whole answer"), row = make("div", "versus-row"), choose = button("secondary versus-choose", take), copy = button("light icon", "");
      title.id = `${key}-${at}`;
      item.tabIndex = -1;
      item.setAttribute("aria-labelledby", title.id);
      // A pen goes round the name of the one that is chosen, the way people mark an answer on paper
      called.insertAdjacentHTML("beforeend", '<svg class="versus-ring" aria-hidden="true"><path pathLength="1"/></svg>');
      title.append(called);
      if (note) title.append(" ", make("small", "", note));
      copy.innerHTML = '<svg class="glyph" aria-hidden="true"><use href="#icon-copy"/></svg>';
      copy.setAttribute("aria-label", `Copy ${name}`);
      choose.setAttribute("aria-pressed", "false");
      choose.setAttribute("aria-describedby", title.id);
      whole.setAttribute("aria-describedby", title.id);
      whole.hidden = true;
      head.append(title, state);
      fold.append(words);
      row.append(choose, copy);
      item.append(head, fold, whole, under, row);

      const side = { id: id ?? String(at + 1), name, item, choose, words };
      let answer = null, over = null, turn = 0;
      const tall = () => { whole.hidden = item.hasAttribute("data-whole") || fold.scrollHeight <= fold.clientHeight + 8; fold.toggleAttribute("data-cut", !whole.hidden); };
      const open = (which) => { which.item.setAttribute("data-whole", ""); which.tall(); };
      side.tall = tall;
      // Side by side both open, so that they can still be read across
      whole.addEventListener("click", () => { for (const one of wide() ? sides : [side]) open(one); item.focus({ preventScroll: true }); });
      fold.addEventListener("focusin", (event) => { if (event.target !== fold && !whole.hidden) open(side); }); // never the keyboard on something out of sight
      new ResizeObserver(tall).observe(words);
      copy.addEventListener("click", () => window.inkAnswer.copy(copy, answer.plain, (text) => { said.textContent = text; }));
      choose.addEventListener("click", () => pick(chosen === side ? null : side));

      const tell = (text) => { state.textContent = text; };
      function ready(quiet) {
        const full = Boolean(answer.text.trim()), many = answer.plain.split(/\s+/).filter(Boolean).length;
        item.removeAttribute("aria-busy");
        item.dataset.state = full && over !== "failed" ? "done" : over === "failed" ? "failed" : "empty";
        side.full = full && over !== "failed"; // only a whole answer can be taken or compared
        choose.disabled = !side.full;
        copy.hidden = !full;
        tell(over === "stopped" ? "Stopped" : over === "failed" ? "Failed" : full ? `${many} ${many === 1 ? "word" : "words"}` : "Empty");
        if (over === "failed" || !full) {
          const again = button("secondary", "Try again"), why = make("p", over === "failed" ? "error" : "quiet", over === "failed" ? side.why : over === "stopped" ? "It was stopped before there was an answer." : "This one came back empty.");
          again.setAttribute("aria-describedby", title.id);
          again.addEventListener("click", () => { side.api.reset(); item.focus({ preventScroll: true }); box.dispatchEvent(new CustomEvent("again", { bubbles: true, detail: { id: side.id, side: side.api } })); });
          under.append(why, again);
        }
        if (answer.cites.list.length) under.prepend(answer.cites.rows());
        tall();
        if (!quiet) said.textContent = over === "failed" ? `${name} failed. ${side.why}` : full ? `${name} is ready, ${many} words.` : `${name} came back empty.`;
        differ();
      }
      const mine = (act) => (...given) => { if (!over) return act(...given); };
      const end = (how, act) => { over = how; const now = turn; return Promise.resolve(act()).then(() => { if (now === turn) ready(); }); };
      side.api = {
        id: side.id,
        get text() { return answer.text; },
        doing: mine((text) => { if (!answer.text) tell(text); }),
        write: mine((more) => { if (more && !answer.text) tell("Writing"); answer.write(more); }),
        done: mine((given) => end("done", () => answer.done(given))),
        failed: mine((why = "The answer did not arrive. Check your connection.") => { side.why = why; return end("failed", () => answer.done({ cut: true })); }),
        stop: mine(() => end("stopped", () => answer.stop())),
        show(text, given) { side.api.reset(); over = "done"; answer.show(text, given); ready(true); },
        reset() {
          turn++;
          answer?.stop();
          over = null;
          side.full = false;
          if (chosen === side) mark(null);
          words.replaceChildren();
          const fresh = make("div");
          words.append(fresh);
          answer = window.inkAnswer(fresh, { changed: tall });
          under.replaceChildren();
          item.removeAttribute("data-whole");
          item.setAttribute("aria-busy", "true");
          item.dataset.state = "writing";
          choose.disabled = true;
          copy.hidden = true;
          tell("Waiting for the first words");
          differ();
        },
      };
      return side;
    });
    const wide = () => sides.length > 1 && sides[1].item.offsetTop < sides[0].item.offsetTop + sides[0].item.offsetHeight / 2;

    /* ---------- Choosing ---------- */

    // Drawn to the size of the name, so the line is as thick and as round for a short name as for a long one
    function ring({ item }) {
      const svg = item.querySelector(".versus-ring"), { width: w, height: h } = svg.getBoundingClientRect(), at = (...all) => all.map((n, i) => (n * (i % 2 ? h : w)).toFixed(1)).join(" ");
      if (w) svg.firstElementChild.setAttribute("d", `M${at(0.62, 0.08)}C${at(0.34, -0.02, 0.02, 0.1, 0.015, 0.5)}S${at(0.28, 0.97, 0.54, 0.95)} ${at(0.99, 0.82, 0.985, 0.46)} ${at(0.74, 0.02, 0.44, 0.15)}`);
    }
    function mark(side) {
      chosen = side;
      if (side) ring(side);
      for (const one of sides) {
        one.item.toggleAttribute("data-chosen", one === side);
        one.item.toggleAttribute("data-left", Boolean(side) && one !== side);
        one.choose.setAttribute("aria-pressed", String(one === side));
        one.choose.classList.toggle("secondary", one !== side);
      }
    }
    function pick(side) {
      const about = side ?? chosen, detail = { id: side?.id ?? null, name: side?.name ?? null, text: side?.api.text ?? null, before: chosen?.id ?? null };
      if (!box.dispatchEvent(new CustomEvent("choose", { bubbles: true, cancelable: true, detail }))) return;
      mark(side);
      said.textContent = side ? `${about.name} is chosen.` : `${about.name} is no longer chosen.`;
    }
    Object.defineProperty(box, "chosen", { configurable: true, get: () => chosen?.id ?? null, set(id) { mark(sides.find((one) => one.id === id && one.full) ?? null); } });

    /* ---------- What only one of them says ---------- */

    const show = button("secondary versus-show", "Show what differs"), sum = make("p", "quiet");
    show.setAttribute("aria-pressed", "false");
    show.addEventListener("click", () => { const on = !box.hasAttribute("data-marked"); box.toggleAttribute("data-marked", on); show.setAttribute("aria-pressed", String(on)); if (on && !calm.matches) for (const one of box.querySelectorAll("[data-only]")) one.animate([{ boxShadow: "0 0 transparent", backgroundColor: "transparent" }, {}], { duration: 260, easing: "ease-out" }); });
    foot.append(show, sum);
    function differ() {
      if (box.dataset.differences === undefined || sides.length !== 2) return;
      const both = sides.every((one) => one.full), parts = sides.map((one) => [...one.words.querySelectorAll(BLOCKS)].filter((part) => !part.querySelector(BLOCKS))), known = parts.map((all) => new Set(all.map(plain)));
      const only = parts.map((all, i) => all.filter((part) => { const on = both && !known[1 - i].has(plain(part)); part.toggleAttribute("data-only", on); if (on) part.setAttribute("aria-description", `Only in ${sides[i].name}`); else part.removeAttribute("aria-description"); return on; }).length);
      const some = both && only[0] + only[1] > 0;
      foot.hidden = !both;
      show.hidden = !some;
      if (!some) { box.removeAttribute("data-marked"); show.setAttribute("aria-pressed", "false"); }
      sum.textContent = !both ? "" : some ? sides.map((one, i) => only[i] && `${only[i]} ${only[i] === 1 ? "part is" : "parts are"} only in ${one.name}`).filter(Boolean).join(", ") : "Both say the same.";
    }
    foot.hidden = true;

    box.replaceChildren(...sides.map((one) => one.item), foot, said);
    if (!box.hasAttribute("role") && box.tagName !== "SECTION") box.setAttribute("role", "group");
    for (const one of sides) one.api.reset();
    said.textContent = "";
    return sides.map((one) => one.api);
  };
})();
