// The brush behind every signature. Load before signin.js and approval.js.
// The hand is simple: plain joined letters, so the name can roughly be read. The character is in the stroke: a small brush
// that lands wet and runs dry, so its hairs part and the paper shows through.
//   signature("Mei Tan", finish)     the strokes of a name; finish lets the line run out. The same name always looks the same
//   trace(strokes, finish)           points along them, each with its direction and how hard the pen presses
//   ribbon(points, { upTo, thin, thick })   the shape of the ink, as the d of an SVG path
//   canWrite("陈美玲")               false: it has letters our pen does not know, so use a <text>; brushWide gives its width
//   nameInk("Mei Tan")               a finished signature as <svg> text, cropped to the ink, for a list or a letter
(() => {
  // Capitals, 24 high, standing on y 0: how wide, then one line that never leaves the paper. Where it turns
  // back it makes a small loop, so it looks written in one go. It ends on the line, where the next letter begins
  const capitals = {
    A: [21, "M0 0C3 -8 7 -18 9 -24C11 -16 14 -6 16 0C16 -5 10 -9 4.5 -8C9 -10 15 -7 21 0"], B: [17, "M2 -23L1.5 0L2 -23C13 -26 14 -13 4 -12.5C17 -14 16 1 3 0C7 1 13 0.8 17 0"],
    C: [17, "M16 -20C11 -27 0 -23 0 -11C0 1 10 3 17 0"], D: [20, "M2 -23L1.5 0L2 -23C22 -24 21 1 3 0C8 1 14 0.8 20 0"], E: [14, "M13 -21C5 -28 -1 -15 8 -12.8C-3 -12 -1 3 14 0"],
    F: [15, "M1 -21C5 -25 11 -21.5 16 -24C18 -28.5 8.5 -29 7.6 -20L6 -2C5 1.5 0 0.5 2 -4C4 -9 8 -11 12.5 -12C10 -7 9.5 0.5 15 0"], G: [19, "M16 -20C11 -27 0 -23 0 -11C0 2 13 3 15 -10L9 -10L15 -10C15 -5 15 0 19 0"],
    H: [18, "M2 -24L1 0C1 -8 4 -13 8.5 -12C13 -11.5 15.5 -18 15.5 -24L14 -1C15 0.6 17 0.3 18 0"], I: [5, "M2 -24L1 0C2 0.5 4 0.3 5 0"], J: [13, "M10 -24L9 -5C8 3 0 2 1 -4C3 -4 8 -1 13 0"],
    K: [18, "M2 -24L1 0C1.2 -6 3 -10 6 -13.5L15.5 -25C12 -20 7 -13.5 3 -12.5C-1 -12 1 -8.5 5 -10.5C9 -9 11 -1 18 0"], L: [14, "M2 -24L1 0C5 0.5 10 0.3 14 0"],
    M: [22, "M0 0L2 -24L9 -7L17 -24L18.5 -1C19 0.4 20.5 0.2 22 0"], N: [18, "M1 0L2 -24L14 0L15 -24L14.3 -1C15 0.5 17 0.2 18 0"],
    O: [21, "M11 -24C-3 -24 -3 0 9 0C21 0 22 -24 10 -24C21 -24 20.5 -3 13 -0.6C16 0.3 19 0.2 21 0"], P: [8, "M2 -23L1 0L2 -23C17 -25 16 -10 2.5 -11"],
    Q: [23, "M11 -24C-3 -24 -3 0 9 0C21 0 22 -24 10 -24C21 -24 20.5 -4 13 -1L10 -6C14 -5 18 0 23 0"], R: [17, "M2 -23L1 0L2 -23C17 -25 16 -11 3 -11.5C8 -10 11 -2 17 0"],
    S: [16, "M13 -21C8 -27 0 -23 2 -17C4 -11 14 -13 13 -6C12 2 3 1.5 1 -3C5 1 10 0.8 16 0"], T: [13, "M0 -21C4 -25 11 -21.5 16 -24C18 -28.5 9 -29 8.4 -20L7 -1C8 0.8 11 0.4 13 0"],
    U: [18.5, "M2 -24C0 3 14 4 15 -8L15.5 -24L15 -1C15.5 0.4 17 0.2 18.5 0"], V: [13, "M1 -24L8 0L16 -24L8.6 -1C10 0.5 11.5 0.2 13 0"],
    W: [23, "M0 -24L6 0L12.5 -18L18.5 0L24 -24L19.2 -1C20.5 0.4 22 0.2 23 0"], X: [18, "M15 -24L1 0L8 -12L1 -24L15 0C16 0.4 17 0.2 18 0"],
    Y: [13, "M1 -24C1 -12 9 -9 14 -24L8 -1C9 0.6 11.5 0.3 13 0"], Z: [17, "M1 -23.5L15 -24L1 0C6 -0.6 12 0.2 17 0"],
  };
  // Small letters, 9 high. Each starts and ends on the line, so every letter runs into the next. Only the dots, after
  // M, lift the pen
  const small = {
    a: [11, "C3 -1 6 -5 8 -8.5C5 -11 1.5 -8 1.5 -4C1.5 1 6.5 1 8 -8.5C7.5 -3 8 0 11 0"], b: [12, "C3 -5 4.5 -14 5 -22L4 -3C4 1 10.5 1.5 10.5 -4C10.5 -9 6 -9 5.5 -5.5C7 -3 9 0 12 0"],
    c: [10, "C2 -3 5 -8 8.5 -8C5 -11 1.5 -7.5 1.5 -4C1.5 0 6 0.6 10 0"], d: [12, "C3 -1 6 -5 8.5 -8.5C5 -11 1.5 -8 1.5 -4C1.5 1.5 8 1 9.5 -22C8.5 -8 8.5 0 12 0"],
    e: [10, "C4 -1 8.5 -5 7.5 -8C6.5 -10.5 2.5 -9 2.5 -4.5C2.5 0 6 0.6 10 0"], f: [10, "C4 -5 4.5 -20 9 -21C6 -21 5 -12 4 8C3 10.5 1 6 3 1C4 -2 7 -1 10 0"],
    g: [12, "C3 -1 6 -5 8 -8.5C5 -11 1.5 -8 1.5 -4C1.5 1 6.5 1 8 -8.5C8.5 2 7 10 3 9.5C1 8 7 3 12 0"], h: [13, "C3 -5 4.5 -14 5 -22L4 0C5 -7 10 -11.5 10 -5C10 -2 10 0 13 0"],
    i: [7, "C2 -3 3.2 -6 3.5 -9C3 -4 3.2 0 7 0M4.4 -14L4.9 -14.4"], j: [9, "C2 -3 4 -6 5 -9C5.5 2 4 10 0.5 9.5C-1 8 4 3 9 0M6 -14L6.5 -14.4"],
    k: [12, "C3 -5 4.5 -14 5 -22L4 0C4 -5 7 -9 10 -9C9 -6 7 -5 5 -5C7.5 -4.5 8 0 12 0"], l: [8, "C3 -5 5 -14 5.5 -22C4 -8 3.5 0 8 0"],
    m: [17, "C1.5 -3 2.5 -6 3 -9L2.5 0C3.5 -7 8.5 -11.5 8.5 -5L8 0C9 -7 14 -11.5 14 -5C14 -2 14 0 17 0"], n: [12.5, "C1.5 -3 2.5 -6 3 -9L2.5 0C3.5 -7 9.5 -11.5 9.5 -5C9.5 -2 9.5 0 12.5 0"],
    o: [11, "C2 -3 4 -8 6.5 -9C1.5 -10 0.5 0 4.5 0C9.5 0 10 -8 6.5 -9C7 -6.5 9 -6 11 0"], p: [12, "C1.5 -3 3 -6 3.5 -9L2 11C2.5 2 4 -9.5 8 -9C12 -8 10 0.5 5 0C7 0.8 10 0.4 12 0"],
    q: [13, "C3 -1 6 -5 8 -8.5C5 -11 1.5 -8 1.5 -4C1.5 1 6.5 1 8 -8.5L7.5 11C8 6 10 2 13 0"], r: [10, "C1.5 -3 2.5 -6 3 -9.5C4 -8 6 -8 8 -8.5C6.5 -5 6.5 0 10 0"],
    s: [10, "C2 -3 5 -6 6.5 -9.5C6 -6 9.5 -4 7.5 -1.5C6 0.6 3 0.4 2 -1.2C4 0.5 8 0.4 10 0"], t: [9, "C2.5 -5 4 -10 4.6 -17L4.2 -11L0.5 -10.6L8.5 -11.8L4.2 -11C3.8 -5 3.5 0 9 0"],
    u: [12, "C1.5 -3 2 -6 2.5 -9C1.5 1 7 1.5 9 -9C8.5 -4 8.5 0 12 0"], v: [11, "C1.5 -3 2 -6 2.5 -9C3 -6 4 -2 5.5 0C7 -3 8 -6 8.5 -9C8.5 -6 9 -1 11 0"],
    w: [16, "C1.5 -3 2 -6 2.5 -9C1.5 1 6 1.5 7.5 -8C7 1.5 12 1.5 13 -9C13 -5 13.5 -1 16 0"], x: [11, "C1 -4 2 -8 3 -9L6 -4.5L9 -9L2.5 0L6 -4.5C7 -2 8 0 11 0"],
    y: [13, "C1.5 -3 2 -6 2.5 -9C1.5 1 7 1.5 9 -9C9.5 2 8 10 4 9.5C2 8 8 3 13 0"], z: [11, "C1 -4 2 -8 3 -9L8.5 -9L2 0C5 -1 8 0 11 0"],
  };

  // Each stroke is where it starts and its curves, in fixed positions
  function signature(text, finish) {
    const letters = text.normalize("NFD").replace(/\p{M}/gu, "").split("@")[0].slice(0, 20);
    const strokes = [];
    let x = 0, y = 0, line = null;
    // A hand is never quite even: each letter differs a little in size, tilt and height, always in the same way for the same
    // name. It starts where the last one ended, so they stay joined
    let hand = null;
    const hold = (letter, i, wide) => {
      const off = (k, size) => { const some = Math.sin(i * 7.31 + letter.codePointAt(0) * 1.73 + k * 3.17) * 43758.5453; return (some - Math.floor(some) - 0.5) * 2 * size; };
      hand = { wide, tall: 1 + off(1, 0.15), across: 1 + off(2, 0.12), tilt: off(3, 0.13), from: y, to: off(4, 1.3) };
    };
    const put = (px, py) => [x + px * hand.across - py * hand.tilt, py * hand.tall + hand.from + (hand.to - hand.from) * Math.max(0, Math.min(1, px / hand.wide))];
    const draw = (path, begin) => {
      let stroke = begin;
      for (const [, kind, numbers] of path.matchAll(/([MLC])([^MLC]*)/g)) {
        const flat = numbers.split(" ").map(Number), n = flat.flatMap((one, i) => (i % 2 ? [] : put(one, flat[i + 1])));
        if (kind === "M") { stroke = { from: n, curves: [] }; strokes.push(stroke); continue; }
        const [px, py] = stroke.curves.at(-1)?.slice(-2) ?? stroke.from;
        stroke.curves.push(kind === "C" ? n : [px + (n[0] - px) / 3, py + (n[1] - py) / 3, px + ((n[0] - px) * 2) / 3, py + ((n[1] - py) * 2) / 3, ...n]);
      }
      return stroke;
    };
    let first = true; // the first letter of a word
    [...letters].forEach((letter, i) => {
      if (!/\p{L}/u.test(letter)) { if (!first) x += 7; line = null; first = true; return; }
      const capital = first && capitals[letter.toUpperCase()];
      if (capital) { hold(letter, i, capital[0]); line = draw(capital[1]); if (letter.toUpperCase() === "P") line = null; /* joined at the foot it reads as a B */ x += capital[0] * hand.across; y = hand.to; }
      else {
        if (!line) { line = { from: [x, y], curves: [] }; strokes.push(line); }
        const [wide, path] = small[letter.toLowerCase()] ?? [9, "C2 -6 5 -6 9 0"];
        hold(letter, i, wide);
        if (draw(path, line) !== line) line = null; // the pen has lifted for a dot
        x += wide * hand.across;
        y = hand.to;
      }
      first = false;
    });
    if (finish && strokes.length && !first) {
      if (!line) { line = { from: [x, y], curves: [] }; strokes.push(line); }
      line.curves.push([x + 5, y, x + 11, y - 1, x + 18, y - 3.5]);
      x += 18;
    }
    return { strokes, wide: x, letters: letters.length };
  }

  // Points along the strokes. Worked out here, because asking the browser for every point (getPointAtLength) takes long
  // enough to hold up typing. "start" marks where the pen lands or turns a corner
  function trace(strokes, finish) {
    const dots = [];
    let at = 0;
    for (const { from, curves } of strokes) {
      let [x, y] = from, was = null;
      for (const [ax, ay, bx, by, cx, cy] of curves) {
        const long = Math.hypot(ax - x, ay - y) + Math.hypot(bx - ax, by - ay) + Math.hypot(cx - bx, cy - by), parts = Math.max(5, Math.round(long / 1.6));
        for (let k = 0; k <= parts; k++) {
          const t = k / parts, u = 1 - t;
          const dx = u * u * (ax - x) + 2 * u * t * (bx - ax) + t * t * (cx - bx), dy = u * u * (ay - y) + 2 * u * t * (by - ay) + t * t * (cy - by), size = Math.hypot(dx, dy) || 1;
          const corner = !k && (!was || (dx * was[0] + dy * was[1]) / size < 0.85);
          if (!k && !corner) continue; // the last point of the curve before
          const dot = { x: u * u * u * x + 3 * u * u * t * ax + 3 * u * t * t * bx + t * t * t * cx, y: u * u * u * y + 3 * u * u * t * ay + 3 * u * t * t * by + t * t * t * cy, nx: -dy / size, ny: dx / size, start: corner, lands: corner && !was };
          const last = dots.at(-1);
          if (!corner) at += Math.hypot(dot.x - last.x, dot.y - last.y);
          dot.at = at;
          dots.push(dot);
          if (k === parts) was = [dx / size, dy / size];
        }
        x = cx;
        y = cy;
      }
    }
    // It lands wet and full, and runs dry along each stroke and towards the end of the name
    let landed = 0;
    for (const dot of dots) {
      if (dot.start && dot.lands) landed = dot.at;
      const since = dot.at - landed;
      dot.force = (0.88 - 0.12 * dot.nx) * (finish ? Math.min(1, 0.35 + (at - dot.at) / 26) : 1);
      dot.dry = Math.min(0.72, Math.max(0, since / 300 - 0.12)) + (finish ? Math.max(0, 1 - (at - dot.at) / 34) * 0.28 : 0);
    }
    return dots;
  }

  // The brush is five hairs side by side. Wet, they run together into one stroke; dry, each thins out on its own and the
  // paper shows between them. Points without "dry" make one plain stroke
  const HAIRS = [-0.8, -0.4, 0, 0.4, 0.8];
  const thinning = (hair, at) => 0.5 + 0.32 * Math.sin(at * 0.19 + hair * 2.7) + 0.18 * Math.sin(at * 0.53 + hair * 4.9);
  function ribbon(points, { upTo = Infinity, thin = 0.45, thick = 1.35 } = {}) {
    let d = "", piece = [];
    const long = points.findIndex((point) => point.at > upTo), seen = long < 0 ? points : points.slice(0, long);
    const strip = (middle, half) => {
      const left = [], right = [];
      piece.forEach((point, i) => {
        const full = thin + thick * point.force, m = middle * full, h = half(point, full, i);
        left.push(`${(point.x + point.nx * (m + h)).toFixed(2)} ${(point.y + point.ny * (m + h)).toFixed(2)}`);
        right.push(`${(point.x + point.nx * (m - h)).toFixed(2)} ${(point.y + point.ny * (m - h)).toFixed(2)}`);
      });
      d += `M${left.join("L")}L${right.reverse().join("L")}Z`;
    };
    const close = () => {
      if (piece.length > 1) {
        if (piece[0].dry === undefined) strip(0, (_, full) => full);
        else if (piece.every((point) => point.dry < 0.04)) strip(0, (_, full) => full);
        else HAIRS.forEach((hair, h) => strip(hair, (point, full) => full * Math.max(0.03, 0.27 - 0.27 * Math.min(1, point.dry * 1.5) * thinning(h, point.at))));
      }
      piece = [];
    };
    // Where the brush lands and where it turns there is ink enough to fill the corner. It turns the same way round as the rest
    const blot = ({ x, y, force, dry = 0 }, more) => { const r = ((thin + thick * force) * (more - dry * 0.25)).toFixed(2); d += `M${(x - r).toFixed(2)} ${y.toFixed(2)}a${r} ${r} 0 1 0 ${(2 * r).toFixed(2)} 0a${r} ${r} 0 1 0 ${(-2 * r).toFixed(2)} 0Z`; };
    for (const point of seen) {
      if (point.start) { if (piece.length && point.lands && piece.at(-1).dry < 0.3) blot(piece.at(-1), 0.95); close(); blot(point, point.lands ? 1.08 : 1); }
      piece.push(point);
    }
    if (piece.length && piece[0].dry !== undefined && piece.at(-1).dry < 0.3) blot(piece.at(-1), 0.95);
    close();
    return d;
  }

  const LEAN = "rotate(-4) skewX(-9)";
  // Our pen knows the Latin alphabet, with or without accents. Any other name is written in the device's own brush font
  const canWrite = (text) => [...text.normalize("NFD")].every((one) => !/\p{L}/u.test(one) || /[a-z]/i.test(one));
  let ruler = null;
  function brushWide(text) {
    ruler ??= document.createElement("canvas").getContext("2d");
    ruler.font = `26px ${getComputedStyle(document.documentElement).getPropertyValue("--font-brush")}`;
    return ruler.measureText(text).width;
  }
  function nameInk(text) {
    if (!canWrite(text)) {
      const wide = brushWide(text), svg = new DOMParser().parseFromString('<svg xmlns="http://www.w3.org/2000/svg" class="ink-name" aria-hidden="true"><text transform="rotate(-4)" font-family="KaiTi, STKaiti, serif" font-size="26"/></svg>', "image/svg+xml").documentElement;
      svg.setAttribute("viewBox", `-2 ${(-24 - wide * 0.07).toFixed(1)} ${(wide + 4).toFixed(1)} ${(32 + wide * 0.07).toFixed(1)}`);
      svg.firstChild.textContent = text;
      return svg.outerHTML;
    }
    const points = trace(signature(text, true).strokes, true), turn = (-4 * Math.PI) / 180, slant = Math.tan((-9 * Math.PI) / 180);
    const xs = [], ys = [];
    for (const { x, y } of points) { const across = x + slant * y; xs.push(across * Math.cos(turn) - y * Math.sin(turn)); ys.push(across * Math.sin(turn) + y * Math.cos(turn)); }
    const left = Math.min(...xs) - 2, top = Math.min(...ys) - 2;
    return `<svg class="ink-name" viewBox="${[left, top, Math.max(...xs) + 2 - left, Math.max(...ys) + 2 - top].map((n) => n.toFixed(1)).join(" ")}" aria-hidden="true"><g transform="${LEAN}"><path d="${ribbon(points, { thin: 0.2, thick: 0.9 })}"/></g></svg>`;
  }

  window.pressurePen = { signature, trace, ribbon, nameInk, canWrite, brushWide, LEAN };
})();
