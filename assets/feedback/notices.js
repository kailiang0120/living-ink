// Notices. Load after icons.js.
//   In the page: a button[data-close] inside .notice folds the notice away.
//   Pop-up:      notify("Return recorded.", { tone: "ok", action: "Undo", onAction: () => {} })
//     tone      "info" (default), "ok", "warn" or "danger"
//     onClose   called once when it has gone without its action: the moment to really do what could be undone until now
//     time      ms before it leaves: 5000, or 10000 with an action. "danger" stays until it is closed
//     returns   a function that closes it
// The light line around a pop-up shows the time left. Pointing at it or moving focus into it stops the clock.
(() => {
  const icons = { info: "info", ok: "success", warn: "clock", danger: "warning" };
  const glyph = (name, play) => `<svg class="glyph" aria-hidden="true"${play ? " data-play" : ""}><use href="#icon-${name}"/></svg>`;
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const ease = "cubic-bezier(0.2, 0.8, 0.2, 1)";
  const most = 3;

  document.addEventListener("click", (event) => {
    const notice = event.target.closest?.("[data-close]")?.closest(".notice, .announcement");
    if (!notice) return;
    const done = () => { notice.remove(); };
    if (calm.matches) return done();
    const { height, paddingTop, paddingBottom } = getComputedStyle(notice);
    const gap = parseFloat(getComputedStyle(notice.parentElement).rowGap) || 0;
    notice.style.overflow = "hidden";
    notice.animate([
      { height, paddingTop, paddingBottom, marginBottom: "0px", opacity: 1 },
      { opacity: 0, offset: 0.4 },
      { height: "0px", paddingTop: "0px", paddingBottom: "0px", marginBottom: `${-gap}px`, opacity: 0 },
    ], { duration: 280, easing: ease }).finished.then(done, done);
  });

  // The region exists from the start, so screen readers announce what is added to it
  const stack = document.createElement("div");
  stack.className = "toasts";
  stack.setAttribute("role", "status");
  stack.popover = "manual";
  document.body.append(stack);

  // Slide the others to their new places after one arrives or leaves
  function settle(change) {
    const before = new Map([...stack.children].map((item) => [item, item.getBoundingClientRect().top]));
    change();
    if (calm.matches) return;
    for (const [item, top] of before) {
      const by = item.isConnected ? top - item.getBoundingClientRect().top : 0;
      if (by) item.animate([{ translate: `0 ${by}px` }, { translate: "0 0" }], { duration: 260, easing: ease });
    }
  }

  window.notify = (text, { tone = "info", action, onAction, onClose, time = tone === "danger" ? 0 : action ? 10000 : 5000 } = {}) => {
    const toast = document.createElement("div");
    toast.className = `toast ${tone}`;
    if (tone === "danger") toast.setAttribute("role", "alert");
    toast.innerHTML = `${glyph(icons[tone] ?? "info", true)}<p></p>${action ? '<button class="toast-action" type="button"></button>' : ""}<button class="toast-close" type="button" aria-label="Close">${glyph("close")}</button><svg class="toast-time" aria-hidden="true"><rect pathLength="1"/></svg>`;
    toast.querySelector("p").textContent = text;
    if (action) toast.querySelector(".toast-action").textContent = action;
    if (action && text.length > 24) toast.classList.add("long"); // too long for one line beside a button on a phone

    let closed = false, acted = false;
    let timer;
    let left = time;
    let since;
    const line = toast.querySelector(".toast-time");
    if (!time) line.remove();
    const clock = time && !calm.matches ? line.firstElementChild.animate([{ strokeDashoffset: 0 }, { strokeDashoffset: 1 }], { duration: time, fill: "forwards" }) : null;
    clock?.pause();
    function run() {
      if (!time || closed || timer || toast.matches(":hover, :focus-within")) return;
      since = performance.now();
      timer = setTimeout(close, left);
      clock?.play();
    }
    function hold() {
      if (!timer) return;
      clearTimeout(timer);
      timer = 0;
      left = Math.max(1500, left - (performance.now() - since)); // always leave time to move away
      if (clock) { clock.pause(); clock.currentTime = time - left; }
    }
    function close() {
      if (closed) return;
      closed = true;
      if (!acted) onClose?.();
      toast.dataset.leaving = "";
      clearTimeout(timer);
      const remove = () => {
        settle(() => toast.remove());
        if (!stack.children.length && stack.matches(":popover-open")) stack.hidePopover();
      };
      if (calm.matches) return remove();
      toast.animate([{ opacity: 1, scale: 1 }, { opacity: 0, scale: 0.94 }], { duration: 140, easing: "ease-in", fill: "forwards" }).finished.then(remove, remove);
    }
    toast.addEventListener("pointerenter", hold);
    toast.addEventListener("pointerleave", run);
    toast.addEventListener("focusin", hold);
    toast.addEventListener("focusout", () => setTimeout(run));
    toast.addEventListener("keydown", (event) => { if (event.key === "Escape") { event.stopPropagation(); close(); } });
    toast.querySelector(".toast-close").addEventListener("click", close);
    toast.querySelector(".toast-action")?.addEventListener("click", () => { acted = true; close(); onAction?.(); });
    toast.close = close;

    // Back to the top layer, above a dialog that opened since
    if (stack.matches(":popover-open")) stack.hidePopover();
    stack.showPopover();
    settle(() => stack.append(toast));
    const open = [...stack.children].filter((item) => !("leaving" in item.dataset));
    open.slice(0, -most).forEach((item) => item.close());
    run();
    return close;
  };
})();
