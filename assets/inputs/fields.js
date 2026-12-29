// Text field behaviour. Load after icons.js. It works for fields added later too.
//   data-clear on a button      clears its field
//   data-reveal on a button     shows and hides a password. data-reveal="Customer number" names something else that is hidden
//   data-error="…" on an input  the message to show when the browser's own rules (required, pattern,
//                               type, minlength) are not met; data-empty="…" for a required field left empty
//   data-all on a checkbox      ticks every other checkbox in its .check-list, and shows a dash when only some are
//   data-limit="200" on a textarea, with a .hint[data-count] in the same field, counts characters
// A whole form at once, by the names of its fields. Dropdowns, dates, tags, sliders and the rest all follow:
//   fillForm(form, { name: "Belt sander", days: 7, kinds: ["Wood"], remind: true })
//     shows this record. A field that is not named goes back to how the page wrote it, so fillForm(form) empties the form.
//     Old messages go, and nothing counts as changed. Names the form does not have are left alone
//   fillForm(form, values, { keep: true })   fills in only these, as if someone had typed them: they count as changes
//   readForm(form)                           what is in it now, by name
//   formChanges(form)                        what is different since it was filled: [{ name, label, field, inputs }]
// Filling sends "input" and "change" from each field, then "filled" from the form. A file cannot be filled in, only taken out,
// and a one-time code only emptied.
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
  function labelFor(input) {
    const field = input.closest(".field");
    const label = field?.querySelector("label, legend, .label") || input.labels?.[0];
    if (!label) return input.getAttribute("aria-label") || input.name || "Field";
    const copy = label.cloneNode(true);
    copy.querySelectorAll(".optional, .hint, input").forEach((part) => part.remove());
    return copy.textContent.trim();
  }
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  function removeSummary(box) {
    if (!box || box.dataset.closing) return;
    if (calm.matches) { box.remove(); return; }
    box.dataset.closing = "true";
    const h = box.offsetHeight;
    box.style.overflow = "hidden";
    box.animate([
      { height: `${h}px`, opacity: 1, marginBottom: getComputedStyle(box).marginBottom, paddingTop: getComputedStyle(box).paddingTop, paddingBottom: getComputedStyle(box).paddingBottom },
      { height: "0px", opacity: 0, marginBottom: "0px", paddingTop: "0px", paddingBottom: "0px" },
    ], { duration: 220, easing: "ease-in", fill: "forwards" }).finished.then(() => box.remove(), () => box.remove());
  }
  function renderSummary(form, focusBox = false) {
    if (!form?.matches("[data-summary]")) return;
    const wrong = [...form.querySelectorAll('[data-error][aria-invalid="true"], .picker .error:not([hidden])')]
      .filter((part) => !part.parentElement.closest("[hidden]"));
    let box = form.querySelector(":scope > .form-errors:not([data-closing])");
    if (!wrong.length) { removeSummary(box); return; }
    const created = !box;
    if (!box) {
      box = document.createElement("div");
      box.className = "notice danger form-errors";
      box.setAttribute("role", "alert");
      box.tabIndex = -1;
      form.prepend(box);
    }
    const items = wrong.map((part) => {
      const input = part.matches("[data-error]") ? part : part.closest(".picker").querySelector("input");
      if (!input.id) input.id = `field-id-${++count}`;
      const field = input.closest(".field");
      const message = field?.querySelector(":scope > .error")?.textContent.trim() || part.textContent.trim() || input.dataset.error || "Check this field.";
      return { input, label: labelFor(input), message };
    });
    const heading = `Fix ${items.length} ${items.length === 1 ? "problem" : "problems"} before continuing`;
    box.innerHTML = `${icon("error")}<div><strong>${heading}</strong><ul></ul></div>`;
    const list = box.querySelector("ul");
    for (const { input, label, message } of items) {
      const li = document.createElement("li");
      const link = document.createElement("a");
      link.href = `#${input.id}`;
      link.textContent = `${label}: ${message}`;
      link.addEventListener("click", (event) => {
        event.preventDefault();
        for (let fold = input.closest("details"); fold; fold = fold.parentElement.closest("details")) fold.open = true;
        const field = input.closest(".field");
        if (field) {
          delete field.dataset.jumped;
          void field.offsetWidth;
          field.dataset.jumped = "";
          setTimeout(() => { delete field.dataset.jumped; }, 950);
          field.scrollIntoView({ behavior: calm.matches ? "auto" : "smooth", block: "center" });
        }
        input.focus({ preventScroll: true });
      });
      li.append(link);
      list.append(li);
    }
    if (created && !calm.matches) {
      const h = box.offsetHeight;
      box.style.overflow = "hidden";
      box.animate([
        { height: "0px", opacity: 0, paddingTop: "0px", paddingBottom: "0px", marginBottom: "0px" },
        { height: `${h}px`, opacity: 1 },
      ], { duration: 260, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" }).finished.then(() => { box.style.overflow = ""; }, () => { box.style.overflow = ""; });
    }
    if (focusBox) {
      box.scrollIntoView({ behavior: calm.matches ? "auto" : "smooth", block: "nearest" });
      box.focus({ preventScroll: true });
    }
  }
  window.formSummary = (form) => {
    for (const part of form.querySelectorAll("[data-error]")) if (!part.parentElement.closest("[hidden]")) check(part);
    renderSummary(form, true);
  };
  function check(input) {
    const { validity, dataset } = input;
    // A date or time picker already says what is wrong with typed text
    if (input.nextElementSibling?.matches(".picker") && input.nextElementSibling.querySelector(".error:not([hidden])")) return false;
    const blank = validity.valueMissing || (input.required && !isTick(input) && !input.value.trim()); // spaces alone are no answer
    showError(input, blank ? dataset.empty ?? dataset.error : validity.valid ? "" : dataset.error);
    if (input.form?.querySelector(":scope > .form-errors")) renderSummary(input.form, false);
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
      reveal.setAttribute("aria-label", `${show ? "Hide" : "Show"} ${reveal.dataset.reveal || "password"}`);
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
    if (!wrong.length) return removeSummary(event.target.querySelector(":scope > .form-errors:not([data-closing])"));
    event.preventDefault();
    event.stopPropagation();
    if (event.target.matches("[data-summary]")) {
      renderSummary(event.target, true);
      return;
    }
    for (let fold = wrong[0].closest("details"); fold; fold = fold.parentElement.closest("details")) fold.open = true; // a folded field cannot be reached
    (wrong[0].matches("[data-error]") ? wrong[0] : wrong[0].closest(".picker").querySelector("input")).focus();
  }, true);
  // An emptied form starts again without old messages
  document.addEventListener("reset", ({ target }) => setTimeout(() => {
    target.querySelectorAll("textarea.input").forEach(fit);
    removeSummary(target.querySelector(":scope > .form-errors:not([data-closing])"));
    for (const input of target.querySelectorAll("[data-error]")) { delete input.dataset.touched; showError(input, ""); }
    target.querySelectorAll(":is(textarea, input)[data-limit]").forEach(counter);
    target.querySelectorAll("[data-all]").forEach(syncAll);
  }));

  /* ---------- A whole form at once ---------- */

  // One entry for each name: a group of radios or ticks is one answer
  function answers(form, off = false) {
    const all = new Map();
    for (const one of form.elements) {
      if (!one.name || (one.disabled && !off) || /^(submit|button|reset|image|fieldset|output)$/.test(one.type) || (one.type === "hidden" && !one.closest(".tags"))) continue;
      all.set(one.name, [...(all.get(one.name) ?? []), one]);
    }
    return all;
  }
  const several = (one) => one.type === "select-multiple", tagsOf = (one) => (one.type === "hidden" ? one.closest(".tags")?.querySelector("input:not([type=hidden])") : null);
  function read(list) {
    const [one] = list;
    if (one.type === "radio") return list.find((radio) => radio.checked)?.value ?? "";
    if (one.type === "checkbox") return list.length > 1 ? list.filter((box) => box.checked).map((box) => box.value) : one.checked;
    if (one.type === "file") return [...one.files].map((file) => file.name);
    if (several(one)) return [...one.selectedOptions].map((option) => option.value);
    return list.length > 1 ? list.map((each) => each.value) : one.value;
  }
  // How the page wrote it
  function first(list) {
    const [one] = list;
    if (one.type === "radio") return list.find((radio) => radio.defaultChecked)?.value ?? "";
    if (one.type === "checkbox") return list.length > 1 ? list.filter((box) => box.defaultChecked).map((box) => box.value) : one.defaultChecked;
    if (one.type === "file") return [];
    if (one.options) {
      const chosen = [...one.options].filter((option) => option.defaultSelected).map((option) => option.value);
      return several(one) ? chosen : chosen.at(-1) ?? [...one.options].find((option) => !option.disabled)?.value ?? "";
    }
    const own = (each) => { if (tagsOf(each)) return tagsOf(each).firstTags.join(", "); const twin = each.cloneNode(); twin.value = each.defaultValue; return twin.value; }; // a slider corrects its own value
    return list.length > 1 ? list.map(own) : own(one);
  }
  const text = (value) => (value === null || value === undefined ? "" : typeof value === "object" ? JSON.stringify(value) : String(value)); // weekly hours are an object
  function put(list, value) {
    const [one] = list, some = (Array.isArray(value) ? value : [value]).map(text);
    if (one.type === "file") { if (!some.join("")) { if (one.empty) one.empty(); else one.value = ""; } }
    else if (one.type === "radio") for (const radio of list) radio.checked = radio.value === text(value);
    else if (one.type === "checkbox") for (const box of list) box.checked = Array.isArray(value) ? some.includes(box.value) : typeof value === "string" && list.length > 1 ? box.value === value : Boolean(value);
    else if (several(one)) for (const option of one.options) option.selected = some.includes(option.value);
    else if (tagsOf(one)) { tagsOf(one).value = ""; tagsOf(one).setTags(Array.isArray(value) ? some : text(value).split(",").map((each) => each.trim()).filter(Boolean)); }
    else if (one.clearCode) one.clearCode();
    else {
      list.forEach((each, i) => { each.value = Array.isArray(value) ? some[i] ?? "" : text(value); });
      if (one.options && text(value) && one.value !== text(value)) console.warn(`fillForm: "${one.name}" has no choice "${value}".`);
    }
  }
  const tell = (list) => { const [one] = list; if (one.type === "file" || one.clearCode) return; for (const each of one.type === "radio" ? [list.find((radio) => radio.checked) ?? one] : list) if (!each.matches("[data-all]")) changed(each); };
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

  window.readForm = (form) => Object.fromEntries([...answers(form)].map(([name, list]) => [name, read(list)]));
  window.fillForm = (form, values = {}, { keep = false } = {}) => {
    const all = [...answers(form, true)].map(([name, list]) => [list, values[name] === undefined ? (keep ? undefined : first(list)) : values[name]]).filter(([list, value]) => value !== undefined && !(keep && same(read(list), value) && !unread(list)));
    form.filling = !keep; // the save bar waits until all of it is there
    // Every value first, then the news: the two ends of a range look at each other
    for (const [list, value] of all) put(list, value);
    for (const one of form.elements) if (one.type === "hidden" && values[one.name] !== undefined && !one.closest(".tags")) one.value = text(values[one.name]);
    for (const [list] of all) tell(list);
    if (keep) return;
    removeSummary(form.querySelector(":scope > .form-errors:not([data-closing])"));
    for (const input of form.querySelectorAll("[data-error], [aria-invalid]")) if (input.closest(".field")) { delete input.dataset.touched; showError(input, ""); }
    form.querySelectorAll(":is(textarea, input)[data-limit]").forEach(counter);
    form.querySelectorAll("textarea.input").forEach(fit);
    form.filling = false;
    form.start = window.readForm(form);
    form.dispatchEvent(new CustomEvent("filled", { bubbles: true }));
  };
  function called([one]) {
    if (one.dataset.label) return one.dataset.label;
    const field = one.closest(".field"), label = (isTick(one) && field?.querySelector("legend, .label")) || (isTick(one) ? one.closest("label") : field?.querySelector("label, legend, .label")) || one.labels?.[0];
    if (!label) return one.getAttribute("aria-label") ?? one.name;
    const words = label.cloneNode(true);
    words.querySelectorAll(".optional, .hint, input").forEach((part) => part.remove());
    return words.textContent.trim();
  }
  // A date that cannot be read has no value yet, but someone did type it
  const unread = ([one]) => !one.value && Boolean(one.nextElementSibling?.matches(".picker") && one.nextElementSibling.querySelector(".picker-field .input").value.trim());
  window.formChanges = (form, from = form.start) => [...answers(form)].filter(([name, list]) => !same(read(list), from && name in from ? from[name] : first(list)) || unread(list))
    .map(([name, list]) => ({ name, label: called(list), field: list[0].closest(".field") ?? list[0].closest(".check, .choice") ?? list[0].parentElement, inputs: list }));

  prepare(document);
  new MutationObserver((changes) => {
    for (const { addedNodes } of changes) for (const node of addedNodes) if (node.nodeType === 1) prepare(node);
  }).observe(document.body, { childList: true, subtree: true });
})();
