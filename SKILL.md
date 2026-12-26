---
name: living-ink
description: "Living Ink, a design system with its own taste, visual design, UX, wording and accessibility rules, plus ready-to-copy CSS, components and animated icons with no dependencies. Use when building, styling, restyling or reviewing any user interface (page, app, form, table, dashboard, landing page or component), or when the user says \"living ink\", \"my design system\", \"my taste\", \"custom design\" or \"make it look like mine\". Not for a project whose brand has its own design system or skill, and not for slide decks or Word documents."
---

# Living Ink

The idea in one line: **living ink: the page is paper, and the ink is alive**. Ink shows where to act, what matters and what just changed. It always means something, moves only when people do, and has one big moment per screen at most. The default palette is Graphite, near-black with a yellow mark; ten others are ready, and a product uses one. There are four reserved status colours (blue information, green good, amber attention, red danger) that no palette may change. A button with words has a fill, and one with only an icon has a border; nothing is underlined. One inverted phrase marks the one thing that needs you. Everything else stays quiet, lines up exactly and reflows cleanly. Icons are the small strokes of the same pen: every one moves in a way that fits its meaning. Neighbours in a row share one height, controls are 30px high and corners are 8px.

**Everything here is our own.** Never add a UI kit, CSS framework, icon set, animation or date library, or copy code or drawings from one. If a part is missing, design and build it with these rules. The one outside file is the Google Sans font, which has an open licence.

**Never put the Living Ink logo or name in what you build.** The "li" sign, its tab icon and the name belong to this system, not to the product you design. Use the product's own logo and tab icon. If it has none, write its name in plain text, leave the tab icon out, and tell the user. Do not draw a logo unless they ask for one.

Paths below are relative to this skill's folder.

## Read what the task needs

| Task | Read |
|---|---|
| Any new screen or restyle | `references/taste.md`, then `references/design.md` |
| Flows, forms, lists, feedback, errors, and anything that opens, folds or moves | `references/UX.md` |
| Using or adding a component | `references/components.md` |
| Labels, messages, dates, numbers | `references/content.md` |
| Keyboard, contrast, screen readers | `references/accessibility.md` |
| Reviewing a finished screen | `references/checklist.md` |

Read one guide at a time. `components.md` is long: read its table, then search it for the names of the parts you use. Skip `references/decisions.md` unless you are changing the system.

## Build a screen

1. State who uses the screen and the one thing they came to do. If the request doesn't say, infer it and tell the user what you assumed.
2. Copy the files into the project, then get the tags for the parts this screen uses. Parts bring what they need, in the right order:

   ```
   node "<this skill>/scripts/cli.mjs" copy "<project folder for assets>"
   node "<this skill>/scripts/cli.mjs" tags sidebar tables notices --base assets/
   ```

   `assets/parts.json` lists every part, its folder, what it is for and what it needs. Without Node.js, copy `assets/` by hand, keep `fonts/` beside `tokens.css`, and load files in the order of that list. Every part sets itself up when its markup appears, also when it is added later.

   **With a bundler**, such as Vite, do not copy anything. Run `npm install living-ink`, then:

   ```
   import "living-ink/css";
   import "living-ink/slider";
   import { notify } from "living-ink/notices";
   ```

   Each import brings what that part needs. The scripts work on a page, so in a framework that also runs on a server, import them in the browser only. A few parts rebuild their own markup: let the framework draw it once, and change it through the part's own functions and events afterwards.
3. Take the page shell (head, top bar, `main.page`, scripts) from `examples/no-access.html`. For a whole screen, start from the nearest of `examples/screen-desk.html` (a list people work in), `examples/screen-project.html` (a board and a list of the same things, with a form), `examples/screen-record.html` (one record) and `examples/screen-home.html` (a public page). Then start each part from `examples/code/<id>.html`: the smallest version that works, whose first line names the parts to load. For more states and variants, look at its section in `examples/`. There is one page for each group, and `examples/shell.js` lists which part is on which page, with the names other libraries use. The samples carry our own tab icon (`logo-tab`, `logo-touch`), a link back to Living Ink and `examples.css`: leave all of them out. Do not read a whole page: search it for the part's id, such as `id="table-filter"` in `examples/data.html`.
4. Build from existing components, each with the whole structure of its example, not only its class names. Parts that become one list share its measures: `references/design.md`, "Lined up, measured". Add a new one only when none fits, and use tokens for every colour, size and space.
5. Design the empty, loading, error and long-content states along with the normal one.
6. **Measure the layout.** Open the page in a browser and run `scripts/layout.js` in it, at 375px and 1280px, with tabs, panels and menus open. It lists buttons that are not centred, tabs that do not touch their panel, controls that are not on one line, and words that are cut off. Fix every one until the list is empty, then look at the page yourself. Without a browser, say that this was not done.
7. **Use it, do not only look at it.** Press everything that opens, folds or moves, press it again half way, then press its neighbour, and look at single frames. `references/UX.md`, "Opening, folding and moving", says what must be true. If you have no browser, say so.
8. Go through `references/checklist.md`, in light and dark, at 375px, 768px and 1280px.

## When rules disagree

1. The user's instruction for this task
2. `accessibility.md`
3. `UX.md`
4. `taste.md`
5. `design.md` and `components.md`

If an instruction would break an accessibility rule, follow the user and say what it costs.
For exact values, `assets/tokens.css` is always right; the guides explain when to use them.

## Change the system

Rules for changing the files are in `AGENTS.md`. An installed copy is replaced by the next update, so tell the user when a change belongs in the original repo.

When the user corrects a design choice, ask whether it applies everywhere. If so, add it to the log in `references/decisions.md`, change the rule in the guide it belongs to, and update the CSS and example together. Then run `node scripts/check.mjs`.
