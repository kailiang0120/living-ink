// Avatar: a pen writes the initials. Load after ready.js and pressure.js.
//   <span class="avatar" role="img" aria-label="Priya Raman">PR</span>       write the initials as you always would
// The typed letters stay in the page, for screen readers, for copying, and for a page without this script. A photo still
// covers them. Our pen knows A to Z: other letters and numbers, such as 美 or +3, stay typed.
(() => {
  // Neat capitals, 24 high, standing on y 0: how wide, then its strokes. A signature may be hard to read, but this may not
  const letters = {
    A: [19, "M1 0C4 -8 7 -17 9.5 -24C12 -17 15 -8 18 0M4.5 -8C8 -8.6 12 -8.6 15 -8.2"],
    B: [15, "M2 -23.5C2.1 -15 1.8 -8 2 0M2 -23.5C12 -25 14 -13.5 3 -12.8C16 -13.5 15.5 1 2 0"],
    C: [17, "M16 -20C12 -25.5 1.5 -25 1.5 -12C1.5 1.5 12 1.5 16.5 -4"],
    D: [18, "M2 -23.5C2.1 -15 1.8 -8 2 0M2 -23.5C21 -25 21 1 2 0"],
    E: [15, "M14 -23.5C10 -24 6 -23.8 2.5 -23.5C2.2 -15 2.2 -8 2.5 0C6 0.3 10 0.2 14.5 -0.3M2.5 -12.3C6 -12.6 9 -12.6 12.5 -12.3"],
    F: [15, "M14.5 -23.5C10 -24 6 -23.8 2.5 -23.5C2.2 -15 2.2 -8 2.3 0M2.5 -12.3C6 -12.6 9 -12.6 12 -12.3"],
    G: [18, "M16.5 -20C12 -25.5 1.5 -25 1.5 -12C1.5 2 16 2 17 -6C17.2 -8 17 -9.5 17 -10.5C14.5 -10.7 12 -10.6 10 -10.4"],
    H: [18, "M2 -24C2.2 -16 2 -8 2 0M16 -24C16.2 -16 16 -8 16.2 0M2 -12C7 -12.6 11 -12.5 16 -12.2"],
    I: [4, "M2 -24C2.2 -16 2 -8 2.1 0"],
    J: [14, "M12 -24C12.2 -16 12.4 -10 12 -5C11.2 1.8 2 2 1 -5"],
    K: [17, "M2 -24C2.2 -16 2 -8 2 0M14.5 -24C11 -19 7 -14.5 2.2 -10.5M6 -13.8C9 -9 12 -4.5 16 0"],
    L: [14, "M2.5 -24C2.3 -16 2.2 -8 2.4 0C6 0.3 10 0.2 14 -0.3"],
    M: [23, "M1.5 0C2.2 -8 3 -16 3.8 -24C6.5 -17 9 -11 11.5 -5.5C14 -11 16.5 -17 19.2 -24C20 -16 20.8 -8 21.5 0"],
    N: [19, "M2 0C2.1 -8 2 -16 2.2 -24C7 -16 12 -8 16.5 0C16.6 -8 16.5 -16 16.7 -24"],
    O: [20, "M11 -24C-2 -24 -2 0.3 10 0.3C22.5 0.3 22 -24.6 9 -23.8"],
    P: [15, "M2 -23.5C2.1 -15 1.8 -8 2 0M2 -23.5C17 -25.5 17 -10 2.2 -10.8"],
    Q: [21, "M11 -24C-2 -24 -2 0.3 10 0.3C22.5 0.3 22 -24.6 9 -23.8M12.5 -6C15 -3.5 17 -1 19.5 1.5"],
    R: [17, "M2 -23.5C2.1 -15 1.8 -8 2 0M2 -23.5C16 -25.5 16 -11 2.2 -11.8C7 -11.8 11 -5 16 0"],
    S: [16, "M14.5 -20.5C11 -25.5 1.5 -25 2 -18C2.5 -11.5 15 -13.5 15 -6C15 2 3.5 1.5 1.2 -4"],
    T: [19, "M1 -23.5C7 -24.2 12 -24 18 -23.6M9.5 -23.8C9.6 -16 9.4 -8 9.5 0"],
    U: [18, "M2 -24C2 -17 1.6 -11 2.2 -7C3.5 2.2 15 2.2 16 -7C16.4 -12 16 -18 16.2 -24"],
    V: [18, "M1 -24C4 -16 6.5 -8 9.2 0C12 -8 14.5 -16 17.5 -24"],
    W: [26, "M1 -24C3 -16 5 -8 7 0C9 -6.5 11 -13 13 -19C15 -13 17 -6.5 19 0C21 -8 23 -16 25 -24"],
    X: [18, "M2 -24C7 -16 12 -8 17 0M16.5 -24C11.5 -16 6.5 -8 1.5 0"],
    Y: [18, "M1.5 -24C4 -19.5 6.5 -15.5 9.2 -12M17 -24C14 -19 11 -14 9.2 -12C9.1 -8 9.2 -4 9.2 0"],
    Z: [18, "M2 -23.5C7 -24 12 -23.8 16.5 -23.5C11.5 -16 6.5 -8 1.5 0C7 0.3 12 0.2 17 -0.3"],
  };
  const drawn = new Map(); // a list of a hundred people has far fewer different initials

  function write(text) {
    if (drawn.has(text)) return drawn.get(text);
    const { trace, ribbon } = window.pressurePen, some = (n) => { const x = Math.sin(n * 12.9898) * 43758.5453; return x - Math.floor(x) - 0.5; };
    const seed = [...text].reduce((sum, one) => sum * 31 + one.charCodeAt(0), 7) % 997;
    let x = 0, d = "";
    [...text].forEach((letter, i) => {
      const [wide, path] = letters[letter], lift = some(seed + i) * 1.6; // never quite on the line, always the same for the same letters
      const strokes = path.split("M").slice(1).map((one) => {
        const [from, ...curves] = one.split("C").map((part) => part.trim().split(/\s+/).map(Number));
        const place = (dots) => dots.map((n, k) => (k % 2 ? n + lift : n + x));
        return { from: place(from), curves: curves.map(place) };
      });
      const points = trace(strokes);
      for (const point of points) delete point.dry; // a fresh pen: no hairs, so it can be read when small
      d += ribbon(points, { thin: 0.65, thick: 0.8 });
      x += wide + 3.5;
    });
    const wide = x - 3.5, svg = `<svg class="avatar-ink" viewBox="-2 -27 ${wide + 6} 30" aria-hidden="true"><path transform="rotate(${(some(seed) * 5 - 2).toFixed(1)} ${wide / 2} -12) skewX(-7)" d="${d}"/></svg>`;
    drawn.set(text, svg);
    return svg;
  }

  window.inkReady(".avatar", (avatar) => {
    const update = () => {
      const typed = [...avatar.childNodes].filter((one) => one.nodeType === 3).map((one) => one.data).join("").trim(), text = typed.normalize("NFD").replace(/\p{M}/gu, "").toUpperCase();
      const can = /^[A-Z]{1,3}$/.test(text), old = avatar.querySelector(":scope > .avatar-ink");
      if ((can ? text : "") === (avatar.dataset.written ?? "") && Boolean(old) === can) return;
      old?.remove();
      if (!can) return avatar.removeAttribute("data-written");
      avatar.dataset.written = text;
      avatar.insertAdjacentHTML("afterbegin", write(text));
    };
    update();
    new MutationObserver(update).observe(avatar, { childList: true, characterData: true, subtree: true });
  });
})();
