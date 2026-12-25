// Copying: a value to take somewhere else, such as a link, a code or a secret key. Load after icons.js.
//   <div class="field"><label for="link">Link to this list</label>
//     <input class="input" id="link" value="https://…" readonly data-copy></div>
//   type="password" on it         a secret: it stays hidden until people ask to see it, and is copied without being shown
//   <button class="button light" type="button" data-copy="LOAN-1042">Copy number</button>      copies those words
//   <button … data-copy-from="#address">Copy address</button>                                  copies what that part says or holds
//   copyText("words")             the same from your own code. It answers true, or false when the browser does not allow it
// "copied" is sent from the field or button when it worked. As ink on blotting paper, the words turn over for a moment.
(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const ease = "cubic-bezier(0.4, 0, 0.2, 1)", BLOCKED = "Copying is blocked here. Select the words instead.";
  let said = null;
  function say(words) {
    if (!said) { said = document.createElement("p"); said.className = "visually-hidden"; said.setAttribute("role", "status"); }
    const home = document.querySelector("dialog:modal") ?? document.body; // what is behind a dialog is not read out
    if (said.parentElement !== home) home.append(said);
    said.textContent = "";
    setTimeout(() => { said.textContent = words; }, 30);
  }
  window.copyText = async (text) => {
    try { await navigator.clipboard.writeText(text); return true; } catch { /* an older way is left */ }
    const held = document.activeElement, area = document.createElement("textarea");
    area.value = text;
    area.className = "visually-hidden";
    area.readOnly = true;
    (held?.closest?.("dialog") ?? document.body).append(area);
    area.select();
    let done = false;
    try { done = document.execCommand("copy"); } catch { /* not allowed either */ }
    area.remove();
    held?.focus?.({ preventScroll: true });
    return done;
  };

  // The icon turns into a tick, and back when people have seen it
  function ticked(button, change, back) {
    clearTimeout(button.ticking);
    window.morphIcon?.(button, "check");
    change();
    button.ticking = setTimeout(() => { window.morphIcon?.(button, "copy"); back(); }, 1800);
  }

  function field(input) {
    const wrap = document.createElement("div"), tools = document.createElement("span"), name = (input.labels?.[0]?.textContent ?? input.getAttribute("aria-label") ?? "").trim(), secret = input.type === "password";
    wrap.className = "input-wrap copy";
    tools.className = "copy-tools";
    const add = (icon, words) => {
      const button = document.createElement("button");
      button.type = "button";
      button.setAttribute("aria-label", words);
      button.innerHTML = `<svg class="glyph" aria-hidden="true"><use href="#icon-${icon}"/></svg>`;
      tools.append(button);
      return button;
    };
    input.before(wrap);
    wrap.append(input, tools);
    if (secret) {
      input.autocomplete = "off";
      wrap.toggleAttribute("data-secret", true);
      const eye = add("eye", `Show ${name}`);
      eye.addEventListener("click", () => {
        const hidden = input.type === "password";
        input.type = hidden ? "text" : "password";
        eye.setAttribute("aria-label", `${hidden ? "Hide" : "Show"} ${name}`);
        window.morphIcon?.(eye, hidden ? "eye-off" : "eye");
      });
    }
    const button = add("copy", `Copy ${name}`);
    button.addEventListener("click", async () => {
      if (!(await window.copyText(input.value))) { input.type = "text"; input.focus(); input.select(); say(BLOCKED); window.notify?.(BLOCKED); return; }
      ticked(button, () => button.setAttribute("aria-label", "Copied"), () => button.setAttribute("aria-label", `Copy ${name}`));
      say(`${name} copied.`);
      blot(wrap, input);
      input.dispatchEvent(new CustomEvent("copied", { bubbles: true, detail: { text: input.value } }));
    });
    // One press takes all of it, for people who copy with the keyboard
    if (input.readOnly) input.addEventListener("click", () => { if (input.type !== "password" && input.selectionStart === input.selectionEnd) input.select(); });
  }
  function blot(wrap, input) {
    if (calm.matches) return;
    wrap.querySelector(".copy-blot")?.remove();
    const ink = document.createElement("span");
    ink.className = "copy-blot";
    ink.setAttribute("aria-hidden", "true");
    ink.textContent = input.type === "password" ? "\u2022".repeat(input.value.length) : input.value;
    wrap.append(ink);
    ink.animate([{ clipPath: "inset(0 100% 0 0)", easing: ease }, { clipPath: "inset(0 0 0 0)", offset: 0.42 }, { clipPath: "inset(0 0 0 0)", offset: 0.58, easing: ease }, { clipPath: "inset(0 0 0 100%)" }], { duration: 760, fill: "forwards" }).onfinish = () => ink.remove();
  }

  document.addEventListener("click", async (event) => {
    const button = event.target.closest?.("button:is([data-copy], [data-copy-from])");
    if (!button) return;
    const from = button.dataset.copyFrom && document.querySelector(button.dataset.copyFrom), text = from ? from.value ?? from.innerText.trim() : button.dataset.copy;
    if (!(await window.copyText(text ?? ""))) { say(BLOCKED); window.notify?.(BLOCKED); return; }
    say("Copied.");
    const words = [...button.childNodes].findLast((node) => node.nodeType === 3 && node.textContent.trim());
    ticked(button, () => {
      if (!words) { button.copyName ??= button.getAttribute("aria-label") ?? ""; button.setAttribute("aria-label", "Copied"); return; }
      button.copyWords ??= words.textContent;
      button.style.minWidth = `${button.getBoundingClientRect().width}px`; // the button does not jump under the finger
      words.textContent = "Copied";
    }, () => { if (words) { words.textContent = button.copyWords; button.style.minWidth = ""; button.copyWords = undefined; } else button.setAttribute("aria-label", button.copyName); });
    button.dispatchEvent(new CustomEvent("copied", { bubbles: true, detail: { text } }));
  });
  window.inkReady("input[data-copy]", field);
})();
