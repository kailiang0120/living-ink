// Footer. Load after ink.js. Markup: references/components.md.
// The name is set as wide as the page and floats half under the ink, which rises the first time the end is reached.
// Touching the surface makes waves, and pressing the name lets a drop fall.
(() => {
  window.inkReady(".footer", (footer) => {
    const strip = footer.querySelector(".footer-name");
    const name = strip?.firstElementChild;
    if (name) {
      let width = 0;
      const fit = () => {
        if (!strip.clientWidth) return;
        strip.style.height = "";
        name.style.fontSize = "100px";
        const size = (100 * strip.clientWidth) / name.offsetWidth;
        name.style.fontSize = `${size.toFixed(2)}px`;
        strip.style.height = `${Math.floor(name.offsetHeight)}px`; // a whole number, so no seam shows below it
      };
      new ResizeObserver(() => { if (strip.clientWidth !== width) { width = strip.clientWidth; requestAnimationFrame(fit); } }).observe(strip);
      document.fonts?.ready.then(fit);

      const LEVEL = 0.5; // the middle of the small letters
      inkPool(strip);
      const watcher = new IntersectionObserver((news) => { const { isIntersecting } = news.at(-1);
        if (!isIntersecting) return;
        watcher.disconnect();
        strip.fill(LEVEL);
      }, { threshold: 0.6 });
      watcher.observe(strip);
      strip.addEventListener("click", (event) => strip.fill(LEVEL, true, event.clientX - strip.getBoundingClientRect().left));
    }
    footer.querySelector("[data-to-top]")?.addEventListener("click", () => {
      scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    });
  });
})();
