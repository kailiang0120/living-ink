// Resizable panels: areas side by side, or one above the other, with a line between them that people drag.
//   <div class="panes" data-key="inbox">
//     <section data-size="30" data-min="160">…</section>
//     <section data-min="240">…</section>
//     <section data-size="24" data-min="140" data-close aria-label="Borrower">…</section>
//   </div>
//   .down        one above the other
//   data-key     the sizes are remembered on this device under this name
//   data-size    share at the start, in %. Panels without one share the rest
//   data-min     the smallest size in px
//   data-close   the first or last panel may be closed, by dragging well past its smallest size
// The line also works by keyboard: arrows move it (Shift for more), Home and End go to the limits, Enter closes or opens,
// and a double click puts the starting sizes back. The panels send "resized" with { sizes, closed } when let go.
// Its height is --panes-height. At 40rem and narrower, panels side by side just follow each other.
(() => {
  const NS = "http://www.w3.org/2000/svg";
  const calm = matchMedia("(prefers-reduced-motion: reduce)"), narrow = matchMedia("(max-width: 40rem)");
  const HANDLE = 12, TIME = 220; // how wide the line is beside a closed panel, and how long a panel takes to close
  const REACH = 72, SWELL = 1.6; // how far along the line bends and swells, and how thick the ink stands on each side
  const sum = (all) => all.reduce((total, one) => total + one, 0);
  const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
  let ids = 0;

  function set(host) {
    host.querySelectorAll(":scope > .panes-line").forEach((old) => old.remove()); // markup copied from panels already set up
    const panes = [...host.children];
    if (panes.length < 2) return;
    const down = host.classList.contains("down"), many = panes.length;
    const Size = down ? "Height" : "Width", sides = down ? ["paddingTop", "paddingBottom"] : ["paddingLeft", "paddingRight"];
    const pads = panes.map((pane) => sides.reduce((total, side) => total + (parseFloat(getComputedStyle(pane)[side]) || 0), 0));
    const mins = panes.map((pane) => Number(pane.dataset.min) || 0);
    const closes = panes.map((pane, i) => "close" in pane.dataset && (i === 0 || i === many - 1));
    const asked = panes.map((pane) => Number(pane.dataset.size) || 0);
    const rest = Math.max(0, 100 - sum(asked)) / (asked.filter((one) => !one).length || 1);
    const start = asked.map((one) => one || rest || 100 / many);
    const initial = start.map((one) => one / sum(start));
    const key = host.dataset.key && `panes:${host.dataset.key}`;
    let shares = [...initial], shut = panes.map(() => false), last = [...initial];
    try {
      const kept = JSON.parse(localStorage.getItem(key));
      const good = (all) => Array.isArray(all) && all.length === many && all.every((one) => Number.isFinite(one) && one >= 0);
      if (key && good(kept?.shares) && good(kept.last) && sum(kept.shares) > 0) { shares = kept.shares; last = kept.last; shut = closes.map((can, i) => can && kept.shut?.[i] === true); }
    } catch { /* storage may be blocked, and the starting sizes will do */ }
    const keep = () => { try { if (key) localStorage.setItem(key, JSON.stringify({ shares, shut, last })); } catch { /* as above */ } };

    const names = panes.map((pane, i) => pane.getAttribute("aria-label") || pane.querySelector("h1, h2, h3, h4")?.textContent.trim() || `panel ${i + 1}`);
    for (const pane of panes) pane.id ||= `panes-${++ids}`;
    const lines = panes.slice(1).map((pane, i) => {
      const line = document.createElement("div");
      line.className = "panes-line";
      line.tabIndex = 0;
      line.setAttribute("role", "separator");
      line.setAttribute("aria-orientation", down ? "horizontal" : "vertical");
      line.setAttribute("aria-controls", `${panes[i].id} ${pane.id}`);
      line.setAttribute("aria-label", `Between ${names[i]} and ${names[i + 1]}`);
      const svg = document.createElementNS(NS, "svg");
      svg.setAttribute("aria-hidden", "true");
      svg.innerHTML = `<path/>`;
      line.append(svg);
      host.insertBefore(line, pane);
      return line;
    });

    let now = [], widths = lines.map(() => 1), long = 0, across = 0, stacked = false, flight = null, drag = null;
    const widthsFor = (closed) => lines.map((_, i) => (closed[i] || closed[i + 1] ? HANDLE : 1));
    const space = (lineWidths = widths) => long - sum(lineWidths);
    const rtl = () => !down && getComputedStyle(host).direction === "rtl";

    // From shares to whole pixels. A panel that would be too small stays at its smallest, and the others give way
    function fit(closed) {
      const room = space(widthsFor(closed)), sizes = panes.map(() => 0);
      let open = sizes.map((_, i) => i).filter((i) => !closed[i]), left = room;
      const needed = sum(open.map((i) => mins[i]));
      if (needed > room) { for (const i of open) sizes[i] = mins[i] / needed * room; return sizes; }
      for (;;) {
        const all = sum(open.map((i) => shares[i])) || 1;
        const small = open.filter((i) => left * shares[i] / all < mins[i]);
        if (!small.length) { for (const i of open) sizes[i] = left * shares[i] / all; break; }
        for (const i of small) { sizes[i] = mins[i]; left -= mins[i]; }
        open = open.filter((i) => !small.includes(i));
      }
      let at = 0, used = 0; // rounded as they add up, so no pixel is lost or doubled
      return sizes.map((size) => { at += size; const whole = Math.round(at) - used; used += whole; return whole; });
    }

    function apply() {
      panes.forEach((pane, i) => {
        pane.style.flexBasis = `${now[i]}px`;
        for (const side of sides) pane.style[side] = now[i] < pads[i] ? `${now[i] / 2}px` : ""; // padding gives way too
      });
      lines.forEach((line, i) => { line.style.flexBasis = `${widths[i]}px`; });
    }
    function say() {
      const room = space() || 1, percent = (px) => Math.round(px / room * 100);
      lines.forEach((line, i) => {
        const pair = now[i] + now[i + 1];
        line.setAttribute("aria-valuenow", percent(now[i]));
        line.setAttribute("aria-valuemin", percent(closes[i] ? 0 : Math.min(mins[i], now[i])));
        line.setAttribute("aria-valuemax", percent(closes[i + 1] ? pair : Math.max(pair - mins[i + 1], now[i])));
        const closed = [i, i + 1].find((one) => shut[one]);
        line.setAttribute("aria-valuetext", closed === undefined ? `${percent(now[i])}%` : `${names[closed]} closed`);
      });
    }
    // Which lines have become handles. Said as soon as it is decided, not when the movement ends
    const edges = (closed) => lines.forEach((line, i) => {
      if (closed[i] || closed[i + 1]) line.dataset.edge = closed[i] ? "before" : "after"; else delete line.dataset.edge;
    });

    // Goes to new sizes, at once or in a short movement that can be turned round half way
    function go(sizes, closed, move) {
      const to = { sizes, widths: widthsFor(closed) };
      edges(closed);
      panes.forEach((pane, i) => {
        const opening = !closed[i] && pane.hasAttribute("data-shut"), closing = closed[i] && !pane.hasAttribute("data-shut");
        // What is inside keeps its width while the panel closes over it, so no words move
        if (!down && (opening || closing)) { pane.style.setProperty("--held", `${Math.max(0, Math.max(now[i] ?? 0, sizes[i]) - pads[i])}px`); pane.dataset.holding = ""; }
        pane.toggleAttribute("data-shut", closed[i]);
      });
      const same = flight && String(flight.closed) === String(closed);
      if (same) { flight.to = to; return; } // a drag goes on while a panel is still closing
      if (flight) { cancelAnimationFrame(flight.frame); flight = null; }
      const from = { sizes: [...now], widths: [...widths] };
      const land = () => {
        now = [...to.sizes];
        widths = [...to.widths];
        panes.forEach((pane, i) => { if (!shut[i] && !pane.hasAttribute("data-shut")) delete pane.dataset.holding; });
        apply();
        say();
      };
      if (!move || calm.matches || !now.length) return land();
      flight = { to, closed: [...closed], frame: 0 };
      let began = 0;
      const step = (time) => {
        began ||= time;
        const part = Math.min(1, (time - began) / TIME), eased = 1 - (1 - part) ** 3;
        const { to } = flight;
        const mix = (a, b) => a.map((one, i) => one + (b[i] - one) * eased);
        now = mix(from.sizes, to.sizes);
        widths = mix(from.widths, to.widths);
        apply();
        if (part < 1) flight.frame = requestAnimationFrame(step);
        else { flight = null; now = [...to.sizes]; widths = [...to.widths]; panes.forEach((pane) => { if (!pane.hasAttribute("data-shut")) delete pane.dataset.holding; }); apply(); say(); }
      };
      flight.frame = requestAnimationFrame(step);
    }
    const show = (move) => { if (!stacked && long) go(fit(shut), shut, move); };

    function measure() {
      const was = stacked;
      stacked = !down && narrow.matches;
      host.toggleAttribute("data-stacked", stacked);
      if (stacked) {
        finish(false);
        if (flight) { cancelAnimationFrame(flight.frame); flight = null; }
        for (const one of [...panes, ...lines]) one.style.flexBasis = "";
        for (const pane of panes) { for (const side of sides) pane.style[side] = ""; pane.removeAttribute("data-shut"); delete pane.dataset.holding; }
        now = [];
        return;
      }
      const length = host[`client${Size}`], wide = host[down ? "clientWidth" : "clientHeight"];
      if (!length || (length === long && wide === across && !was)) return;
      long = length;
      across = wide;
      if (!drag) show(false);
    }

    const goal = () => flight?.to.sizes ?? now, goalRoom = () => space(flight?.to.widths ?? widths) || 1; // where things are going
    const tell = () => host.dispatchEvent(new CustomEvent("resized", { bubbles: true, detail: { sizes: goal().map((px) => Math.round(px / goalRoom() * 1000) / 10), closed: [...shut] } }));
    // What is on screen is now what was chosen
    function settle() {
      shares = goal().map((px) => px / goalRoom());
      keep();
      say();
      tell();
    }
    // Closes or opens an end panel. Its neighbour takes its room, or gives it back
    function toggle(i) {
      const near = i ? i - 1 : 1;
      if (shut[i]) {
        const back = Math.min(last[i] || initial[i], shares[near] * 0.9);
        shares[near] -= back;
        shares[i] = back;
        shut[i] = false;
      } else {
        last[i] = shares[i];
        shares[near] += shares[i];
        shares[i] = 0;
        shut[i] = true;
      }
      show(true);
      keep();
      tell();
    }
    function reset() {
      shares = [...initial];
      last = [...initial];
      shut = panes.map(() => false);
      try { if (key) localStorage.removeItem(key); } catch { /* storage may be blocked */ }
      show(true);
      tell();
    }

    // The line and its ink are one shape: it swells where people point, tapers back into itself, and bends as a whole.
    // It is only drawn on top, so the panels stay exactly under the pointer
    function draw(line) {
      const ink = line.ink;
      const v = line.dataset.edge === "before" !== rtl() && line.dataset.edge ? widths[lines.indexOf(line)] - 0.5 : 0.5;
      const at = (u, over) => (down ? `${u.toFixed(1)} ${over.toFixed(2)}` : `${over.toFixed(2)} ${u.toFixed(1)}`);
      const u = clamp(ink.u ?? across / 2, 14, Math.max(14, across - 14)), one = [], other = [];
      const edge = (spot, over, half) => { one.push(at(spot, over - half)); other.unshift(at(spot, over + half)); };
      edge(0, v, 0.5);
      for (let far = -REACH; far <= REACH; far += 3) {
        if (u + far <= 0 || u + far >= across) continue;
        const turn = Math.PI * far / REACH, slope = ink.bend * Math.sin(turn) * Math.PI / REACH / 2;
        const half = 0.5 + ink.wet * (0.12 * (1 + Math.cos(turn)) + SWELL * Math.exp(-((far / 9) ** 2)));
        edge(u + far, v + ink.bend * (1 + Math.cos(turn)) / 2, half * Math.hypot(1, slope)); // as thick on a slope as on the straight
      }
      edge(across, v, 0.5);
      line.querySelector("path").setAttribute("d", `M${[...one, ...other].join("L")}Z`);
    }
    const near = (line) => line.ink.over || drag?.line === line || line.ink.keys;
    const wetness = (line) => (drag?.line === line ? 1.3 : near(line) ? 1 : 0);
    function wake(line) {
      const ink = line.ink;
      if (ink.frame) return;
      let before = 0;
      const tick = (time) => {
        let left = Math.min(0.04, before ? (time - before) / 1000 : 1 / 60);
        before = time;
        const held = drag?.line === line, wet = wetness(line);
        const want = held && !calm.matches ? drag.pull + drag.lead : 0;
        ink.wet = calm.matches ? wet : ink.wet + (wet - ink.wet) * (1 - Math.exp(-left * 20));
        for (; left > 0; left -= 1 / 240) {
          ink.speed += ((want - ink.bend) * (held ? 1400 : 700) - ink.speed * (held ? 60 : 22)) / 240;
          ink.bend += ink.speed / 240;
        }
        if (held) drag.lead *= 0.82;
        const still = Math.abs(want - ink.bend) < 0.1 && Math.abs(ink.speed) < 2 && Math.abs(wet - ink.wet) < 0.02 && (!held || Math.abs(drag.lead) < 0.1);
        if (still) { ink.bend = want; ink.speed = 0; ink.wet = wet; }
        draw(line);
        ink.frame = still ? 0 : requestAnimationFrame(tick);
        if (still) light(line);
      };
      ink.frame = requestAnimationFrame(tick);
    }
    // Lit while pointed at, held, reached by keyboard, still swinging or still drying
    function light(line) {
      const ink = line.ink, on = near(line) || Math.abs(ink.bend) > 0.1 || ink.wet > 0.02;
      if (on) draw(line);
      if (ink.wet !== wetness(line)) wake(line);
      line.toggleAttribute("data-lit", on);
      line.toggleAttribute("data-held", drag?.line === line);
    }

    // Ends a drag. Kept or put back
    function finish(put) {
      if (!drag) return;
      const { line, moved, was, i } = drag;
      drag.stop.abort();
      drag = null;
      delete document.documentElement.dataset.panesDrag;
      if (line.hasPointerCapture?.(line.ink.pointer)) line.releasePointerCapture(line.ink.pointer);
      if (put) { shares = was.shares; shut = was.shut; show(true); }
      else if (moved) {
        for (const one of [i, i + 1]) if (shut[one] && !was.shut[one]) last[one] = was.shares[one];
        settle();
      } else {
        const closed = [i, i + 1].find((one) => shut[one]);
        if (closed !== undefined) toggle(closed);
      }
      light(line);
      wake(line);
    }

    function pull(event) {
      const d = drag, i = d.i, spot = down ? event.clientY : event.clientX;
      const delta = (spot - d.from) * d.sign;
      if (!d.moved && Math.abs(spot - d.from) < 3) return;
      d.moved = true;
      const wantA = d.base[i] + delta, wantB = d.base[i + 1] - delta;
      const closed = [...d.was.shut];
      closed[i] = closes[i] && wantA < mins[i] / 2;
      closed[i + 1] = closes[i + 1] && wantB < mins[i + 1] / 2;
      const room = d.pair - (closed[i] || closed[i + 1] ? HANDLE : 1);
      const least = Math.min(mins[i], room), most = Math.max(least, room - mins[i + 1]);
      const a = closed[i] ? 0 : closed[i + 1] ? room : Math.round(clamp(wantA, least, most));
      const sizes = [...d.base];
      sizes[i] = a;
      sizes[i + 1] = room - a;
      const turned = String(closed) !== String(shut);
      shut = closed;
      go(sizes, closed, turned || Boolean(flight));
      if (!flight) say();

      // How far the pointer is from where the line now is: nothing, unless the line is resisting
      const moved = d.line.ink.line + (sizes[i] - d.base[i]) * d.sign, off = spot - moved;
      let bend = 22 * Math.tanh(off / 36);
      if (closed[i] || closed[i + 1]) bend = clamp(bend, -5, 5);
      d.pull = bend;
      d.lead = clamp((spot - d.spot) * 0.7, -6, 6);
      d.spot = spot;
      d.line.ink.u = (down ? event.clientX : event.clientY) - d.line.ink.top - (event.pointerType === "touch" ? 44 : 0); // clear of the finger
      wake(d.line);
    }

    lines.forEach((line, i) => {
      const ink = line.ink = { bend: 0, speed: 0, wet: 0, frame: 0, u: null, over: false, keys: false, pressed: false };
      const along = (event) => (down ? event.offsetX : event.offsetY);
      const hover = (event) => {
        if (event.pointerType === "touch" || drag) return;
        ink.over = true;
        ink.u = along(event);
        light(line);
      };
      line.addEventListener("pointerenter", hover);
      line.addEventListener("pointermove", (event) => { if (drag?.line === line) pull(event); else hover(event); });
      line.addEventListener("pointerleave", () => { ink.over = false; if (ink.keys) ink.u = null; light(line); });

      line.addEventListener("pointerdown", (event) => {
        if (event.button || drag || stacked) return;
        event.preventDefault();
        ink.pressed = true;
        ink.keys = false;
        line.focus({ preventScroll: true, focusVisible: false });
        ink.pressed = false;
        const box = line.getBoundingClientRect(), spot = down ? event.clientY : event.clientX;
        const sizes = [...goal()], width = (flight?.to.widths ?? widths)[i];
        ink.pointer = event.pointerId;
        ink.top = down ? box.left : box.top;
        const flipped = line.dataset.edge && line.dataset.edge === "before" !== rtl();
        ink.line = (down ? box.top : box.left) + (flipped ? width - 0.5 : 0.5);
        ink.u = (down ? event.clientX : event.clientY) - ink.top;
        const stop = new AbortController();
        drag = { line, i, from: spot, spot, sign: rtl() ? -1 : 1, base: sizes, pair: sizes[i] + sizes[i + 1] + width, was: { shares: [...shares], shut: [...shut] }, moved: false, pull: clamp(spot - ink.line, -5, 5), lead: 0, stop };
        line.setPointerCapture(event.pointerId);
        document.documentElement.dataset.panesDrag = down ? "down" : "across";
        // Escape puts the sizes back, and closes nothing else
        addEventListener("keydown", (key) => { if (key.key !== "Escape") return; key.preventDefault(); key.stopPropagation(); finish(true); }, { capture: true, signal: stop.signal });
        light(line);
        wake(line);
      });
      line.addEventListener("pointerup", () => { if (drag?.line === line) finish(false); });
      line.addEventListener("pointercancel", () => { if (drag?.line === line) finish(true); });
      line.addEventListener("lostpointercapture", () => { if (drag?.line === line) finish(false); });
      line.addEventListener("dblclick", reset);

      line.addEventListener("focus", () => { if (ink.pressed) return; ink.keys = true; ink.u = null; light(line); });
      line.addEventListener("blur", () => { ink.keys = false; light(line); });
      line.addEventListener("keydown", (event) => {
        if (event.ctrlKey || event.metaKey || event.altKey || drag) return;
        const can = closes[i + 1] ? i + 1 : closes[i] ? i : null;
        const [less, more] = down ? ["ArrowUp", "ArrowDown"] : rtl() ? ["ArrowRight", "ArrowLeft"] : ["ArrowLeft", "ArrowRight"];
        if (![less, more, "Home", "End", "Enter"].includes(event.key)) return;
        event.preventDefault();
        ink.keys = true;
        ink.u = null;
        light(line);
        if (event.key === "Enter") { if (can !== null) toggle(can); return; }
        const closed = [i, i + 1].find((one) => shut[one]);
        const step = (event.shiftKey ? 64 : 16) * (event.key === less ? -1 : 1);
        if (closed !== undefined) {
          // Away from the closed side opens it again
          if (event.key === (closed === i ? more : less)) toggle(closed);
          return;
        }
        const sizes = [...goal()], pair = sizes[i] + sizes[i + 1];
        const least = Math.min(mins[i], sizes[i]), most = Math.max(pair - mins[i + 1], sizes[i]);
        const a = Math.round(event.key === "Home" ? least : event.key === "End" ? most : clamp(sizes[i] + step, least, most));
        sizes[i] = a;
        sizes[i + 1] = pair - a;
        go(sizes, shut, false);
        settle();
        draw(line);
      });
    });

    host.setAttribute("data-ready", "");
    measure();
    new ResizeObserver(measure).observe(host);
    narrow.addEventListener("change", measure);
  }
  window.inkReady(".panes", set);
})();
