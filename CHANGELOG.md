# Changelog

What changed in each version of Living Ink, newest first. **Change your code** lists what to do when you update. If a version has no such list, updating is safe.

## Next

**New**

- **Smaller styles:** `npx living-ink css src` writes one stylesheet with only what your project uses. A page with one part goes from 53 KB to about 8 KB, compressed.
- **Long table:** thousands of rows that scroll, sort and search at once. Only the rows in sight are drawn.
- **Resizable panels:** areas side by side whose sizes people drag, and which can close.
- **Colour picker:** a pad, a hue strip, a code to type, and a line that says how well text in that colour reads.
- **Sound and video player:** a recording is drawn as a thin line that ink runs along. Captions, speed and full screen for video.
- **Sign-in in several forms:** sign in, sign up, a code by email and a forgotten password share one page and one signature.
- **A whole visit to try:** get a card, borrow a tool, pay, print the receipt and change your account.
- **Our own cursors:** an arrow that fills with ink over something people can press, and eleven more. Optional: load `cursor.css` to switch them on.
- **This changelog.**

**Changed**

- The AI's face in the chat and the voice call is now one wave of the pen. It was the Living Ink logo, which does not belong in your product.
- The skill tells agents to use your product's own logo, tab icon and name.

**Faster**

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
