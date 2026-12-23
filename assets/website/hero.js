// Hero. Markup: references/components.md.
//   <h1>Borrow a drill for the <mark>one hole</mark> you need.</h1>
// The ink that marks the key words is alive. It falls onto them and soaks into the paper around
// their letters. It leaves in drops to follow the pointer, and runs back
// when the pointer rests or leaves. Near a button, a link or the .hero-side it wraps itself around that instead, and so it
// does for the keyboard. While it is out it never holds one shape: slow waves run round it, typing makes it jump, and it calms
// down after a few seconds. data-amount on the hero, 0.5 to 3, is how much ink comes along. A lot of it sags and drips.
// data-drop-speed, 0.3 to 2, is how fast those drops ripen and fall: 0.3 is thick and slow, 1 is usual.
// Whatever it covers turns over, so every word stays readable in any palette. Without this file, with
// reduced motion or in forced colours, the words carry a plain mark.
// People can turn the following off, and the browser remembers it: <input type="checkbox" role="switch" data-ink-follows>.
// The ink then stays on its words, and still goes to a button reached with the keyboard.
(() => {
  // Whether the ink follows the pointer: one choice for every hero
  const store = { get() { try { return localStorage.getItem("ink-follows"); } catch { return null; } }, set(value) { try { localStorage.setItem("ink-follows", value); } catch { /* private window */ } } };
  const calm = matchMedia("(prefers-reduced-motion: reduce), (forced-colors: active)").matches, homes = [];
  let follows = store.get() !== "no";
  window.inkReady("[data-ink-follows]", (one) => {
    one.checked = follows && !calm;
    one.disabled = calm;
    one.addEventListener("change", () => {
      follows = one.checked;
      store.set(follows ? "yes" : "no");
      for (const other of document.querySelectorAll("[data-ink-follows]")) other.checked = follows;
      if (!follows) homes.forEach((home) => home());
    });
  });
  if (calm) return;
  const COAT = 9; // how thick the ink lies around a button
  const EDGE = 60; // the ink layer reaches this far past the hero, so its blurred edge is never seen

  let papers = 0;
  function pour(hero) {
    const word = hero.querySelector("mark");
    if (!word) return;
    const flip = document.createElement("div"), layer = document.createElement("div");
    flip.className = "hero-ink";
    flip.setAttribute("aria-hidden", "true");
    // The same drops twice: the first layer turns words over where the palette needs it, the second brings the colour
    const tone = flip.cloneNode(), goo = document.createElement("div");
    tone.className = "hero-tone";
    // The limits keep the sharpened ink between black and white: an iPhone would go past both, and turn the whole hero grey
    for (const [one, wet] of [[flip, layer], [tone, goo]]) one.append(wet, document.createElement("b"), document.createElement("b"));
    let drops = [];
    // The first drop is drawn as a line round it, so its edge can move
    const bodies = [layer, goo].map((one) => { const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg"); svg.setAttribute("class", "hero-body"); svg.append(document.createElementNS("http://www.w3.org/2000/svg", "path")); one.append(svg); return svg.firstChild; });
    let clock = 0, pace = 1, active = 0, kick = 0, shown = true, over = 0, next = 0; // over: how much more ink than usual
    const falls = Array.from({ length: 5 }, () => ({ dots: [layer, goo].map((one) => one.appendChild(document.createElement("i"))), t: -1, tall: 1 }));
    let goal = null; // the pointer, or null when the ink belongs on the word
    let held = null; // the button the ink is wrapped around
    let frame = 0, before = 0, idle = 0, seen = false;
    let soak = 0, high = 0; // 0 is all in the drops, 1 is all in the paper around the letters

    // Paper is uneven, so the edge of the ink wanders instead of tracing the letters
    const grain = `hero-grain-${++papers}`, paper = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    paper.setAttribute("class", "hero-paper");
    paper.setAttribute("aria-hidden", "true");
    paper.innerHTML = `<filter id="${grain}" x="-10%" y="-20%" width="120%" height="140%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" numOctaves="2" seed="${papers * 7}"/><feDisplacementMap in="SourceGraphic" xChannelSelector="R" yChannelSelector="G"/></filter>`;
    hero.append(paper);

    // The letters once more, in ink. Each one bleeds by its own amount, and drinks its ink a moment after the one before
    const some = (n) => { const x = Math.sin(n * 12.9898) * 43758.5453; return x - Math.floor(x); };
    const soaks = [layer, goo].map((one) => {
      const words = document.createElement("div"), line = document.createElement("span");
      words.className = "hero-soak";
      [...word.textContent].forEach((letter, i) => { const part = document.createElement("span"); part.textContent = letter; part.style.setProperty("--bleed", (0.7 + some(i + 1) * 0.75).toFixed(2)); line.append(part); });
      words.append(line);
      one.append(words);
      return words;
    });
    const blots = Array.from({ length: Math.ceil(word.textContent.length * 0.7) }, (_, i) => ({ x: (i + some(i + 20)) / Math.ceil(word.textContent.length * 0.7), low: some(i + 40) > 0.45, r: some(i + 40) > 0.45 ? 0.07 + some(i + 60) * 0.09 : 0.04 + some(i + 60) * 0.05 })); // ink gathers low
    for (const words of soaks) for (const { x, low, r } of blots) {
      const blot = document.createElement("i");
      Object.assign(blot.style, { left: `${(x * 100).toFixed(1)}%`, top: low ? "78%" : "31%", width: `${(r * 2).toFixed(3)}em`, height: `${(r * 2).toFixed(3)}em`, margin: `${(-r).toFixed(3)}em` });
      words.append(blot);
    }
    // Every letter and blot is wet by itself: it takes a little too much, gives some back, and settles
    const wet = Array.from({ length: soaks[0].firstElementChild.children.length + blots.length }, (_, i) => {
      const letters = soaks[0].firstElementChild.children.length, blot = i >= letters;
      return { skins: soaks.map((words) => (blot ? words.children[i - letters + 1] : words.firstElementChild.children[i])), wait: blot ? 0.22 + blots[i - letters].x * 0.35 : (i / letters) * 0.32, pull: blot ? 34 : 95, drag: blot ? 6.5 : 8.5, now: 0, speed: 0 };
    });
    let since = 0; // seconds since the drops landed

    // At rest the drops stand in a row over the words, close enough to be one shape
    function rest() {
      const box = hero.getBoundingClientRect(), at = word.getBoundingClientRect();
      high = at.height;
      const r = high * 0.36, look = getComputedStyle(word);
      const size = parseFloat(look.fontSize);
      paper.querySelector("feTurbulence").setAttribute("baseFrequency", (2.6 / size).toFixed(4));
      paper.querySelector("feDisplacementMap").setAttribute("scale", (size * 0.24).toFixed(1));
      for (const words of soaks) {
        words.style.filter = `url(#${grain})`;
        Object.assign(words.style, { display: "", fontSize: look.fontSize, left: "0px", top: "0px" });
        const now = words.firstElementChild.getBoundingClientRect();
        words.style.left = `${(at.left + parseFloat(look.paddingLeft) - now.left).toFixed(2)}px`;
        words.style.top = `${(at.top - now.top).toFixed(2)}px`;
      }
      const count = Math.max(4, Math.ceil(at.width / (high * 0.34)));
      while (drops.length < count) {
        const dots = [layer, goo].map((one) => one.appendChild(document.createElement("i")));
        drops.push({ dots, x: 0, y: 0, r: 0, vx: 0, vy: 0, fresh: true });
        if (drops.length === 1) { dots.splice(0).forEach((dot) => dot.remove()); Object.assign(drops[0], { w: 0, h: 0, c: 0, vw: 0, vh: 0 }); } // the first one can change shape: half its width and height, and its corner
      }
      while (drops.length > count) drops.pop().dots.forEach((dot) => dot.remove());
      const left = at.left - box.left + r * 0.84, wide = at.width - r * 1.68;
      drops.forEach((drop, i) => {
        drop.home = { x: left + (wide * i) / (count - 1), y: at.top - box.top + high / 2, r };
        // Under the pointer: an uneven blot. One drop in the middle, smaller ones around it that trail behind
        const far = i ? high * (0.34 + some(i + 7) * 0.24) : 0;
        drop.lens = high * (i ? 0.13 + some(i + 3) * 0.2 : 0.46);
        drop.lean = { x: Math.cos(i * 2.4) * far, y: Math.sin(i * 2.4) * far };
        if (drop.fresh) Object.assign(drop, { x: drop.home.x, y: -EDGE * 2 - i * 40, r: r * 0.7, fresh: false }, i ? null : { w: r * 0.7, h: r * 0.7, c: r * 0.7 });
      });
    }
    function draw() {
      const soft = high * (0.11 - 0.068 * soak); // how readily the ink runs together
      // Sharpened just enough for an edge about one pixel wide. More than that, and the edge turns into steps
      const sharp = Math.max(3, Math.min(28, (soft * 2.5) / (devicePixelRatio > 1.5 ? 0.8 : 1.2)));
      for (const one of [flip, tone]) { one.style.setProperty("--soft", `${soft.toFixed(2)}px`); one.style.setProperty("--sharp", sharp.toFixed(1)); }
      for (const words of soaks) { words.style.display = soak < 0.02 ? "none" : ""; words.style.setProperty("--full", soak.toFixed(3)); }
      for (const { skins, now } of wet) for (const skin of skins) skin.style.setProperty("--soak", Math.max(0, now).toFixed(3));
      const { x, y, w, h, c } = drops[0];
      const line = edge(x, y, w, h, Math.min(c, w, h));
      for (const body of bodies) { body.setAttribute("d", line); body.style.display = soak > 0.98 ? "none" : ""; }
      for (const { dots, t, x, y, r, tall } of falls) for (const dot of dots) { dot.style.display = t < 0 ? "none" : ""; if (t >= 0) dot.style.transform = `translate(${(x + EDGE).toFixed(1)}px, ${(y + EDGE).toFixed(1)}px) scale(${(r / 50).toFixed(3)}, ${(tall / 50).toFixed(3)})`; }
      for (const { dots, x, y, r } of drops.slice(1)) for (const dot of dots) dot.style.transform = `translate(${(x + EDGE).toFixed(1)}px, ${(y + EDGE).toFixed(1)}px) scale(${(r / 50).toFixed(3)})`;
    }
    // A soft box or a ball with waves running round it both ways, at speeds that never line up again. Weight gathers below
    function edge(x, y, w, h, c) {
      const a = Math.max(0, w - c), b = Math.max(0, h - c), arc = (Math.PI * c) / 2, all = 4 * (a + b) + 4 * arc, many = Math.max(40, Math.min(180, Math.round(all / 9)));
      const size = (held ? 4.6 : Math.min(w, h) * 0.13) * (1 + kick), turn = (Math.PI * 2) / all;
      const waves = [[Math.max(2, Math.round(all / 230)), 0.9, 0], [Math.max(3, Math.round(all / 130)), -1.35, 2.1], [Math.max(5, Math.round(all / 75)), 2.2, 4.4]];
      const sides = [[2 * a, (s) => [-a + s, -h, 0, -1]], [arc, (s) => bend(a, -b, s / c - Math.PI / 2)], [2 * b, (s) => [w, -b + s, 1, 0]], [arc, (s) => bend(a, b, s / c)], [2 * a, (s) => [a - s, h, 0, 1]], [arc, (s) => bend(-a, b, s / c + Math.PI / 2)], [2 * b, (s) => [-w, b - s, -1, 0]], [arc, (s) => bend(-a, -b, s / c + Math.PI)]];
      const bend = (cx, cy, angle) => { const nx = Math.cos(angle), ny = Math.sin(angle); return [cx + nx * c, cy + ny * c, nx, ny]; };
      let path = "";
      outline = [];
      for (let i = 0; i < many; i++) {
        const s = (all * i) / many;
        let left = s, k = 0;
        while (k < 7 && left > sides[k][0]) left -= sides[k++][0];
        const [px, py, nx, ny] = sides[k][1](left);
        const wave = waves.reduce((sum, [times, speed, from], n) => sum + Math.sin(s * turn * times + clock * speed + from + Math.sin(clock * 0.37 * (n + 1)) * 1.3) * [0.5, 0.35, 0.2][n], 0);
        const low = Math.max(0, ny), out = size * wave + (held ? low * (2 + over * 7) * (1 + 0.6 * wave) : 0);
        const wide = held ? 1 : 1 + (py > 0 ? 0.32 : -0.06) * over * Math.min(1, Math.abs(py) / h), deep = held ? 1 : 1 + (py > 0 ? 0.2 : -0.12) * over;
        const at = { x: x + px * wide + nx * out, y: y + py * deep + ny * out };
        outline.push(at);
        path += `${i ? "L" : "M"}${(at.x + EDGE).toFixed(1)} ${(at.y + EDGE).toFixed(1)}`;
      }
      return `${path}Z`;
    }
    // The lowest ink above a place, read from the edge as it was last drawn, or null where there is none
    let outline = [];
    function under(x) {
      let low = null;
      outline.forEach((one, i) => {
        const two = outline[(i + 1) % outline.length];
        if ((one.x <= x) === (two.x <= x)) return;
        const y = one.y + ((two.y - one.y) * (x - one.x)) / (two.x - one.x);
        if (low === null || y > low) low = y;
      });
      // A smaller drop that hangs out of the first one is part of the same ink
      if (low !== null) for (const drop of drops.slice(1)) { const far = Math.abs(x - drop.x); if (far >= drop.r) continue; const half = Math.sqrt(drop.r ** 2 - far ** 2); if (drop.y - half < low && drop.y + half > low) low = drop.y + half; }
      return low;
    }
    // Where something with its own paper lies over the ink, a drop would seem to come out of nowhere
    const covered = (x, y) => { const box = hero.getBoundingClientRect(); return things().some((one) => { if (one === held) return false; const at = one.getBoundingClientRect(); return x > at.left - box.left - 16 && x < at.right - box.left + 16 && y > at.top - box.top - 16 && y < at.bottom - box.top + 16; }); };

    // With a lot of ink, a drop swells out of the edge where it hangs low, stretches, lets go and falls
    const HANG = 0.75; // seconds
    function drip(step) {
      const [first] = drops, speed = Math.max(0.3, Math.min(2, Number(hero.dataset.dropSpeed) || 1));
      next -= step * speed;
      if (over > 0.15 && (goal || held) && pace > 0.5 && next < 0 && Math.hypot(first.vx, first.vy) < 260) {
        const one = falls.find(({ t }) => t < 0);
        const spots = Array.from({ length: 4 }, () => (Math.random() - 0.5) * first.w * 1.5).map((dx) => ({ dx, y: under(first.x + dx) })).filter(({ dx, y }) => y !== null && !covered(first.x + dx, y)).sort((p, q) => q.y - p.y);
        if (one && spots.length) Object.assign(one, { t: 0, dx: spots[0].dx, full: high * (0.1 + Math.random() * 0.055) * (1 + over * 0.2), r: 1, tall: 1, vy: 0, free: false });
        next = (0.5 + Math.random() * 1.3) / over;
      }
      for (const one of falls) {
        if (one.t < 0) continue;
        one.t += step;
        if (!one.free) {
          const grown = Math.min(1, (one.t * speed) / HANG), low = goal || held ? under(first.x + one.dx) : null;
          if (low === null && grown < 0.6) { one.t = -1; continue; } // the ink went away before the drop was ripe
          if (low === null || grown === 1) one.free = true;
          else {
            // Its top stays inside the ink for as long as it hangs
            one.r = one.full * (0.35 + 0.65 * grown);
            one.tall = one.r * (1 + 0.85 * grown * grown);
            one.x = first.x + one.dx;
            one.y = low + one.full * 2.5 * grown * grown - one.tall;
            continue;
          }
        }
        one.tall += (one.r * 1.12 - one.tall) * Math.min(1, step * 14); // round again once it has let go
        one.vy += 1500 * speed * speed * step;
        one.y += one.vy * step;
        if (one.y > hero.offsetHeight + EDGE) one.t = -1;
      }
    }
    /* ---------- Around a button ---------- */

    // data-ink-around on anything else, such as a filter or a switch with its words, lets the ink hold it as one thing
    const WHOLE = ".hero-side, [data-ink-around]";
    const things = () => [...hero.querySelectorAll(`a, button, ${WHOLE}`)].filter((one) => one.offsetWidth && !one.disabled && !(one.closest(WHOLE) ?? one).contains(one.parentElement));
    // The nearest one within reach. The one already held has a longer reach, so the ink does not dither at the edge
    function near(event) {
      let best = null, least = Infinity;
      for (const one of things()) {
        const { left, right, top, bottom } = one.getBoundingClientRect();
        const far = Math.hypot(Math.max(left - event.clientX, 0, event.clientX - right), Math.max(top - event.clientY, 0, event.clientY - bottom));
        if (far < (one === held ? 40 : 24) && far < least) { best = one; least = far; }
      }
      return best;
    }
    function hold(thing) {
      if (thing === held) return;
      held?.removeAttribute("data-inked");
      held = thing;
    }
    // A point on the edge of a box, a share of the way round from its top left corner
    function around({ x, y, w, h }, share, inset) {
      const a = w - inset, b = h - inset;
      let far = share * 4 * (a + b);
      if (far < 2 * a) return { x: x - a + far, y: y - b };
      far -= 2 * a;
      if (far < 2 * b) return { x: x + a, y: y - b + far };
      far -= 2 * b;
      if (far < 2 * a) return { x: x + a - far, y: y + b };
      return { x: x - a, y: y + b - (far - 2 * a) };
    }
    // --ink-room is how far its paper reaches past its box. The ink lies outside that
    const shapeOf = (thing) => {
      const box = hero.getBoundingClientRect(), at = thing.getBoundingClientRect(), look = getComputedStyle(thing), out = COAT + (parseFloat(look.getPropertyValue("--ink-room")) || 0);
      return { x: at.left - box.left + at.width / 2, y: at.top - box.top + at.height / 2, w: at.width / 2 + out, h: at.height / 2 + out, c: (parseFloat(look.borderTopLeftRadius) || 4) + out };
    };

    function tick(time) {
      let left = Math.min(0.05, (time - (before || time)) / 1000);
      before = time;
      let still = (!goal && !held) || (Boolean(held) && pace < 0.02);
      if (!shown) { frame = 0; before = 0; return; } // nobody can see it
      over += (Math.max(0, Math.min(2, (Number(hero.dataset.amount) || 1) - 1)) - over) * 0.12;
      const much = Math.sqrt(Math.max(0.5, Math.min(3, Number(hero.dataset.amount) || 1)));
      const wrap = held?.isConnected ? shapeOf(held) : null;
      const landed = !goal && !wrap && drops.every((drop) => Math.hypot(drop.x - drop.home.x, drop.y - drop.home.y) < high * 0.5);
      for (; left > 0; left -= 1 / 120) {
        pace += ((time - active < 7000 ? 1 : 0) - pace) * (1.6 / 120);
        clock += pace / 60;
        kick *= 0.975;
        drip(1 / 120);
        soak += ((landed ? 1 : 0) - soak) * ((landed ? 5 : 13) / 120);
        if (landed && soak > 0.995) soak = 1;
        since = landed ? since + 1 / 120 : 0;
        for (const one of wet) {
          if (!landed) { one.now += (0 - one.now) * (13 / 120); one.speed = 0; continue; }
          if (since < one.wait) continue;
          one.speed += ((1 - one.now) * one.pull - one.speed * one.drag) / 120;
          one.now += one.speed / 120;
        }
        drops.forEach((drop, i) => {
          const low = drop.lean.y > 0, own = Math.sin(clock * (0.7 + some(i + 9) * 1.1) + i * 1.9), other = Math.sin(clock * (0.9 + some(i + 13) * 0.9) + i * 2.7);
          let to = goal ? { x: goal.x + (drop.lean.x * (1 + (low ? 0.3 : -0.15) * over) + (i ? own * high * 0.13 : 0)) * much, y: goal.y + (drop.lean.y * (low ? 1 + over * 0.35 : 1 - over * 0.2) + (i ? other * high * 0.13 : high * 0.1 * over)) * much ** 0.8 } : drop.home, size = goal ? drop.lens * much * (i ? 1 + 0.2 * other - (low ? 0.05 : 0.2) * over : 1 + 0.16 * over) : drop.home.r * (1 - soak);
          if (wrap) {
            // Small drops lie along its edge, and swell a little under the pointer
            const r = COAT * 1.15, spot = i && around(wrap, ((i - 0.5) / (drops.length - 1) + clock * 0.012 * (i % 2 ? 1 : -1) + 4) % 1, r - 1), close = i && goal ? Math.max(0, 1 - Math.hypot(goal.x - spot.x, goal.y - spot.y) / 60) : 0;
            to = i ? spot : wrap;
            size = r * (1 + 0.28 * own) + close * 5;
          }
          // The first drop leads and each one after it is lazier
          const pull = wrap ? 150 - Math.min(i, 6) * 9 : goal ? 170 / (1 + Math.min(i, 6) * 1.5) : 90, drag = wrap ? 15 : goal ? 17 / (1 + Math.min(i, 6) * 0.42) : 14;
          drop.vx += ((to.x - drop.x) * pull - drop.vx * drag) / 120;
          drop.vy += ((to.y - drop.y) * pull - drop.vy * drag) / 120;
          drop.x += drop.vx / 120;
          drop.y += drop.vy / 120;
          drop.r += (size - drop.r) * ((wrap ? 10 : 7) / 120);
          if (i) return;
          // Spreading out goes a little too far and settles, as a liquid does. Around something large it is calmer
          const thick = wrap && wrap.w > 110 ? 27 : 17;
          drop.vw += (((wrap?.w ?? Math.max(2, size)) - drop.w) * 210 - drop.vw * thick) / 120;
          drop.vh += (((wrap?.h ?? Math.max(2, size)) - drop.h) * 210 - drop.vh * thick) / 120;
          drop.w = Math.max(2, drop.w + drop.vw / 120);
          drop.h = Math.max(2, drop.h + drop.vh / 120);
          drop.c += ((wrap?.c ?? Math.max(size, drop.w, drop.h)) - drop.c) * (9 / 120);

        });
      }
      draw();
      const [first] = drops;
      // Once it is covered, the button turns over like everything else under the ink
      if (wrap) held.toggleAttribute("data-inked", Math.abs(first.x - wrap.x) < wrap.w * 0.3 && Math.abs(first.y - wrap.y) < wrap.h * 0.4 && first.w > wrap.w * 0.75);
      if (still) still = falls.every(({ t }) => t < 0);
      if (still) still = drops.every((drop) => Math.hypot(drop.vx, drop.vy) < 3 && (wrap || (Math.hypot(drop.x - drop.home.x, drop.y - drop.home.y) < 0.3 && Math.abs(drop.r - drop.home.r * (1 - soak)) < 0.3)));
      if (still) still = Math.abs(first.vw) + Math.abs(first.vh) < 2 && Math.abs(first.w - (wrap?.w ?? 2)) < 0.4 && Math.abs(first.h - (wrap?.h ?? 2)) < 0.4 && (wrap || (soak === 1 && wet.every((one) => Math.abs(1 - one.now) < 0.004 && Math.abs(one.speed) < 0.02)));
      if (still) { frame = 0; before = 0; } else frame = requestAnimationFrame(tick);
    }
    const wake = () => { active = performance.now(); if (seen && shown && !frame) frame = requestAnimationFrame(tick); };
    const focused = () => { const one = document.activeElement; return hero.contains(one) && one.matches(":focus-visible") ? things().find((thing) => thing.contains(one)) ?? null : null; };
    const home = () => { clearTimeout(idle); goal = null; hold(focused()); wake(); };
    homes.push(home);
    function follow(event) {
      if (!follows) return;
      const box = hero.getBoundingClientRect();
      goal = { x: event.clientX - box.left, y: event.clientY - box.top };
      hold(near(event));
      clearTimeout(idle);
      if (!held) idle = setTimeout(home, 5000); // around a button it stays for as long as the pointer does
      wake();
    }
    hero.append(flip, tone);
    hero.dataset.ink = "";
    hero.addEventListener("pointermove", follow);
    hero.addEventListener("pointerdown", follow);
    hero.addEventListener("pointerleave", home);
    for (const type of ["input", "keydown"]) hero.addEventListener(type, () => { if (held) { kick = Math.min(1.1, kick + 0.45); wake(); } });
    new IntersectionObserver((news) => { const { isIntersecting } = news.at(-1); shown = isIntersecting; if (shown) wake(); }).observe(hero);
    new MutationObserver(wake).observe(hero, { attributes: true, attributeFilter: ["data-amount"] });
    hero.addEventListener("focusin", () => { if (!goal) home(); });
    hero.addEventListener("focusout", () => setTimeout(() => { if (!goal) home(); }));
    // A new width or a late font moves the words; the ink goes with them
    let placed = false;
    const place = () => { rest(); if (placed && !goal && !held && !frame) { soak = 1; for (const one of wet) one.now = 1; for (const drop of drops) Object.assign(drop, drop.home, { r: 0, vx: 0, vy: 0 }); Object.assign(drops[0], { w: 2, h: 2, c: 2, vw: 0, vh: 0 }); } if (seen) placed = true; draw(); };
    new ResizeObserver(place).observe(hero);
    document.fonts?.ready.then(place);
    const watcher = new IntersectionObserver((news) => { const { isIntersecting } = news.at(-1);
      if (!isIntersecting) return;
      watcher.disconnect();
      rest();
      seen = placed = true;
      wake();
    }, { threshold: 0.5 });
    watcher.observe(word);
  }
  window.inkReady(".hero", pour);
})();
