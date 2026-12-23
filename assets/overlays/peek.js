// Hover card: a short look at the person or record behind a link. Load after icons.js.
//   <a href="/people/mei" data-peek="peek-mei">Mei Tan</a>
//   <template id="peek-mei">…a few facts…</template>
// Or leave data-peek empty and give the content when it is asked for. It is asked for once, and kept:
//   link.addEventListener("peek", ({ detail }) => { …detail.fill("<p>…</p>") or detail.fill(element)… detail.failed("Mei's card did not load.") })
// Escape words from your data before you put them in the text for fill().
// It opens when people point at the link for a moment or reach it by keyboard. A tap just follows the link, so everything
// in the card is also on the page the link leads to. Keep links and buttons out of it: the keyboard cannot go in.
(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const WAIT = 450, NEXT = 120, LEAVE = 220, GAP = 8, ROOM = 8;

  const card = document.createElement("div");
  card.className = "peek";
  card.id = "peek-card";
  card.popover = "manual";
  card.setAttribute("role", "tooltip");
  document.body.append(card);

  const kept = new WeakMap(), asked = new WeakSet();
  let owner = null, spot = null, byKey = false, described = false, opening = 0, closing = 0, last = -1e9;

  function place() {
    // A link over two lines has two boxes: take the one under the pointer
    const boxes = [...owner.getClientRects()], box = (spot && boxes.find((one) => spot.x >= one.left - 1 && spot.x <= one.right + 1 && spot.y >= one.top - 1 && spot.y <= one.bottom + 1)) || boxes[0];
    if (!box) return hide();
    card.style.maxHeight = "";
    const { offsetWidth: width, offsetHeight: height } = card, inner = parseFloat(getComputedStyle(card).paddingLeft) + 1;
    const below = innerHeight - box.bottom - GAP - ROOM, above = box.top - GAP - ROOM, up = height > below && above > below;
    card.style.maxHeight = `${Math.max(80, up ? above : below)}px`;
    // Its words start where the link's words start
    const left = Math.max(ROOM, Math.min(box.left - inner, innerWidth - width - ROOM));
    card.style.left = `${left}px`;
    card.style.top = `${up ? box.top - GAP - card.offsetHeight : box.bottom + GAP}px`;
    card.dataset.side = up ? "top" : "bottom";
    return { up, from: Math.max(0, box.left - left), to: Math.max(0, left + width - box.right) };
  }
  function fill(link) {
    const template = link.dataset.peek && document.getElementById(link.dataset.peek);
    if (template) return card.replaceChildren(template.content.cloneNode(true));
    if (kept.has(link)) return card.replaceChildren(kept.get(link));
    const wait = document.createElement("p");
    wait.className = "loader";
    wait.dataset.loader = "";
    wait.textContent = `Loading ${link.textContent.trim()}…`;
    card.replaceChildren(wait);
    if (asked.has(link)) return; // still on its way
    asked.add(link);
    const show = (content) => { asked.delete(link); if (owner === link) { card.replaceChildren(content); place(); } };
    link.dispatchEvent(new CustomEvent("peek", { bubbles: true, detail: {
      fill(content) {
        const inside = document.createElement("div");
        if (typeof content === "string") inside.innerHTML = content; else inside.append(content);
        kept.set(link, inside);
        show(inside);
      },
      failed(words = "This did not load. Open the link to see it.") {
        const said = document.createElement("p");
        said.className = "peek-failed";
        said.innerHTML = '<svg class="glyph" aria-hidden="true"><use href="#icon-warning"/></svg><span></span>';
        said.lastElementChild.textContent = words;
        show(said); // not kept, so the next look tries again
      },
    } }));
  }
  function show(link) {
    clearTimeout(closing);
    if (!link.isConnected || owner === link) return;
    undescribe();
    owner = link;
    const was = card.matches(":popover-open");
    fill(link);
    if (!was) card.showPopover();
    const at = place();
    if (!at) return;
    if (!link.hasAttribute("aria-describedby")) { link.setAttribute("aria-describedby", card.id); described = true; }
    // It unrolls from the line under the link
    if (!calm.matches) card.animate([
      { clipPath: `inset(${at.up ? "100%" : 0} ${at.to}px ${at.up ? 0 : "100%"} ${at.from}px round 8px)`, opacity: 0 }, { opacity: 1, offset: 0.35 }, { clipPath: "inset(-3rem -3rem -3rem -3rem round 8px)" },
    ], { duration: was ? 180 : 260, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" });
  }
  function undescribe() { if (described) owner?.removeAttribute("aria-describedby"); described = false; }
  function hide() {
    clearTimeout(opening);
    clearTimeout(closing);
    if (!owner) return;
    undescribe();
    owner = null;
    last = performance.now();
    card.hidePopover();
  }
  const soon = (link, wait) => { clearTimeout(opening); opening = setTimeout(show, wait, link); };

  document.addEventListener("pointerover", (event) => {
    if (event.pointerType === "touch" || event.buttons) return;
    if (card.contains(event.target)) { clearTimeout(opening); return clearTimeout(closing); }
    const link = event.target.closest?.("[data-peek]");
    clearTimeout(opening);
    if (link) {
      if (link === owner) return clearTimeout(closing);
      spot = { x: event.clientX, y: event.clientY };
      byKey = false;
      soon(link, owner || performance.now() - last < 300 ? NEXT : WAIT);
    }
    if (owner && !(byKey && owner === document.activeElement)) { clearTimeout(closing); closing = setTimeout(hide, LEAVE); }
  });
  document.documentElement.addEventListener("pointerleave", () => { clearTimeout(opening); if (owner && !byKey) closing = setTimeout(hide, LEAVE); });
  // Only focus that a key brought. Safari also gives it on a tap
  let pressing = false;
  document.addEventListener("pointerdown", (event) => { pressing = true; if (!card.contains(event.target)) hide(); clearTimeout(opening); }, true);
  for (const type of ["click", "keydown", "pointercancel"]) document.addEventListener(type, () => { pressing = false; }, true);
  document.addEventListener("focusin", ({ target }) => {
    const link = target.closest?.("[data-peek]");
    if (!link || pressing || !target.matches(":focus-visible")) return;
    spot = null;
    byKey = true;
    soon(link, WAIT);
  });
  document.addEventListener("focusout", (event) => { if (byKey && event.target.closest?.("[data-peek]")) hide(); });
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    clearTimeout(opening);
    if (!owner) return;
    event.preventDefault(); // or it would close the dialog around it too
    event.stopPropagation();
    hide();
  }, true);
  addEventListener("scroll", (event) => { if (owner && !(event.target instanceof Node && card.contains(event.target))) hide(); }, true);
  addEventListener("resize", hide);
  document.addEventListener("toggle", (event) => { if (event.target !== card && event.newState === "open" && !event.target.matches?.(".tip, .toasts")) hide(); }, true);
})();
