// Three small fields: a number with − and +, several tags, and a one-time code. Load after icons.js and fields.js.
// Each starts as a normal input with a label, inside a .field. Fields added later work too.
//
//   <input class="input" id="days" name="days" value="7" data-number data-min="1" data-max="14">
//     data-step="0.5"   data-unit="days"
//     Hold a button to keep counting. Up and Down count by one step, Page Up and Page Down by ten.
//
//   <input class="input" id="skills" name="skills" value="Wood, Metal" data-tags>
//     data-most="5" for a limit, required for at least one. The form sends them as one text: Wood, Metal
//     input.tags is the list, input.setTags(["Wood"]) replaces it, and the input sends "tags" when it changes
//
//   <input class="input" id="code" name="code" data-code="3-3">      groups of digits; "4" for one group
//     input.addEventListener("code", (event) => { …event.detail.code… })   when the last digit is in, then
//       event.detail.saved()            the ink dries and the code is accepted
//       event.detail.failed("words")    the digits stay, chosen, so typing replaces them
(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const make = (tag, className = "", text = "") => { const one = document.createElement(tag); if (className) one.className = className; one.textContent = text; return one; };
  const icon = (name) => `<svg class="glyph" aria-hidden="true"><use href="#icon-${name}"/></svg>`;
  const send = (input) => ["input", "change"].forEach((type) => input.dispatchEvent(new Event(type, { bubbles: true })));
  const status = (box) => { const one = make("span", "visually-hidden"); one.setAttribute("role", "status"); box.append(one); return one; };
  const labelOf = (input) => { const label = input.labels?.[0]?.cloneNode(true); label?.querySelector(".optional")?.remove(); return label?.textContent.trim() ?? ""; };
  // Our own rule for a field. fields.js shows the words, and stops the form
  const rule = (input, words) => {
    input.setCustomValidity(words);
    if (words) input.dataset.error = words;
    if (input.form) input.form.noValidate = true;
  };

  /* ---------- Number ---------- */

  function number(input) {
    const { min, max, step = "1", unit = "" } = input.dataset, by = Number(step), places = (step.split(".")[1] ?? "").length;
    const least = min === undefined ? -Infinity : Number(min), most = max === undefined ? Infinity : Number(max);
    const box = make("div", "number"), seat = make("div", "number-seat"), name = labelOf(input), buttons = {};
    input.before(box);
    input.type = "text";
    input.inputMode = least < 0 ? "text" : places ? "decimal" : "numeric"; // some phones have no minus on the number keys
    input.autocomplete = "off";
    input.setAttribute("role", "spinbutton");
    if (min !== undefined) input.setAttribute("aria-valuemin", min);
    if (max !== undefined) input.setAttribute("aria-valuemax", max);
    seat.append(input);
    for (const [way, sign, word] of [[-1, "minus", "less"], [1, "add", "more"]]) {
      const button = buttons[way] = make("button", "button light icon");
      button.type = "button";
      button.tabIndex = -1; // the arrow keys do the same from the field
      button.innerHTML = icon(sign);
      button.setAttribute("aria-label", `One step ${word}: ${name}`);
      let held = false, timer = 0;
      const stop = () => { clearTimeout(timer); timer = 0; };
      button.addEventListener("pointerdown", (event) => {
        held = false;
        if (event.button) return;
        const again = () => { held = true; if (!count(way)) return stop(); timer = setTimeout(again, 90); };
        timer = setTimeout(again, 420);
        addEventListener("pointerup", stop, { once: true });
        addEventListener("pointercancel", stop, { once: true });
      });
      button.addEventListener("click", () => { if (!held) count(way); held = false; });
      button.addEventListener("contextmenu", (event) => { if (held) event.preventDefault(); });
    }
    box.append(buttons[-1], seat, buttons[1]);
    if (unit) { const words = make("span", "number-unit", unit); words.setAttribute("aria-hidden", "true"); box.append(words); }

    const read = () => { const text = input.value.normalize("NFKC").replace(/,/g, "").trim(); return text === "" ? null : Number(text); };
    function look() {
      const now = read(), wrong = now !== null && (!Number.isFinite(now) || now < least || now > most);
      const range = min !== undefined && max !== undefined ? `Enter a number from ${min} to ${max}.` : min !== undefined ? `Enter ${min} or more.` : max !== undefined ? `Enter ${max} or less.` : "Enter a number.";
      rule(input, wrong ? (Number.isFinite(now) ? range : min !== undefined && max !== undefined ? range : "Enter a number.") : "");
      if (Number.isFinite(now) && now !== null) { input.setAttribute("aria-valuenow", now); if (unit) input.setAttribute("aria-valuetext", `${input.value} ${unit}`); } else { input.removeAttribute("aria-valuenow"); input.removeAttribute("aria-valuetext"); }
      buttons[-1].disabled = input.disabled || input.readOnly || (now !== null && now <= least);
      buttons[1].disabled = input.disabled || input.readOnly || (now !== null && now >= most);
    }
    function set(next, way) {
      const old = input.value;
      input.value = String(Number(next.toFixed(places)));
      if (input.value === old) return false;
      roll(old, input.value, way);
      send(input);
      return true;
    }
    function count(way, many = 1) {
      if (input.disabled || input.readOnly) return false;
      const now = read(), start = Number.isFinite(now) && now !== null ? now + way * by * many : Number.isFinite(least) ? least : 0;
      return set(Math.min(most, Math.max(least, start)), way);
    }
    // Only the digits that change roll, up for more and down for less
    function roll(old, now, way) {
      seat.querySelector(".number-roll")?.remove();
      if (calm.matches || !old) return;
      const reel = make("span", "number-roll"), from = old.padStart(now.length), to = now;
      reel.setAttribute("aria-hidden", "true");
      [...to].forEach((digit, i) => {
        const place = make("span", "", digit), before = from[from.length - to.length + i];
        if (before !== digit) { place.dataset.was = before.trim(); place.className = "rolls"; place.style.setProperty("--way", way); }
        reel.append(place);
      });
      seat.append(reel);
      const end = () => reel.remove();
      reel.lastElementChild.addEventListener("animationend", end);
      setTimeout(end, 260);
    }
    input.addEventListener("input", look);
    input.addEventListener("keydown", (event) => {
      const go = { ArrowUp: [1, 1], ArrowDown: [-1, 1], PageUp: [1, 10], PageDown: [-1, 10] }[event.key];
      if (!go || event.isComposing || event.altKey || event.ctrlKey || event.metaKey) return;
      event.preventDefault();
      count(...go);
    });
    input.form?.addEventListener("reset", () => setTimeout(look));
    look();
  }

  /* ---------- Tags ---------- */

  const split = (text) => text.split(/[,，、;\n\t]+/).map((one) => one.trim().replace(/\s+/g, " ")).filter(Boolean);
  function tags(input) {
    const box = make("div", "input tags"), value = make("input"), most = Number(input.dataset.most) || Infinity, required = input.required, wasError = input.dataset.error;
    const start = split(input.value);
    let list = [];
    value.type = "hidden";
    value.name = input.name;
    input.removeAttribute("name");
    input.classList.remove("input"); // the box around it looks like the field now
    input.required = false; // the empty typing place is not the answer; the tags are
    if (required) input.setAttribute("aria-required", "true");
    input.value = "";
    input.autocomplete = "off";
    input.setAttribute("enterkeyhint", "enter");
    input.before(box);
    box.append(input, value);
    const said = status(box), chips = () => [...box.querySelectorAll(".tag-chip")];
    const same = (one, two) => one.toLocaleLowerCase() === two.toLocaleLowerCase();
    if (input.disabled) box.toggleAttribute("data-off", true);

    function keep(tell = true) {
      value.value = list.join(", ");
      rule(input, required && !list.length ? input.dataset.empty ?? wasError ?? "Add at least one." : "");
      input.setAttribute("aria-description", list.length ? `Added: ${list.join(", ")}` : "");
      if (!tell) return;
      // Once there is a tag, the message goes at once
      input.dispatchEvent(new Event("input", { bubbles: true }));
      input.dispatchEvent(new CustomEvent("tags", { bubbles: true, detail: { tags: [...list] } }));
    }
    function chip(word, fresh) {
      const one = make("button", "chip tag-chip");
      one.type = "button";
      one.disabled = input.disabled;
      one.append(make("span", "", word));
      one.insertAdjacentHTML("beforeend", icon("close"));
      one.setAttribute("aria-label", `Remove ${word}`);
      if (fresh) { one.toggleAttribute("data-fresh", true); setTimeout(() => one.removeAttribute("data-fresh"), 900); }
      one.addEventListener("click", () => remove(one));
      input.before(one);
    }
    function add(words) {
      let added = 0;
      for (const word of words) {
        const twin = list.findIndex((one) => same(one, word));
        if (twin >= 0) {
          // Already there: that tag shows itself instead
          const one = chips()[twin];
          one.removeAttribute("data-seen");
          void one.offsetWidth;
          one.toggleAttribute("data-seen", true);
          setTimeout(() => one.removeAttribute("data-seen"), 700);
          said.textContent = `${word} is already added.`;
          continue;
        }
        if (list.length >= most) { full(word); return false; }
        list.push(word);
        chip(word, true);
        added++;
        said.textContent = `${word} added.`;
      }
      if (added) keep();
      return true;
    }
    function full(word) {
      input.value = word;
      window.fieldError?.(input, `At most ${most}. Remove one first.`);
      said.textContent = `At most ${most}. Remove one first.`;
    }
    function remove(one) {
      const at = chips().indexOf(one), [word] = list.splice(at, 1), next = one.nextElementSibling.matches(".tag-chip") ? one.nextElementSibling : input, held = document.activeElement === one;
      const others = calm.matches ? [] : [...chips().slice(at + 1), input].map((part) => [part, part.getBoundingClientRect()]);
      one.remove();
      for (const [part, was] of others) {
        const now = part.getBoundingClientRect(), x = was.left - now.left, y = was.top - now.top;
        if (part !== input && (x || y)) part.animate([{ translate: `${x}px ${y}px` }, { translate: "0 0" }], { duration: 220, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" });
      }
      if (held) next.focus();
      said.textContent = `${word} removed.`;
      window.fieldError?.(input, "");
      keep();
    }
    const take = () => { const words = split(input.value); if (!words.length) return true; input.value = ""; return add(words); };

    input.addEventListener("input", (event) => {
      if (event.isComposing) return; // Chinese and Japanese typing is not finished yet
      if (input.getAttribute("aria-invalid") === "true" && !input.validationMessage) window.fieldError?.(input, "");
      if (/[,，、;]/.test(input.value)) take();
    });
    input.addEventListener("compositionend", () => { if (/[,，、;]/.test(input.value)) take(); });
    input.addEventListener("paste", (event) => {
      const text = event.clipboardData?.getData("text") ?? "";
      if (!/[,，、;\n\t]/.test(text.trim())) return;
      event.preventDefault();
      add(split(input.value + text));
      if (list.length < most) input.value = "";
    });
    input.addEventListener("keydown", (event) => {
      if (event.isComposing || event.keyCode === 229) return;
      if (event.key === "Enter" && input.value.trim()) { event.preventDefault(); take(); } // with nothing typed, Enter sends the form as usual
      else if (["Backspace", "ArrowLeft"].includes(event.key) && !input.selectionEnd && list.length) { event.preventDefault(); chips().at(-1).focus(); }
    });
    // Backspace goes to the last tag first, and only the second one removes it
    box.addEventListener("keydown", (event) => {
      const one = event.target.closest(".tag-chip");
      if (!one) return;
      const all = chips(), at = all.indexOf(one);
      if (event.key === "ArrowLeft") all[Math.max(0, at - 1)].focus();
      else if (event.key === "ArrowRight") (all[at + 1] ?? input).focus();
      else if (["Backspace", "Delete"].includes(event.key)) { event.preventDefault(); remove(one); }
      else if (event.key.length === 1 && event.key !== " " && !event.ctrlKey && !event.metaKey) input.focus(); // typing goes on in the field
    });
    input.addEventListener("blur", take);
    box.addEventListener("pointerdown", (event) => { if (event.target === box) { event.preventDefault(); input.focus(); } });
    input.firstTags = start;
    input.setTags = (words, tell = true) => { chips().forEach((one) => one.remove()); list = []; for (const word of words) if (!list.some((one) => same(one, word))) { list.push(word); chip(word); } keep(tell); };
    Object.defineProperty(input, "tags", { get: () => [...list] });
    (value.form ?? input.form)?.addEventListener("reset", () => setTimeout(() => { input.value = ""; input.setTags(start, false); }));
    input.setTags(start, false);
  }

  /* ---------- One-time code ---------- */

  function code(input) {
    const groups = input.dataset.code.split("-").map(Number), long = groups.reduce((sum, one) => sum + one, 0);
    const box = make("div", "code"), row = make("div", "code-cells"), cells = [];
    row.setAttribute("aria-hidden", "true");
    for (const many of groups) { const group = make("div"); for (let i = 0; i < many; i++) { const cell = make("span"); cells.push(cell); group.append(cell); } row.append(group); }
    row.insertAdjacentHTML("beforeend", icon("check"));
    input.before(box);
    input.type = "text";
    input.inputMode = "numeric";
    input.autocomplete = "one-time-code"; // phones offer the code from the message
    input.spellcheck = false;
    input.classList.remove("input"); // the drawn cells are the field now, so it has no border of its own
    box.append(input, row);
    const said = status(box);
    let before = "", turn = 0;

    const clean = (text) => text.normalize("NFKC").replace(/\D/g, "").slice(0, long);
    function draw() {
      const now = input.value, here = document.activeElement === input, all = here && now.length > 0 && input.selectionStart === 0 && input.selectionEnd === now.length;
      cells.forEach((cell, i) => {
        const digit = now[i] ?? "";
        if (cell.textContent !== digit || (digit && i >= before.length)) {
          cell.textContent = digit;
          cell.removeAttribute("data-stamp");
          if (digit) { void cell.offsetWidth; cell.style.setProperty("--wait", `${Math.max(0, i - before.length) * 45}ms`); cell.toggleAttribute("data-stamp", true); }
        }
        cell.toggleAttribute("data-here", here && !input.readOnly && (all || i === Math.min(now.length, long - 1)));
        cell.toggleAttribute("data-caret", here && !input.readOnly && i === now.length);
      });
      before = now;
    }
    function ask() {
      const mine = ++turn;
      input.readOnly = true;
      box.dataset.state = "wet";
      box.setAttribute("aria-busy", "true");
      said.textContent = "Checking the code.";
      draw();
      const answer = () => { if (mine !== turn) return false; turn++; box.removeAttribute("aria-busy"); return true; };
      input.dispatchEvent(new CustomEvent("code", { bubbles: true, detail: { code: input.value,
        saved: (words = "Code accepted.") => { if (!answer()) return; box.dataset.state = "done"; said.textContent = words; draw(); },
        failed: (words = "That code does not match. Check it and try again.") => {
          if (!answer()) return;
          delete box.dataset.state;
          input.readOnly = false;
          rule(input, words); // it stays wrong, and the message stays, until the code changes
          window.fieldError?.(input, words);
          said.textContent = words;
          if (document.activeElement === input) input.select();
          draw();
        } } }));
    }
    input.addEventListener("input", () => {
      const now = clean(input.value), grew = now !== before;
      if (input.value !== now) input.value = now;
      if (input.getAttribute("aria-invalid") === "true") window.fieldError?.(input, "");
      rule(input, now && now.length < long ? `Enter all ${long} digits.` : "");
      draw();
      if (grew && now.length === long) ask();
    });
    // The digits are drawn, so the caret stays at the end, or the whole code is chosen
    const tidy = () => {
      if (document.activeElement !== input) return;
      const { value: { length }, selectionStart: from, selectionEnd: to } = input;
      if (!(from === length && to === length) && !(from === 0 && to === length)) input.setSelectionRange(length, length);
      draw();
    };
    document.addEventListener("selectionchange", tidy);
    input.addEventListener("focus", () => { if (input.value.length === long && !input.readOnly) input.select(); tidy(); draw(); });
    input.addEventListener("blur", () => setTimeout(draw));
    input.form?.addEventListener("reset", () => setTimeout(() => input.clearCode()));
    input.clearCode = () => { turn++; input.value = ""; input.readOnly = false; delete box.dataset.state; box.removeAttribute("aria-busy"); rule(input, ""); window.fieldError?.(input, ""); draw(); };
    input.value = clean(input.value);
    before = input.value;
    draw();
  }

  const kinds = [["number", number], ["tags", tags], ["code", code]];
  const prepare = (root) => {
    for (const [kind, build] of kinds) for (const input of root.querySelectorAll(`input[data-${kind}]:not([data-ready])`)) { input.dataset.ready = ""; build(input); }
  };
  prepare(document);
  new MutationObserver((changes) => {
    for (const { addedNodes } of changes) for (const node of addedNodes) if (node.nodeType === 1 && node.isConnected && (node.matches("input") || node.querySelector("input"))) prepare(node.parentElement ?? node);
  }).observe(document.body, { childList: true, subtree: true });
})();
