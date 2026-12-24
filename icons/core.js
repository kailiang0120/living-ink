// Living Ink icons by themselves: no other part of the system is needed, and only the icons you import are in your page.
//   import { morph } from "living-ink/icons/core";   import "living-ink/icons/bell";   import "living-ink/icons/check";
//   <button><svg class="glyph" aria-hidden="true"><use href="#icon-bell"/></svg> Alerts</button>
// It also loads on a server, where svg("bell", { size: 20 }) gives the finished markup.
import { alone } from "./css.js";
import { start } from "./engine.js";

export { add, has, morph, play, svg, whenMissing } from "./engine.js";
export const css = alone();

if (typeof document !== "undefined") {
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(css);
  document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
}
