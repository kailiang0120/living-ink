// One block of ink that flows to the chosen thing: sidebar, top bar, menus, dropdowns and quick search. Load before them.
//   const flow = inkFlow(host)              the host needs position, isolation and a background. { across: true } for a row
//   flow.to(item)                           the ink runs there. { jump: true } puts it there at once
//   flow.to(null)                           no ink
//   flow.painted = (start, end) => {}       hears where the ink is while it moves, and nothing when there is none
// The block turns whatever it covers inside out, so words change colour exactly where it passes.
(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)");

  window.inkFlow = (host, { across = false } = {}) => {
    const ink = document.createElement(host.matches("ul") ? "li" : "div");
    ink.className = "flow-ink";
    ink.setAttribute("aria-hidden", "true");
    ink.hidden = true;
    const tone = ink.cloneNode(); // brings the palette's own black
    tone.className = "flow-tone";
    host.append(ink, tone);
    host.dataset.flows = "";
    // Its two ends move on their own springs: the one in front leaves first, so the ink stretches
    const near = { at: 0, to: 0, speed: 0 }, far = { at: 0, to: 0, speed: 0 };
    let target = null, frame = 0, before = 0, onward = true;
    const paint = () => {
      const long = `${Math.max(4, far.at - near.at).toFixed(2)}px`;
      ink.style.transform = tone.style.transform = across ? `translateX(${near.at.toFixed(2)}px)` : `translateY(${near.at.toFixed(2)}px)`;
      ink.style[across ? "width" : "height"] = tone.style[across ? "width" : "height"] = long;
      flow.painted?.(near.at, far.at);
    };
    function tick(time) {
      let left = Math.min(0.05, (time - (before || time)) / 1000);
      before = time;
      for (; left > 0; left -= 1 / 240) for (const [end, ahead] of [[near, !onward], [far, onward]]) {
        end.speed += ((end.to - end.at) * (ahead ? 1500 : 620) - end.speed * (ahead ? 70 : 46)) / 240;
        end.at += end.speed / 240;
      }
      // However far it goes, it never covers more than about three places at once
      const most = (far.to - near.to) * 3;
      if (far.at - near.at > most) { if (onward) near.at = far.at - most; else far.at = near.at + most; }
      const still = [near, far].every((end) => Math.abs(end.to - end.at) < 0.1 && Math.abs(end.speed) < 2);
      if (still) for (const end of [near, far]) { end.at = end.to; end.speed = 0; }
      paint();
      if (still) { frame = 0; before = 0; } else frame = requestAnimationFrame(tick);
    }
    const flow = {
      layers: [ink, tone], // both go back in when a list is written again
      to(item, { jump = false } = {}) {
        target = item ?? null;
        const long = item ? (across ? item.offsetWidth : item.offsetHeight) : 0;
        if (!long) { ink.hidden = tone.hidden = true; flow.painted?.(); return; } // nothing chosen, or it is not on show now
        let x = 0, y = 0;
        for (let one = item; one && one !== host; one = one.offsetParent) { x += one.offsetLeft; y += one.offsetTop; }
        const start = across ? x : y;
        onward = start > near.to;
        near.to = start;
        far.to = start + long;
        if (across) for (const one of [ink, tone]) { one.style.top = `${y}px`; one.style.height = `${item.offsetHeight}px`; }
        if (jump || ink.hidden || calm.matches) { flow.stop(); for (const end of [near, far]) { end.at = end.to; end.speed = 0; } paint(); }
        else if (!frame) frame = requestAnimationFrame(tick);
        ink.hidden = tone.hidden = false;
      },
      stop() { cancelAnimationFrame(frame); frame = 0; before = 0; },
    };
    new ResizeObserver(() => { if (target) flow.to(target, { jump: true }); }).observe(host);
    return flow;
  };
})();
