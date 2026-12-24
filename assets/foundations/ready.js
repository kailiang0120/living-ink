// Sets up each part once, whenever its markup appears: in the page from the start, or added later by you or by a framework.
//   inkReady(".board", set)    calls set(element) for every one there is and every one to come. For making parts of your own.
// It gives back the same function for one element, for a part that is made in a script. Load it before the other parts.
(() => {
  if (window.inkReady) return;
  const kinds = [];
  let any = "";
  const once = (kind, one) => {
    if (!kind.done.has(one)) { kind.done.set(one, one); kind.done.set(one, kind.set(one) ?? one); }
    return kind.done.get(one);
  };
  const look = (root, some) => {
    for (const kind of some) for (const one of [...(root.matches?.(kind.name) ? [root] : []), ...root.querySelectorAll(kind.name)]) {
      try { once(kind, one); } catch (error) { reportError(error); } // one broken part does not stop the others
    }
  };
  window.inkReady = (name, set) => {
    const kind = { name, set, done: new WeakMap() };
    kinds.push(kind);
    any = kinds.map((one) => one.name).join();
    look(document, [kind]);
    return (one) => once(kind, one);
  };
  function watch() {
    look(document, kinds);
    new MutationObserver((changes) => {
      for (const { addedNodes } of changes) for (const node of addedNodes) if (node.nodeType === 1 && node.isConnected && any && !(node instanceof SVGElement) && (node.matches(any) || node.querySelector(any))) look(node, kinds);
    }).observe(document.documentElement, { childList: true, subtree: true });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", watch); else watch(); // never half a part
})();
