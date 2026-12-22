// The flat brush behind the calendar's and the timeline's strokes. Load before month.js and timeline.js.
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
})();
