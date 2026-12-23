// The brush behind the calendar's and the timeline's strokes, and the ways it fills them. Load before month.js and timeline.js.
//   brushStroke(width, height, seed, starts, ends)   the d of an SVG path. The same seed always gives the same hand.
//   starts and ends: false where the stroke runs on past the edge, so it gets no tip there
(() => {
  // One stroke of a flat brush. Its edges are a little uneven, the same way each time; it starts blunt and lifts off at the end
  window.brushStroke = function (w, h, seed, starts, ends) {
    const off = (n) => { const some = Math.sin((n + seed * 7.3) * 12.9898) * 43758.5453; return some - Math.floor(some) - 0.5; };
    const steps = Math.max(2, Math.round(w / 34)), top = [], low = [], left = starts ? 4 : 0, right = ends ? w - 5 : w;
    for (let i = 0; i <= steps; i++) { const x = left + ((right - left) * i) / steps; top.push([x, 1.2 + off(i) * 1.7]); low.push([x, h - 1.2 + off(i + 40) * 1.7]); }
    const through = (dots) => dots.slice(1).map(([x, y], i) => { const [a, b] = dots[i], m = (a + x) / 2; return `C${m.toFixed(1)} ${b.toFixed(2)} ${m.toFixed(1)} ${y.toFixed(2)} ${x.toFixed(1)} ${y.toFixed(2)}`; }).join("");
    const last = low.at(-1), first = top[0];
    const tip = ends ? `C${(w - 1).toFixed(1)} 2 ${w.toFixed(1)} ${(h * 0.42).toFixed(1)} ${(w - 2.5).toFixed(1)} ${(h * 0.55).toFixed(1)}S${(w - 1).toFixed(1)} ${h - 1.5} ${last[0].toFixed(1)} ${last[1].toFixed(2)}` : `L${last[0].toFixed(1)} ${last[1].toFixed(2)}`;
    const back = low.reverse();
    const heel = starts ? `C0 ${h - 1} 0.4 ${(h * 0.6).toFixed(1)} 0.8 ${(h * 0.5).toFixed(1)}S0 1.5 ${first[0].toFixed(1)} ${first[1].toFixed(2)}` : "";
    return `M${first[0].toFixed(1)} ${first[1].toFixed(2)}${through(top)}${tip}${through(back)}${heel}Z`;
  };

  // Seven brushes. Each leaves a solid body of ink and lets the paper through in its own way. Each covers exactly w, from the
  // left, and what is already there stays put while w grows. Fill them with evenodd.
  //   brushFills[name](w, h, seed)       full, dry, dabs, swell, bleed, split or grain
  const some = (n, seed) => { const x = Math.sin((n + seed * 7.3) * 12.9898) * 43758.5453; return x - Math.floor(x); };
  const wave = (x, seed, long) => Math.sin(x / long + seed * 1.9) * 0.6 + Math.sin(x / (long * 0.43) + seed * 3.1) * 0.4; // -1 to 1
  // A body with its middle and its upper and lower thickness given along the way. Its ends are round
  function body(w, middle, above, below = above) {
    const top = [], low = [], many = Math.max(6, Math.round(w / 3));
    for (let i = 0; i <= many; i++) {
      const x = (w * i) / many, k = Math.min(1, Math.sqrt(x / 5), Math.sqrt((w - x) / 7));
      top.push(`${x.toFixed(1)} ${(middle(x) - above(x) * k).toFixed(2)}`);
      low.unshift(`${x.toFixed(1)} ${(middle(x) + below(x) * k).toFixed(2)}`);
    }
    return `M${top.join("L")}L${low.join("L")}Z`;
  }
  // A thin gap in the ink, from one point to another
  function gap(x1, y1, x2, y2, fat) {
    const long = Math.hypot(x2 - x1, y2 - y1) || 1, nx = (-(y2 - y1) / long) * fat, ny = ((x2 - x1) / long) * fat, mx = (x1 + x2) / 2, my = (y1 + y2) / 2, at = (x, y) => `${x.toFixed(1)} ${y.toFixed(2)}`;
    return `M${at(x1, y1)}Q${at(mx + nx, my + ny)} ${at(x2, y2)}Q${at(mx - nx, my - ny)} ${at(x1, y1)}Z`;
  }
  const spot = (x, y, r, flat = 1) => `M${(x - r).toFixed(1)} ${y.toFixed(1)}a${r.toFixed(2)} ${(r * flat).toFixed(2)} 0 1 0 ${(r * 2).toFixed(2)} 0a${r.toFixed(2)} ${(r * flat).toFixed(2)} 0 1 0 ${(-r * 2).toFixed(2)} 0Z`;
  const plain = (w, h, seed) => body(w, () => h / 2, (x) => h * 0.44 + wave(x, seed, 21) * 0.9, (x) => h * 0.44 + wave(x, seed + 4, 17) * 0.9);

  const fills = {
    full: (w, h, seed) => window.brushStroke(w, h, seed, true, true),
    // Little ink left: long hairs of paper
    dry(w, h, seed) {
      let path = plain(w, h, seed);
      for (let k = 0; k < 6; k++) for (let x = 6 + some(k, seed) * 30, i = 0; x < w - 14; i++) {
        const long = 26 + some(k * 20 + i, seed) * 60, y = h * (0.2 + k * 0.12) + (some(k * 9 + i, seed) - 0.5) * 1.2;
        path += gap(x, y, Math.min(w - 5, x + long), y + (some(i + 70, seed) - 0.5) * 0.8, 0.9 + some(k + i * 3, seed) * 1.1);
        x += long + 5 + some(k * 31 + i, seed) * 30;
      }
      return path;
    },
    // Pressed down again and again, each time a little further
    dabs(w, h, seed) {
      const step = 25, at = (i) => i * step + (some(i, seed) - 0.5) * 17;
      const near = (x) => { const i = Math.round(x / step); return Math.max(0, 1 - Math.min(...[i - 1, i, i + 1].filter((n) => n > 0).map((n) => Math.abs(x - at(n)))) / 6); };
      let path = body(w, () => h / 2, (x) => h * 0.45 - near(x) * 2.8 + wave(x, seed, 19) * 0.8, (x) => h * 0.44 - near(x + 4) * 1.8 + wave(x, seed + 3, 23) * 0.8);
      for (let i = 1; at(i) < w - 9; i++) path += gap(at(i), h * 0.19, at(i) - 2 - some(i + 60, seed) * 7, h * (0.36 + some(i + 30, seed) * 0.45), 0.8 + some(i + 90, seed) * 1.1);
      return path;
    },
    // Pressed and lifted along the way, like a signature
    swell: (w, h, seed) => body(w, (x) => h / 2 + Math.sin(x / 31 + seed) * h * 0.07, (x) => h * (0.3 + 0.16 * Math.sin(x / 15 + seed * 2.1) * (0.75 + 0.25 * Math.sin(x / 47)))),
    // Too wet: the edge creeps into the paper, with specks beyond it
    bleed(w, h, seed) {
      let path = body(w, () => h / 2, (x) => h * 0.38 + (wave(x, seed, 13) + wave(x, seed + 2, 4.2) * 0.45) * 2, (x) => h * 0.39 + (wave(x, seed + 5, 10) + wave(x, seed + 7, 3.7) * 0.45) * 2);
      for (let i = 0, x = 9; x < w - 8; i++, x += 13 + some(i, seed) * 26) path += spot(x, some(i + 20, seed) > 0.5 ? -0.6 : h + 0.6, 0.6 + some(i + 40, seed) * 0.8);
      return path;
    },
    // The hairs part: one heavy track and one light
    split(w, h, seed) {
      const short = Math.max(6, w - 9);
      return body(w, (x) => h * 0.35 + wave(x, seed, 33) * 0.5, (x) => h * 0.27 + wave(x, seed + 2, 15) * 0.7) + body(short, (x) => h * 0.83 + wave(x, seed, 33) * 0.5, (x) => h * 0.1 + wave(x, seed + 6, 12) * 0.6);
    },
    // Rough paper: the ink misses its hollows
    grain(w, h, seed) {
      let path = plain(w, h, seed);
      for (let i = 0, x = 6; x < w - 7; i++, x += 2.6 + some(i, seed) * 3) path += spot(x, h * (0.16 + some(i + 200, seed) * 0.68), 0.45 + some(i + 400, seed) ** 2 * 1.35, 0.55 + some(i + 600, seed) * 0.4);
      return path;
    },
  };
  window.brushFills = Object.fromEntries(Object.entries(fills).map(([name, fill]) => [name, (w, h, seed) => fill(Math.max(9, w), h, seed)]));
})();
