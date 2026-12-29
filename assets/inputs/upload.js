// File upload. Load after icons.js and ink.js. Markup: references/components.md.
//   <div class="drop"><input type="file" id="photos" multiple accept="image/*" data-max="10" data-count="5"> <p>…</p></div>
// data-max is the largest size of one file in MB, data-count the most files. Add data-upload="compact" for a denser single-line file list.
// The chosen files stay in the input, so a plain form sends them. To send each file at once instead, give the input a function:
//   input.send = async (file, { progress, signal }) => { …progress(0.4)… }   // throw new Error("Why, and what to do") if it fails
// input.add(files) adds files from elsewhere, and input.empty() takes them all out. The input fires "change" as usual, also when a file is removed.
(() => {
  const icon = (name) => `<svg class="glyph" aria-hidden="true" data-play><use href="#icon-${name}"/></svg>`;
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const size = (bytes) => (bytes < 1e6 ? `${Math.max(1, Math.round(bytes / 1000))} KB` : `${(bytes / 1e6).toFixed(1)} MB`);
  const pictureOf = (file) => (file.type.startsWith("image/") ? "image" : "file");
  const allowed = (file, accept) => !accept || accept.split(",").map((one) => one.trim().toLowerCase()).some((one) =>
    one.startsWith(".") ? file.name.toLowerCase().endsWith(one) : one.endsWith("/*") ? file.type.startsWith(one.slice(0, -1)) : file.type === one);

  function set(zone) {
    const input = zone.querySelector('input[type="file"]');
    const compact = zone.dataset.upload === "compact";
    const list = document.createElement("ul");
    list.className = compact ? "files compact" : "files";
    list.hidden = true;
    const said = document.createElement("p");
    said.className = "visually-hidden";
    said.setAttribute("role", "status");
    zone.after(list, said);
    if (window.inkPool) inkPool(zone);
    const ink = zone.fill ? zone : { fill() {}, poke() {} };

    const kept = []; // the files that will be sent, in order
    const sync = () => { const all = new DataTransfer(); for (const { file } of kept) all.items.add(file); input.files = all.files; };
    const tell = () => { sync(); own = true; input.dispatchEvent(new Event("change", { bubbles: true })); own = false; };
    let own = false;

    function row(file) {
      const item = document.createElement("li");
      item.innerHTML = `<span class="file-ink">${icon(pictureOf(file))}</span><span class="file-name"></span><span class="file-note"></span><span class="file-tools"><button type="button" class="button secondary icon">${icon("close").replace(' class="glyph"', "").replace(" data-play", "")}</button></span>`;
      const [tile, name, note, tools] = item.children;
      name.textContent = file.name;
      name.dataset.tipCut = "";
      note.textContent = size(file.size);
      const remove = tools.firstElementChild;
      remove.setAttribute("aria-label", `Remove ${file.name}`);
      list.append(item);
      list.hidden = false;
      if (!calm.matches) item.animate([{ height: 0, opacity: 0, paddingBlock: 0 }, { height: `${item.offsetHeight}px`, opacity: 1 }], { duration: 240, easing: "ease-out" });
      return { item, tile, note, tools, remove };
    }
    function drop(part, after) {
      const next = part.item.nextElementSibling ?? part.item.previousElementSibling;
      if (part.item.contains(document.activeElement)) (next?.querySelector(".file-tools button:last-child") ?? input).focus();
      const end = () => { part.item.remove(); list.hidden = !list.children.length; };
      after?.();
      if (calm.matches) return end();
      part.item.style.overflow = "hidden";
      part.item.animate([{ height: `${part.item.offsetHeight}px`, opacity: 1 }, { height: 0, opacity: 0, paddingBlock: 0 }], { duration: 200, easing: "ease-in", fill: "forwards" }).finished.then(end, end);
    }
    function wrong(part, message) {
      part.item.dataset.state = "wrong";
      part.tile.innerHTML = icon("warning");
      part.note.textContent = message;
      said.textContent = `${part.item.querySelector(".file-name").textContent}: ${message}`;
    }

    async function send(entry) {
      const { part, file } = entry;
      if (!input.send) return;
      entry.stop = new AbortController();
      part.item.dataset.state = "sending";
      part.tile.innerHTML = icon(pictureOf(file));
      part.tools.querySelector("[data-again]")?.remove();
      const progress = (share) => {
        if (part.item.dataset.state !== "sending") return;
        const percent = Math.round(Math.max(0, Math.min(1, share)) * 100);
        part.tile.style.setProperty("--full", percent);
        part.note.textContent = `${size(file.size)}, ${percent}%`;
      };
      progress(0);
      try {
        await input.send(file, { progress, signal: entry.stop.signal });
        if (entry.stop.signal.aborted) return;
        progress(1);
        part.item.dataset.state = "done";
        part.tile.innerHTML = icon("check");
        part.note.textContent = `${size(file.size)}, uploaded`;
        said.textContent = `${file.name} uploaded`;
      } catch (error) {
        if (entry.stop.signal.aborted) return;
        part.tile.style.setProperty("--full", 0);
        wrong(part, error?.message || "The upload stopped. Try again.");
        const again = document.createElement("button");
        again.type = "button";
        again.className = "button secondary";
        again.dataset.again = "";
        again.textContent = "Try again";
        again.addEventListener("click", () => { part.remove.focus(); send(entry); });
        part.tools.prepend(again);
      }
    }

    function add(files) {
      const max = Number(input.dataset.max || 0), most = input.multiple ? Number(input.dataset.count || Infinity) : 1;
      for (const file of files) {
        if (!input.multiple && kept.length) { const old = kept.pop(); old.stop?.abort(); old.part.item.remove(); }
        if (kept.some(({ file: one }) => one.name === file.name && one.size === file.size && one.lastModified === file.lastModified)) continue;
        const part = row(file);
        const problem = !allowed(file, input.accept) ? `This kind of file does not work here. ${input.dataset.kinds ?? ""}`.trim()
          : max && file.size > max * 1e6 ? `Too large at ${size(file.size)}. The limit is ${max} MB.`
          : kept.length >= most ? `Not added. The limit is ${most} files.` : "";
        if (problem) {
          wrong(part, problem);
          part.remove.addEventListener("click", () => drop(part));
          continue;
        }
        const entry = { file, part };
        kept.push(entry);
        part.remove.addEventListener("click", () => drop(part, () => { entry.stop?.abort(); kept.splice(kept.indexOf(entry), 1); tell(); }));
        send(entry);
      }
      sync();
    }
    input.empty = () => { for (const { stop } of kept.splice(0)) stop?.abort(); list.replaceChildren(); list.hidden = true; tell(); };
    input.add = (files, x) => { ink.fill(0.3, true, x); setTimeout(() => ink.fill(0), 520); add([...files]); };
    input.addEventListener("change", () => {
      if (own) return;
      const files = [...input.files];
      // An empty choice means the window was closed: keep what was there
      if (!files.length) return sync();
      input.add(files, at);
      at = undefined;
    });

    // The ink rises towards a file that is held over the box
    let at, inside = 0;
    const over = (on) => { zone.toggleAttribute("data-over", on); if (on) ink.fill(0.2); };
    zone.addEventListener("dragenter", (event) => { if (![...event.dataTransfer.types].includes("Files")) return; inside += 1; over(true); });
    // Its icon keeps moving for as long as a file is held there
    const sign = zone.querySelector("svg.glyph");
    zone.addEventListener("dragover", (event) => { if (sign) window.playIcon?.(sign); at = event.clientX - zone.getBoundingClientRect().left; if (zone.hasAttribute("data-over")) ink.poke?.(at, 34); });
    zone.addEventListener("dragleave", () => { inside = Math.max(0, inside - 1); if (!inside) { over(false); ink.fill(0); } });
    zone.addEventListener("drop", () => { inside = 0; over(false); setTimeout(() => ink.fill(0), 900); });
  }
  window.inkReady(".drop", set);
  // A file let go beside the box would otherwise open in the browser and lose the form
  for (const type of ["dragover", "drop"]) addEventListener(type, (event) => { if (!event.target.closest?.(".drop") && [...(event.dataTransfer?.types ?? [])].includes("Files")) event.preventDefault(); });
})();
