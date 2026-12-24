// Icons that load themselves. Put this in a page without a bundler, and write any icon by its name:
//   <script type="module" src="icons/lazy.js"></script>
//   <svg class="glyph" aria-hidden="true"><use href="#icon-kettle"/></svg>
// Only the icons that are on the page are fetched, one small file each. An icon that comes later is fetched when it comes.
import { whenMissing } from "./core.js";

const asked = new Map();
export function load(name) {
  if (!/^[a-z][\w-]*$/.test(name) || document.getElementById(`icon-${name}`)) return Promise.resolve(); // the page has its own drawing with this name
  if (!asked.has(name)) asked.set(name, import(new URL(`./one/${name}.js`, import.meta.url).href).then(() => {}, () => console.warn(`There is no icon called "${name}"`)));
  return asked.get(name);
}
whenMissing(load);
export { add, has, morph, play, svg } from "./core.js";
