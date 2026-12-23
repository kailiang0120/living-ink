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

  // Four ways one brush leaves the paper. The stroke itself is always the same: it lands round and wet, and stays solid.
  // Each reaches exactly w, from the left.
  //   brushFills[name](w, h, seed)       full, dry, lift or slant
  const some = (n, seed) => { const x = Math.sin((n + seed * 7.3) * 12.9898) * 43758.5453; return x - Math.floor(x); };
  const at = (x, y) => `${x.toFixed(1)} ${y.toFixed(2)}`;
  // The long edges are nearly straight: a steady hand, breathing a little
  const sway = (x, seed) => Math.sin(x / 58 + seed * 1.9) * 0.55 + Math.sin(x / 23 + seed * 3.1) * 0.2;
  // The start and the two edges are the same for all. `end` draws from the upper edge at x = turn to the lower edge there
  function stroke(w, h, seed, turn, end) {
    const upper = (x) => h * 0.07 + sway(x, seed), lower = (x) => h * 0.93 + sway(x, seed + 4), r = Math.min(9, turn), top = [], low = [];
    const many = Math.max(1, Math.round((turn - r) / 12));
    for (let i = 0; i <= many; i++) { const x = r + ((turn - r) * i) / many; top.push(at(x, upper(x))); low.unshift(at(x, lower(x))); }
    return `M${top.join("L")}${end(upper(turn), lower(turn))}L${low.join("L")}C${at(r * 0.35, lower(r))} ${at(0, h * 0.78)} ${at(0, h * 0.52)}C${at(0, h * 0.24)} ${at(r * 0.4, upper(r))} ${at(r, upper(r))}Z`;
  }
  // The hairs part: each runs dry at its own place, and one of them at w
  function parted(w, h, seed, long, hairs) {
    const turn = w - long;
    return stroke(w, h, seed, turn, (a, b) => {
      const band = (b - a) / hairs, best = 1 + Math.floor(some(3, seed) * (hairs - 2));
      let path = "";
      for (let k = 0; k < hairs; k++) {
        const y = a + band * k, mid = y + band * (0.35 + some(k + 5, seed) * 0.3), edge = k === 0 || k === hairs - 1;
        const tip = k === best ? w : w - long * (edge ? 0.3 + some(k + 11, seed) * 0.3 : 0.04 + some(k + 11, seed) * 0.42);
        path += `C${at((turn + tip) / 2, y + band * 0.04)} ${at(tip - long * 0.12, mid - band * 0.3)} ${at(tip, mid)}`;
        if (k === hairs - 1) { path += `C${at(tip - long * 0.12, mid + band * 0.3)} ${at((turn + tip) / 2, b)} ${at(turn, b)}`; break; }
        const root = turn + long * (0.02 + some(k + 23, seed) * 0.34);
        path += `C${at(tip - long * 0.12, mid + band * 0.32)} ${at((root + tip) / 2, y + band * 0.96)} ${at(root, y + band)}`;
      }
      return path;
    });
  }
  const fills = {
    // Lifted straight up: a round end
    full: (w, h, seed) => { const r = Math.min(9, w / 2); return stroke(w, h, seed, w - r, (a, b) => `C${at(w - r * 0.35, a)} ${at(w, h * 0.24)} ${at(w, h * 0.48)}C${at(w, h * 0.78)} ${at(w - r * 0.4, b)} ${at(w - r, b)}`); },
    // Out of ink: a long tail of hairs
    dry: (w, h, seed) => parted(w, h, seed, Math.min(w * 0.5, 72), 6),
    // Lifted while it moves: a fine point
    lift: (w, h, seed) => { const long = Math.min(w * 0.6, 64); return stroke(w, h, seed, w - long, (a, b) => `C${at(w - long * 0.45, a)} ${at(w - long * 0.2, h * 0.3)} ${at(w, h * 0.36)}C${at(w - long * 0.3, h * 0.6)} ${at(w - long * 0.5, b)} ${at(w - long, b)}`); },
    // A flat brush held at an angle: a clean slanted end
    slant: (w, h, seed) => { const lean = Math.min(w * 0.4, 11); return stroke(w, h, seed, w - lean - 3, (a, b) => `L${at(w - 2.5, a)}Q${at(w + 0.4, a)} ${at(w - 0.6, a + 2.6)}L${at(w - lean + 0.6, b - 2.4)}Q${at(w - lean - 0.6, b)} ${at(w - lean - 3, b)}`); },
  };
  window.brushFills = Object.fromEntries(Object.entries(fills).map(([name, fill]) => [name, (w, h, seed) => fill(Math.max(9, w), h, seed)]));
})();
