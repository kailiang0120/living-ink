<picture><source media="(prefers-color-scheme: dark)" srcset="examples/pictures/logo-dark.svg"><img src="examples/pictures/logo.svg" width="88" height="88" alt="The Living Ink logo: three lines in an L, whose foot lifts off the paper"></picture>

# Living Ink

**The page is paper, and the ink is alive.** Ink shows where to act, what matters and what just changed.

Version 0.1.1 · [npm](https://www.npmjs.com/package/living-ink) · [MIT licence](LICENSE)

Living Ink is a design system for people and their coding agents. It has two halves:

- **A skill**: the taste, visual rules, UX rules and wording an agent follows when it designs or reviews a screen.
- **A library**: plain CSS and JavaScript with components, 324 animated icons and a font, ready to copy into any project.

It has **no dependencies**: no framework, no icon set, no build step. Every part is our own, except the Google Sans font, which has an open licence.

![A loans desk made with Living Ink: a table of tools on loan, with one loan open beside it](examples/pictures/screen-desk.png)

## Install

You need [Node.js](https://nodejs.org) 18 or later for the commands only. The components run without it.

### For Claude Code

Add it for yourself, in every project:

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

### Update or remove

```
npx living-ink@latest install --update
```

The old copy moves to a `living-ink-backups` folder beside `skills`, so your own changes are never lost. Add `--project` or `--to` if you used it before. To remove the skill, delete its `living-ink` folder.

**Coming from 0.1.0:** the scripts now sit in folders, such as `tables/tables.js`. If you used `copy`, copy into a new folder, print the tags again and paste them over the old ones.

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

Three full screens show the parts working together: a loans desk, one tool, and a public website. Start from the nearest one when you make a page.

## Repo structure

```
living-ink/
├── README.md               For people: what this repo is and how to use it
├── SKILL.md                For agents: when to use the system and which file to read
├── AGENTS.md               For agents without skills, and for changing the system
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
│   ├── tokens.css          Every colour, size and space, light and dark
│   ├── ink-copying-pencil.css  Palette: violet ink
│   ├── ink-verdigris.css   Palette: pale patina and deep teal
│   ├── ink-black.css       Palette: black and white only
│   ├── components.css      Buttons, fields, tables, dialogs and so on
│   ├── icons.css           How each icon moves
│   ├── fonts/              Google Sans and its licence (keep them together)
│   ├── foundations/        What the others stand on: icons, themes, brushes, links
│   │   ├── theme.js        Light and dark switch, and choosing the ink
│   │   ├── icons.js        Our own animated icon set
│   │   ├── flow.js         The block of ink that flows to the current page or row
│   │   ├── ink.js          Ink that fills a shape and moves like a liquid
│   │   ├── links.js        A handwritten line under a link, and the glide to a place on the page
│   │   ├── pressure.js     The pen behind every signature
│   │   ├── brush.js        The flat brush that the calendar and the timeline share
│   ├── typing/             Typing and uploading
│   │   ├── fields.js       Clear, show password, counter and error messages
│   │   ├── upload.js       File upload: checks, progress, trying again
│   │   ├── steps.js        A long form in steps, joined by one knotted line
│   │   ├── entry.js        Number with − and +, several tags, and a one-time code
│   │   ├── inplace.js      Changing words where they stand
│   ├── choosing/           Choosing
│   │   ├── controls.js     Our dropdown, date picker and time picker
│   │   ├── slider.js       Sliders whose ink swells with the value
│   ├── finding/            Finding and moving around
│   │   ├── sidebar.js      Collapsing sidebar, with groups that fold
│   │   ├── tabs.js         Sliding block for filters and tabs
│   │   ├── topbar.js       Top bar links, search and notifications
│   │   ├── pageheader.js   Slim title bar that follows you down the page
│   │   ├── quick.js        Quick search, opened with Ctrl+K
│   │   ├── tree.js         Folder tree: one line of ink runs to the chosen file
│   ├── tables/             Tables and numbers
│   │   ├── pages.js        Page numbers as the edge of a book
│   │   ├── tables.js       Table scrollbar, sorting, ticking and filtering
│   │   ├── charts.js       Columns, rows, line and donut, drawn from a table
│   │   ├── stats.js        Rolling numbers, trend edges, ink levels and tally marks
│   │   ├── heat.js         Activity heatmap, a drop of ink for each day
│   ├── planning/           Planning
│   │   ├── board.js        Cards that move between stages, with ink running ahead
│   │   ├── month.js        Month calendar whose events are brush strokes
│   │   ├── timeline.js     Tasks across weeks: strokes that fill as work gets done
│   ├── people/             People
│   │   ├── signin.js       A pen that signs while people sign in
│   │   ├── approval.js     Signing on paper, and the approval trail
│   │   ├── mentions.js     Naming people with @
│   │   ├── thread.js       Comments and activity on one ink line
│   │   ├── chat.js         AI chat whose answers are written in wet ink
│   ├── messages/           Messages
│   │   ├── notices.js      Pop-up notices, and closing a notice in the page
│   │   ├── tips.js         Tooltips that grow like a drop of ink
│   │   ├── guide.js        First-time guide that runs from one thing to the next
│   ├── windows/            Windows and viewers
│   │   ├── dialogs.js      Opening dialogs, side panels and menus
│   │   ├── beside.js       A record beside its list, joined by a flowing edge
│   │   ├── viewer.js       Photos that open like a drop, and a pen to circle what is wrong
│   ├── waiting/            Loading, empty and errors
│   │   ├── loaders.js      Loader: a drop of ink that falls and soaks in
│   │   ├── empty.js        The unfinished frame around an empty state
│   │   ├── writing.js      Loading placeholder: a pen that scribbles
│   │   ├── lost.js         Error pages with a well of ink
│   ├── website/            Website sections
│   │   ├── questions.js    Question marks that uncurl beside their answers
│   │   ├── footer.js       Fits the big name and floats it in the ink
│   │   ├── hero.js         The mark that leaves its words to follow the pointer
│   │   ├── features.js     One line that bends into a picture for each point
│   │   ├── action.js       Ink that pours out of the main button
│
├── examples/               The sample display: one page for each group, named like the folders above
│   ├── index.html          The start page, with every part by group
│   ├── foundations.html    Ink, colour, type, space and icons, with foundations.js
│   ├── buttons.html        Buttons, links and menus
│   ├── typing.html         Text fields, tags, codes, uploads and long forms, with typing.js
│   ├── choosing.html       Dropdown, dates, checkbox, radio, switch and slider
│   ├── finding.html        Bars, tabs, filters, quick search and folders, with finding.js
│   ├── tables.html         Tables, page numbers, statistics, charts and heatmap, with tables.js
│   ├── planning.html       Board, calendar and timeline, with planning.js
│   ├── people.html         Sign-in, avatars, AI chat, comments and approval, with people.js
│   ├── messages.html       Status, notices, mark, tooltip and guide, with messages.js
│   ├── windows.html        Dialogs, side panel and viewer, with windows.js
│   ├── waiting.html        Loading, empty states and errors, with waiting.js
│   ├── website.html        Hero, features, questions, call to action and footer
│   ├── screen-desk.html    Full screen: a loans desk, where people work, with screens.js
│   ├── screen-record.html  Full screen: one tool, its facts, photos and comments
│   ├── screen-home.html    Full screen: the public website
│   ├── sign-in.html        Sample sign-in page
│   ├── not-found.html      Sample error page
│   ├── no-access.html      Sample page for asking for access
│   ├── screens.js          Makes the three full screens work
│   ├── shell.js            The sidebar on every page, and the list of what is where
│   ├── display.js          What every page does: following, finding, quick search
│   ├── examples.css        Layout for the sample pages only
│   └── pictures/           The logo, a picture of the loans desk, photos of a belt sander, and a stand-in for a person
│                           logo.svg, logo-dark.svg, logo-tab.svg, logo-tab.png, logo-touch.png
│                           screen-desk.png, photo-side.jpg, photo-cord.jpg, photo-bench.jpg, portrait.svg
│
├── tests/
│   └── browsers.mjs        Uses every part in a real browser. GitHub runs it in three
│
└── scripts/
    ├── cli.mjs             The living-ink command: install, copy, parts, tags, show
    ├── check.mjs           Checks contrast, tokens, icons, links, and that nothing outside is used
    └── serve.mjs           Serves the sample display at http://localhost:4870
```

### How the pieces fit

1. The agent sees the description in `SKILL.md` and loads the skill when a task involves an interface.
2. `SKILL.md` points it to only the `references/` files that task needs.
3. It copies `assets/` into your project, asks for the right tags, and uses `examples/` as a guide to good markup.

Each fact has one home. `tokens.css` owns the values, `references/` explains when to use them, and `examples/` shows the result.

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
