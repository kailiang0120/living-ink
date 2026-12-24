// Sound and video player: a recording is a thin line that ink runs along, a video wears a quiet bar. Load after ready.js, icons.js and loaders.js.
//   <figure class="player">
//     <audio controls preload="none" src="call.mp3" data-peaks="[4, 38, 71, …]"></audio>
//     <figcaption>Call with the supplier, 18 Dec 2026</figcaption>
//   </figure>
//   <figure class="player">
//     <video controls playsinline width="640" height="360" poster="sander.jpg" src="sander.mp4">
//       <track kind="captions" src="sander.vtt" srclang="en" label="English" default></video>
//   </figure>
//   data-peaks   how loud it is along the way, numbers 0 to 100. Without it the line is measured from the file, when
//                the file can be fetched and is under 10 MB. Otherwise it stays calm
//   Keys: Space or K plays, M sound, C captions, F full screen, arrows go 5 seconds, with Shift 15.
// The script takes the browser's controls away and draws these. Without it the browser's own stay.
(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const SPEEDS = [1, 1.25, 1.5, 2], EDGE = 7, STEP = 5, BIG = 10e6;
  const make = (tag, className = "", text = "") => { const one = document.createElement(tag); if (className) one.className = className; if (text) one.textContent = text; return one; };
  const between = (low, n, high) => Math.max(low, Math.min(high, n));
  const probe = document.createElement("video");
  probe.volume = 0.5;
  const ownVolume = probe.volume === 0.5; // on an iPhone only its buttons change it

  // Icons whose two states are the same strokes moved, so one turns into the other
  const SHAPES = {
    play: [[[[6, 16.5], [6, 10], [6, 3.5]], [[8.2, 4.9], [16.5, 10], [6, 16.5]]], [[[7, 16], [7, 10], [7, 4]], [[13, 4], [13, 10], [13, 16]]]],
    full: [[[[12, 3], [17, 3], [17, 8]], [[17, 3], [14.25, 5.75], [11.5, 8.5]], [[8, 17], [3, 17], [3, 12]], [[3, 17], [5.75, 14.25], [8.5, 11.5]]],
      [[[16.75, 8], [12, 8], [12, 3.25]], [[12, 8], [14.5, 5.5], [17, 3]], [[3.25, 12], [8, 12], [8, 16.75]], [[8, 12], [5.5, 14.5], [3, 17]]]],
  };
  function shape(name) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("class", "glyph");
    svg.setAttribute("viewBox", "0 0 20 20");
    svg.setAttribute("aria-hidden", "true");
    const [from, to] = SHAPES[name], paths = from.map(() => svg.appendChild(document.createElementNS(svg.namespaceURI, "path")));
    let at = 0, goal = 0, frame = 0, before = 0;
    const draw = () => {
      const k = at * at * (3 - 2 * at);
      paths.forEach((path, i) => path.setAttribute("d", `M${from[i].map(([x, y], n) => `${(x + (to[i][n][0] - x) * k).toFixed(2)} ${(y + (to[i][n][1] - y) * k).toFixed(2)}`).join("L")}`));
    };
    const tick = (time) => {
      const moved = Math.max(0, time - before) / 220;
      before = time;
      at = goal > at ? Math.min(goal, at + moved) : Math.max(goal, at - moved);
      draw();
      frame = at === goal ? 0 : requestAnimationFrame(tick);
    };
    draw();
    svg.turn = (on) => {
      goal = Number(on);
      if (calm.matches) { at = goal; return draw(); }
      if (!frame && at !== goal) { before = performance.now(); frame = requestAnimationFrame(tick); }
    };
    return svg;
  }
  const soundIcon = '<svg class="glyph player-sound-icon" viewBox="0 0 20 20" aria-hidden="true"><path d="M10.5 6.7V4L6.25 7.25H4.5A1.5 1.5 0 0 0 3 8.75v2.5a1.5 1.5 0 0 0 1.5 1.5h1.75L10.5 16V9.8"/><path class="wave" pathLength="1" d="M13.25 7.75a3.4 3.4 0 0 1 0 4.5"/><path class="wave" pathLength="1" d="M15.5 5.5a6.5 6.5 0 0 1 0 9"/><path class="cross" pathLength="1" d="M13.25 8l4 4M17.25 8l-4 4"/></svg>';
  const use = (name) => `<svg class="glyph" aria-hidden="true"><use href="#icon-${name}"/></svg>`;
  function button(className, label, inside = "") {
    const one = make("button", `button ${className}`);
    one.type = "button";
    if (label) one.setAttribute("aria-label", label);
    one.innerHTML = inside;
    return one;
  }

  const two = (n) => String(n).padStart(2, "0");
  function clock(seconds, long) {
    // A file of 8 seconds is often a hair short of them
    const all = Math.floor((seconds || 0) + 0.02), h = Math.floor(all / 3600), m = Math.floor(all / 60) % 60, s = all % 60;
    return long >= 3600 ? `${h}:${two(m)}:${two(s)}` : `${long >= 600 ? two(m) : m}:${two(s)}`;
  }
  function spoken(seconds) {
    const all = Math.floor((seconds || 0) + 0.02);
    const said = [[Math.floor(all / 3600), "hour"], [Math.floor(all / 60) % 60, "minute"], [all % 60, "second"]].filter(([n]) => n).map(([n, word]) => `${n} ${word}${n === 1 ? "" : "s"}`);
    return said.join(" ") || "0 seconds";
  }

  // A line that goes up and down as it travels, taller where it is louder. The same every time. way: points along it, with how far each is along the line
  function scrawl(width, middle, tall) {
    const long = width - 2 * EDGE, many = Math.max(2, Math.round(long / STEP));
    let x = EDGE, y = middle, path = `M${x} ${y}`;
    const way = [{ x, y, far: 0 }];
    for (let i = 1; i <= many; i++) {
      const nx = EDGE + (long * i) / many, odd = Math.sin(i * 12.9898) * 43758.5453, ny = middle + (i % 2 ? -1 : 1) * tall((i - 1) / many, i / many, i) * (0.75 + 0.35 * (odd - Math.floor(odd))), half = (nx - x) / 2, lean = (middle - ny) * 0.12; // leaning forward, as writing does
      path += `C${(x + half).toFixed(1)} ${y.toFixed(1)} ${(nx - half + lean).toFixed(1)} ${ny.toFixed(1)} ${(nx + lean).toFixed(1)} ${ny.toFixed(1)}`;
      for (let k = 1; k <= 8; k++) {
        const t = k / 8, u = 1 - t, last = way.at(-1);
        const px = u ** 3 * x + 3 * u * u * t * (x + half) + 3 * u * t * t * (nx - half + lean) + t ** 3 * (nx + lean), py = y + (ny - y) * t * t * (3 - 2 * t);
        way.push({ x: px, y: py, far: last.far + Math.hypot(px - last.x, py - last.y) });
      }
      x = nx + lean;
      y = ny;
    }
    return { path, way };
  }
  // A line that is nearly flat, breathing a little as a hand does
  function level(width, middle) {
    let path = "";
    for (let x = EDGE; ; x = Math.min(width - EDGE, x + 6)) {
      path += `${path ? "L" : "M"}${x.toFixed(1)} ${(middle + Math.sin(x / 41) * 0.55 + Math.sin(x / 13) * 0.2).toFixed(2)}`;
      if (x >= width - EDGE) return path;
    }
  }

  // Playing one pauses the others
  document.addEventListener("play", (event) => {
    if (!event.target.closest?.(".player")) return;
    for (const other of document.querySelectorAll(".player audio, .player video")) if (other !== event.target) other.pause();
  }, true);

  function set(host) {
    const media = host.querySelector(":scope > audio, :scope > video");
    if (!media || host.querySelector(".player-bar")) return; // never twice
    const video = media.tagName === "VIDEO", caption = host.querySelector(":scope > figcaption");
    const name = caption?.textContent.trim() || media.getAttribute("aria-label") || (video ? "Video" : "Recording");
    host.dataset.kind = video ? "video" : "sound";
    host.setAttribute("role", "group");
    host.setAttribute("aria-label", name);
    media.controls = false;

    const bar = make("div", "player-bar"), play = button("light icon player-play", "Play"), glyph = shape("play");
    play.append(glyph);
    const line = make("div", "player-line"), drop = make("span", "player-drop"), tag = make("span", "player-at"), seek = make("input", "player-seek");
    const layer = (kind) => { const one = make("span", `player-ink ${kind}`); one.innerHTML = `<svg aria-hidden="true"><path/></svg>`; return one; };
    const rest = layer("rest"), loaded = video ? layer("loaded") : null, heard = layer("heard"), ink = heard.querySelector("path");
    Object.assign(seek, { type: "range", min: 0, max: 1, step: "any", value: 0 });
    seek.setAttribute("aria-label", `Place in the ${video ? "video" : "recording"}`);
    drop.setAttribute("aria-hidden", "true");
    drop.append(make("i"));
    tag.setAttribute("aria-hidden", "true");
    line.append(rest, ...(loaded ? [loaded] : []), heard, drop, seek, tag);

    const time = make("span", "player-time"), now = make("span", "player-now", "0:00"), of = make("span", "player-of", "/ 0:00");
    time.append(now, of);
    const speed = button("secondary player-speed", "Speed, 1 times"), shown = make("span", "", "1×");
    speed.dataset.tip = "Speed";
    speed.append(shown);
    const said = make("span", "visually-hidden");
    said.setAttribute("role", "status");

    const fail = make("div", "player-fail"), why = make("p"), again = button("secondary", "", `${use("refresh")}Try again`);
    fail.hidden = true;
    why.setAttribute("role", "status");
    fail.append(why, again);

    let screen = null, cc = null, sound = null, volume = null, pip = null, full = null, fullGlyph = null, words = null, track = null, wait = null;
    if (!video) {
      time.insertAdjacentHTML("beforeend", use("volume-off"));
      bar.append(play, line, time, speed, said);
      media.after(bar, fail);
    } else {
      screen = make("div", "player-screen");
      screen.tabIndex = -1;
      media.before(screen);
      media.playsInline = true;
      const big = make("span", "player-big");
      big.setAttribute("aria-hidden", "true");
      big.innerHTML = '<svg class="glyph" viewBox="0 0 20 20"><path d="M8.6 5.1L16.5 10 6.5 16.2V3.8l.3.2"/></svg>';
      wait = make("span", "player-wait");
      wait.innerHTML = '<span class="loader" data-loader role="status"><span class="visually-hidden">Loading video</span></span>';
      wait.hidden = true;
      const tools = make("span", "player-tools");
      track = [...media.textTracks].find((one) => one.kind === "captions" || one.kind === "subtitles");
      if (track) {
        cc = button("light icon", "Captions", use("captions"));
        words = make("p", "player-words");
        tools.append(cc);
      }
      sound = button("light icon", "Turn sound off", soundIcon);
      tools.append(sound);
      if (ownVolume) {
        volume = make("input", "player-volume");
        Object.assign(volume, { type: "range", min: 0, max: 1, step: 0.05 });
        volume.setAttribute("aria-label", "Volume");
        tools.append(volume);
      }
      tools.append(speed);
      if (document.pictureInPictureEnabled && !media.disablePictureInPicture) {
        pip = button("light icon", "Picture in picture", use("external"));
        tools.append(pip);
      }
      if (screen.requestFullscreen || screen.webkitRequestFullscreen || media.webkitEnterFullscreen) {
        fullGlyph = shape("full");
        full = button("light icon", "Full screen");
        full.append(fullGlyph);
        tools.append(full);
      }
      bar.append(play, time, line, tools, said);
      screen.append(media, big, ...(words ? [words] : []), wait, bar, fail);
    }

    const source = () => media.currentSrc || media.src || media.querySelector("source")?.src;
    const long = () => (Number.isFinite(media.duration) ? media.duration : 0);
    const given = () => (media.dataset.peaks ?? host.dataset.peaks)?.match(/\d+(\.\d+)?/g)?.map(Number);
    let width = 0, way = null, peaks = null, measured = null, held = null, frame = 0, inSight = false, grown = 1, second = -1, started = false;

    /* ---------- The line ---------- */

    function draw() {
      if (!width) return;
      const high = video ? 26 : 32, middle = high / 2;
      // Each stroke is as tall as the loudest moment it covers
      const tall = (from, to) => {
        let most = 0;
        for (let i = Math.floor(from * peaks.length); i < Math.max(Math.floor(from * peaks.length) + 1, Math.ceil(to * peaks.length)); i++) most = Math.max(most, peaks[i] ?? 0);
        return 0.7 + grown * (most / 100) * (middle - 3.5);
      };
      const drawn = video ? { path: level(width, middle) } : scrawl(width, middle, peaks ? tall : (from, to, i) => 0.5 + 0.35 * Math.abs(Math.sin(i / 9)));
      for (const one of line.querySelectorAll(".player-ink path")) one.setAttribute("d", drawn.path);
      way = drawn.way;
      if (way) ink.setAttribute("pathLength", way.at(-1).far.toFixed(2)); // so its lengths are those of way
      for (const one of line.querySelectorAll(".player-ink svg")) one.setAttribute("viewBox", `0 0 ${width} ${high}`);
      paint();
    }
    // Where the ink has come to on the line, at this distance from the left
    function reach(x) {
      let low = 0, high = way.length - 1;
      while (high - low > 1) { const half = (low + high) >> 1; if (way[half].x <= x) low = half; else high = half; }
      const a = way[low], b = way[high], k = between(0, (x - a.x) / (b.x - a.x || 1), 1);
      return { y: a.y + (b.y - a.y) * k, far: a.far + (b.far - a.far) * k };
    }
    // Nothing is measured while it plays
    function paint() {
      const all = long(), at = held ?? media.currentTime, share = all ? between(0, at / all, 1) : 0;
      const x = EDGE + share * Math.max(0, width - 2 * EDGE);
      if (way) {
        // The ink runs through every bend, so it hurries where the sound is loud
        const { y, far } = reach(share === 1 ? way.at(-1).x : x);
        ink.setAttribute("stroke-dasharray", `${far.toFixed(2)} ${Math.ceil(way.at(-1).far) + 20}`);
        drop.style.transform = `translate(${x.toFixed(2)}px, ${(y - 16).toFixed(2)}px)`;
      } else {
        heard.style.clipPath = `inset(-6px ${Math.max(0, width - x)}px -6px -6px)`;
        drop.style.transform = `translate(${x.toFixed(2)}px, 0)`;
      }
      const whole = Math.floor(at);
      if (whole !== second) {
        second = whole;
        now.textContent = clock(at, all);
        // Said again while it plays only when nobody is on it, or a screen reader would never stop
        if (media.paused || document.activeElement !== seek) tell(at);
      }
    }
    function tell(at) {
      const all = long();
      if (all && Number(seek.max) !== all) seek.max = all;
      seek.value = at;
      seek.setAttribute("aria-valuetext", `${spoken(at)} of ${spoken(all)}`);
    }
    function buffered() {
      if (!loaded || !long()) return;
      let end = 0;
      for (let i = 0; i < media.buffered.length; i++) if (media.buffered.start(i) <= media.currentTime + 0.5) end = Math.max(end, media.buffered.end(i));
      loaded.style.clipPath = `inset(-6px ${Math.max(0, width - EDGE - (end / long()) * (width - 2 * EDGE))}px -6px -6px)`;
    }
    function length() {
      const all = long();
      of.textContent = `/ ${all ? clock(all, all) : "0:00"}`;
      now.textContent = clock(media.currentTime, all);
      second = -1;
      seek.disabled = media.readyState > 0 && !all; // a live stream has no places to go to
      paint();
      tell(media.currentTime);
    }

    function tick() {
      paint();
      frame = media.paused || !inSight ? 0 : requestAnimationFrame(tick);
    }
    const run = () => { if (!frame && !media.paused && inSight) frame = requestAnimationFrame(tick); };

    // The shape arrives after the flat line, and rises out of it
    function grow() {
      if (calm.matches) { grown = 1; return draw(); }
      const began = performance.now();
      const step = (moment) => {
        const k = between(0, (moment - began) / 500, 1);
        grown = 1 - (1 - k) ** 3;
        draw();
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }
    // The loudness given with the sound, or else measured from the file once it is in sight
    function learn() {
      if (video) return;
      peaks = given() ?? (measured === source() ? peaks : null);
      draw();
      if (!peaks && inSight && source() && measured !== source()) { measured = source(); measure(); }
    }
    async function measure() {
      try {
        const answer = await fetch(source());
        if (!answer.ok || Number(answer.headers.get("content-length")) > BIG) return answer.body?.cancel();
        const reader = answer.body.getReader(), pieces = [];
        for (let size = 0; ;) {
          const { done, value } = await reader.read();
          if (done) break;
          pieces.push(value);
          if ((size += value.length) > BIG) return reader.cancel();
        }
        const decoded = await new OfflineAudioContext(1, 1, 44100).decodeAudioData(await new Blob(pieces).arrayBuffer());
        const samples = decoded.getChannelData(0), many = 400, each = Math.floor(samples.length / many);
        const found = Array.from({ length: many }, (_, i) => { let most = 0; for (let n = i * each; n < (i + 1) * each; n += 8) most = Math.max(most, Math.abs(samples[n])); return most; });
        const top = Math.max(...found, 0.001);
        peaks = found.map((one) => (one / top) * 100);
        grown = 0;
        grow();
      } catch { /* from elsewhere, or a kind the browser cannot read: the line stays calm */ }
    }

    /* ---------- Playing ---------- */

    function toggle() {
      if (!fail.hidden) return;
      if (media.ended) media.currentTime = 0;
      if (media.paused) media.play()?.catch(() => {}); else media.pause();
    }
    let waits = 0;
    function waiting(on) {
      clearTimeout(waits);
      const show = () => {
        host.toggleAttribute("data-waiting", on);
        if (wait) wait.hidden = !on;
        else if (on) play.setAttribute("aria-busy", "true"); else play.removeAttribute("aria-busy");
      };
      if (on) waits = setTimeout(show, 250); else show();
    }
    function state() {
      const playing = !media.paused && !media.ended;
      if (playing) started = true;
      host.dataset.state = media.ended ? "ended" : playing ? "playing" : started ? "paused" : "start";
      glyph.turn(playing);
      play.setAttribute("aria-label", playing ? "Pause" : "Play");
      wake();
      run();
    }
    function goTo(at) {
      const all = long();
      if (!all) return;
      at = between(0, at, all);
      media.currentTime = at;
      second = -1;
      paint();
      tell(at);
    }

    /* ---------- The bar over a picture leaves when nobody needs it ---------- */

    let leaving = 0, over = false;
    function wake() {
      if (!screen) return;
      clearTimeout(leaving);
      screen.removeAttribute("data-idle");
      if (!media.paused) leaving = setTimeout(() => {
        if (media.paused || over || held !== null || bar.querySelector(":focus-visible")) return wake();
        screen.setAttribute("data-idle", "");
      }, 2500);
    }

    /* ---------- Pointing at the line, and dragging along it ---------- */

    let box = null;
    const place = (event) => between(0, (event.clientX - box.left - EDGE) / Math.max(1, box.width - 2 * EDGE), 1) * long();
    function point(event) {
      if (!long()) return;
      const at = place(event);
      tag.textContent = clock(at, long());
      const half = tag.offsetWidth / 2;
      tag.style.translate = `${between(half, event.clientX - box.left, box.width - half) - half}px 0`;
      line.toggleAttribute("data-at", true);
      if (held === null) return;
      held = at;
      if (!media.seeking) media.currentTime = at; // one jump at a time, so the sound keeps up
      second = -1;
      paint();
    }
    line.addEventListener("pointerdown", (event) => {
      if (event.button || !long()) return;
      event.preventDefault();
      seek.focus({ preventScroll: true, focusVisible: false });
      box = line.getBoundingClientRect();
      line.setPointerCapture(event.pointerId);
      line.toggleAttribute("data-held", true);
      line.toggleAttribute("data-touch", event.pointerType === "touch");
      held = place(event);
      point(event);
      wake();
    });
    line.addEventListener("pointerenter", () => { box = line.getBoundingClientRect(); });
    line.addEventListener("pointermove", (event) => { if (held !== null || event.pointerType !== "touch") { box ??= line.getBoundingClientRect(); point(event); } });
    const letGo = () => {
      if (held === null) return;
      const at = held;
      held = null;
      line.removeAttribute("data-held");
      if (line.hasAttribute("data-touch")) line.removeAttribute("data-at");
      goTo(at);
      wake();
    };
    for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) line.addEventListener(type, letGo);
    line.addEventListener("pointerleave", () => { if (held === null) line.removeAttribute("data-at"); });
    seek.addEventListener("input", () => goTo(Number(seek.value))); // a screen reader's own gestures

    /* ---------- Buttons and keys ---------- */

    play.addEventListener("click", toggle);
    let pace = 0;
    speed.addEventListener("click", () => {
      pace = (pace + 1) % SPEEDS.length;
      media.defaultPlaybackRate = media.playbackRate = SPEEDS[pace];
      shown.textContent = `${SPEEDS[pace]}×`;
      speed.setAttribute("aria-label", `Speed, ${SPEEDS[pace]} times`);
      if (!calm.matches) shown.animate([{ translate: "0 0.5rem", opacity: 0 }, { translate: "0 0", opacity: 1 }], { duration: 200, easing: "ease-out" });
    });
    const quiet = () => media.muted || media.volume === 0;
    function mute() {
      if (quiet()) { media.muted = false; if (media.volume === 0) media.volume = 1; } else media.muted = true;
    }
    function loud() {
      host.toggleAttribute("data-muted", quiet());
      sound?.setAttribute("aria-label", quiet() ? "Turn sound on" : "Turn sound off");
      if (volume) { volume.value = quiet() ? 0 : media.volume; volume.style.setProperty("--at", volume.value); }
    }
    sound?.addEventListener("click", mute);
    volume?.addEventListener("input", () => { media.volume = Number(volume.value); media.muted = media.volume === 0; });
    media.addEventListener("volumechange", () => { loud(); said.textContent = quiet() ? "Sound off" : "Sound on"; });

    function read() {
      const lines = track.mode === "disabled" ? [] : [...(track.activeCues ?? [])];
      // Words only: marks inside a cue are taken out, and nothing is read as HTML
      const text = lines.map((cue) => cue.text.replace(/<[^>]*>/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&")).join("\n");
      words.replaceChildren(...(text ? [make("span", "", text)] : []));
    }
    function captions(on) {
      if (!cc) return;
      track.mode = on ? "hidden" : "disabled";
      cc.setAttribute("aria-pressed", String(on));
      read();
    }
    if (cc) {
      const element = [...media.querySelectorAll("track")].find((one) => one.track === track);
      captions(Boolean(element?.default) || track.mode === "showing");
      track.addEventListener("cuechange", read);
      element?.addEventListener("load", read);
      cc.addEventListener("click", () => captions(track.mode === "disabled"));
    }
    pip?.addEventListener("click", () => {
      if (document.pictureInPictureElement === media) document.exitPictureInPicture();
      else media.requestPictureInPicture().catch(() => {});
    });
    const filling = () => (document.fullscreenElement ?? document.webkitFullscreenElement) === screen;
    function fill() {
      if (!full) return;
      if (filling()) (document.exitFullscreen ?? document.webkitExitFullscreen).call(document);
      else if (screen.requestFullscreen) screen.requestFullscreen().catch(() => {});
      else if (screen.webkitRequestFullscreen) screen.webkitRequestFullscreen();
      else media.webkitEnterFullscreen(); // an iPhone fills the screen with its own player
    }
    full?.addEventListener("click", fill);
    for (const type of ["fullscreenchange", "webkitfullscreenchange"]) screen?.addEventListener(type, () => {
      fullGlyph?.turn(filling());
      full?.setAttribute("aria-label", filling() ? "Leave full screen" : "Full screen");
      wake();
    });

    if (screen) {
      screen.addEventListener("click", (event) => {
        if (event.target.closest(".player-bar, .player-fail")) return;
        screen.focus({ preventScroll: true, focusVisible: false });
        toggle();
      });
      for (const type of ["pointermove", "pointerdown", "focusin", "focusout"]) screen.addEventListener(type, wake);
      bar.addEventListener("pointerenter", (event) => { over = event.pointerType === "mouse"; });
      bar.addEventListener("pointerleave", () => { over = false; wake(); });
      new ResizeObserver(() => screen.style.setProperty("--bar", `${bar.offsetHeight}px`)).observe(bar);
    }

    host.addEventListener("keydown", (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey || !fail.hidden || event.target === volume) return;
      const key = event.key.length === 1 ? event.key.toLowerCase() : event.key, far = event.shiftKey ? 15 : 5;
      const moves = { ArrowLeft: () => goTo(media.currentTime - far), ArrowRight: () => goTo(media.currentTime + far), ArrowDown: () => goTo(media.currentTime - far), ArrowUp: () => goTo(media.currentTime + far), Home: () => goTo(0), End: () => goTo(long()) };
      let does = null;
      if (key === "k" || (key === " " && !event.target.closest("button"))) does = toggle;
      else if (key === "m") does = mute;
      else if (key === "c" && cc) does = () => captions(track.mode === "disabled");
      else if (key === "f" && full) does = fill;
      else if (long()) does = moves[key];
      if (!does) return;
      event.preventDefault();
      if (!event.repeat || moves[key]) does();
      wake();
    });

    /* ---------- What the file says ---------- */

    function broken() {
      waiting(false);
      media.pause();
      why.textContent = `This ${video ? "video" : "sound"} did not load.`;
      fail.hidden = false;
      host.toggleAttribute("data-failed", true);
    }
    // With <source> children the error arrives on each of them, and only the last one settles it
    media.addEventListener("error", (event) => {
      if (event.target !== media && event.target !== [...media.querySelectorAll("source")].at(-1)) return;
      if (media.paused || !media.readyState) return broken();
      // On a computer with nothing to hear it on, Firefox reports an error and plays on in silence. It is broken only if it stops
      const was = media.currentTime;
      setTimeout(() => { if (media.error && !media.ended && !media.paused && media.currentTime <= was) broken(); }, 1000);
    }, true);
    again.addEventListener("click", () => {
      fail.hidden = true;
      host.removeAttribute("data-failed");
      media.load();
      play.focus({ preventScroll: true, focusVisible: false });
    });

    for (const type of ["play", "pause", "ended", "emptied"]) media.addEventListener(type, () => { if (media.paused) waiting(false); state(); paint(); if (media.paused) tell(media.currentTime); });
    for (const type of ["loadedmetadata", "durationchange"]) media.addEventListener(type, length);
    // Something new to play: what went wrong before is forgotten
    media.addEventListener("loadstart", () => { started = false; fail.hidden = true; host.removeAttribute("data-failed"); learn(); state(); });
    media.addEventListener("waiting", () => { if (!media.paused) waiting(true); });
    for (const type of ["playing", "canplay", "seeked"]) media.addEventListener(type, () => waiting(false));
    media.addEventListener("seeked", () => { if (held !== null) { if (Math.abs(media.currentTime - held) > 0.05) media.currentTime = held; } else paint(); });
    media.addEventListener("timeupdate", () => { if (!frame) paint(); buffered(); });
    media.addEventListener("progress", buffered);

    new ResizeObserver(([entry]) => {
      const wide = Math.round(entry.contentRect.width);
      if (wide === width || !wide) return;
      width = wide;
      draw();
    }).observe(line);
    let asked = false;
    new IntersectionObserver((changes) => {
      inSight = changes.at(-1).isIntersecting;
      if (inSight && !asked) {
        asked = true;
        // Nothing is fetched before somebody can see it
        if (media.preload === "none") media.preload = "metadata";
        if (media.readyState === 0 && media.networkState !== media.NETWORK_LOADING) media.load();
        learn();
      }
      run();
    }).observe(host);

    learn();
    loud();
    state();
    length();
    if (media.error) broken();
  }

  inkReady(".player", set);
})();
