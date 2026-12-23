// Talking with an AI. A drop of ink listens and speaks: a voice from outside moves its edge, its own voice writes inside it.
//   <section class="voice" data-name="Tool helper" data-note="Say what happens to the sound." aria-label="Talk to the tool library"></section>
// The chat opens one by itself with data-talk. By itself: load after icons.js.
// Your code connects a model. The event "talk" has detail, the call:
//   .sound                    the microphone, a MediaStream      .signal      aborted when the call ends
//   .listening()  .thinking()  .speaking(source)      whose turn it is. source is what is heard: a MediaStream, an <audio>, or a function that gives 0 to 1
//   .heard("words so far")    what the person said. It replaces, until the turn changes
//   .say("more words")        what the AI says. It adds
//   .failed("words")  .end()
//   .on = { quiet() {}, interrupt() {}, mute(on) {} }
//     quiet: they stopped talking. Many models notice this themselves; then leave it out
//     interrupt: they began to talk, or pressed the drop, while it was speaking. Stop its sound at once
//   box.start()  box.end()  box.start({ sound: () => 0.4 }) plays without a microphone, for a demo
//   "talkend" has detail.words: [{ from: "you" or "ai", text }]
// Nothing is recorded or sent by this script. Browsers give a microphone only to pages on https, or on your own computer.
(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)"), TAU = Math.PI * 2;
  const make = (tag, className = "", text = "") => { const one = document.createElement(tag); if (className) one.className = className; one.textContent = text; return one; };
  const icon = (name) => `<svg class="glyph" aria-hidden="true"><use href="#icon-${name}"/></svg>`;
  const clamp = (v) => Math.min(1, Math.max(0, v));
  const words = { idle: "", connecting: "Connecting", listening: "Listening", hearing: "Hearing you", thinking: "Thinking", speaking: "Speaking", muted: "Your microphone is off", ended: "", failed: "" };
  const troubles = { NotAllowedError: "The microphone is blocked. Allow it for this site in your browser, then try again.", NotFoundError: "No microphone was found. Connect one and try again.", NotReadableError: "Another app is using the microphone. Close it and try again." };
  const heardFrom = new WeakMap(); // a player can be listened to only once, so its source is kept

  // How loud something is, from 0 to 1, and its low, middle and high sounds
  function meter(context, source) {
    if (typeof source === "function") return { read() { const v = clamp(source()); return [v, v, v * 0.8, v * 0.6]; }, close() {} };
    let from;
    if (source instanceof MediaStream) from = context.createMediaStreamSource(source);
    else { from = heardFrom.get(source) ?? context.createMediaElementSource(source); heardFrom.set(source, from); from.connect(context.destination); }
    const ear = context.createAnalyser();
    ear.fftSize = 512;
    ear.smoothingTimeConstant = 0.5;
    from.connect(ear);
    const wave = new Float32Array(512), tones = new Uint8Array(256), band = (a, b) => { let sum = 0; for (let i = a; i < b; i++) sum += tones[i]; return sum / (b - a) / 255; };
    return {
      read() {
        ear.getFloatTimeDomainData(wave);
        ear.getByteFrequencyData(tones);
        let sum = 0;
        for (const v of wave) sum += v * v;
        return [clamp((20 * Math.log10(Math.sqrt(sum / 512) + 1e-6) + 55) / 40), band(1, 6), band(6, 24), band(24, 80)];
      },
      close() { try { from.disconnect(ear); } catch { /* already gone */ } },
    };
  }

  /* ---------- The drop ---------- */

  function drop(canvas) {
    const pen = canvas.getContext("2d"), size = 260, half = size / 2, R = 66, POINTS = 80;
    // What each state looks like. Going from one to another is a slow change between these numbers
    const looks = {
      idle: { fill: 1, out: 0, stir: 0, write: 0, curl: 1, size: 0.9 }, connecting: { fill: 1, out: 0, stir: 0.7, write: 0, curl: 0, size: 0.55 }, listening: { fill: 1, out: 1, stir: 0.25, write: 0, curl: 0, size: 1 },
      thinking: { fill: 1, out: 0, stir: 1, write: 0, curl: 1, size: 0.86 }, speaking: { fill: 1, out: 0.12, stir: 0.12, write: 1, curl: 0, size: 1.12 }, muted: { fill: 0, out: 0, stir: 0, write: 0, curl: 0, size: 0.9 }, failed: { fill: 0, out: 0, stir: 0, write: 0, curl: 0, size: 0.8 },
    };
    // The same two letters as the chat's face, as points with a width: the pen starts firmly and leaves lightly
    const tap = new Path2D("M27.35 10.7C27.2 11.4 26.75 11.85 26.6 12.5"), numbers = "M5 24.2C11 24.8 18.6 20.4 18.6 13.8C18.6 11 17 9.4 14.9 9.4C11.6 9.4 9.6 13.6 9.6 18.4C9.6 24.2 12.2 27.8 16.2 27.8C20.4 27.8 23.6 23.4 25.2 18.2C24.5 21.2 23.5 23.8 23.9 25.8C24.2 27.2 25.4 27.9 27 27.8C30.2 27.6 32.8 25.4 34.8 22.2".match(/[\d.]+/g).map(Number), li = [];
    for (let i = 0; i + 7 < numbers.length; i += 6) for (let j = i ? 1 : 0; j <= 14; j++) {
      const t = j / 14, m = 1 - t, by = (k) => m ** 3 * numbers[i + k] + 3 * m * m * t * numbers[i + 2 + k] + 3 * m * t * t * numbers[i + 4 + k] + t ** 3 * numbers[i + 6 + k], spot = { x: by(0), y: by(1) }, last = li.at(-1);
      spot.s = last ? last.s + Math.hypot(spot.x - last.x, spot.y - last.y) : 0;
      li.push(spot);
    }
    const whole = li.at(-1).s, soften = (x) => x * x * (3 - 2 * x);
    for (const spot of li) { const u = (spot.s /= whole); spot.w = 3 * (u < 0.28 ? 1 + 0.26 * (1 - soften(u / 0.28)) : u > 0.74 ? 1 - 0.66 * soften((u - 0.74) / 0.26) : 1); }
    let now = { ...looks.idle }, state = "idle", frame = 0, ink = "", paper = "", soft = "", spot = "", last = 0, look = -Infinity, turn = 0, since = 0, wide = 0;
    const levels = [0, 0, 0, 0], past = new Array(48).fill(0);
    let read = () => [0, 0, 0, 0];

    function colours() { const style = getComputedStyle(canvas); ink = style.color; paper = style.borderTopColor; soft = style.outlineColor; spot = getComputedStyle(canvas.nextElementSibling).color; }
    function edge(at, t) {
      const [all, low, mid, high] = levels, { out, stir } = now;
      const still = Math.sin(at * 3 + t * 0.9) * 0.012 + Math.sin(at * 2 - t * 0.6) * 0.014;
      const stirred = (Math.sin(at * 2 + t * 2.6) * 0.055 + Math.sin(at * 3 - t * 3.4) * 0.035) * stir;
      // Waves rise far and dip little, so a loud voice is a tall edge and never a hole
      const wave = (Math.sin(at * 3 + t * 2.1) * low * 0.34 + Math.sin(at * 5 - t * 3.3) * mid * 0.3 + Math.sin(at * 8 + t * 5.2) * high * 0.2) * (0.55 + all * 0.45);
      const voice = ((wave > 0 ? wave : wave * 0.4) + all * 0.1) * out;
      return 1 + still + stirred + voice;
    }
    function body(t, r) {
      const spots = [];
      for (let i = 0; i < POINTS; i++) { const at = (i / POINTS) * TAU, far = r * edge(at, t); spots.push([half + Math.cos(at) * far, half + Math.sin(at) * far]); }
      pen.beginPath();
      const between = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      pen.moveTo(...between(spots.at(-1), spots[0]));
      spots.forEach((spot, i) => pen.quadraticCurveTo(...spot, ...between(spot, spots[(i + 1) % POINTS])));
      pen.closePath();
    }
    function draw(time) {
      const step = Math.min(0.05, (time - last) / 1000 || 0.016), t = (turn += step), to = looks[state] ?? looks.idle, ease = calm.matches ? 1 : 1 - Math.exp(-step * 7);
      last = time;
      if (time - look > 800) { look = time; colours(); }
      for (const key in now) now[key] += (to[key] - now[key]) * ease;
      const fresh = read();
      // It rises at once and falls slowly, the way ink does
      for (let i = 0; i < 4; i++) { const v = calm.matches ? 0 : fresh[i]; levels[i] += (v - levels[i]) * (1 - Math.exp(-step * (v > levels[i] ? 22 : 8))); }
      if (time - since > 34) { since = time; past.pop(); past.unshift(levels[0]); }

      pen.setTransform(wide, 0, 0, wide, 0, 0);
      pen.clearRect(0, 0, size, size);
      pen.lineCap = pen.lineJoin = "round";
      const r = R * now.size;
      body(t, r);
      pen.globalAlpha = 1;
      // Dry: only the ring is left
      pen.fillStyle = soft;
      pen.fill();
      pen.globalAlpha = clamp(now.fill);
      pen.fillStyle = ink;
      pen.fill();
      pen.globalAlpha = 1;
      pen.strokeStyle = ink;
      pen.lineWidth = 2;
      pen.stroke();

      if (now.write > 0.03) {
        // The voice of the AI is handwriting: louder words are written taller. What was just said moves on to the left
        const width = r * 1.36, loops = 6, many = 220;
        pen.strokeStyle = paper;
        pen.lineWidth = 2.75;
        pen.globalAlpha = clamp(now.write * 1.4 - 0.2);
        pen.beginPath();
        for (let i = 0; i <= many; i++) {
          const u = i / many, at = (1 - u) * 34, loud = past[at | 0] + (past[(at | 0) + 1] - past[at | 0]) * (at % 1), turnAt = u * loops * TAU + t * 5, high = Math.sin(Math.PI * u) ** 0.7 * (calm.matches ? 0.35 : loud) * r * 0.62;
          const x = half - width / 2 + width * u + Math.cos(turnAt) * high * 0.24, y = half - Math.sin(turnAt) * high;
          if (i) pen.lineTo(x, y); else pen.moveTo(x, y);
        }
        pen.stroke();
      }
      if (now.curl > 0.03) {
        const scale = (r * 1.62) / 34, along = state === "thinking" && !calm.matches ? (t * 0.55) % 1.5 : 1;
        pen.save();
        pen.translate(half - 19.8 * scale, half - 18.8 * scale);
        pen.scale(scale, scale);
        pen.strokeStyle = paper;
        pen.globalAlpha = clamp(now.curl) * (along > 1.2 ? clamp((1.5 - along) / 0.3) : 1);
        for (let i = 1; i < li.length && li[i].s <= along * 1.15; i++) { pen.lineWidth = li[i].w; pen.beginPath(); pen.moveTo(li[i - 1].x, li[i - 1].y); pen.lineTo(li[i].x, li[i].y); pen.stroke(); }
        if (along > 0.95) { pen.strokeStyle = spot; pen.lineWidth = 3.2; pen.stroke(tap); } // the pen dots the i last
        pen.restore();
      }
      pen.globalAlpha = 1;
      // At rest it stands still and costs nothing
      const resting = state === "idle" || state === "failed" || state === "muted";
      const there = Object.keys(now).every((key) => Math.abs(to[key] - now[key]) < 0.004) && levels[0] < 0.01;
      frame = (resting && there) || (calm.matches && there) ? 0 : requestAnimationFrame(draw);
    }
    const wake = () => { if (!frame) { last = performance.now(); look = -Infinity; frame = requestAnimationFrame(draw); } };
    const fit = () => { wide = (canvas.clientWidth / size) * Math.min(Math.max(devicePixelRatio || 1, 2), 3); const px = Math.round(size * wide); if (canvas.width !== px) canvas.width = canvas.height = px; if (px) wake(); };
    new ResizeObserver(fit).observe(canvas);
    new MutationObserver(wake).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "data-ink", "style", "class"] });
    matchMedia("(prefers-color-scheme: dark)").addEventListener("change", wake);
    return { set(next) { state = next; wake(); }, listen(how) { read = how ?? (() => [0, 0, 0, 0]); } };
  }

  /* ---------- The call ---------- */

  function set(box) {
    if (box.dataset.ready) return;
    box.dataset.ready = "true";
    const name = box.dataset.name || "The AI", stage = make("button", "voice-drop"), canvas = make("canvas"), says = make("p", "voice-state"), lines = make("div", "voice-words"), error = make("p", "error"), row = make("div", "voice-tools"), said = make("p", "visually-hidden");
    stage.type = "button";
    stage.append(canvas, make("i", "voice-dot"));
    error.setAttribute("role", "alert");
    said.setAttribute("role", "status");
    lines.setAttribute("role", "group");
    lines.setAttribute("aria-label", "What was said");
    lines.tabIndex = 0;
    const press = (className, glyph, label) => { const one = make("button", `button ${className}`); one.type = "button"; if (glyph) one.innerHTML = icon(glyph); if (className.includes("icon")) one.setAttribute("aria-label", label); else one.append(label); return one; };
    const begin = press("", "voice", box.dataset.begin || "Start talking"), mute = press("secondary icon", "microphone", "Turn the microphone off"), captions = press("secondary icon", "captions", "Show the words"), stop = press("secondary", "", "End");
    captions.setAttribute("aria-pressed", "true");
    row.append(begin, mute, captions, stop);
    box.append(stage, says, lines, error, row);
    if (box.dataset.note) box.append(make("p", "voice-note", box.dataset.note));
    box.append(said);
    const face = drop(canvas);

    let call = null, state = "idle";
    function show(next) {
      state = next;
      box.dataset.state = next;
      const on = call !== null;
      begin.hidden = on;
      mute.hidden = captions.hidden = stop.hidden = !on;
      face.set(next === "hearing" ? "listening" : next);
      says.textContent = next === "speaking" ? `${name} is speaking` : words[next] ?? "";
      const cuts = next === "speaking";
      stage.disabled = on && !cuts;
      stage.setAttribute("aria-label", on ? (cuts ? `Interrupt ${name}` : says.textContent) : begin.textContent);
    }
    // One line for each turn. New words are wet, and dry in a moment
    function put(who, text, adds) {
      let last = call.words.at(-1);
      if (last?.from !== who || last.over) {
        if (!text.trim()) return;
        if (last) last.over = true;
        last = { from: who, text: "", line: make("p", `voice-${who}`) };
        last.line.append(make("span", "visually-hidden", who === "you" ? "You: " : `${name}: `));
        call.words.push(last);
        lines.append(last.line);
      }
      if (adds) { const wet = make("span", calm.matches ? "" : "voice-wet", text); last.text += text; last.line.append(wet); }
      else if (last.text !== text) { last.text = text; last.line.lastChild.nodeType === 3 ? (last.line.lastChild.data = text) : last.line.append(text); }
      lines.scrollTop = lines.scrollHeight;
    }

    async function start({ sound } = {}) {
      if (call) return;
      const end = new AbortController(), own = (call = { words: [], muted: false, meters: {}, end });
      lines.replaceChildren();
      error.textContent = "";
      captions.setAttribute("aria-pressed", String(!lines.hidden));
      show("connecting");
      said.textContent = "Connecting.";
      stop.focus({ preventScroll: true });
      const still = () => call === own;
      try {
        // Made while the press is still fresh, or the browser keeps it silent
        const context = (own.context = new (window.AudioContext ?? window.webkitAudioContext)());
        context.resume?.()?.catch(() => {}); // refused when the call ends before the sound has started
        if (!sound) {
          if (!navigator.mediaDevices?.getUserMedia) throw new Error("This page cannot use a microphone. It has to be opened over https.");
          sound = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
          own.mine = sound; // ours to turn off
          if (!still()) return sound.getTracks().forEach((track) => track.stop());
          sound.getAudioTracks()[0]?.addEventListener("ended", () => { if (still()) fail("The microphone was disconnected. Connect it and start again."); });
        }
        own.sound = sound;
        own.meters.you = meter(context, sound);
      } catch (problem) { if (still()) fail(troubles[problem.name] ?? (/[.]$/.test(problem.message) ? problem.message : "The microphone did not start. Try again.")); return; }

      // Who is loud, and when they stop. The quiet of the room is learned as it goes
      let floor = 0.2, spoke = 0, silent = 0, before = performance.now(), told = false;
      // On its own clock, because a page in the background is not drawn but the call goes on
      own.clock = setInterval(() => {
        const time = performance.now(), step = Math.min(100, time - before), mine = own.muted ? [0, 0, 0, 0] : own.meters.you.read();
        before = time;
        floor += (mine[0] - floor) * (mine[0] < floor ? 0.2 : 0.002);
        const loud = !own.muted && mine[0] > Math.min(0.6, floor + (state === "speaking" ? 0.3 : 0.16));
        spoke = loud ? spoke + step : Math.max(0, spoke - step * (state === "speaking" ? 2 : 0.2));
        silent = loud ? 0 : silent + step;
        if (state === "speaking") { if (spoke > 260) interrupt(); }
        else if (state === "listening" && loud && spoke > 90) { told = true; show("hearing"); }
        else if (state === "hearing" && silent > 350) show("listening");
        if (told && silent > 950 && (state === "listening" || state === "hearing")) { told = false; spoke = 0; own.api.on.quiet?.(); }
      }, 50);
      face.listen(() => (state === "speaking" ? own.meters.ai?.read() : own.muted ? null : own.meters.you.read()) ?? [0, 0, 0, 0]);
      const mine = (act) => (...given) => { if (still()) act(...given); };
      const turn = (next) => { own.meters.ai?.close(); own.meters.ai = null; spoke = silent = 0; told = false; show(own.muted && next === "listening" ? "muted" : next); };
      own.turn = turn;
      own.api = {
        sound, signal: end.signal, on: {},
        listening: mine(() => { const last = own.words.at(-1); if (last) last.over = true; turn("listening"); }),
        thinking: mine(() => turn("thinking")),
        speaking: mine((source) => { turn("speaking"); if (source) own.meters.ai = meter(own.context, source); }),
        heard: mine((text) => put("you", text, false)),
        say: mine((text) => put("ai", text, true)),
        failed: mine((text = "The connection was lost. Start again when you are ready.") => fail(text)),
        end: mine(() => finish()),
      };
      said.textContent = "Connected. You can talk now.";
      turn("listening");
      box.dispatchEvent(new CustomEvent("talk", { detail: own.api }));
    }
    function interrupt() {
      if (state !== "speaking") return;
      const own = call;
      own.api.on.interrupt?.();
      if (call === own && state === "speaking") own.api.listening();
    }
    function finish(message) {
      if (!call) return;
      const own = call, held = row.contains(document.activeElement) || document.activeElement === stage;
      call = null;
      clearInterval(own.clock);
      own.end.abort();
      own.meters.ai?.close();
      own.meters.you?.close();
      own.mine?.getTracks().forEach((track) => track.stop());
      own.context?.close()?.catch(() => {});
      face.listen(null);
      mute.setAttribute("aria-pressed", "false");
      mute.innerHTML = icon("microphone");
      mute.setAttribute("aria-label", "Turn the microphone off");
      show(message ? "failed" : "idle");
      error.textContent = message ?? "";
      if (!message) said.textContent = "The call has ended.";
      if (held) begin.focus({ preventScroll: true });
      box.dispatchEvent(new CustomEvent("talkend", { detail: { words: own.words.map(({ from, text }) => ({ from, text: text.trim() })), failed: Boolean(message) } }));
    }
    const fail = (message) => finish(message);

    begin.addEventListener("click", () => start());
    stage.addEventListener("click", () => (call ? interrupt() : start()));
    stop.addEventListener("click", () => finish());
    mute.addEventListener("click", () => {
      const own = call;
      own.muted = !own.muted;
      if (own.sound instanceof MediaStream) for (const track of own.sound.getAudioTracks()) track.enabled = !own.muted;
      mute.setAttribute("aria-pressed", String(own.muted));
      mute.innerHTML = icon(own.muted ? "microphone-off" : "microphone");
      mute.setAttribute("aria-label", own.muted ? "Turn the microphone on" : "Turn the microphone off");
      said.textContent = own.muted ? "Microphone off." : "Microphone on.";
      if (["listening", "hearing", "muted"].includes(state)) show(own.muted ? "muted" : "listening");
      own.api?.on.mute?.(own.muted);
    });
    captions.addEventListener("click", () => { lines.hidden = !lines.hidden; captions.setAttribute("aria-pressed", String(!lines.hidden)); captions.setAttribute("aria-label", lines.hidden ? "Show the words" : "Hide the words"); });
    captions.setAttribute("aria-label", "Hide the words");
    box.addEventListener("keydown", (event) => { if (event.key === "Escape" && call) { event.preventDefault(); event.stopPropagation(); if (state === "speaking") interrupt(); else finish(); } });
    addEventListener("pagehide", () => finish());
    box.start = start;
    box.end = () => finish();
    show("idle");
  }
  window.inkVoice = window.inkReady(".voice", set);
})();
