// Filter and tabs: one block of ink that slides to the choice. Load after icons.js. Works for parts added later too.
//   .filter > button[aria-pressed]              one choice; add class "several" for many
//   .filter.several > button[data-none]         clears every choice; hidden while there is nothing to clear
//   .tabs[role=tablist] > button[role=tab][aria-controls][aria-selected]   shows its .tab-panel, hides the others
// The pressed or selected state is set before your own click handler runs, so read it there.
(() => {
  const groups = ".filter:not(.several), .tabs";
  const chosen = (group) => group.querySelector(':scope > [aria-pressed="true"], :scope > [aria-selected="true"]');

  // Put the block behind the choice. The side in front moves first, so the block stretches and then settles.
  function place(group, slide) {
    const block = group.querySelector(":scope > .slide");
    const item = chosen(group);
    block.hidden = !item;
    if (!item || !group.clientWidth) return;
    const box = group.getBoundingClientRect(), to = item.getBoundingClientRect();
    const left = to.left - box.left + group.scrollLeft;
    block.classList.toggle("still", !slide || !block.style.left);
    block.classList.toggle("back", left < parseFloat(block.style.left));
    block.style.left = `${left}px`;
    block.style.right = `${group.clientWidth - left - to.width}px`;
    // Bring a choice that is partly out of view in, without moving the page
    const over = to.right - box.right, under = to.left - box.left;
    if (over > 0 || under < 0) group.scrollBy({ left: over > 0 ? over + 24 : under - 24, behavior: slide ? "smooth" : "instant" });
  }

  function prepare(root) {
    const found = root.matches?.(groups) ? [root] : root.querySelectorAll(groups);
    for (const group of found) {
      if (group.classList.contains("ready")) continue;
      const block = document.createElement("span");
      block.className = "slide";
      block.setAttribute("aria-hidden", "true");
      group.prepend(block);
      group.classList.add("ready");
      if (group.matches(".tabs")) roving(group);
      const size = new ResizeObserver(() => place(group, false)); // it also speaks once at the start, when all is laid out
      for (const item of [group, ...group.querySelectorAll(":scope > button")]) size.observe(item);
      new MutationObserver(() => { if (group.matches(".tabs")) roving(group); place(group, true); })
        .observe(group, { subtree: true, attributeFilter: ["aria-pressed", "aria-selected"] });
    }
    const several = root.matches?.(".filter.several") ? [root] : root.querySelectorAll(".filter.several");
    several.forEach(clearable);
  }

  // Only the selected tab is in the Tab order; arrow keys reach the rest
  function roving(list) {
    for (const tab of list.querySelectorAll('[role="tab"]')) tab.tabIndex = tab.getAttribute("aria-selected") === "true" ? 0 : -1;
  }
  function clearable(group) {
    const none = group.querySelector("[data-none]");
    if (none) none.hidden = !group.querySelector('[aria-pressed="true"]');
  }
  function select(tab) {
    const tabs = [...tab.parentElement.querySelectorAll('[role="tab"]')];
    const from = tabs.findIndex((item) => item.getAttribute("aria-selected") === "true");
    const to = tabs.indexOf(tab);
    if (from === to) return;
    tabs.forEach((item, i) => {
      item.setAttribute("aria-selected", String(i === to));
      const panel = document.getElementById(item.getAttribute("aria-controls"));
      if (!panel) return;
      panel.hidden = i !== to;
      panel.dataset.move = i === to ? (to > from ? "1" : "-1") : "";
    });
  }

  document.addEventListener("click", (event) => {
    const button = event.target.closest?.(".filter > button, .tabs > [role='tab']");
    if (!button || button.disabled) return;
    const group = button.parentElement;
    if (button.matches('[role="tab"]')) return select(button);
    if (!group.matches(".several")) {
      for (const other of group.querySelectorAll(":scope > [aria-pressed]")) other.setAttribute("aria-pressed", String(other === button));
      return;
    }
    if ("none" in button.dataset) {
      for (const other of group.querySelectorAll('[aria-pressed="true"]')) other.setAttribute("aria-pressed", "false");
      group.querySelector("[aria-pressed]").focus(); // Clear is about to disappear
    } else button.setAttribute("aria-pressed", String(button.getAttribute("aria-pressed") !== "true"));
    clearable(group);
  }, true);

  document.addEventListener("keydown", (event) => {
    if (!event.target.matches?.('.tabs > [role="tab"]')) return;
    const tabs = [...event.target.parentElement.querySelectorAll('[role="tab"]:not(:disabled)')];
    const at = tabs.indexOf(event.target);
    const to = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: tabs.length - 1 }[event.key];
    if (to === undefined) return;
    event.preventDefault();
    const tab = tabs[(to + tabs.length) % tabs.length];
    tab.focus({ preventScroll: true });
    tab.click();
  });

  prepare(document);
  new MutationObserver((changes) => {
    for (const { addedNodes } of changes) for (const node of addedNodes) if (node.nodeType === 1) prepare(node);
  }).observe(document.body, { childList: true, subtree: true });
})();
