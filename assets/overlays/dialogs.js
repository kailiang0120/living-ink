// Dialogs and menus. Load after icons.js. Works for parts added later too.
//   <button data-dialog="id">                      opens <dialog class="dialog" id="id">, which grows out of that button
//   data-dismiss on a button inside                closes it without sending its form
//   data-light on the dialog                       a click outside closes it. Without this, a click outside only nudges it
//   data-guard on the dialog                       asks before typed things are lost: Close, Cancel, Escape and a click outside
//                                                 then lead to "Discard" or "Keep editing". Its fields need a name. Load fields.js too.
//                                                 A button that sends the form, and dialog.close() in your code, close it as always
//   openDialog(dialog, from)                       the same from your own code
//   <button popovertarget="id">                    opens <div class="menu" id="id" popover role="menu">
//     its items are button[role="menuitem"], or [role="menuitemradio"][aria-checked] for a choice that keeps its tick
(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const ease = "cubic-bezier(0.2, 0.8, 0.2, 1)";

  /* ---------- Dialogs ---------- */

  window.openDialog = (dialog, from = document.activeElement) => {
    // Where the button is, seen from where the dialog will be; the CSS starts and ends the motion there
    if (!from?.offsetWidth) from = document.activeElement; // an item of a menu that has just closed
    const box = from?.getBoundingClientRect?.();
    if (box?.width && from !== document.body) {
      dialog.style.setProperty("--from-x", `${box.left + box.width / 2 - innerWidth / 2}px`);
      dialog.style.setProperty("--from-y", `${box.top + box.height / 2 - innerHeight / 2}px`);
      dialog.style.setProperty("--from-size", "0.3");
    }
    dialog.returnValue = "";
    dialog.from = from;
    if (dialog.matches("[data-guard]")) for (const form of dialog.querySelectorAll("form")) form.start = window.readForm(form);
    dialog.showModal();
  };

  /* ---------- Asking before typed things are lost ---------- */

  const changesIn = (dialog) => (dialog.matches("[data-guard]") ? [...dialog.querySelectorAll("form")].flatMap((form) => window.formChanges(form)) : []);
  let asked = 0;
  // Every way out that is not saving comes through here
  function leave(dialog, how = "dismiss") {
    if (dialog.asking) return;
    // A date or a tag that is still being typed becomes a value when people leave its field
    const held = document.activeElement;
    if (dialog.matches("[data-guard]") && held?.closest?.("dialog") === dialog && held.closest(".picker, .tags")) held.blur();
    const changes = changesIn(dialog);
    if (changes.length) ask(dialog, changes, how); else dialog.close(how);
  }
  function ask(dialog, changes, how) {
    const box = document.createElement("div"), foot = dialog.querySelector(".actions"), id = `dialog-ask-${++asked}`, back = dialog.field;
    box.className = "dialog-ask";
    box.setAttribute("role", "group");
    box.setAttribute("aria-labelledby", id);
    box.innerHTML = `<p id="${id}"><strong></strong> <span></span></p><div class="actions"><button class="button secondary" type="button">Discard</button><button class="button" type="button">Keep editing</button></div>`;
    box.querySelector("strong").textContent = `${changes.length} ${changes.length === 1 ? "change" : "changes"} not saved`;
    box.querySelector("span").textContent = changes.map((one) => one.label).join(", ");
    for (const { field } of changes) field.toggleAttribute("data-changed", true); // the same drop as above a save bar
    if (foot) foot.after(box); else (dialog.querySelector("form") ?? dialog).append(box);
    const still = [...box.parentElement.children].filter((one) => one !== box && !one.inert);
    for (const one of still) one.inert = true;
    dialog.asking = (focus = true) => {
      dialog.asking = null;
      box.remove();
      for (const one of still) one.inert = false;
      for (const { field } of changes) field.removeAttribute("data-changed");
      if (focus) (back?.isConnected && back.offsetWidth ? back : changes[0].inputs[0]).focus();
    };
    const [discard, keep] = box.querySelectorAll("button");
    keep.addEventListener("click", () => dialog.asking());
    discard.addEventListener("click", () => {
      dialog.asking(false);
      for (const form of dialog.querySelectorAll("form")) window.fillForm(form, form.start);
      dialog.close(how);
    });
    keep.focus();
    if (!calm.matches) box.animate([{ opacity: 0, translate: "0 6px" }, { opacity: 1, translate: "0 0" }], { duration: 200, easing: ease });
  }
  document.addEventListener("focusin", ({ target }) => { const dialog = target.closest?.("dialog[data-guard]"); if (dialog && target.closest(".field, .check, .choice")) dialog.field = target; });
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || event.defaultPrevented || event.isComposing) return;
    const dialog = event.target.closest?.("dialog[data-guard][open]");
    if (!dialog || dialog.querySelector(":popover-open:not([popover=manual])")) return;
    event.preventDefault(); // browsers let a second Escape through, whatever the page says to the "cancel" event
    if (dialog.asking) dialog.asking(); else leave(dialog);
  });
  // The back gesture of a phone, and anything else that asks the browser to close it
  document.addEventListener("cancel", (event) => {
    const dialog = event.target;
    if (!dialog.matches?.("dialog[data-guard]") || !(dialog.asking || changesIn(dialog).length)) return;
    if (!event.cancelable) return void (dialog.forced = true);
    event.preventDefault();
    leave(dialog);
  }, true);
  document.addEventListener("close", (event) => {
    const dialog = event.target;
    if (!dialog.matches?.("dialog")) return;
    if (dialog.forced) { // the browser closed it all the same: it was not an answer
      dialog.forced = false;
      event.stopImmediatePropagation();
      dialog.showModal();
      if (dialog.asking) dialog.querySelector(".dialog-ask .button:last-child").focus(); else leave(dialog);
      return;
    }
    dialog.asking?.(false);
    // What opened it may be gone by now, or was never focused
    setTimeout(() => { const { from } = dialog; if (document.activeElement === document.body && from?.isConnected && from.offsetWidth) from.focus({ preventScroll: true }); });
  }, true);
  addEventListener("beforeunload", (event) => { if ([...document.querySelectorAll("dialog[data-guard][open]")].some((dialog) => changesIn(dialog).length)) { event.preventDefault(); event.returnValue = ""; } });

  document.addEventListener("click", (event) => {
    const { target } = event;
    const opener = target.closest?.("[data-dialog]");
    if (opener) return openDialog(document.getElementById(opener.dataset.dialog), opener);
    const dismiss = target.closest?.("dialog [data-dismiss]");
    if (dismiss) return leave(dismiss.closest("dialog"));
    // A Cancel button that sends the form with "cancel" is a way out too
    const cancel = target.closest?.('dialog[data-guard] button[value="cancel"]');
    if (cancel) { event.preventDefault(); leave(cancel.closest("dialog"), "cancel"); }
  });
  // A press that starts and ends on the backdrop. The target is the dialog itself, outside its box
  const outside = (event) => {
    if (!event.target.matches?.("dialog.dialog[open]")) return false;
    const box = event.target.getBoundingClientRect();
    return event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom;
  };
  let pressed = false;
  document.addEventListener("pointerdown", (event) => { pressed = outside(event); });
  document.addEventListener("click", (event) => {
    if (!pressed || !outside(event)) return;
    pressed = false;
    if (event.target.hasAttribute("data-light") && !event.target.asking) leave(event.target);
    else if (!calm.matches) event.target.animate([{ scale: 1 }, { scale: 1.015 }, { scale: 1 }], { duration: 220, easing: "ease-out" });
  });

  /* ---------- Menus ---------- */

  const itemsOf = (menu) => [...menu.querySelectorAll('[role^="menuitem"]:not(:disabled)')];
  let opener = null;
  document.addEventListener("click", (event) => { opener = event.target.closest?.("[popovertarget]") ?? opener; }, true);

  function place(menu, trigger) {
    const gap = 6;
    const box = trigger.getBoundingClientRect();
    menu.style.maxHeight = "";
    const { offsetWidth: width, offsetHeight: height } = menu;
    const below = innerHeight - box.bottom - gap * 2, above = box.top - gap * 2;
    const up = height > below && above > below;
    const right = box.left + width > innerWidth - gap; // line up with the button's other side
    menu.style.maxHeight = `${Math.max(80, up ? above : below)}px`;
    menu.style.left = `${Math.max(gap, Math.min(right ? box.right - width : box.left, innerWidth - width - gap))}px`;
    menu.style.top = `${up ? box.top - gap - menu.offsetHeight : box.bottom + gap}px`;
    return { up, right };
  }
  // The menu opens from a square the size of its button
  function open(menu) {
    const button = opener?.getAttribute("popovertarget") === menu.id ? opener : document.querySelector(`[popovertarget="${CSS.escape(menu.id)}"]`);
    // context.js says where it was opened. The menu of a split button hangs from the whole of it
    const trigger = menu.at ?? button.closest(".joined.split") ?? button;
    const { up, right } = place(menu, trigger);
    menu.style.visibility = "";
    if (!calm.matches) {
      const x = `calc(100% - ${Math.min(trigger.offsetWidth, menu.offsetWidth)}px)`, y = "calc(100% - 1.875rem)";
      const small = `inset(${up ? y : 0} ${right ? 0 : x} ${up ? 0 : y} ${right ? x : 0} round 8px)`;
      menu.animate([{ clipPath: small, opacity: 0 }, { opacity: 1, offset: 0.3 }, { clipPath: "inset(0 0 0 0 round 8px)" }], { duration: 240, easing: ease });
    }
    (menu.querySelector('[aria-checked="true"]') ?? itemsOf(menu)[0])?.focus({ preventScroll: true });
    // Follow the button while the page scrolls, and close once it is out of view
    const follow = (event) => {
      if (event.target instanceof Node && menu.contains(event.target)) return; // a resize comes from the window
      const { top, bottom } = trigger.getBoundingClientRect();
      if (bottom < 0 || top > innerHeight) menu.hidePopover();
      else place(menu, trigger);
    };
    addEventListener("scroll", follow, true);
    addEventListener("resize", follow);
    menu.addEventListener("beforetoggle", () => { removeEventListener("scroll", follow, true); removeEventListener("resize", follow); }, { once: true });
  }
  document.addEventListener("beforetoggle", (event) => {
    if (event.target.matches?.(".menu") && event.newState === "open") event.target.style.visibility = "hidden"; // until it is in place
  }, true);
  document.addEventListener("toggle", (event) => {
    if (event.target.matches?.(".menu") && event.newState === "open") open(event.target);
  }, true);

  document.addEventListener("click", (event) => {
    const item = event.target.closest?.('.menu [role^="menuitem"]');
    if (!item || item.disabled) return;
    if (item.getAttribute("role") === "menuitemradio") {
      const group = item.closest('[role="group"]') ?? item.closest(".menu");
      for (const other of group.querySelectorAll('[role="menuitemradio"]')) other.setAttribute("aria-checked", String(other === item));
    }
    if (item.getAttribute("role") === "menuitemcheckbox") return item.setAttribute("aria-checked", String(item.getAttribute("aria-checked") !== "true"));
    item.closest(".menu").hidePopover();
  }, true);

  // The ink follows the pointer or the arrow keys. A menu opened with the mouse starts without it
  const flows = new WeakMap();
  const inkOf = (menu) => { if (!flows.has(menu)) flows.set(menu, window.inkFlow?.(menu)); return flows.get(menu); };
  document.addEventListener("beforetoggle", (event) => { if (event.target.matches?.('.menu[role="menu"]')) inkOf(event.target)?.to(null); }, true);
  document.addEventListener("focusin", (event) => {
    const item = event.target.closest?.('.menu[role="menu"] [role^="menuitem"]');
    if (item && item.matches(":focus-visible")) inkOf(item.closest(".menu"))?.to(item);
  });
  document.addEventListener("pointermove", (event) => {
    const item = event.target.closest?.('.menu[role="menu"] [role^="menuitem"]');
    if (!item || item.disabled || event.pointerType !== "mouse" || item.hasAttribute("data-pointed")) return;
    const menu = item.closest(".menu");
    menu.querySelector("[data-pointed]")?.removeAttribute("data-pointed");
    item.setAttribute("data-pointed", "");
    item.focus({ preventScroll: true });
    inkOf(menu)?.to(item);
    menu.addEventListener("pointerleave", () => { menu.querySelector("[data-pointed]")?.removeAttribute("data-pointed"); inkOf(menu)?.to(null); }, { once: true });
  });

  let typed = "";
  let typing;
  document.addEventListener("keydown", (event) => {
    const { key, target } = event;
    // Down arrow on the button opens its menu
    if (key === "ArrowDown" && !event.defaultPrevented && target.matches?.("[popovertarget]")) {
      const menu = document.getElementById(target.getAttribute("popovertarget"));
      if (menu?.matches(".menu:not(:popover-open)")) { event.preventDefault(); opener = target; menu.showPopover(); }
      return;
    }
    const menu = target.closest?.('.menu[role="menu"]');
    if (!menu) return;
    const items = itemsOf(menu);
    const at = items.indexOf(document.activeElement);
    let to = { ArrowDown: at + 1, ArrowUp: at < 0 ? -1 : at - 1, Home: 0, End: items.length - 1 }[key];
    if (key === "Tab") return menu.hidePopover();
    if (to === undefined && key.length === 1 && key !== " " && !event.ctrlKey && !event.metaKey && !event.altKey) {
      clearTimeout(typing);
      typing = setTimeout(() => { typed = ""; }, 600);
      typed += key.toLowerCase();
      const turn = items.map((_, i) => (at + (typed.length > 1 ? 0 : 1) + i + items.length) % items.length);
      to = turn.find((i) => items[i].textContent.trim().toLowerCase().startsWith(typed));
      if (to === undefined) return;
    }
    if (to === undefined) return;
    event.preventDefault();
    items[(to + items.length) % items.length].focus();
  });
})();
