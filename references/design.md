# Design

The visual foundations and when to use each one. Exact values live in [`assets/tokens.css`](../assets/tokens.css); see them rendered in [`examples/foundations.html`](../examples/foundations.html).

## Colour

Every colour has a job. Choose by job, never by how it looks.

| Token | Job |
|---|---|
| `--ground` | Page background |
| `--sunken` | Areas set back from the page: code, page margins, the row people point at |
| `--raised` | Things that float: dialogs, menus |
| `--ink` | Main text |
| `--ink-2` | Supporting text. Still readable, so never use it for disabled only |
| `--line` | Dividers and panel edges |
| `--line-strong` | Edges of inputs and other controls |
| `--accent` | Anything you can act on: links, primary button, focus, selection |
| `--accent-soft` | Background of a selected or informational area |
| `--live`, `--on-live` | Ink in use: a tick, a slider, a code, the line around a field |
| `--mark`, `--on-mark` | The one thing that needs attention, and the one big ink of a page |
| `--info`, `--ok`, `--warn`, `--danger` | Status only, see below. Each has a `-soft` background |
| `--on-status` | Words on a strong status colour |

Rules:

- **Paper, ink, one palette colour, and the four status colours.** Nothing else has colour. The main button is the darkest shade of its palette, close to black.
- **One `--mark` per view.** It inverts a phrase inside a sentence. It is not a brand fill or a button.
- `--accent` is the same black as the text, so shape shows what can be clicked: a fill for buttons with words, a border for buttons with only an icon, and heavier weight plus an arrow icon for links.
- **No underlines at rest**, on buttons, links or navigation. The one exception is the line a pen writes under a text link while it is pointed at (`links.js`). The current page is a block of ink (`flow.js`).
- **A button with only an icon has a border. A button with words has a fill and no border.** Black fill for the main action, red for deleting, grey for the others, paler grey for the least important. The one exception is the info icon (`.info-tip`): always the icon alone, with no border and no fill.
- Initials alone count as an icon. Small icons inside a field, such as clear, have no border because the field already has one.
- Urgency shows through shape and weight: a hollow dot, a hollow square for information, a filled dot for good, a half-filled dot with medium text, then a diamond with bold text. Errors have a thicker edge and a "!".
- Status always comes with a word.
- Never write a raw hex value outside `tokens.css`.

### Status colours

These are global. They mean the same thing in every product and every theme.

| Token | Colour | Means | Examples |
|---|---|---|---|
| none | Grey | Nothing to do | Reserved, draft |
| `--info` | Blue | Good to know, or under way | On loan, closing hours |
| `--ok` | Green | Done, or fine | Available, returned, saved |
| `--warn` | Amber | Someone should act soon | Due today, in repair |
| `--danger` | Red | Wrong, late, or about to be deleted | Overdue, a mistake in a field, Delete |

- **A theme never changes them**, and never uses blue, green, amber or red from this list as its own colour. `check.mjs` fails if a palette does, or comes too close to one.
- **Never as decoration**, and never for categories, chart series, links or selection.
- In a table or list, only attention and danger colour the word. Information and good colour the marker alone, so a table of good news stays quiet.
- Words on a `-soft` background are `--ink`. Only the icon or marker takes the strong colour.
- **A ring is a state, a brush stroke is the mark.** A status tag is circled with a pen, once more when something is wrong. Only `.mark` puts a stroke behind words, because it says "look here". Never swap them.
- When unsure between two, use the calmer one.

### Palettes

| Palette | File | Where its colour goes |
|---|---|---|
| **Graphite**, the default | `assets/tokens.css` | Yellow on the mark and the big ink. Ink in use stays graphite |
| **Copying pencil** | `assets/ink-copying-pencil.css` | Violet on ink in use, the mark and the big ink |
| **Verdigris** | `assets/ink-verdigris.css` | Pale patina on the mark and the big ink, deep teal on ink in use |
| **Black and white** | `assets/ink-black.css` | None |
| **Water lily** | `assets/ink-water-lily.css` | Cream paper, midnight teal on ink in use, rose on the mark |
| **Harbour** | `assets/ink-harbour.css` | Bone paper, navy on the main button, brown on ink in use, camel on the mark |
| **Poolside** | `assets/ink-poolside.css` | Petal paper, deep teal on ink in use, blush on the mark with iron red on it |
| **Parasol** | `assets/ink-parasol.css` | Alabaster paper, midnight blue on ink in use, maroon on the mark, pale sky in the dark |
| **Terrace** | `assets/ink-terrace.css` | Linen paper, coffee on the main button, cerulean on ink in use, clay on the mark |
| **Bouquet** | `assets/ink-bouquet.css` | Antique white paper, olive on ink in use, chestnut on the mark, buff in the dark |
| **Meadow** | `assets/ink-meadow.css` | Champagne paper, Brunswick green on the main button, Payne's grey on ink in use, moss on the mark |

- **A product has one palette.** Load its file after `tokens.css`, set `data-ink` on `<html>`, and leave the other files out. Use Graphite unless the person asks for another.
- Only let people choose the ink themselves when the product is personal to them. Then load every file and add `[data-inks]` (see `theme.js`).
- **The big ink is the hero's mark and a filled statistic.** Navigation, menus, the footer and the call to action stay in the palette's black, which turns light in the dark theme.
- Never put words straight on `--mark` in the page's own colour: use `--on-mark`. Where living ink moves over words, `ink.js` and `hero.js` turn them over when needed.
- **To make a new one**, copy a palette file and change every value. The mark should be clearly light or clearly dark, never in the middle. Then run `node scripts/check.mjs`: it checks contrast, and that nothing looks like a status colour.

### The cursor

The cursor is the pen. It is an empty arrow, leaning to the left, that fills with ink over something people can press, so it says the same as everything else: ink is where you can act. `assets/cursor.css` switches it on, and a product may leave it out.

- Write `cursor: var(--cursor-pointer, pointer)`, never the bare word, or that one place keeps the old cursor.
- It is a plain CSS cursor. Never hide the cursor and draw one with a script: it lags behind the hand.
- It stays away on touch screens and from people who ask for more contrast.

### Light and dark

Each colour token holds both values through `light-dark()`. Pages follow the device setting; set `data-theme="light"` or `data-theme="dark"` on `<html>` to force one. In dark mode, layers get lighter as they rise, so shadows matter less.

## Type

**Google Sans** for everything, plus the device's own monospace for codes and IDs.

- The font ships in `assets/fonts/`. Never load it from Google at run time, so pages work offline and visitors' addresses stay private.
- Keep `OFL.txt` beside the font file wherever you copy it. The licence requires it.
- The file covers Latin characters. Chinese, Japanese and Korean use the device's own font. Set `lang` on `<html>` (`zh-Hans`, `zh-Hant`, `ja`, `ko`), because it decides which font, and so which form of a character, people see. For Tamil and other scripts the device chooses.

| Token | Size | Use |
|---|---|---|
| `--text-xs` | 12px | Numbers and codes in tight places. Never a sentence |
| `--text-s` | 13px | Table headers, hints, captions |
| `--text-control` | 14px | Text inside buttons, inputs and filters |
| `--text-m` | 15px | Body, tables |
| `--text-l` | 18px | Panel and dialog headings, lead text |
| `--text-xl` | 22 to 28px | Section headings |
| `--text-2xl` | 30 to 44px | Page title, one per page |
| `--text-3xl` | 36 to 56px | A title on a public page |
| `--text-4xl` | 44 to 72px | The one big line of a public page |
| `--text-5xl` | 52 to 96px | A few words, or a number that is the whole point |
| `--text-6xl` | 60 to 128px | One word or number, alone on the screen |

- From `--text-xl` up, sizes scale with the window by themselves.
- A page uses about four sizes. More sizes give more choice, not a reason to use them all. An app never goes above `--text-2xl`. Do not add breakpoints for them.
- Three weights: 400 for reading, 500 for buttons and filters, 650 for headings and labels. Never make a button bolder than 600.
- Headings are left-aligned, in sentence case, with a tight line height.
- Keep prose under 68 characters a line (`--measure`).
- Figures that people compare use `.num`: right-aligned with equal-width digits.

## Space

`--space-1` to `--space-11`: 4, 8, 12, 16, 24, 32, 48, 72, 96, 128, 160px.

Half steps sit between them: `--space-0-5` is 2px, then `1-5`, `2-5`, `3-5`, `4-5`, `5-5`, `6-5`, `7-5`: 6, 10, 14, 20, 28, 40, 60px.

- Reach for a whole step first. A half step is for when the one below is tight and the one above is loose.
- 9 to 11 are for the air around sections of a public page.

- Inside a component: 1 to 4. Between components: 5 to 6. Between sections: `--section`, which scales with the window.
- Buttons are as wide as their text plus 12px on each side. Do not set a width, except to fill a row on a phone.
- Space inside a group is always smaller than the space around it.
- Set spacing on the parent with `gap`, so children carry no margins of their own.

## Sizes

| Class | Height | Text | Icon beside words, alone | Use |
|---|---|---|---|---|
| `.size-s` | 24px | 12px | 14, 16px | Dense tables, toolbars, inside a card |
| none, or `.size-m` | 30px | 14px | 16, 20px | Everything else |
| `.size-l` | 36px | 15px | 16, 20px | Sign-in, public pages, short forms |
| `.size-xl` | 44px | 16px | 20, 24px | The one action of a page, a kiosk, a till |

- Put the class around the whole row or form, not on each part, so everything in it lines up.
- One row has one size. Size is for the place, never to make one button louder than its neighbour.
- On a touch screen, small controls keep their large tap area.

## Layout

- Content width is `--page` (1200px), with `--gutter` at the sides. Prose is narrower, at `--measure`.
- Align to a shared left edge. Every extra edge needs a reason.
- Put the main action where reading ends: beside the title for a list, below the last field for a form.

### Lined up, measured

These mistakes look small and make a whole screen feel careless. They are the first thing people notice, so measure; do not judge by eye.

- **A box of one line centres what is in it.** A button, icon or status beside one line of words stands at the same distance from the top and the bottom. In a flex row that is `align-items: center`; for a button placed over a box, `inset-block: 0; margin-block: auto`.
- **A taller box holds its buttons at the top.** Then the button lines up with the first line of the words, and is the same distance from the top as from the side.
- **Joined things touch.** A tab and its panel, a field and the button inside it, joined buttons: no gap, one shared line, and the same background on both sides of the join. A parent with `gap` pulls them apart, so give the pair a parent of its own without one.
- **One frame, not three.** A box inside a panel inside a section shows three borders for one thing. Keep the one that means something.
- **Words that float over other words get their own background**, and enough room is kept free under a button that stays in place.
- **The first and last child touch the padding, not a margin of their own.** Otherwise the space above and below differ.
- **One list has one set of measures, whichever parts its rows come from.** In a sidebar, the pages, the headings of groups and the folders share the height of a row, the square their icon stands in, the gap to the words and the padding. So all icons of one level have one middle line and all words begin on another. A level differs from the next by one whole step to the right, never from itself. The container sets the measures; no icon or row gets a size of its own. Parts in another role, such as a toolbar or a tree alone on a page, keep theirs.

`scripts/layout.js` measures these on a real page and lists what is wrong.

### Same row, same height

Components side by side always share a height, so their top and bottom edges line up.

- **Controls:** buttons, inputs, selects and filters are all exactly `--control` (30px) high. There is no small or large version.
- **Controls with labels:** use `.row.labelled`, which lines up the controls instead of the labels.
- **Panels:** use `.grid`, which stretches each one to match the tallest in its row. Put buttons in `.actions` so they sit on the same bottom line.
- Never fix a panel's height in pixels. Let the longest content set it.
- When a row wraps, the rule applies to each new row.

### Bento tiles

A bento grid looks messy when each tile arranges itself. Here the row decides, not the tile.

- Use `.bento`. Each tile has up to three parts in this order: title, content, `.actions`. Every part starts on the same line as its neighbours, even when one title wraps.
- **Everything starts at the top left.** Never centre a tile's content, so a tile with one component and a tile with two begin at the same point.
- Put the same kind of thing in the same place across a row: fields with fields, text with text. Two short fields in one tile sit side by side in `.pair`, not stacked.
- In a field, the order is label, control, then hint or error. Nothing goes between the label and its control, because that pushes the control out of line.
- Fill the rows. Pick `--columns` so no tile is left alone: 6 tiles in 3 columns, 4 or 8 in 4 columns.
- One idea per tile. If a tile needs a second title, it is two tiles.

### Responsive

- Design at 375px first, then check 768px and 1280px, and the widths in between.
- **Reflow, don't shrink.** Use `.grid` so columns go from three to two to one as space runs out. Set `--column` to the narrowest width at which the content still reads well.
- **Keep everything.** A phone gets the same content and actions as a desktop, in order of importance.
- Margins and large type use `--gutter`, `--section` and the type tokens, which scale smoothly.
- Add a breakpoint only when the layout must change shape. Use `40rem` for phones, `64rem` for the sidebar and `75rem` for bento columns, and avoid others.
- The page never scrolls sideways. On phones, a table with row actions uses `.table.stacks`; a table for comparing figures scrolls inside its container.

## Shape and depth

- `--radius` (8px) for every component: buttons, inputs, panels, tables, notices and dialogs. Checkboxes, status markers and the mark keep their own shape, and avatars are round.
- Panels use a line. Only floating things use `--shadow`.

## Hover, click and selected

- **Hover:** a button draws a border, or thickens the one it has, and grows by 3%, while its icon plays. A filled button shows a thin line inside. Moving by keyboard shows the same, because it has no hover.
- **Click:** the button presses in slightly. Nothing stays behind afterwards.
- **Selected field:** ink runs along the field's own border, from the left edge to the right, following the corners. It then thickens, stays for as long as the field is in use, and the field grows by 1%.
- No ring, and corners stay at 8px in every state. The icon is what moves, so the shape does not need to.
- The title and everything around the component stay still.
- `components.css` does this for buttons, fields, filters and checkboxes; a new component needs it too.

## Living ink

The main idea of the system; the three rules are in `taste.md`. Ink does one of five things. Use the same one for the same meaning, so people learn to read it:

| Ink | Means | Seen in |
|---|---|---|
| **Draws** a line | This is active, or this is how it went | Field borders, icons, charts, features |
| **Fills** a shape | This is chosen, or this much of the whole | Checkbox, filter, statistics |
| **Marks** words | This matters most | Mark, hero, answers |
| **Pours** out of something | This is what happens if you act here | Call to action |
| **Drops** | Something is on its way | Loader, a new gift added to a total |

**How much at once.** Ink that is everywhere says nothing, and it tires people who work with it all day.

| On one screen | At most |
|---|---|
| Big ink: a hero, a call to action, a footer | 1 moving in sight on a public page, none on a work screen |
| Ink that moves by itself: a loader, a working AI | 1. When three areas load, use placeholders and one loader |
| Small ink answering one press | 1 place, for under a second |
| Drawings that draw themselves the first time | 1 group together, not one after another down the page |
| Wet ink at rest, such as an unsaved line | As many as there are unsaved things, but it never moves |

When there is too much, take away in this order: ink that decorates, ink that repeats what words already say, then ink that measures. Keep what shows a choice or an unsaved change until last.

Whatever ink covers turns over, black to white, so words stay readable while it moves. Nothing is ever hidden behind it.

## Motion

How long and with what is here. Where motion starts, how it ends and what it may never do is in `UX.md`, "Opening, folding and moving".

- `--fast` (120ms) for hover and press, `--slow` (200ms) for things that open, `--draw` (260ms) for a component being selected.
- Animate opacity, transform and drawn strokes only.
- Nothing loops or waits for motion on page load. A drawing may draw itself once, the first time it is seen. All motion stops under `prefers-reduced-motion`.
- Only two kinds of ink go on by themselves, and both stop when out of sight: something at work (a loader, an AI answering, a microphone listening), and the hero's ink while it follows the cursor.
- A loader morphs from one form to the next without a jump, and with reduced motion it stays still beside its words.

## Scrollbars

- Avoid them: let content flow with the page, and make something scroll inside itself only when it must.
- When one is needed, it is a thin pale line with no track or arrows. It darkens a little when used. `components.css` applies this everywhere; do not restyle it.
- **A table has no box and no ruled lines.** Ink shows only what people did: a ticked row is one stroke of the brush. The heading that sorts has darker words and an arrow, and needs no line as well. In that stroke light and dark change sides, and a status is told by its shape and its word.
- A table uses our own scrollbar (`tables.js`). It floats over the data rows and takes no space. The header stands alone: it runs the full width, and the scrollbar starts at the first data row.

### Collapsing the sidebar

- **Only the right edge moves.** Each item is a rectangle that closes to a 30px square around its icon. Items have no border: the current one is a block of ink, and hover is a pale grey fill. The name is clipped as the edge passes; it never fades first or wraps.
- **Every group has its own icon,** beside its name when open and alone when collapsed. A group without one keeps its items in sight, under a short line.
- **Items step in under their group,** on pale lines from its icon, as in the folder tree. Ink runs down from the icon to the current one, then fills it. Collapsed, the lines go, and all icons share one centre line, with an open group's items on a tinted strip.
- **A folding group takes its ink along.** The ink runs back up into the icon while the list closes. The heading is then marked, because the current page is inside.
- Everything runs on one clock, `--collapse` (320ms), with a soft start and finish.
- Collapsed, an item shows its name beside it when pointed at or reached by keyboard.

## Icons and images

- Use an icon only when it is faster to recognise than its word. Otherwise use the word.
- Use our own set in `assets/foundations/icons.js`; see it in `examples/icons.html`. They also work by themselves: `icons/README.md`. Do not mix in icons from another library.
- **An icon looks as big as the words beside it.** Judge it by eye, not only by its number: too small and it is a speck, too big and it shouts over the word. The same place has the same size on every screen.
- Use only these sizes, in the colour of the text beside it:

  | Size | Where | Line |
  |---|---|---|
  | 14px | A small mark inside another part: the sort arrow, the remove cross on a tag | 1.75 to 2 |
  | 16px | Beside words in a control, a row or a line of text | 1.75 |
  | 19px | Every row of a sidebar, open or collapsed: items, headings of groups and folders | 1.6 |
  | 20px | Alone in a button, beside a heading, or leading a notice | 1.5 |
  | 24px | Leading a card or a drop area | 1.4 |
  | 32px and up | The one picture of an empty or full-screen place | 1 to 1.25 |

- The line gets thinner as the icon grows, so all of them look drawn with one pen. An arrow inside a link is the one that follows its text: 1em.
- Icons in one row, list or toolbar share one size. If one still looks bigger or smaller than its neighbours, redraw it inside its box; never give it a size of its own.
- **Icon and text share one middle line.** Line the icon up with the middle of the capital letters, not the middle of the text's line. `components.css` does this with `--cap-shift`.
- The motion happens inside the icon's fixed box and ends exactly where it began, so the text beside it never moves.
- Drawing a new one: 20 by 20 grid with 2.5 clear at the edges, 1.5 stroke, round ends and corners. One idea per icon. The longest side of the drawing is 13 to 15, so every icon weighs the same to the eye: round and pointed shapes take the larger end, full squares the smaller. Only plain signs such as a chevron, a cross or three dots are smaller.
- **Clear at 16px is the first test.** One unit is less than a pixel there, so lines that do not touch stand 3 units apart, 2.75 at the very least, and a closed shape is 4 units or more inside. Leave out every detail that is not needed to name the thing: one seam says "bricks", two say "mud". Look at the real pixels at 16, 20 and 24.
- **Every drawing is our own.** Start from the thing itself: choose a view and the one detail that tells it apart. Never copy, trace or adapt a drawing or a movement of another icon set, and if the first idea is the one every set has, look for another. What makes ours ours: the pen lift, few long strokes with paper between them, and one living part that moves by a real hinge, weight or flow.
- No near copies: an icon says something no other icon here says.
- **Every icon moves.** This is the signature of the system, so a new icon is not finished until its record in `icons/set/` says how it moves.
- **An icon plays when people point at the thing it belongs to,** such as a button, a row, a notice or a field. If a new part holds an icon, add it to `triggers` in `icons/engine.js`.
- The motion shows the meaning: the bell rings, the bin lid lifts, the arrow goes where it points, a tick is drawn. Never just fade or bounce.
- **An icon that changes bends into the next one,** with `morphIcon`: copy into a tick, play into pause. The same button then keeps one icon that changes its mind, instead of two that take turns.
- **Moving parts never cut through each other.** Parts that are apart stay apart for the whole movement, with at least a stroke of paper between them. Parts that are joined stay joined. A drop falls away from the tap, a lid lifts clear of its box, and a sun comes up beside the hill, not through it. If there is no room for a part to move, move the whole icon, or draw or light the part where it is.
- An icon plays once, in `--icon-time` (600ms), when its button is pointed at, tapped or reached by keyboard, or when it reports something new. It never loops and never plays because a page loaded.
- Only one group of icons moves at a time. The motion is an extra: the icon must be clear when still.
- **The pen lift:** each closed main shape has one gap of about 3.5 units, at the top right where possible. Open shapes such as arrows need none, and small inner details stay closed. Never put the gap where it changes the meaning, such as on a lock's shackle.
- Images show the real thing. No stock photos of people pointing at laptops.
