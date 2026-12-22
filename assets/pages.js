// Page numbers, drawn as the edge of a book: one thin line for each page, parted where you are. Load after icons.js.
//   <nav class="pages" aria-label="Pages of loans" data-total="120" data-per="5" data-page="1" data-name="Loans"></nav>
//   For a table whose rows are all on the page, write only data-per="10" on the table: tables.js does the rest.
//   nav.addEventListener("page", (event) => { …show page event.detail… });
//   data-href="?page={n}"   goes to an address instead of sending the event
//   nav.go(4)               goes there from code;  nav.update({ total: 80, page: 1 })  after a search or a filter
// Point at a line and it swells into a box with its number; press, and ink fills it. The black number can be typed over.
// Up to seven pages show every number. Very long lists draw one line for several pages, and every page can still be reached.
(() => {
  const NS = "http://www.w3.org/2000/svg";
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const TALL = 30;

  function set(nav) {
    let total = Number(nav.dataset.total), per = Number(nav.dataset.per || 10), page = Number(nav.dataset.page || 1), count = 1;
    const name = nav.dataset.name ?? "Results";
    nav.innerHTML = `<p class="pages-said" role="status"></p><div class="pages-set">
      <button class="button secondary icon" type="button" aria-label="Previous page"><svg aria-hidden="true"><use href="#icon-chevron-left"/></svg></button>
      <div class="pages-edge"><svg aria-hidden="true"><path/><g></g></svg><span class="pages-over" aria-hidden="true"></span><input type="text" inputmode="numeric" autocomplete="off"></div>
      <button class="button secondary icon" type="button" aria-label="Next page"><svg aria-hidden="true"><use href="#icon-chevron-right"/></svg></button></div>`;
    const said = nav.querySelector(".pages-said"), edge = nav.querySelector(".pages-edge"), path = edge.querySelector("path"), over = edge.querySelector(".pages-over"), boxes = edge.querySelector("svg g"), box = edge.querySelector("input");
    const [last, next] = nav.querySelectorAll("button");
    let numbers = [];

    let pad = 20, gap = 9, every = 1, half = 20, width = 0; // measured in layout()
    let at = page, speed = 0;                  // a wave that runs through the pages to the one chosen
    let target = 0, landed = true;             // the page pointed at; whether the wave has arrived
    // Pages that are a box, or on their way to or from one: grow goes from 0, a line, to 1, a box; ink fills it black
    const shapes = new Map();
    const shape = (n) => {
      if (shapes.has(n)) return shapes.get(n);
      const g = document.createElementNS(NS, "g");
      g.innerHTML = '<rect/><text text-anchor="middle"></text>';
      g.lastChild.textContent = n;
      boxes.append(g);
      const one = { g, grow: 0, speed: 0, ink: 0 };
      shapes.set(n, one);
      return one;
    };
    let frame = 0, before = 0;

    const base = (n) => pad + (n - 1) * gap;
    // Pushes lines away from a middle, and leaves those further off where they were
    const lens = (x, middle, h) => { const d = x - middle, reach = h * 3.2, far = Math.abs(d); return far >= reach || h < 0.01 || far < 0.01 ? x : middle + (d < 0 ? -1 : 1) * (h + far * (reach - h) / reach); };
    const open = () => (gap >= 28 ? 0 : half);
    const ease = (x) => { const t = Math.max(0, Math.min(1, x)); return t * t * (3 - 2 * t); };
    // It stands up first, then widens. Past 1 it may stretch a little, like something soft
    const tall = (grow) => ease(grow / 0.5), broad = (grow) => (grow <= 1 ? ease((grow - 0.2) / 0.8) : grow);

    function layout() {
      count = Math.max(1, Math.ceil(total / per));
      const digits = String(count).length, tile = Math.max(TALL, 14 + digits * 9);
      box.style.width = `${tile}px`;
      half = tile / 2 + 5;
      pad = tile / 2 + (count > 7 ? 6 : 0);
      const few = count <= 7;
      edge.style.setProperty("--wide", `${Math.min(460, 2 * pad + (count - 1) * (few ? 34 : 9))}px`);
      width = edge.clientWidth;
      gap = count > 1 ? (width - 2 * pad) / (count - 1) : 0;
      every = Math.max(1, Math.ceil(4.5 / Math.max(gap, 0.01)));
      for (const one of numbers) one.remove();
      numbers = few ? Array.from({ length: count }, (_, i) => { const one = document.createElement("span"); one.className = "pages-number"; one.textContent = i + 1; one.setAttribute("aria-hidden", "true"); one.style.left = `${base(i + 1)}px`; edge.prepend(one); return one; }) : [];
      box.setAttribute("aria-label", `Page, 1 to ${count}`);
      box.maxLength = digits;
      jump();
    }
    function draw() {
      const few = numbers.length > 0, tile = (half - 5) * 2;
      // The open page parts the others first, so what is under the pointer stays the same while other boxes come and go
      const order = [...shapes.keys()].sort((x, y) => (y === page) - (x === page) || x - y);
      const place = (n, stop) => {
        let x = base(n);
        for (const other of order) {
          if (other === stop) break;
          if (!few && other !== n) x = lens(x, place(other, other), half * broad(shapes.get(other).grow));
        }
        return x;
      };
      let d = "";
      if (!few) for (let n = 1; n <= count; n += every) {
        if (shapes.has(n)) continue;
        const x = place(n);
        const near = landed ? 0 : Math.max(0, 1 - Math.abs(base(n) - base(at)) / 34); // the wave lifts the lines it passes
        const lean = Math.max(-8, Math.min(8, speed * gap * 0.014)) * near, high = 5.5 + 6 * ease(near);
        d += `M${x.toFixed(1)} ${TALL / 2 + high}L${(x + lean).toFixed(1)} ${TALL / 2 - high}`;
      }
      path.setAttribute("d", d);
      for (const [n, { g, grow, ink: full }] of shapes) {
        const ink = few ? full : full * ease(grow / 0.35); // it stays black until it is nearly a line again
        const [rect, text] = g.children, x = place(n);
        const w = few ? tile * (0.7 + 0.3 * grow) : 1.25 + (tile - 1.25) * broad(grow), h = few ? TALL * (0.7 + 0.3 * grow) : 11 + (TALL - 11) * tall(grow);
        rect.setAttribute("x", (x - w / 2).toFixed(2));
        rect.setAttribute("y", ((TALL - h) / 2).toFixed(2));
        rect.setAttribute("width", w.toFixed(2));
        rect.setAttribute("height", h.toFixed(2));
        rect.setAttribute("rx", Math.min(8, w / 2).toFixed(2));
        rect.style.opacity = few ? Math.min(1, grow) : 1;
        // A grey box while it is only pointed at; black ink once it is the open page
        rect.style.fill = `color-mix(in srgb, var(--accent) ${(ink * 100).toFixed(0)}%, color-mix(in srgb, var(--line) ${(few ? 100 : ease(grow * 1.6) * 100).toFixed(0)}%, var(--ink-2)))`;
        const shown = few ? Math.min(1, grow) : ease((broad(grow) - 0.45) / 0.4);
        text.style.opacity = shown;
        text.style.fill = ink > 0.5 ? "var(--on-accent)" : "var(--ink)";
        text.setAttribute("transform", `translate(${x.toFixed(2)} ${TALL / 2}) scale(${(0.6 + 0.4 * shown).toFixed(3)})`);
      }
      numbers.forEach((one, i) => { one.style.opacity = 1 - Math.min(1, shapes.get(i + 1)?.grow ?? 0); });
      box.style.transform = `translateX(${place(page).toFixed(1)}px) translateX(-50%)`;
      if (!("typing" in box.dataset)) box.value = page;
      if (target) over.style.transform = `translateX(${place(target).toFixed(1)}px) translateX(-50%)`;
    }
    function tick(time) {
      let left = Math.min(0.05, (time - (before || time)) / 1000);
      before = time;
      if (target) shape(target);
      shape(page);
      for (; left > 0; left -= 1 / 120) {
        speed += ((page - at) * 260 - speed * 30) / 120;
        at += speed / 120;
        if (Math.abs(page - at) * Math.max(gap, 1) < 14 || Math.abs(page - at) < 1.01) landed = true;
        for (const [n, one] of shapes) {
          const mine = n === page && landed, to = mine || n === target || (n === page && one.grow > 0.2) ? 1 : 0; // a box already open stays open and waits for its ink
          one.speed += ((to - one.grow) * (to ? 230 : 300) - one.speed * (to ? 21 : 34)) / 120;
          one.grow = Math.max(0, one.grow + one.speed / 120);
          one.ink += ((mine ? 1 : 0) - one.ink) * ((mine ? 20 : 4) / 120);
        }
      }
      let still = landed && Math.abs(page - at) * Math.max(gap, 1) < 0.1 && Math.abs(speed) * Math.max(gap, 1) < 2;
      for (const [n, one] of shapes) {
        const to = n === page || n === target ? 1 : 0;
        if (!to && one.grow < 0.02) { one.g.remove(); shapes.delete(n); }
        else if (Math.abs(to - one.grow) > 0.003 || Math.abs(one.speed) > 0.03 || Math.abs((n === page ? 1 : 0) - one.ink) > 0.01) still = false;
      }
      if (still) return jump();
      draw();
      frame = requestAnimationFrame(tick);
    }
    // Everything in its final place at once
    function jump() {
      at = page;
      speed = 0;
      landed = true;
      for (const [n, one] of shapes) if (n !== page && n !== target) { one.g.remove(); shapes.delete(n); }
      for (const n of [page, target]) if (n) Object.assign(shape(n), { grow: 1, speed: 0, ink: n === page ? 1 : 0 });
      draw();
      cancelAnimationFrame(frame);
      frame = 0;
      before = 0;
    }
    const wake = () => {
      if (calm.matches) return jump();
      if (!frame) frame = requestAnimationFrame(tick);
    };
    function say() {
      const from = total ? (page - 1) * per + 1 : 0, to = Math.min(total, page * per);
      said.textContent = total ? `${name} ${from.toLocaleString("en")} to ${to.toLocaleString("en")} of ${total.toLocaleString("en")}` : `No ${name.toLowerCase()}`;
      // Not the disabled attribute: it would drop the keyboard's place on the last page
      last.setAttribute("aria-disabled", String(page <= 1));
      next.setAttribute("aria-disabled", String(page >= count));
      nav.dataset.page = page;
    }
    nav.go = (to, { quiet = false } = {}) => {
      to = Math.max(1, Math.min(count, Math.round(to) || page));
      if (to === page) return wake();
      page = to;
      landed = false;
      say();
      wake();
      if (quiet) return;
      if (nav.dataset.href) location.href = nav.dataset.href.replace("{n}", page);
      else nav.dispatchEvent(new CustomEvent("page", { detail: page, bubbles: true }));
    };
    nav.update = (now = {}) => { total = now.total ?? total; per = now.per ?? per; page = Math.max(1, Math.min(Math.ceil(total / per) || 1, now.page ?? page)); nav.hidden = total <= per; layout(); say(); wake(); };

    last.addEventListener("click", () => nav.go(page - 1));
    next.addEventListener("click", () => nav.go(page + 1));

    // Which page is under the pointer, whatever the lines have moved to
    function under(event) {
      const d = event.clientX - edge.getBoundingClientRect().left - base(page), wide = open(), reach = wide * 3.2, far = Math.abs(d);
      if (far < half - 5) return page;
      const flat = far >= reach ? far : Math.max(gap, (far - wide) * reach / (reach - wide || 1));
      return Math.max(1, Math.min(count, Math.round(page + (d < 0 ? -1 : 1) * flat / (gap || 1))));
    }
    const look = (event) => {
      const n = under(event);
      const now = n === page && event.pointerType !== "touch" ? 0 : n;
      target = now;
      if (now) over.textContent = now;
      wake();
    };
    const leave = () => { target = 0; delete edge.dataset.touch; wake(); };
    edge.addEventListener("pointermove", (event) => { if (event.pointerType !== "touch" || "touch" in edge.dataset) look(event); });
    edge.addEventListener("pointerleave", leave);
    edge.addEventListener("pointercancel", leave);
    edge.addEventListener("pointerdown", (event) => { if (event.target === box) return; if (event.pointerType === "touch") { edge.dataset.touch = ""; edge.setPointerCapture(event.pointerId); } look(event); });
    edge.addEventListener("pointerup", (event) => { if (event.target === box) return; const to = under(event); leave(); if (event.button === 0) nav.go(to); });

    // Typing a page
    box.addEventListener("focus", () => requestAnimationFrame(() => box.select()));
    box.addEventListener("input", () => { box.dataset.typing = ""; box.value = box.value.replace(/\D/g, ""); });
    const typed = () => { if (!("typing" in box.dataset)) return; delete box.dataset.typing; const to = Number(box.value); if (to) nav.go(to); else wake(); };
    box.addEventListener("blur", typed);
    box.addEventListener("keydown", (event) => {
      const step = { ArrowUp: 1, ArrowDown: -1, PageUp: 10, PageDown: -10 }[event.key];
      if (step) { event.preventDefault(); delete box.dataset.typing; nav.go(page + step); }
      else if (event.key === "Enter") { event.preventDefault(); typed(); box.select(); }
      else if (event.key === "Escape") { delete box.dataset.typing; box.value = page; box.select(); }
    });

    layout();
    say();
    nav.hidden = total <= per;
    new ResizeObserver(() => { if (edge.clientWidth !== width) layout(); }).observe(edge);
  }
  document.querySelectorAll(".pages").forEach(set);
  window.pageNumbers = set; // tables.js makes its own
})();
