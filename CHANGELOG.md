# Changelog

What changed in each version of Living Ink, newest first. **Change your code** lists what to do when you update. If a version has no such list, updating is safe.

## 0.1.2

24 December 2026

**New**

- **476 more icons,** 800 in all, each drawn by us and with its own movement. New groups: home and kitchen, design and drawing, school and learning, sport and play, and shapes and signs. Many more for editing, business, technology, food, travel, nature and tools.
- **Icons by themselves:** `import "living-ink/icons/bell"` loads one icon and nothing else of the system. Without a bundler, `icons/lazy.js` fetches the icons a page shows, and `npx living-ink icons bell check` writes one small script. `npx living-ink icons --find money` looks for a name. How: `icons/README.md`.
- **An icon of your own:** `addIcon("name", { d, move })` gives it the same movements and lets it bend into any other.
- **Icons have their own page** in the sample display. You can choose a group, a search goes through all of them, and only the icons near the window are drawn, so it stays quick.
- **Smaller styles:** `npx living-ink css src` writes one stylesheet with only what your project uses. A page with one part goes from 49 KB to about 6 KB, compressed.
- **Long table:** thousands of rows that scroll, sort and search at once. Only the rows in sight are drawn.
- **Resizable panels:** areas side by side whose sizes people drag, and which can close.
- **Colour picker:** a pad, a hue strip, a code to type, and a line that says how well text in that colour reads.
- **Sound and video player:** a recording is drawn as a thin line that ink runs along. Captions, speed and full screen for video.
- **Sign-in in several forms:** sign in, sign up, a code by email and a forgotten password share one page and one signature.
- **A whole visit to try:** get a card, borrow a tool, pay, print the receipt and change your account.
- **Our own cursors:** an arrow that fills with ink over something people can press, and eleven more. Optional: load `cursor.css` to switch them on.
- **More sizes:** buttons, fields, dropdowns, filters, boxes and avatars in four sizes with one class, `size-s` to `size-xl`. Five more text sizes, from 12 to 128px, and eleven more steps of space. Nothing changes until you use them.
- **Icons that turn into other icons:** `morphIcon(button, "check")` bends one icon into another in one line of code. Works between all icons.
- **This changelog.**

**Changed**

- **Initials in an avatar are written by a pen,** if you load `avatar.js`. Without it they stay typed. Letters other than A to Z always stay typed.
- **The board has no grey columns,** and the card that moved last keeps a dab of ink.
- **A page header has a short dash of ink under its title and a pen line below it,** and the ink in a menu is a brush stroke.
- **Status tags and tables are drawn in ink.** A pen rings a status tag (`--ring` sets how thick, `--ring-loose` how much rings differ), and a ticked row is a stroke of the brush. The markup is the same. If your page gave a table its own border or header colour, check it.
- **Links keep their own corners** when people reach them by keyboard, such as an item in the sidebar. They turned nearly square before.
- **Icons are clear at 16px.** 169 icons were drawn again or opened up, such as firewall, blender, kite, bicycle and the file icons: fewer details and more paper between the lines. The names are the same.
- **Icons move without cutting through themselves.** The movement of about 15 more icons changed, such as link, user and rain.
- **Every icon moves enough to see.** In about 190 icons only a dot or a short line moved. Now the whole thing takes part, or its outline is drawn first.
- **The USB icon** is now a plug with its cable, not the sign everybody uses.
- **`--tidy`** now sets how neat ticked rows are too, not only marks and links.
- The AI's face in the chat and the voice call is now one wave of the pen. It was the Living Ink logo, which does not belong in your product.
- The skill tells agents to use your product's own logo, tab icon and name.

**Change your code**

- Only if your own styles reach inside an icon: the parts of an icon can have other class names now, and what moves them is a class such as `m-nudge` on the part, no longer a rule for each icon in `icons.css`.

**Faster**

- `icons.css` is a quarter of its size, and stays that small however many icons there are.
- Calendars, timelines and heatmaps are ready several times sooner.
- Pages with many rows or icons no longer slow down when something is added to them.
- Charts are drawn one after another, so they do not hold up a scroll.

## 0.1.1

23 December 2026

**New**

- **AI:** a chat, the steps an AI takes, and a voice call.
- **Writing and saving:** a writing editor and a save bar.
- **Everyday parts:** folding sections, a progress bar, a right-click menu, a hover card, a code block and a folder tree.
- **Slider:** the number rises above your finger, the steps can be pressed, and an exact number can be typed.
- **Activity heatmap:** three more forms.
- **Imports:** `import "living-ink/slider"` works in a project with a bundler, and in React and Vue.
- **Code:** each part in the sample display shows its smallest working code.
- **Looks:** seven more palettes, 325 icons and a new logo.
- **Rules:** layout, and how things open, fold and move.

**Fixed**

- The hero no longer turns grey on an iPhone.
- Icons no longer vanish on a touch screen.

**Change your code**

- The scripts sit in folders now, such as `data/tables.js`. If you used `copy`, copy into a new folder, run `tags` again and paste the new tags over the old ones.

## 0.1.0

22 December 2026

The first version: the skill, the rules, the first components and the animated icons.
