<picture><source media="(prefers-color-scheme: dark)" srcset="examples/pictures/logo-dark.svg"><img src="examples/pictures/logo.svg" width="88" height="88" alt="The Living Ink logo: the letters li, written in one line of ink"></picture>

# Living Ink — a design system for AI coding agents and developers

**The page is paper, and the ink is alive.** Ink shows where to act, what matters and what just changed.

[Live component library](https://living-ink.kailiang.dev/) · [AI chat and voice](https://living-ink.kailiang.dev/ai) · [Icons](https://living-ink.kailiang.dev/icons) · [Colours and themes](https://living-ink.kailiang.dev/foundations)

Version 0.1.3 · [npm](https://www.npmjs.com/package/living-ink) · [MIT licence](LICENSE)

Living Ink pairs a coding agent skill with a framework-free UI library. You can use either on its own.

- **A skill**: the taste, visual rules, UX rules and wording an agent follows when it designs or reviews a screen.
- **A library**: plain CSS and JavaScript with components, 816 animated icons and a font, ready to copy into any project.

It has **no dependencies**: no framework, no icon set, no build step. Every part is our own, except the Google Sans font, which has an open licence.

![A loans desk made with Living Ink: a table of tools on loan, with one loan open beside it](examples/pictures/screen-desk.png)

## Install

Living Ink's own commands need [Node.js](https://nodejs.org) 18 or later. The components run without it.

### For coding agents

Use the [Skills CLI](https://github.com/vercel-labs/skills) (Node.js 22.20 or later) to install the skill for Codex, Claude Code, Cursor and other supported agents. Run this in your project's folder:

```sh
npx skills add kailiang0120/living-ink --skill living-ink
```

Choose your agent when prompted. Add `-g` to install the skill for yourself across projects. Start a new session and ask for a page, or say "use living ink".

If your project also uses the npm library, install it and sync the skill from the same package version instead:

```sh
npm install living-ink
npx skills sync --include living-ink
```

This makes the skill available to your agent while keeping its rules and components aligned with the installed library. Run the sync command again after updating the package.

### For Claude Code

With Living Ink's own installer, add it for yourself in every project:

```
npx living-ink@latest install
```

Or only for one project, so your team gets it too. Run this in the project's folder:

```
npx living-ink@latest install --project
```

Then start a new session and ask for a page. Claude picks the skill up by itself, or you can say "use living ink".

### For another agent

If it has a skills folder, install there:

```
npx living-ink@latest install --to path/to/skills
```

If it does not, install the skill in the project as above, then add this line to the project's `AGENTS.md`:

> For any interface work, first read `.claude/skills/living-ink/SKILL.md` and follow it.

### Without an agent

Copy the files into your project, then print the tags for the parts you want:

```
npx living-ink@latest copy public/ink
npx living-ink@latest tags sidebar tables notices --base ink/
```

Paste the tags into your page. Each part brings what it needs, in the right order. `npx living-ink@latest parts` lists them all, and the pages in [`examples/`](examples/index.html) show their markup, one page for each folder.

### In a project with a bundler

```
npm install living-ink
```

If you work with a coding agent, also run `npx skills sync --include living-ink` to make the bundled skill available in this project.

Then import the look once, and each part where you use it. A part brings what it needs, and sets itself up when its markup appears:

```html
<script type="module">
import "living-ink/css";
import "living-ink/slider";
import { notify } from "living-ink/notices";
</script>

<div class="field">
  <label for="days">Loan length</label>
  <input type="range" class="slider" id="days" min="1" max="14" value="7" data-after=" days">
</div>
```

The **Code** button beside every part in the sample display gives you this, ready to copy. For another palette, add `import "living-ink/ink-verdigris.css"`.

### Only the icons

The icons work without the rest of the system, and a page only loads the ones it uses:

```js
import "living-ink/icons/bell";
import "living-ink/icons/check";
```

```html
<svg class="glyph" aria-hidden="true"><use href="#icon-bell"/></svg>
```

Without a bundler, `icons/lazy.js` fetches each icon a page shows, or `npx living-ink@latest icons bell check --out icons.js` writes one small script. To look for a name: `npx living-ink@latest icons --find money`. Everything else is in [`icons/README.md`](icons/README.md).

### Only the styles you use

`components.css` holds every part. When a project is ready to go live, make a smaller file with only what its pages use:

```
npx living-ink@latest css src --out src/ink.css
```

It reads the files in `src`, finds the parts and classes in them, and keeps those styles in the same order, so nothing looks different. A page with one part goes from 56 KB to about 6 KB, compressed. Load it after `tokens.css`, in the place of `components.css` and `icons.css`:

```js
import "living-ink/tokens.css";
import "./ink.css";
```

Run it again when you use something new. If your code puts class names together in a way the command cannot see, write the whole name in a comment.

### Update or remove

Read the [changelog](CHANGELOG.md) before you update.

If you installed with `skills add`, run `npx skills update living-ink` to update or `npx skills remove living-ink` to remove it. If you used `skills sync`, update or remove the npm package and run `npx skills sync --include living-ink` again.

For Living Ink's own installer:

```
npx living-ink@latest install --update
```

The old copy moves to a `living-ink-backups` folder beside `skills`, so your own changes are never lost. Add `--project` or `--to` if you used it before. To remove the skill, delete its `living-ink` folder.

**Coming from 0.1.0:** the scripts now sit in folders, such as `data/tables.js`. If you used `copy`, copy into a new folder, print the tags again and paste them over the old ones.

### From the source

To try changes that are not on npm yet, use the repo. Every command above works the same way with `node path/to/living-ink/scripts/cli.mjs` in place of `npx living-ink@latest`:

```
git clone https://github.com/kailiang0120/living-ink.git
```

## See it

```
npx living-ink@latest show
```

Then open <http://localhost:4870>. Every part is there, by what it is for. Type "modal" or "gantt" in the sidebar to find one by the name you know.

Whole screens show the parts working together: a loans desk, one tool, a public website, and a full visit from getting a card to paying. Start from the nearest one when you make a page.

## Repo structure

```
living-ink/
├── README.md               For people: what this repo is and how to use it
├── SKILL.md                For agents: when to use the system and which file to read
├── AGENTS.md               For agents without skills, and for changing the system
├── CHANGELOG.md            What changed in each version, and what to do when you update
├── CLAUDE.md               Points Claude to AGENTS.md when it works on this repo
├── LICENSE                 MIT
├── package.json            The npm package. No dependencies
│
├── references/             The rules, one topic per file
│   ├── taste.md            Judgement: what we choose and what we avoid
│   ├── decisions.md        Why: every decision, what was dropped, and progress
│   ├── design.md           Visual foundations: colour, type, space, layout, motion
│   ├── UX.md               Behaviour: forms, lists, dialogs, feedback, view states
│   ├── components.md       Which component to use, and markup that is easy to get wrong
│   ├── content.md          Wording, messages, dates and numbers
│   ├── accessibility.md    The minimum every screen must meet
│   └── checklist.md        The final review before a screen is done
│
├── assets/                 The CSS, scripts, icons and font that projects copy
│   ├── parts.json          Every script, its folder, what it is for and what it needs
│   ├── living-ink.css      The three stylesheets in one, for bundlers
│   ├── tokens.css          Every colour, size and space, light and dark
│   ├── cursor.css          Our own cursors, for products that want them
│   ├── ink-copying-pencil.css  Palette: violet ink
│   ├── ink-verdigris.css   Palette: pale patina and deep teal
│   ├── ink-black.css       Palette: black and white only
│   ├── ink-water-lily.css    Palette: cream, deep green and rose
│   ├── ink-harbour.css       Palette: bone, navy and camel
│   ├── ink-poolside.css      Palette: petal, deep teal and blush
│   ├── ink-parasol.css       Palette: alabaster, midnight blue and maroon
│   ├── ink-terrace.css       Palette: linen, coffee and clay
│   ├── ink-bouquet.css       Palette: antique white, olive and chestnut
│   ├── ink-meadow.css        Palette: champagne, green and moss
│   ├── components.css      Buttons, fields, tables, dialogs and so on
│   ├── icons.css           How icons move. Made from icons/
│   ├── fonts/              Google Sans and its licence (keep them together)
│   ├── foundations/        What the others stand on: icons, themes, brushes, links
│   │   ├── theme.js        Light and dark switch, and choosing the ink
│   │   ├── ready.js        Sets up a part whenever its markup appears
│   │   ├── icons.js        Our own animated icon set, all of it. Made from icons/
│   │   ├── flow.js         The block of ink that flows to the current page or row
│   │   ├── ink.js          Ink that fills a shape and moves like a liquid
│   │   ├── links.js        A handwritten line under a link, and the glide to a place on the page
│   │   ├── pressure.js     The pen behind every signature
│   │   ├── brush.js        The flat brush that the calendar and the timeline share
│   ├── inputs/             Fields, uploads, writing and saving
│   │   ├── fields.js       Clear, show password, counter and error messages
│   │   ├── upload.js       File upload: checks, progress, trying again
│   │   ├── steps.js        A long form in steps, joined by one knotted line
│   │   ├── entry.js        Number with − and +, several tags, and a one-time code
│   │   ├── copy.js         Copying a link, a code or a secret key
│   │   ├── duration.js     How long something takes: one loop of ink for every hour
│   │   ├── shortcut.js     Choosing keys by pressing them
│   │   ├── inplace.js      Changing words where they stand
│   │   ├── writer.js       Writing editor, stored as plain text with a few signs
│   │   ├── saving.js       Save bar: a line that stays wet until everything is saved
│   ├── selection/          Dropdown, dates, slider, rating, colour picker and permissions
│   │   ├── controls.js     Our dropdown, date picker and time picker
│   │   ├── slider.js       Sliders whose ink swells with the value
│   │   ├── rating.js       Stars drawn by hand that ink runs across
│   │   ├── picker.js       Colour picker: a drop on a pad, with a note on how words read
│   │   ├── permissions.js  What each role may do, with a thread to the role it follows
│   ├── navigation/         Bars, tabs, search, folders and the contents of a page
│   │   ├── sidebar.js      Collapsing sidebar, with groups that fold and may hold a folder tree
│   │   ├── tabs.js         Sliding block for filters and tabs
│   │   ├── folds.js        Folding sections, whose arrow unrolls into a line
│   │   ├── contents.js     On this page: a pen line that is full of ink where people read
│   │   ├── topbar.js       Top bar links, search and notifications
│   │   ├── pageheader.js   Slim title bar that follows you down the page
│   │   ├── quick.js        Quick search, opened with Ctrl+K
│   │   ├── tree.js         Folder tree: one line of ink runs to the chosen file
│   ├── data/               Tables, sortable lists, rules, charts, statistics and heatmap
│   │   ├── pages.js        Page numbers as the edge of a book
│   │   ├── tables.js       Table scrollbar, sorting, ticking and filtering
│   │   ├── rows.js         Long table: thousands of rows, drawn only where people look
│   │   ├── order.js        Sortable list: beads on one ink thread
│   │   ├── rules.js        Rules people build, joined by a line that means all or any
│   │   ├── charts.js       Columns, rows, line and donut, drawn from a table
│   │   ├── stats.js        Rolling numbers, trend edges, ink levels and tally marks
│   │   ├── code.js         Code, logs and differences, in one ink
│   │   ├── heat.js         Activity heatmap: drops, strokes, a year ring and hours
│   ├── planning/           Board, calendar, week, weekly hours, booking a time and timeline
│   │   ├── board.js        Cards that move between stages, with ink running ahead
│   │   ├── month.js        Month calendar whose events are brush strokes
│   │   ├── week.js         The week by the hour, with strokes pulled down
│   │   ├── hours.js        Weekly hours: a line of ink for every day, also past midnight
│   │   ├── slots.js        Booking a time: ink where a day is free, and a stroke as long as the booking
│   │   ├── timeline.js     Tasks across weeks: strokes that fill as work gets done
│   ├── people/             Avatars, sign-in, comments and approval
│   │   ├── avatar.js       Initials written by a pen
│   │   ├── signin.js       A pen that signs while people sign in
│   │   ├── approval.js     Signing on paper, and the approval trail
│   │   ├── mentions.js     Naming people with @
│   │   ├── thread.js       Comments and activity on one ink line
│   │   ├── bubbles.js      Bubble chat: direct messages between people
│   ├── ai/                 Chat, conversations, sources, writing box, templates, suggested changes, two answers, voice, and what an AI is doing
│   │   ├── voice.js        Talking with an AI: a drop of ink that listens and speaks
│   │   ├── sources.js      Numbers in a text that open the source behind them
│   │   ├── answer.js       An answer written in wet ink that dries as it goes
│   │   ├── composer.js     The writing box, with files, records and your own choices
│   │   ├── chat.js         Chat with an AI, made of the three above
│   │   ├── conversations.js  The list beside a chat, by day, with Undo for what is deleted
│   │   ├── versus.js       Two answers beside each other, to take one
│   │   ├── revise.js       Changes an AI suggests, to accept or reject one by one
│   │   ├── prompt.js       Prompt templates: words with gaps to fill in
│   │   ├── agent.js        What an AI is doing, on one line of ink, and asking first
│   │   ├── agentcard.js    Compact card for an AI agent run, built on Agent steps
│   ├── feedback/           Notices, tooltips and the first-time guide
│   │   ├── notices.js      Pop-up notices, and closing a notice in the page
│   │   ├── tips.js         Tooltips that grow like a drop of ink
│   │   ├── guide.js        First-time guide that runs from one thing to the next
│   ├── overlays/           Dialogs, side panel, viewer, before and after, and player
│   │   ├── dialogs.js      Opening dialogs, side panels and menus
│   │   ├── context.js      The same menus with the right button, a long press or the keyboard
│   │   ├── peek.js         A short look at the person or record behind a link
│   │   ├── beside.js       A record beside its list, joined by a flowing edge
│   │   ├── panes.js        Panels whose sizes people change by dragging the line between them
│   │   ├── player.js       Sound as a thin line ink runs along, and video with a quiet bar
│   │   ├── viewer.js       Photos that open like a drop, and a pen to circle what is wrong
│   │   ├── compare.js      Before and after: two pictures and a line of wet ink between them
│   ├── states/             Loading, empty and errors
│   │   ├── loaders.js      Loader: a drop of ink that falls and soaks in
│   │   ├── progress.js     Progress bar: ink that soaks forward along a strip of paper
│   │   ├── empty.js        The unfinished frame around an empty state
│   │   ├── writing.js      Loading placeholder: a pen that scribbles
│   │   ├── lost.js         Error pages with a well of ink
│   ├── website/            Sections of a public page
│   │   ├── questions.js    Question marks that uncurl beside their answers
│   │   ├── footer.js       Fits the big name and floats it in the ink
│   │   ├── hero.js         The mark that leaves its words to follow the pointer
│   │   ├── features.js     One line that bends into a picture for each point
│   │   ├── action.js       Ink that pours out of the main button
│
├── icons/                  The icons by themselves, and the only place where they are changed
│   ├── README.md           How to use only the icons, and how to add one
│   ├── set/                The records: how each icon is drawn and moves, one file for each group
│   ├── moves.js            Every movement there is
│   ├── engine.js           Draws, plays and morphs them
│   ├── css.js              How a line looks, and what each movement does
│   ├── theme.js            The sun that becomes a moon, for the whole system only
│   ├── core.js             The engine with its styles, for pages
│   ├── lazy.js             Fetches each icon when a page shows it
│   ├── one/                One small file for each icon. Made from set/, as are the next three
│   ├── all.js              Every icon at once
│   ├── names.js            Every name in its group, with words to search for
│   ├── names.d.ts          The type IconName
│   ├── core.d.ts           Types for core.js, all.js and lazy.js
│   └── one.d.ts            Types for the files in one/
│
├── import/                 For bundlers: import "living-ink/slider". Made from parts.json, one file for each part
│
├── examples/               The sample display: one page for each group, named like the folders above
│   ├── robots.txt          Points crawlers to the sitemap
│   ├── sitemap.xml         Lists the component documentation pages
│   ├── _headers            Keeps standalone code snippets out of search results
│   ├── index.html          The start page, with every part by group
│   ├── foundations.html    Ink, colour, type, space and cursors, with foundations.js
│   ├── icons.html          The icon library, icon morph, and icons by themselves, with icons.js
│   ├── icon-names.js         Every icon's name, for that page. Made from icons/
│   ├── actions.html        Buttons, joined buttons, links and menus, with actions.js
│   ├── inputs.html         Text fields, tags, codes, copying, uploads and long forms, with inputs.js
│   ├── selection.html      Dropdown, dates, checkbox, radio, switch, slider, rating and colour picker
│   ├── navigation.html     Bars, tabs, folding sections, filters, search, folders and page contents, with navigation.js
│   ├── data.html           Tables, sortable list, rules, statistics, charts and heatmap, with data.js
│   ├── planning.html       Board, month, week and timeline, with planning.js
│   ├── people.html         Sign-in, avatars, comments and approval, with people.js
│   ├── ai.html             Chat, voice and agent steps, with ai.js
│   ├── feedback.html       Status, notices, mark, tooltip and guide, with feedback.js
│   ├── overlays.html       Dialogs, hover card, viewer and players, with overlays.js
│   ├── states.html         Loading, progress, empty states and errors, with states.js
│   ├── website.html        Hero, features, questions, call to action and footer
│   ├── screen-desk.html    Full screen: a loans desk, where people work, with screens.js
│   ├── screen-project.html Full screen: a project as a board and a list, with screen-project.js
│   ├── screen-record.html  Full screen: one tool, its facts, photos and comments
│   ├── screen-home.html    Full screen: the public website
│   ├── screen-borrow.html  Sample checkout: dates, extras, payment and a receipt
│   ├── screen-account.html Sample account page, with a save bar
│   ├── journey.js          Plays the server for sign-in, checkout and the account
│   ├── sign-in.html        Sample sign-in, sign-up, code and forgotten password
│   ├── not-found.html      Sample error page
│   ├── 404.html            What the website shows for an address that is not there
│   ├── no-access.html      Sample page for asking for access
│   ├── screens.js          Makes the loans desk, the tool and the public site work
│   ├── shell.js            The sidebar on every page, and the list of what is where
│   ├── code/               The smallest working code of a part, one file each. Copy from here
│   ├── code.js             Shows that code beside the part, on every page
│   ├── display.js          What every page does: following, finding, quick search
│   ├── examples.css        Layout for the sample pages only
│   └── pictures/           The logo, a picture of the loans desk, photos of a belt sander, a short ink film, and a stand-in for a person
│                           logo.svg, logo-dark.svg, logo-tab.svg, logo-tab.png, logo-touch.png
│                           screen-desk.png, photo-side.jpg, photo-cord.jpg, photo-bench.jpg, photo-bench-dim.jpg, portrait.svg, ink.mp4, ink.jpg, ink.vtt
│
├── tests/
│   └── browsers.mjs        Uses every part in a real browser. GitHub runs it in three
│
└── scripts/
    ├── cli.mjs             The living-ink command: install, copy, css, icons, parts, tags, show
    ├── icons.mjs           Makes every file of the icons from their records, for check.mjs and the icons command
    ├── slim.mjs            Keeps only the styles a project uses, for the css command
    ├── layout.js           Run in a page: finds what is not centred, not joined or cut off
    ├── check.mjs           Checks contrast, tokens, icons, links, and that nothing outside is used
    ├── serve.mjs           Serves the sample display at http://localhost:4870
    └── site.mjs            Puts the website together, and stops if a file it needs is not there
```

### How the pieces fit

1. The agent sees the description in `SKILL.md` and loads the skill when a task involves an interface.
2. `SKILL.md` points it to only the `references/` files that task needs.
3. It copies `assets/` into your project, asks for the right tags, and uses `examples/` as a guide to good markup.

Each fact has one home. `tokens.css` owns the values, `icons/set/` owns the icons, `references/` explains when to use them, and `examples/` shows the result.

## Browsers

The colours use CSS `light-dark()`, and menus use the browser's own popovers, so it needs a browser from mid-2024 or later. On every change, GitHub uses the parts for real in Chromium, Firefox and WebKit, the engine of Safari, on a Mac. It has not been tried on a real iPhone, iPad or Mac, or with a screen reader.

## Make it yours

Work on a copy of the source, not on an installed skill, because an update replaces that. Change it in this order:

1. **`references/taste.md`**: the point of view and the choices. This shapes everything else. Log each change in `references/decisions.md`.
2. **`assets/tokens.css`**: the default colours, Graphite. For another palette, load one of the `ink-….css` files after it and set `data-ink` on `<html>`. To make your own, copy one of those files, rename it, and change its values. `check.mjs` tells you when words become hard to read or a colour looks like a status. To change the font, replace the file in `assets/fonts/`, the `@font-face` rule and `--font-sans`.
3. **`references/design.md`** and **`references/UX.md`**: any rule you disagree with.

Then look at the sample display and run the check. It must say "All good":

```
node scripts/check.mjs
```

## Licence

Living Ink is under the [MIT licence](LICENSE): use it, change it and sell what you make with it, as long as the licence stays with the files. `install` and `copy` bring it along. The Google Sans font is under the SIL Open Font License, in [`assets/fonts/OFL.txt`](assets/fonts/OFL.txt).
