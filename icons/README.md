# The icons, by themselves

Every icon of Living Ink, drawn by us, each with a movement that shows what it means. They work without the rest of the system, have no dependencies, and a page only loads the ones it uses. See them all in the [icon library](../examples/icons.html).

## Use them

The markup is always the same. The icon takes the colour of the words beside it, and plays when people point at its link, button or label or reach it by keyboard:

```html
<button type="button">
  <svg class="glyph" aria-hidden="true"><use href="#icon-bell"/></svg>
  Alerts
</button>
```

There are four ways to load them. Choose one.

| You have | Write | What is loaded |
|---|---|---|
| A bundler | `import "living-ink/icons/bell";` for each icon | Those icons |
| A page without one | `<script type="module" src="icons/lazy.js"></script>` | One small file for each icon on the page, also for icons that come later |
| A page that wants one file | `npx living-ink@latest icons bell check --out icons.js` | A plain script with those icons |
| The whole system | Nothing: `icons.js` and `icons.css` in `assets/` have them all | Every icon |

For `lazy.js`, put this whole folder on your site. Then open `icons/lazy.js` in the browser once: you must see a script. Some hosts answer for a file that is not there with your first page, and the icons stay empty without an error. To look for a name, use the library, or `npx living-ink@latest icons --find money`.

`import "living-ink/icons/all";` loads every icon with the engine. Do that only for something like an icon picker.

## From a script

```js
import { add, morph, play, svg } from "living-ink/icons/core";
import bell from "living-ink/icons/bell";
import "living-ink/icons/check";

play(document.querySelector("svg"));             // plays it once
morph(document.querySelector("button"), "check"); // bends its lines into another icon
svg("bell", { size: 16, label: "Alerts" });       // finished markup, also on a server
`${bell}`;                                        // the same, without settings
add("ours", { d: "M4 10h12", move: { all: { use: "draw" } } }); // one of your own
```

On a server, put `css` from `living-ink/icons/core` in a `<style>` in the head, and import the same icons in the page. `living-ink/icons/names` has every name in its group, with words to search for, and the type `IconName`.

Three sizes are looked at one by one: 16, 20 and 24 pixels. Give a 16px icon a `stroke-width` of 1.75, a 20px one 1.5 and a 24px one 1.4, so all of them look drawn with one pen. `svg()` does it by itself. Icons stand still for people who ask their device for less motion.

## Change them

| File | What it is |
|---|---|
| `set/` | The records: one file for each group. **This is where an icon is changed or added** |
| `moves.js` | Every movement there is |
| `engine.js` | Draws, plays and morphs them. It knows no icon by itself |
| `css.js` | How a line looks, and what each movement does |
| `core.js`, `lazy.js` | What pages load |
| `theme.js` | The switch between light and dark, which only the whole system has |
| `one/`, `all.js`, `names.js`, `names.d.ts` | Made from the records. Do not edit |

`assets/foundations/icons.js` and `assets/icons.css` are made from here too. A record:

```js
kettle: {
  also: "boil tea hot water",                 // what else people may call it
  d: { body: "M…", lid: "M…" },               // named parts, or one line of text for a drawing in one part, called all
  offset: [0, 0.5],                           // only when its middle is not at 10, 10: right, down
  move: { lid: { use: "nudge", y: -1.5 } },   // for each part that moves: a movement from moves.js, and how far
},
```

A movement can have `turn` and `skew` in degrees, `scale`, `x`, `y` and `rise` in units of the grid, `origin` (the point it turns round, such as `"10px 3px"`) and `delay` in milliseconds. Write numbers without their unit: the engine adds it.

1. Draw it from the thing itself, on a grid of 20 by 20. Never copy, trace or adapt a drawing or a movement of another icon set. The rules are in [`references/design.md`](../references/design.md), under "Icons and images".
2. Put its record in the file of its group, and give it a movement that shows its meaning.
3. Run `node scripts/check.mjs --stamp`. It makes all the other files.
4. Look at it in the library at 16, 20 and 24 pixels, still and moving. The browser tests check every icon for moving parts that run into each other, and for paper that closes up at 16 pixels.
