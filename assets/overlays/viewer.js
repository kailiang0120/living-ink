// Photo and file viewer: a small picture spreads open like a drop of ink. People can circle what is wrong on it, with a pen. Load after icons.js and fields.js.
//   <ul class="shots" data-mark aria-label="Photos of the damage">
//     <li><a href="sander.jpg" data-id="7" data-note="Farid Hassan, 21 Dec"><img src="sander-small.jpg" alt="Belt sander from the side"></a></li>
//     <li><a href="receipt.pdf" data-id="8">Receipt from the shop.pdf</a></li>
//   </ul>
//   A link with a picture opens here. One without shows as a file, with buttons to open and download it. Without this script they are plain links.
//   data-name          the name in the viewer, instead of the alt text
//   data-marks='[{ "points": [[0.4, 0.2], …], "note": "The cord is loose." }]'     marks already on it, in shares of its width and height
//   data-mark on the list lets people add marks. Your code saves them:
//     list.addEventListener("mark", (event) => { …event.detail.id, .points, .note… })     then
//       event.detail.saved()            the ink dries
//       event.detail.failed("words")    the mark and its words stay, and people can try again
// Wheel, two fingers, a double click, or + and - make it larger. Arrow keys go to the next one, or move a larger picture.
(() => {
  const NS = "http://www.w3.org/2000/svg", MOST = 6;
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const ease = "cubic-bezier(0.2, 0.8, 0.2, 1)";
  const icon = (name) => `<svg class="glyph" aria-hidden="true"><use href="#icon-${name}"/></svg>`;
  const make = (tag, className = "", text = "") => { const one = document.createElement(tag); if (className) one.className = className; one.textContent = text; return one; };
  const between = (low, n, high) => Math.max(low, Math.min(high, n));

  // The stroke of a pen going round something: thinner where the hand was quick
  function ring(dots, wide, high, thick) {
    let line = dots.map(([x, y]) => [x * wide, y * high]);
    for (let turn = 0; turn < 2; turn++) line = line.map(([x, y], i) => { const a = line[i - 1] ?? [x, y], b = line[i + 1] ?? [x, y]; return [(a[0] + 2 * x + b[0]) / 4, (a[1] + 2 * y + b[1]) / 4]; });
    if (line.length < 2) { const [[x, y]] = line, r = thick * 0.8; return `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`; }
    const steps = line.map(([x, y], i) => { const [a, b] = line[i + 1] ? [line[i], line[i + 1]] : [line[i - 1], line[i]]; return Math.hypot(b[0] - a[0], b[1] - a[1]); }), usual = steps.reduce((sum, n) => sum + n, 0) / steps.length || 1;
    let w = thick * 0.5;
    const left = [], right = [];
    line.forEach(([x, y], i) => {
      const a = line[i - 1] ?? line[i], b = line[i + 1] ?? line[i], long = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      w += (thick * between(0.55, 1.25 - 0.3 * (steps[i] / usual), 1.1) - w) * 0.35;
      const tip = i > line.length - 4 ? 0.35 + 0.2 * (line.length - 1 - i) : 1, nx = ((a[1] - b[1]) / long) * w * tip * 0.5, ny = ((b[0] - a[0]) / long) * w * tip * 0.5;
      left.push([x + nx, y + ny]);
      right.unshift([x - nx, y - ny]);
    });
    const through = (side) => side.slice(1).map(([x, y], i) => { const [a, b] = side[i]; return `Q${a.toFixed(1)} ${b.toFixed(1)} ${((a + x) / 2).toFixed(1)} ${((b + y) / 2).toFixed(1)}`; }).join("") + `L${side.at(-1).map((n) => n.toFixed(1)).join(" ")}`;
    return `M${left[0].map((n) => n.toFixed(1)).join(" ")}${through(left)}L${right[0].map((n) => n.toFixed(1)).join(" ")}${through(right)}Z`;
  }

  /* ---------- The viewer itself, made once ---------- */

  const box = make("dialog", "viewer");
  box.setAttribute("aria-labelledby", "viewer-name");
  box.innerHTML = `<div class="viewer-paper"></div>
    <div class="viewer-bar"><div class="viewer-title"><strong id="viewer-name"></strong><span class="viewer-count" role="status"></span></div>
      <div class="viewer-tools"><button class="button light" type="button" data-do="mark" aria-pressed="false">${icon("encircle")}Mark</button><button class="button light icon" type="button" data-do="out" aria-label="Smaller">${icon("zoom-out")}</button><button class="button light icon" type="button" data-do="in" aria-label="Larger">${icon("zoom-in")}</button><a class="button light icon" data-do="download" download aria-label="Download">${icon("download")}</a><button class="button light icon" type="button" data-do="close" aria-label="Close">${icon("close")}</button></div></div>
    <div class="viewer-stage"><div class="viewer-sheet"><img alt="" draggable="false"><svg class="viewer-marks" aria-hidden="true"></svg></div><div class="viewer-file"></div>
      <button class="button light icon" type="button" data-do="back" aria-label="Previous">${icon("chevron-left")}</button><button class="button light icon" type="button" data-do="next" aria-label="Next">${icon("chevron-right")}</button></div>
    <div class="viewer-foot"><p class="viewer-note"></p><ol class="viewer-list"></ol>
      <form class="viewer-form" novalidate hidden><div class="field"><label for="viewer-words">What is wrong here?</label><input class="input" id="viewer-words" autocomplete="off" maxlength="200" aria-describedby="viewer-hint"><span class="hint" id="viewer-hint">Draw a ring around it on the picture, or only describe it.</span></div><div class="actions"><button class="button light" type="button" data-do="cancel">Cancel</button><button class="button" type="submit">Save</button></div></form></div>`;
  document.body.append(box);
  const [paper, title, count, stage, sheet, img, marks, file, note, list, form] = [".viewer-paper", "#viewer-name", ".viewer-count", ".viewer-stage", ".viewer-sheet", "img", ".viewer-marks", ".viewer-file", ".viewer-note", ".viewer-list", ".viewer-form"].map((part) => box.querySelector(part));
  const tool = (name) => box.querySelector(`[data-do="${name}"]`), words = form.querySelector("input"), send = form.querySelector("[type=submit]");

  let group = null, links = [], at = 0, base = { w: 0, h: 0 }, zoom = 1, x = 0, y = 0;
  let marking = false, wet = null, turn = 0, busy = false, shutting = false;
  const link = () => links[at], isPicture = (one) => Boolean(one.querySelector("img"));
  const nameOf = (one) => one.dataset.name ?? one.querySelector("img")?.alt ?? one.textContent.trim();
  const marksOf = (one) => { if (!one.viewerMarks) try { one.viewerMarks = JSON.parse(one.dataset.marks ?? "[]"); } catch { one.viewerMarks = []; } return one.viewerMarks; };

  /* ---------- Size and place ---------- */

  function fit() {
    if (!img.naturalWidth && !img.width) return;
    const wide = img.naturalWidth || 800, high = img.naturalHeight || 600, room = Math.min((stage.clientWidth - 2 * parseFloat(getComputedStyle(stage).getPropertyValue("--edge"))) / wide, stage.clientHeight / high, 2);
    base = { w: Math.max(1, wide * room), h: Math.max(1, high * room) };
    Object.assign(sheet.style, { width: `${base.w}px`, height: `${base.h}px` });
    place(false);
    drawMarks();
  }
  function place(smooth = true) {
    const far = (size, room) => Math.max(0, (size * zoom - room) / 2);
    x = between(-far(base.w, stage.clientWidth), x, far(base.w, stage.clientWidth));
    y = between(-far(base.h, stage.clientHeight), y, far(base.h, stage.clientHeight));
    sheet.style.transition = smooth && !calm.matches ? "" : "none";
    sheet.style.transform = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) scale(${zoom.toFixed(4)})`;
    box.toggleAttribute("data-large", zoom > 1.001);
    tool("in").setAttribute("aria-disabled", String(zoom >= MOST));
    tool("out").setAttribute("aria-disabled", String(zoom <= 1.001));
  }
  // Around a point on the screen, which stays where it is
  function scale(to, px, py, smooth) {
    const room = stage.getBoundingClientRect(), dx = (px ?? room.left + room.width / 2) - room.left - room.width / 2, dy = (py ?? room.top + room.height / 2) - room.top - room.height / 2, next = between(1, to, MOST);
    x = dx - ((dx - x) * next) / zoom;
    y = dy - ((dy - y) * next) / zoom;
    zoom = next;
    place(smooth);
  }

  /* ---------- Marks ---------- */

  const path = (className) => { const one = document.createElementNS(NS, "path"); one.setAttribute("class", className); return one; };
  function drawMarks(fresh) {
    marks.setAttribute("viewBox", `0 0 ${base.w} ${base.h}`);
    marks.replaceChildren();
    const all = isPicture(link()) ? marksOf(link()) : [];
    [...all, ...(wet?.points.length ? [wet] : [])].forEach((one, i) => {
      if (!one.points?.length) return;
      const shape = ring(one.points, base.w, base.h, 6), ink = document.createElementNS(NS, "g");
      ink.toggleAttribute("data-wet", one === wet);
      for (const layer of ["under", "ink"]) { const part = path(layer); part.setAttribute("d", shape); ink.append(part); }
      if (one !== wet) {
        // Its number sits on the ring, at the top right, inside the picture
        const corner = one.points.reduce((best, dot) => (dot[0] * base.w - dot[1] * base.h > best[0] * base.w - best[1] * base.h ? dot : best)), px = between(12, corner[0] * base.w, base.w - 12), py = between(12, corner[1] * base.h, base.h - 12), tag = document.createElementNS(NS, "g");
        tag.setAttribute("transform", `translate(${px} ${py})`);
        tag.innerHTML = `<circle r="10"/><text text-anchor="middle" y="4.5">${i + 1}</text>`;
        ink.append(tag);
      }
      if (fresh === one && !calm.matches) ink.animate([{ opacity: 0.55 }, { opacity: 1 }], { duration: 900 });
      ink.dataset.n = i;
      marks.append(ink);
    });
    list.replaceChildren(...all.map((one, i) => { const item = make("li", "", one.note || "Marked, with no words."); item.dataset.n = i; return item; }));
    list.hidden = !all.length;
  }
  list.addEventListener("pointerover", (event) => { const n = event.target.closest("li")?.dataset.n; marks.toggleAttribute("data-one", n !== undefined); for (const one of marks.children) one.toggleAttribute("data-near", one.dataset.n === n); });
  list.addEventListener("pointerleave", () => marks.removeAttribute("data-one"));

  function mark(on) {
    marking = on;
    if (!on) { wet = null; words.value = ""; window.fieldError?.(words, ""); }
    form.hidden = !on;
    box.toggleAttribute("data-marking", on);
    tool("mark").setAttribute("aria-pressed", String(on));
    fit();
  }
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (busy) return;
    const text = words.value.trim(), one = { points: wet?.points ?? [], note: text }, owner = link(), from = group;
    if (!text && !one.points.length) { window.fieldError?.(words, "Draw a ring or say what is wrong."); return words.focus(); }
    window.fieldError?.(words, "");
    busy = true;
    send.setAttribute("aria-busy", "true");
    box.toggleAttribute("data-saving", true);
    const mine = ++turn, end = () => { if (mine !== turn) return false; turn++; busy = false; send.removeAttribute("aria-busy"); box.removeAttribute("data-saving"); return true; };
    from.dispatchEvent(new CustomEvent("mark", { detail: { id: owner.dataset.id, ...one,
      saved: () => { if (!end()) return; marksOf(owner).push(one); dress(owner); if (link() === owner && box.open) { mark(false); drawMarks(one); tool("mark").focus({ preventScroll: true }); count.textContent = "Mark saved."; } },
      failed: (message = "Not saved. Check your connection.") => { if (!end()) return; if (box.open) { window.fieldError?.(words, message); words.focus(); } } } }));
  });
  words.addEventListener("input", () => window.fieldError?.(words, ""));

  /* ---------- Showing one ---------- */

  function show(n, way = 0) {
    at = (n + links.length) % links.length;
    const one = link(), picture = isPicture(one);
    zoom = 1;
    x = y = 0;
    if (marking) mark(false);
    title.textContent = nameOf(one);
    count.textContent = links.length > 1 ? `${at + 1} of ${links.length}` : "";
    note.textContent = one.dataset.note ?? "";
    note.hidden = !note.textContent;
    tool("back").hidden = tool("next").hidden = links.length < 2;
    tool("mark").hidden = !picture || !group.hasAttribute("data-mark");
    tool("in").hidden = tool("out").hidden = sheet.hidden = !picture;
    file.hidden = picture;
    Object.assign(tool("download"), { href: one.href });
    file.replaceChildren();
    if (picture) {
      const small = one.querySelector("img");
      img.alt = small.alt;
      // The small picture stands in until the large one has arrived
      img.src = small.currentSrc || small.src;
      const large = new Image();
      large.onload = () => { if (link() !== one) return; img.src = large.src; img.decode?.().then(fit, fit); };
      large.onerror = () => { if (link() === one && box.open) say("This picture did not load.", "Try again", () => show(at)); };
      large.src = one.href;
      if (img.complete) fit(); else img.onload = fit;
    } else {
      const open = make("a", "button", "Open in a new tab");
      Object.assign(open, { href: one.href, target: "_blank", rel: "noopener" });
      file.innerHTML = icon("file");
      file.append(make("p", "", "This file cannot be shown here."), open);
    }
    drawMarks();
    if (way && !calm.matches) (picture ? sheet : file).animate([{ opacity: 0, translate: `${way * 48}px 0` }, { opacity: 1, translate: "0 0" }], { duration: 280, easing: ease });
  }
  function say(text, action, then) {
    sheet.hidden = true;
    file.hidden = false;
    const again = make("button", "button secondary", action);
    again.type = "button";
    again.addEventListener("click", then);
    file.replaceChildren(make("p", "", text), again);
  }

  /* ---------- Opening and closing: the paper spreads like a drop ---------- */

  let frame = 0;
  function spread(from, opening, done) {
    cancelAnimationFrame(frame);
    const cx = from.left + from.width / 2, cy = from.top + from.height / 2, small = Math.min(from.width, from.height) / 2, large = Math.hypot(Math.max(cx, innerWidth - cx), Math.max(cy, innerHeight - cy)) * 1.12, long = opening ? 520 : 340;
    let begin = 0;
    const tick = (time) => {
      begin ||= time;
      const past = Math.min(1, (time - begin) / long), far = opening ? 1 - (1 - past) ** 2.6 : (1 - past) ** 2, r = small * (opening ? 1 : past < 1 ? 1 : 0) + (large - small) * far;
      // Its edge runs ahead in some places and lags in others, and settles as it fills the page
      const dots = Array.from({ length: 14 }, (_, i) => { const turned = (i / 14) * Math.PI * 2, wave = 1 + (Math.sin(i * 2.4 + 1) * 0.09 + Math.sin(i * 4.1) * 0.05) * Math.sin(Math.PI * Math.min(1, far * 1.1 + 0.12)); return [cx + Math.cos(turned) * r * wave, cy + Math.sin(turned) * r * wave]; });
      const middle = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], first = middle(dots.at(-1), dots[0]);
      paper.style.clipPath = `path("M${first.map((v) => v.toFixed(1)).join(" ")}${dots.map((dot, i) => `Q${dot.map((v) => v.toFixed(1)).join(" ")} ${middle(dot, dots[(i + 1) % 14]).map((v) => v.toFixed(1)).join(" ")}`).join("")}Z")`;
      if (past < 1) frame = requestAnimationFrame(tick); else { if (opening) paper.style.clipPath = ""; done?.(); }
    };
    paper.style.clipPath = opening ? `circle(${small}px at ${cx}px ${cy}px)` : "";
    frame = requestAnimationFrame(tick);
  }
  const seen = (rect) => rect.width && rect.bottom > 0 && rect.top < innerHeight && rect.right > 0 && rect.left < innerWidth;
  // From the small picture's place to its own. The small one is cropped, so this one starts cropped the same way
  function fly(small, opening) {
    const from = small.getBoundingClientRect(), to = sheet.getBoundingClientRect();
    if (!to.width) return;
    const size = Math.max(from.width / to.width, from.height / to.height), cutX = ((1 - from.width / size / to.width) / 2) * 100, cutY = ((1 - from.height / size / to.height) / 2) * 100;
    const there = { translate: `${from.left + from.width / 2 - to.left - to.width / 2}px ${from.top + from.height / 2 - to.top - to.height / 2}px`, scale: String(size), clipPath: `inset(${cutY}% ${cutX}% round ${8 / size}px)` }, here = { translate: "0 0", scale: "1", clipPath: "inset(0% 0% round 8px)" };
    return sheet.animate(opening ? [there, here] : [here, there], { duration: opening ? 460 : 320, easing: opening ? ease : "cubic-bezier(0.4, 0, 0.2, 1)", fill: opening ? "none" : "forwards" });
  }
  function open(one) {
    if (box.open) return;
    group = one.closest(".shots, .figure-gallery") ?? one.closest("figure") ?? one.parentElement;
    links = [...group.querySelectorAll("a[href]")];
    box.showModal();
    document.documentElement.toggleAttribute("data-viewing", true);
    show(links.indexOf(one));
    tool("close").focus({ preventScroll: true });
    if (calm.matches) return;
    box.toggleAttribute("data-moving", true);
    spread(one.getBoundingClientRect(), true, () => box.removeAttribute("data-moving"));
    const start = () => { fit(); fly(one, true); };
    if (isPicture(one)) { if (img.complete) start(); else img.onload = start; }
  }
  function close() {
    if (!box.open || shutting) return;
    const one = link();
    if (marking) mark(false);
    turn++; // an answer that comes later has nowhere to go
    busy = false;
    send.removeAttribute("aria-busy");
    box.removeAttribute("data-saving");
    const end = () => { box.close(); shutting = false; sheet.getAnimations().forEach((move) => move.cancel()); box.removeAttribute("data-moving"); paper.style.clipPath = ""; document.documentElement.removeAttribute("data-viewing"); one.focus({ preventScroll: true }); };
    one.scrollIntoView({ block: "nearest", behavior: "instant" });
    const rect = one.getBoundingClientRect();
    if (calm.matches || !seen(rect)) return end();
    shutting = true;
    zoom = 1;
    x = y = 0;
    place(false);
    box.toggleAttribute("data-moving", true);
    if (isPicture(one)) fly(one, false);
    spread(rect, false, end);
  }

  /* ---------- Hands ---------- */

  const hands = new Map();
  let pinch = null, swipe = null;
  const spot = (event) => { const rect = sheet.getBoundingClientRect(); return [between(0, (event.clientX - rect.left) / rect.width, 1), between(0, (event.clientY - rect.top) / rect.height, 1)].map((n) => Math.round(n * 1e4) / 1e4); };
  stage.addEventListener("pointerdown", (event) => {
    if (event.button || sheet.hidden || shutting || event.target.closest("button, a")) return;
    event.preventDefault();
    stage.setPointerCapture(event.pointerId);
    hands.set(event.pointerId, [event.clientX, event.clientY]);
    if (hands.size === 2) {
      const [a, b] = [...hands.values()];
      pinch = { far: Math.hypot(a[0] - b[0], a[1] - b[1]), zoom, mid: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] };
      if (marking && wet && wet.points.length < 6) { wet = null; drawMarks(); } // the first finger of two is not a drawing
      swipe = null;
    } else if (marking) { if (!busy) { wet = { points: [spot(event)] }; window.fieldError?.(words, ""); drawMarks(); } }
    else swipe = { x: event.clientX, y: event.clientY, touch: event.pointerType === "touch" };
  });
  stage.addEventListener("pointermove", (event) => {
    const was = hands.get(event.pointerId);
    if (!was) return;
    hands.set(event.pointerId, [event.clientX, event.clientY]);
    if (pinch && hands.size === 2) {
      const [a, b] = [...hands.values()], mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      x += mid[0] - pinch.mid[0];
      y += mid[1] - pinch.mid[1];
      pinch.mid = mid;
      scale((pinch.zoom * Math.hypot(a[0] - b[0], a[1] - b[1])) / (pinch.far || 1), mid[0], mid[1], false);
    } else if (marking && wet && !busy) {
      for (const part of event.getCoalescedEvents?.().length ? event.getCoalescedEvents() : [event]) {
        const dot = spot(part), last = wet.points.at(-1);
        if (Math.hypot((dot[0] - last[0]) * base.w, (dot[1] - last[1]) * base.h) > 3 && wet.points.length < 600) wet.points.push(dot);
      }
      drawMarks();
    } else if (swipe && zoom > 1.001) { x += event.clientX - was[0]; y += event.clientY - was[1]; place(false); }
    else if (swipe?.touch && links.length > 1) { sheet.style.transition = "none"; sheet.style.transform = `translate(${event.clientX - swipe.x}px, 0)`; }
  });
  const lift = (event) => {
    if (!hands.delete(event.pointerId)) return;
    if (pinch) { if (!hands.size) pinch = null; swipe = null; return; }
    if (marking && wet) { if (event.type === "pointerup") words.focus({ preventScroll: true }); return; }
    if (swipe?.touch && zoom <= 1.001 && links.length > 1) { const far = event.clientX - swipe.x; if (event.type === "pointerup" && Math.abs(far) > 56) show(at + (far < 0 ? 1 : -1), far < 0 ? 1 : -1); else place(); }
    swipe = null;
  };
  stage.addEventListener("pointerup", lift);
  stage.addEventListener("pointercancel", lift);
  stage.addEventListener("dblclick", (event) => { if (!marking && !sheet.hidden && !event.target.closest("button, a")) scale(zoom > 1.001 ? 1 : 2.5, event.clientX, event.clientY, true); });
  stage.addEventListener("wheel", (event) => { event.preventDefault(); if (!sheet.hidden) scale(zoom * Math.exp(-event.deltaY * (event.deltaMode ? 0.05 : 0.0022)), event.clientX, event.clientY, false); }, { passive: false });

  /* ---------- Buttons and keys ---------- */

  const acts = {
    close, next: () => show(at + 1, 1), back: () => show(at - 1, -1), in: () => scale(zoom * 1.6), out: () => scale(zoom / 1.6),
    mark: () => { if (busy) return; mark(!marking); if (marking && matchMedia("(hover: hover)").matches) words.focus({ preventScroll: true }); }, cancel: () => { if (busy) return; mark(false); drawMarks(); tool("mark").focus({ preventScroll: true }); },
  };
  box.addEventListener("click", (event) => { const button = event.target.closest("[data-do]"); if (button && button.getAttribute("aria-disabled") !== "true") acts[button.dataset.do]?.(); });
  box.addEventListener("cancel", (event) => { if (event.target !== box) return; event.preventDefault(); if (marking) acts.cancel(); else close(); });
  box.addEventListener("keydown", (event) => {
    if (event.target.matches("input") || event.ctrlKey || event.metaKey || event.altKey) return;
    const large = zoom > 1.001, step = 80;
    const act = { "+": acts.in, "=": acts.in, "-": acts.out, 0: () => scale(1), PageDown: links.length > 1 && acts.next, PageUp: links.length > 1 && acts.back,
      ArrowRight: large ? () => { x -= step; place(); } : links.length > 1 && !marking && acts.next, ArrowLeft: large ? () => { x += step; place(); } : links.length > 1 && !marking && acts.back,
      ArrowDown: large && (() => { y -= step; place(); }), ArrowUp: large && (() => { y += step; place(); }) }[event.key];
    if (!act) return;
    event.preventDefault();
    act();
  });
  new ResizeObserver(() => { if (box.open && !sheet.hidden && !shutting) fit(); }).observe(stage);

  /* ---------- The small pictures ---------- */

  function dress(one) {
    const n = marksOf(one).length;
    let tag = one.querySelector(".shot-marks");
    if (!n) return tag?.remove();
    if (!tag) one.append(tag = make("span", "shot-marks"));
    tag.innerHTML = `<span aria-hidden="true">${n}</span><span class="visually-hidden">, ${n} ${n === 1 ? "mark" : "marks"}</span>`;
  }
  window.inkReady(".shots a[href]", (one) => {
    if (!isPicture(one)) { one.classList.add("shot-file"); const text = make("span", "", one.textContent.trim()); one.innerHTML = icon("file"); one.append(text); }
    dress(one);
  });
  document.addEventListener("click", (event) => {
    const one = event.target.closest?.(".shots a[href], .figure-frame a[href]");
    if (!one || event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return; // those open a tab, as for any link
    event.preventDefault();
    open(one);
  });
})();
