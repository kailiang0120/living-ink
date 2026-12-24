// Text field behaviour. Load after icons.js. It works for fields added later too.
//   data-clear on a button      clears its field
//   data-reveal on a button     shows and hides a password
//   data-error="…" on an input  the message to show when the browser's own rules (required, pattern,
//                               type, minlength) are not met; data-empty="…" for a required field left empty
//   data-all on a checkbox      ticks every other checkbox in its .check-list, and shows a dash when only some are
//   data-limit="200" on a textarea, with a .hint[data-count] in the same field, counts characters
(() => {
  const icon = (name) => `<svg class="glyph" aria-hidden="true" data-play><use href="#icon-${name}"/></svg>`;
  const inputOf = (part) => part.closest(".input-wrap").querySelector(".input");
  const changed = (input) => ["input", "change"].forEach((type) => input.dispatchEvent(new Event(type, { bubbles: true })));
  let count = 0;

  // Long text grows with what is typed. Browsers without field-sizing get the height from here
  const grows = CSS.supports("field-sizing", "content");
  function fit(area) {
    if (grows || !area.matches?.("textarea.input") || !area.offsetWidth) return;
    area.style.setProperty("--grown", "auto");
    area.style.setProperty("--grown", `${area.scrollHeight + area.offsetHeight - area.clientHeight}px`);
  }
  if (!grows) for (const type of ["input", "focusin", "focusout"]) document.addEventListener(type, ({ target }) => fit(target));

  // The clear button hides while :placeholder-shown matches, which needs a placeholder to exist
  const prepare = (root) => {
    for (const button of root.querySelectorAll(".input-wrap [data-clear]")) {
      const input = inputOf(button);
      if (!input.hasAttribute("placeholder")) input.placeholder = " ";
    }
    root.querySelectorAll(":is(textarea, input)[data-limit]").forEach(counter);
    root.querySelectorAll("textarea.input").forEach(fit);
    root.querySelectorAll("[data-all]").forEach(syncAll);
    // Our messages replace the browser's own error bubbles
    root.querySelectorAll("[data-error]").forEach((input) => { if (input.form) input.form.noValidate = true; });
  };

  function showError(input, message) {
    const field = input.closest(".field");
    let error = field.querySelector(":scope > .error");
    const described = new Set((input.getAttribute("aria-describedby") ?? "").split(" ").filter(Boolean));
    if (!message) {
      if (error) { described.delete(error.id); error.remove(); }
      input.removeAttribute("aria-invalid");
    } else {
      if (!error) {
        error = document.createElement("span");
        error.className = "error";
        error.id = `field-error-${++count}`;
        field.append(error);
      }
      error.textContent = message;
      described.add(error.id);
      input.setAttribute("aria-invalid", "true");
    }
    if (described.size) input.setAttribute("aria-describedby", [...described].join(" "));
    else input.removeAttribute("aria-describedby");
  }
  window.fieldError = showError; // for messages from a server: fieldError(input, "words"), or no words to clear it
  function check(input) {
    const { validity, dataset } = input;
    // A date or time picker already says what is wrong with typed text
    if (input.nextElementSibling?.matches(".picker") && input.nextElementSibling.querySelector(".error:not([hidden])")) return false;
    const blank = validity.valueMissing || (input.required && !isTick(input) && !input.value.trim()); // spaces alone are no answer
    showError(input, blank ? dataset.empty ?? dataset.error : validity.valid ? "" : dataset.error);
    return validity.valid && !blank;
  }

  const isTick = (input) => input.type === "checkbox" || input.type === "radio";
  const others = (all) => [...all.closest(".check-list").querySelectorAll('input[type="checkbox"]:not([data-all], :disabled)')];
  function syncAll(all) {
    const list = others(all);
    const on = list.filter((input) => input.checked).length;
    all.checked = on > 0 && on === list.length;
    all.indeterminate = on > 0 && on < list.length;
  }

  function counter(area) {
    const line = area.closest(".field").querySelector("[data-count]");
    const left = Number(area.dataset.limit) - area.value.length;
    const amount = Math.abs(left), characters = amount === 1 ? "character" : "characters";
    line.textContent = left < 0 ? `${amount} ${characters} too many.` : `${amount} ${characters} left.`;
    line.className = left < 0 ? "error" : "hint";
    // Read aloud only near the limit, not on every key
    line.setAttribute("aria-live", left <= 20 ? "polite" : "off");
    if (left < 0) area.setAttribute("aria-invalid", "true");
    else area.removeAttribute("aria-invalid");
  }

  document.addEventListener("click", (event) => {
    const clear = event.target.closest(".input-wrap [data-clear]");
    if (clear) {
      const input = inputOf(clear);
      input.value = "";
      input.focus();
      changed(input);
    }
    const reveal = event.target.closest(".input-wrap [data-reveal]");
    if (reveal) {
      const input = inputOf(reveal);
      const show = input.type === "password";
      input.type = show ? "text" : "password";
      reveal.setAttribute("aria-label", show ? "Hide password" : "Show password");
      window.morphIcon?.(reveal, show ? "eye-off" : "eye");
    }
  });
  document.addEventListener("focusin", (event) => {
    const lead = event.target.matches(".input-wrap .input") && event.target.parentElement.querySelector(".lead[data-icon]");
    if (lead) window.playIcon?.(lead);
  });
  // Check on leaving the field; once it shows an error, clear it as soon as it is fixed. While a finger or button is down
  // the message waits: it would push the button that is being pressed away from under it
  let down = false;
  const waiting = new Set();
  const up = () => { down = false; setTimeout(() => { waiting.forEach((input) => { if (input.isConnected && document.activeElement !== input) check(input); }); waiting.clear(); }); };
  document.addEventListener("pointerdown", () => { down = true; }, true);
  for (const type of ["pointerup", "pointercancel", "dragend"]) document.addEventListener(type, up, true);
  document.addEventListener("focusout", ({ target }) => {
    if (!target.matches("[data-error]") || ((isTick(target) || !target.value) && !target.dataset.touched)) return;
    if (down) waiting.add(target); else check(target);
  });
  document.addEventListener("input", (event) => {
    const { target } = event;
    if (isTick(target)) {
      const all = target.closest(".check-list")?.closest(".field, .panel, form")?.querySelector("[data-all]");
      if (target === all) for (const input of others(all)) { if (input.checked !== all.checked) { input.checked = all.checked; input.dispatchEvent(new Event("change", { bubbles: true })); } }
      else if (all) syncAll(all);
      // Any radio in the group answers the question, not only the one that holds the message
      const wrong = target.closest(".field")?.querySelector('[data-error][aria-invalid="true"]');
      if (wrong && wrong !== target && wrong.validity.valid) check(wrong);
    }
    if (target.matches("[data-error]")) {
      target.dataset.touched = "true";
      if (target.getAttribute("aria-invalid") === "true" && target.validity.valid) check(target);
    }
    if (target.matches("[data-limit]")) counter(target);
  });
  // A form checks every field at once and takes the person to the first problem
  document.addEventListener("submit", (event) => {
    // Our dropdowns and pickers hide the real input, so look for a hidden parent, not a hidden input. A date or time that
    // cannot be read stops the form too, also without data-error
    const wrong = [...event.target.querySelectorAll("[data-error], .picker .error:not([hidden])")].filter((part) => !part.parentElement.closest("[hidden]") && (!part.matches("[data-error]") || !check(part)));
    if (!wrong.length) return;
    event.preventDefault();
    event.stopPropagation();
    for (let fold = wrong[0].closest("details"); fold; fold = fold.parentElement.closest("details")) fold.open = true; // a folded field cannot be reached
    (wrong[0].matches("[data-error]") ? wrong[0] : wrong[0].closest(".picker").querySelector("input")).focus();
  }, true);
  // An emptied form starts again without old messages
  document.addEventListener("reset", ({ target }) => setTimeout(() => {
    target.querySelectorAll("textarea.input").forEach(fit);
    for (const input of target.querySelectorAll("[data-error]")) { delete input.dataset.touched; showError(input, ""); }
    target.querySelectorAll(":is(textarea, input)[data-limit]").forEach(counter);
    target.querySelectorAll("[data-all]").forEach(syncAll);
  }));

  prepare(document);
  new MutationObserver((changes) => {
    for (const { addedNodes } of changes) for (const node of addedNodes) if (node.nodeType === 1) prepare(node);
  }).observe(document.body, { childList: true, subtree: true });
})();
