// Page header that follows. Load after icons.js. Markup: references/components.md.
//   <header class="page-header" data-follow>       once its title has scrolled away, a slim bar with the title and the
//                                                  main button (the last one in .actions) slides in at the top
(() => {
  const scrollerOf = (element) => {
    for (let box = element.parentElement; box && box !== document.body; box = box.parentElement) {
      if (/auto|scroll/.test(getComputedStyle(box).overflowY)) return box;
    }
    return null;
  };

  window.inkReady(".page-header[data-follow]", (header) => {
    const title = header.querySelector(".page-title");
    const main = header.querySelector(".actions > .button:last-of-type");
    const scroller = scrollerOf(header);

    const bar = document.createElement("div");
    bar.className = "page-bar";
    bar.inert = true; // the header itself is what people and screen readers use; this copy is only for reaching back
    bar.innerHTML = '<div><strong></strong></div>';
    if (main) {
      const copy = main.cloneNode(true);
      copy.removeAttribute("id");
      if (!copy.dataset.dialog) copy.addEventListener("click", () => main.click());
      bar.firstChild.append(copy);
    }
    header.before(bar);

    let watcher;
    function watch() {
      // Stop below a bar that is already fixed to the top
      const above = scroller ? null : [...document.querySelectorAll(".topbar, .menu-bar")].find((one) => one.offsetHeight && getComputedStyle(one).position === "sticky");
      const top = above?.offsetHeight ?? 0;
      const inset = scroller ? parseFloat(getComputedStyle(scroller).paddingTop) : 0; // sticky counts from inside the padding
      bar.style.top = `${top - inset}px`;
      watcher?.disconnect();
      watcher = new IntersectionObserver((news) => { const entry = news.at(-1);
        const gone = !entry.isIntersecting && entry.boundingClientRect.bottom <= entry.rootBounds.top + 1;
        bar.querySelector("strong").textContent = title.textContent;
        bar.toggleAttribute("data-shown", gone);
        bar.inert = !gone;
      }, { root: scroller, rootMargin: `-${top}px 0px 0px 0px` });
      watcher.observe(title);
    }
    addEventListener("resize", watch);
    watch();
  });
})();
