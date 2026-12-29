# Components

Styles are in [`assets/components.css`](../assets/components.css). Working markup for each is in `examples/`, one page for each group. [`examples/shell.js`](../examples/shell.js) lists which part is on which page.

| Component | Class | Use it for | Not for |
|---|---|---|---|
| Button | `.button` | The one primary action | A second primary on the same view |
| | `.button.secondary` | Other actions, Cancel | |
| | `.button.light` | Low-priority and repeated row actions; also icon-only buttons | The only action on a page |
| | `.button.danger` | Destructive actions | Cancel |
| | `.button.icon` + `aria-label` and `title` | Actions whose icon everyone knows: close, more | Anything that needs explaining |
| Joined buttons | `.joined[role="group"][aria-label]` around 2 to 4 `.button`. Add `.split` for a main action with a small arrow button, whose `.menu` goes inside it too | An action with a few variants, or a few actions on one thing | Choosing one of several: use a filter. Actions that have nothing to do with each other |
| Link | `a`, with an arrow icon after the words, plus `links.js` for the line under it and the glide to a place on the same page | Going to another page; `external` icon for another site | Doing something: use a button |
| Cursor | `assets/cursor.css` after `components.css`. In your own styles: `cursor: var(--cursor-pointer, pointer)` | A product people spend time in with a mouse. Leave the file out to keep people's own cursor | Making a cursor bigger, coloured or animated, or a script that follows the mouse |
| Sizes | `.size-s` `.size-m` `.size-l` `.size-xl` on a control, or around a row, a form or a page | Small in dense tables and toolbars, large on public pages, extra large for the one action of a page or a kiosk | Two sizes in one row, or a size on a single button to make it louder: use the filled button |
| Icon | `svg.glyph` + `use` | Helping people find an action or status faster | Decoration |
| Text field | `.field` > `label`, `.input`, then `.hint` or `.error` | Short text, numbers, passwords | Choosing from a known list |
| Error summary | `form[data-summary]` + `fields.js` | Forms with several fields where people need a list of every problem at the top to jump straight to each field | A single field |
| Text field with a part inside | `.input-wrap` around `.lead`, `.input`, `.trail` or a button | A search icon, a unit such as RM or days, clear, show password | A second action: put a button beside the field |
| Number with − and + | `input.input[data-number]`, with `data-min`, `data-max`, `data-step`, `data-unit`, plus `entry.js` | A small count people adjust by a few | Money, a year, a phone number or anything large: use a text field |
| Tags | `input.input[data-tags]`, with `data-most`, plus `entry.js` | Several short words that people make up | Known options: use checkboxes or a dropdown for several |
| One-time code | `input.input[data-code="3-3"]`, plus `entry.js` | A code sent by email, message or an app | A password, or a code with letters |
| Copy field | `input.input[data-copy][readonly]`, with `type="password"` for a secret, plus `copy.js`. On a button: `data-copy="words"` or `data-copy-from="#id"` | A link, a code, a key or an address that people take somewhere else | Something people read and never paste. A block of code: the code block copies by itself |
| Duration | `input.input[data-duration]`, with `data-min`, `data-max` and `data-step` in minutes, plus `duration.js` | How long something takes: work, a meeting, a rental | A time of the day: use the time picker. Whole days: use a number with "days" |
| Shortcut | `input.input[data-shortcut]`, with `data-taken` for keys already used, plus `shortcut.js`. `matchShortcut(event, value)` listens for them | Settings where people choose their own keys | Showing keys that nobody can change: use `kbd` |
| Long text | `textarea.input`, with `data-limit` for a counter | More than one sentence | A name or a number |
| Dropdown | `select.input[data-control]` + `controls.js` | Choosing one of about 4 to 15 options | 2 or 3 options with room to show them all |
| Dropdown with search | add `data-search` | More than about 10 options | A short list: the box is in the way |
| Dropdown, choose several | add `multiple` and `data-placeholder` | Several from a list too long to show | Up to about 5 options with room: use checkboxes |
| Autocomplete | `input.input[list][data-control]` + `<datalist>` + `controls.js` | Free text with highlighted suggestions and custom entry | Fixed choices where custom values are invalid: use a dropdown with search |
| Date picker | `input[type="date"][data-control]` | Dates near today | A birthday: ask people to type it |
| Date range | two date inputs in `.pair`; the second has `data-after="id-of-the-first"` | A start and an end | Two unrelated dates |
| Time picker | `input[type="time"][data-control]` | A time of day. Hour and minute wheels that loop; `step` sets the gap between minutes | A length of time |
| Checkbox | `.check` > `input[type="checkbox"]` + `span`. Add `data-all` for "select all". In a table, without words beside it: `input.check-box[aria-label]` | Independent on or off choices, saved with the form | Choosing one of several: use radio |
| Radio | `.check` > `input[type="radio"]` + `span` | One of 2 to 5 choices, all visible | More than 5: use a dropdown |
| Choice tiles | `.choices` > `.choice` > input + `strong` + `.hint` | One of 2 to 4 choices that need explaining | Short, obvious choices: use radio |
| Switch | `.check.end` > `span` + `input[type="checkbox"][role="switch"]` | A setting that works at once | Anything that waits for Save: use a checkbox |
| Folding section | `.folds` > `details` > `summary` (icon, name, and `small` for how it stands) and one `div`. The same `name` on each lets only one be open. Plus `folds.js` | Settings and long forms, where people open one part at a time | Questions on a public page: use questions and answers. Anything they must not miss. Views to switch between: use tabs |
| Filter, one choice | `.filter` > `button[aria-pressed]` + `tabs.js` | 2 to 5 short ways to narrow a list; add `.count` for numbers | Moving between pages |
| Filter, several choices | `.filter.several`, with `button[data-none]` to clear | Choices that can be combined | Only one can be true: use one choice |
| Icon view switcher | `.filter.icons` > icon-only `button[aria-pressed][aria-label]` + `tabs.js` | Switching between List, Board and Grid views of the same items | Actions: use joined buttons |
| Bottom bar | `nav.bottom-bar` > `a[href][aria-current]` + `flow.js` and `tabs.js` (add `.fixed` to pin) | 3 to 5 main places on a phone, where the Back button works as usual | Desktop navigation: use the top bar or sidebar |
| Tabs | `.tabs[role="tablist"]` > `button[role="tab"]`, each with a `.tab-panel` | 2 to 5 views of the same thing | Steps in order, or content people need to compare |
| Mark | `mark.mark`. `--tidy` in `tokens.css`, 0 to 1, is how neat it is drawn, and links and ticked rows with it | The one thing that needs attention | Decoration, search hits, headings |
| Status | `.status` + `.info` `.ok` `.warn` `.danger` | The state of an item, in one or two words | Counts or categories |
| Status tag | add `.tag`. A pen rings the word, once more for `.danger`. In `tokens.css`: `--ring` 1, 2 or 3 is how thick, `--ring-loose` 0 to 1 is how much rings differ | A status beside a heading, away from a table | Every row of a table: too many rings. Something people should look at first: use the mark |
| Badge | `.badge` inside a `.button.icon` | How many new things are waiting | A total that never changes |
| Notice | `.notice` > icon + `div` + buttons; `.info` `.ok` `.warn` `.danger`; `data-close` to close | Something true about the page while people are on it | The result of a click: use a pop-up notice |
| Pop-up notice | `notify("…", { tone, action, onAction })` from `notices.js` | The result of what someone just did, with Undo | Anything people must read or keep |
| Panel | `.panel` | A group that must read as one object | Every section by habit |
| Table | `.table-wrap` > `.table`; add `tfoot` for totals, `tr[data-sub]` + `tr.sub-row` for expandable details | Comparing items by the same attributes | Page layout |
| Record list | `dl.record` (add `.cols` for multi-column grid) | Key-value facts for a single item | Comparing many items: use a table |
| | `.table-wrap.scrolls` | Long tables: fixed header, scrollbar beside the data rows only. Set `--table-height` | Tables under about 10 rows |
| | `.table.stacks` + `data-label` on each `td` | Lists with row actions; rows become blocks on phones, without headings or sorting | Comparing figures down a column |
| | `th[data-sort]` + `tables.js` | Columns people look for a highest, latest or first in | Every column by habit |
| | `table[data-selectable]` + `.table-bar` | Doing one thing to many rows | One action per row: use a button in the row. Not with `.stacks` |
| Table with filter | `.table-block` > `.table-tools[data-for]` (two or more filters in `.table-filters`) + `.table-wrap` + `.empty[data-for]` | A list people search or narrow again and again | More than 4 filters: put them in the headings |
| Table with many filters | `th[data-filter="choice"]`, `"number"` or `"date"`; add `.pins` to keep the first column in sight | 5 or more columns people filter by. Keep search above, and one main filter if there is one | 1 to 4 filters: keep them above, where they are always seen |
| Long table | `table.table[data-long]` in `.table-wrap.scrolls`, a `data-key` on each heading, and `inkRows(table, { rows, cells })`, plus `rows.js` | More than about 500 rows that people scroll and search | Fewer: a normal table, with page numbers if you like. Rows with more than one line |
| Chart | `figure.chart[data-chart]` holding a `.table`, plus `charts.js`: `columns`, `stacked`, `rows`, `line` or `donut`; inline `.spark[data-spark]` for compact trends | The shape matters more than each number | One or two numbers: write them. Exact values: use a table |
| Progress bar | `.progress` > `.progress-head` (`label` and `.progress-words`), a real `progress`, `.progress-note`, plus `progress.js`. `data-many="rows"` writes the amount | A job of more than 10 seconds with a real amount | A short wait: use the loader or a busy button. A share that is not a job: use statistics |
| Loader | `.loader[data-loader]` + `loaders.js`: a drop that falls, soaks in and gathers itself | A whole area is waiting for more than 1 second | A button that is working: use `aria-busy` |
| Empty state | `.empty` > icon + `div` (heading, one line) + `.actions` | Nothing yet, nothing found, or nothing left to do | Loading: use the loader. Something failed: use a notice |
| Dialog | `dialog.dialog` + `button[data-dialog]` + `dialogs.js`; with a form in it, `data-guard` | A short task or a blocking decision | More than about five fields |
| Long dialog | add `.long` | Text people must read to the end | A page's worth: make it a page |
| Side panel | add `.side` | Details of one item, with the list still in sight | A decision that blocks the work |
| Menu | `button[popovertarget]` + `.menu[popover][role="menu"]` | 3 to 8 more actions on one thing | The main action: show it as a button. Choosing a form value: use a dropdown |
| Right-click menu | `data-context="menu-id"` on a row, file or card, plus `context.js`. The menu is the same `.menu` that the row's button opens | A faster way to a row's actions, for people who know it | The only way to an action: there is always a button in sight |
| Hover card | `a[data-peek="template-id"]` and a `<template>`, or an empty `data-peek` and the `peek` event, plus `peek.js` | A short look at the person or record behind a link | Anything people need, or must press: put it on the page. The name of an icon: use a tooltip |
| Ink choice | `div[data-inks="graphite:Graphite, verdigris:Verdigris"]` + `theme.js` and the `ink-….css` files | A personal tool, or showing the palettes | A company product: choose one palette for everyone |
| Theme switch | empty `button[data-theme-toggle]` + `theme.js` | Light and dark | |
| Bento | `.bento` with `--columns` > `.panel` | A set of equal tiles | One or two items: use a panel |
| Sidebar | `nav.sidebar[popover]` in `.shell` + `sidebar.js`, plus `.menu-bar` for phones. The list of a group is made of `.sidebar-item`, or is a folder tree | More than about 7 destinations. Every item needs an icon | A few links: use the top bar |
| Folder tree | `ul.tree[aria-label]` > `li` with a `span` or link, `small` for a detail, and a `ul` inside for a folder, plus `tree.js`. `data-load` fetches a folder when it opens, and `data-pick="folders"` chooses a folder | Things inside things, 2 to 5 levels deep, that people know by place | Places in the product: use the sidebar. One level: use a table |
| On this page | `nav.contents[data-for="id"]` beside the article, both in `.with-contents`, plus `contents.js`, which writes the list from the headings | A page with about four headings or more, such as a guide or a policy | Moving between pages: use the sidebar. A form: use steps |
| Top bar | `.topbar` > `.inner`: `.name`, `nav`, `.tools`, plus `topbar.js` and `dialogs.js` | Up to about 7 main links, with search, notifications and account on the right | With a sidebar: leave the links out |
| Bar search | `form.bar-search.input-wrap` in `.tools` | Search across the whole product | Searching one list: a field above that list |
| Avatar | `.avatar` with typed initials, `.small` or `.large`; with `avatar.js` a pen writes them; `.person` with a name; `.avatars` for a group of up to 4 and a `.more` | A person | A company, tool or file: use an icon |
| Statistics | `.stats.drawn` > `.stat.panel`: name, `.figure`, `.change`, plus `stats.js`. `data-edge` over time, `data-level` for a share or goal, `data-tally` for a count up to 25. `.wide` leads the page, `.stats.plain` has no boxes | 2 to 4 numbers people check often | Numbers nobody acts on. More than 4: use a table |
| Questions and answers | `.qa` > `header` + `.questions` > `details`, plus `questions.js` | 3 to 8 things people really ask | Steps people must follow, or anything they must not miss: write it on the page |
| Footer | `footer.footer` > `.footer-name` > `span`, then `.footer-body` > `.footer-groups` + `.footer-end`, plus `ink.js` and `footer.js`. Inside an app: `footer.footer-line` | The end of a public page | Dialogs, and screens that scroll without end |
| Hero | `.hero` > `.hero-text`: a heading with one `<mark>`, `.lead`, `.row` of buttons, plus `hero.js`. `.split` puts a `.hero-side.panel` beside it | The opening of a public page | Screens inside an app: use the page header |
| Announcement bar | `.announcement` with `data-close` + `notices.js` | One short release or schedule notice at the top of a public page | Inside an app: use a notice |
| Pricing | `.pricing` > up to 3 `.tier` cards (`data-featured` + one `<mark class="mark">` + one primary `.button`) | Public plan comparisons | Complex matrices: use a table |
| Testimonials | `.testimonials` > `.testimonial` (`data-featured` on the lead quote) with `.avatar` | Short real-member quotes on a public page | Long case studies |
| Features | `.features` > `ol` > `li[data-picture]`, plus `features.js`. Small points: `ul.points` > `li` with an icon, a name and a sentence | 3 to 5 reasons to choose this. Up to 9 small points | Steps in order, and anything people must compare: use a table |
| Call to action | `.action` > `.action-text` + `button.button[data-flood]`, plus `action.js`. `.slim` is one line | The last push on a public page, before the footer | Screens inside an app, and any page that already has a hero button in view |
| File upload | `.field` > `label`, `.drop` around a real `input[type="file"]`, `.hint`, plus `ink.js` and `upload.js`. `.slim` for one line; `data-upload="compact"` for a tighter list | Photos, receipts, documents | Pasting text or a link: use a text field |
| Photo and file viewer | `ul.shots` > `li` > `a[href]` around an `img`, plus `viewer.js`. `data-mark` lets people circle what is wrong | Photos of damage, receipts, evidence | One picture that only decorates: a plain `img` |
| Before and after | `figure.compare` around two `img`, each with `alt` and `data-label`, plus `compare.js`. `data-way="down"` for wide pictures | The same thing twice: a repair, a new design, an edited photo | Two different things: show them side by side. More than two: use the viewer |
| Sound and video player | `figure.player` around an `audio` or `video controls`, with a `figcaption`, plus `player.js`. `data-peaks` draws a recording's line, a `track` gives captions | Recordings, voice notes, short films people choose to play | Sound or film that only decorates, and anything that should start by itself |
| Steps | `nav.steps` > `ol` > `li`, plus `steps.js`. `.down` for a record of what has happened, `data-failed` for a step that stopped with a fault. In `form.stepped` with a `[data-step]` for each, it runs the form | A form with 3 to 6 parts, or stages people wait for | Fewer than 6 questions: use one page |
| Resizable panels | `.panes` with two or three children (`data-size`, `data-min`, `data-close`), `.down` to stack, `data-key` to remember, plus `panes.js` | Areas people use side by side, where each needs more or less room at different times | A list and one record: use the side panel. Parts that are only read in turn: use tabs |
| Side panel | `.beside` > `.beside-list` + `dialog.beside-panel`, plus `beside.js` | Looking through records one after another | Creating or editing something long: use a page or a dialog |
| Tooltip | `data-tip` on a control, plus `tips.js`. Icon-only buttons show their `aria-label` by themselves | The name of an icon, a shortcut, one short explanation | Anything people need to finish the task: write it on the page |
| Page numbers | `nav.pages` with `data-total`, `data-per`, `data-page`, plus `pages.js` | Long lists people look things up in | Under about 50 rows: let the table scroll. A feed people browse: "Show more" |
| Sortable list | `ol.order` > `li[data-id]` with a `strong` and a `.quiet`, plus `order.js`. `ul` has no numbers, `data-read` only shows the order | An order people decide, up to about 30 things: what to repair first, questions in a form | An order that follows from the data: sort a table. Things that go through stages: use a board |
| Rules | `.rules` with its fields as JSON, plus `rules.js`. `box.value` holds the answer, and `matchRules(value, record)` tests one record | A saved view, a segment, or when something should happen by itself | Two or three fixed filters: use dropdowns above the table |
| Loading placeholder | `.waiting[data-wait]` with `data-scribble` parts, plus `writing.js` | Content whose shape is known: a list, a table, a card | Something people started, like saving: use the loader. Under 200ms nothing shows |
| Slider | `input.slider` (range), or two in `.slider-pair`, plus `slider.js` | A value people feel their way to, or a range | A number people already know: use a text field. Fewer than four choices: use a filter or radios |
| Rating | `input.rating` (range) in a `.field`, with `data-names`, plus `rating.js`. Only to show one: `span.rating[data-value]` with the number of reviews | How good something was, in a few steps | A yes or no: use two buttons. A number with a unit: use a slider |
| Quick feedback | `.helpful` > `button[data-vote="yes"|"no"]` + optional `[data-followup]` form + `rating.js` | Fast yes/no usefulness checks on guides or answers | Detailed surveys: use a form |
| Colour picker | `input[type=color].input[data-picker]` plus `picker.js`. `data-swatches` for ready colours, `data-on` for what carries the words | A colour people choose: a label, a category, a brand | Choosing the system's own palette: use `data-inks`. A status: the four status colours are fixed |
| Permission table | `.permissions[data-name]` with its roles, rows and value as JSON, or `inkPermissions(box, setup)`, plus `permissions.js`. `box.value` is what was set there | What each role may do, or which message goes by which channel | One person's own choices: use switches. Two or three things to tick: use checkboxes |
| Quick search | `quickSearch({ items })` in `quick.js`; `[data-quick-search]` opens it | Products with more than about ten places to go | The only way to reach something: it is a shortcut, so everything in it is also on a page |
| Sign in | `.sign-in` > `form` with `[data-signs]` + `.sign-paper`, plus `signin.js`. Several forms on one page: `.sign-forms` around `form[data-view]`, and links with `data-go` | The way into a product: sign in, sign up, a code, a forgotten password | Asking again inside the product: use a small dialog |
| Approval | `.approval` > `.approval-ask` with `.approval-trail` + `.approval-sign` with `.sign-pad`, plus `pressure.js` and `approval.js` | Someone puts their name to a decision others rely on | Everyday confirmations: a button, or a dialog, is enough |
| Edit in place | `.edit[data-name][data-label]` around the words, plus `inplace.js`. `data-long`, `data-number` or `data-choices` for other kinds | Correcting one fact on a record or in a table | Several values that belong together, and anything that sends, pays or deletes: use a form |
| Writing editor | `textarea.input[data-writer]` in a `.field`, plus `writer.js`. `data-saves` saves by itself. Show the words elsewhere with `written(text)` | Notes, guides and answers that need headings, lists or links | A sentence or two: use long text. Whole documents with pictures and tables |
| Save bar | `form[data-save]` with a `name` on every field, ending in `.save-bar` > `button.button`, plus `saving.js`. `data-draft` keeps changes on phones too | Settings and records with several fields that are saved together | One fact: edit in place. Creating something new in a dialog: its own button is enough |
| Board | `.board` > `.board-column[data-id]` > a heading and `ul.board-cards` > `li.board-card[data-id]`, plus `board.js`. The card that moved last keeps a dab of ink (`data-last`) | Work that goes through 3 to 5 stages | Comparing many facts, or more than about 40 cards: use a table with a status |
| Month calendar | `.month[data-month]` > `ul.month-events` > `li[data-from][data-to]`, plus `month.js`, which draws the rest | Bookings, leave and due dates that last days | Choosing one date: use the date picker. A day planned by the hour: use the week |
| Week | `.week[data-from]` > `ul.week-events` > `li[data-date][data-start][data-end]`, or `li[data-date][data-to]` for whole days, plus `week.js`, which draws the rest | Lessons, shifts and bookings that last some hours | Things that last days: use the month calendar. Choosing one time: use the time picker |
| Weekly hours | `input.input[data-hours]`, whose value is a list for each day, plus `hours.js`. `readonly` shows it in words | Opening hours, times people can book, when somebody works: the same every week | Things on real dates, and days that are different once: use the week or the month calendar |
| Booking a time | `inkSlots(box, { zone, load, … })`, plus `slots.js`. `openSlots()` works the free times out of weekly hours and what is booked, also without a page | Somebody books a visit, a room or a person, and may only have what is free | Any time at all: use date and time. Setting when a place is open: use weekly hours. Seeing everything that is planned: use the week |
| Timeline | `.timeline` > `ul.timeline-tasks` > `li[data-id][data-from][data-to][data-done]`, or `li[data-on]` for one moment, plus `brush.js` and `timeline.js` | A plan where tasks overlap or wait for each other, over 2 weeks to 6 months | Bookings: use the month calendar. Stages without dates: use a board |
| Comments and activity | `.thread[data-me]` > `ol.thread-list` with `.event` and `.comment`, plus `thread.js`, which adds the writing box and buttons | Talk about one record, beside what happened to it | Live chat: use chat for a machine. Decisions that need a name: use approval |
| Bubble chat | `.bubbles` > `.bubbles-log` + `.bubbles-form`, plus `writing.js` and `bubbles.js` | Direct messages between people | AI assistant conversations: use chat |
| Mentions | `inkMentions(textarea, people)`, plus `mentions.js`. Comments do it by themselves | People need to call someone in while they write | Choosing people as data: use tags |
| Chat | `.chat` with a `.chat-start`, plus `chat.js`, which draws the rest | Questions in a person's own words, over your own data | A fixed set of answers: use questions. Finding one record: use search |
| Conversations | `inkConversations(box, { today, items or load, current })`, plus `conversations.js` | Going back to an old chat with an AI, beside the chat or in a sheet | Messages between people: use comments. Pages of a product: use the sidebar |
| Sources | `.cited` with `a[data-cite="id"]` in the text and `ol.sources` > `li[data-id]` under it, plus `sources.js`. The chat has it built in | A text that rests on something people can check | A link in a sentence. Notes about the text itself |
| Composer | `form.composer[data-label]`, with `.composer-options` for your own choices, plus `composer.js`. The chat has it built in | Writing to an AI outside a chat, with files, records or a choice of model | A comment to people: use comments. A field in a form: use long text |
| Two answers | `.versus` and `inkVersus(box, [{ id, name, note }, …])`, plus `versus.js` | Choosing between two models, or two versions of one text | Two records with the same facts: use a table. What changed in code: use the code block. One text of which people keep some and take some: use suggested changes |
| Suggested changes | `inkRevise(box, { text, changes })`, or `{ record, fields, changes }`, plus `revise.js` | An AI wants to change a text or a record, and people take some of it | Choosing between two whole answers: use two answers. A long record people fill in themselves: use a form |
| Prompt template | `inkPrompt(box, { composer, templates })`, plus `prompt.js`. `promptText()` and `promptGaps()` work without a page | The same question asked often, with a few things that change | A question asked once: use the composer. A record to save: use a form |
| An answer by itself | `inkAnswer(element)`, plus `answer.js` | An answer in your own layout: a summary above a table, a draft in a panel | A talk back and forth: use the chat |
| Voice | `.voice[data-name][data-note]`, plus `voice.js`. In the chat: `data-talk`, and the same event `talk` | Hands are busy, or a question is easier said than typed | Exact numbers, names and codes. The only way to do something: typing must always work too |
| Agent steps | `.agent[role="group"]` and `inkAgent(box)`, plus `agent.js`. The chat has it built in: `detail.step()`, `.allow()`, `.choose()` | An AI that looks things up or does things for people, over more than a second or two | One quick answer: the chat's own "Thinking". Steps that people go through: use steps |
| Agent card | `.agent-card` with JSON config or `inkAgentCard(el, config)`, plus `agent.js` and `agentcard.js`. `card.advance()`, `.fail("Why")` and `.goTo(index)` move it | Compact card for an AI agent run with steps, tool preview and pause | Inline traces inside a chat: use agent steps |
| Code block | `figure.listing[data-lang]` > `pre` > `code`, plus `code.js`. `data-title`, `data-numbers`, `data-mark`, `data-pin`, or `.listing-tabs` | Code, commands, logs and what changed in them | A word in a sentence: use `code`. Text that people change: use long text |
| Activity heatmap | `figure.heat` with its numbers as JSON, plus `heat.js`. `data-form`: none for drops, `strokes`, `ring` or `hours` | How regular something is over 3 to 12 months | Exact numbers or comparing months: use a chart |
| No-access page | `.lost[data-lost="locked"]`, with `form[data-ask]`, `[data-asked]` and `[data-open]`, plus `ink.js` and `lost.js` | A page this person may not see | A button they may not use: leave it out, or say why beside it |
| First-time guide | `inkGuide([{ on, title, words }])`, plus `guide.js` | 2 to 5 things a new person would miss | Explaining a confusing screen: fix the screen |
| Error page | `.lost[data-lost="missing"]`, `"broken"` or `"offline"`, plus `ink.js` and `lost.js` | A whole page that cannot be shown | One part of a page failed: use a notice there |
| Page header | `.page-header` > `.trail`, `.top` (`.name` and `.actions`), `.lead` or `.facts`; `data-follow` + `pageheader.js` | The top of every page. `data-follow` on pages longer than two screens | Inside a dialog or panel |
| Notifications | bell button + `.menu.news[popover][role="dialog"]`; `data-new` on unread ones | Things that happened while the person was away | The result of what they just did: pop-up notice |

Layout helpers: `.page`, `.stack`, `.row`, `.row.labelled`, `.spread`, `.grid`, `.bento`, `.pair`, `.with-aside` (a main column with an `aside` of details, which comes first in the markup and on a phone), `.public` (a public page), `.actions`. For names with values that people edit: `dl.edit-facts`. Text helpers: `.quiet`, `.num`, `.visually-hidden`. For paper: `.no-print`, `.only-print`.

## Markup that is easy to get wrong

**Table with filter.** Parts: `tables tabs fields empty`, plus `controls` for a dropdown. Copy `id="table-filter"` in `examples/data.html`. `tables.js` does the searching, counting and empty states, so do not write your own.

```html
<div class="table-block">
  <div class="table-tools" data-for="loans" role="search" aria-label="Loans">
    <div class="input-wrap"><svg class="glyph lead" aria-hidden="true"><use href="#icon-search"/></svg><input class="input" type="search" data-search placeholder="Find a tool" aria-label="Find a tool"><button type="button" data-clear aria-label="Clear search"><svg class="glyph" aria-hidden="true"><use href="#icon-close"/></svg></button></div>
    <div class="filter" role="group" aria-label="Status" data-column="status">
      <button type="button" data-value="" aria-pressed="true">All <span class="count"></span></button>
      <button type="button" data-value="Overdue" aria-pressed="false">Overdue <span class="count"></span></button>
    </div>
    <p data-results data-one="loan" data-many="loans" role="status"></p>
  </div>
  <div class="table-wrap" role="region" aria-label="Loans" tabindex="0">
    <table class="table" id="loans">
      <thead><tr><th scope="col" data-sort="text">Tool</th><th scope="col" data-key="status">Status</th><th scope="col" class="num" data-sort="text">Due</th></tr></thead>
      <tbody>
        <tr><th scope="row">Belt sander</th><td data-group="Overdue"><span class="status danger">6 days late</span></td><td class="num" data-value="2026-12-16">16 Dec 2026</td></tr>
      </tbody>
    </table>
  </div>
  <div class="empty" data-for="loans" hidden>No loans match, with a button[data-clear-filters]</div>
  <div class="empty" data-for="loans" data-none hidden>No loans yet, with a button that adds the first</div>
</div>
```

- The filter's `data-column` matches the heading's `data-key`. A cell matches by its words, or by `data-group` when the words differ.
- Just add or remove a `tr`: it is sorted, filtered and counted for you. Then the table sends `rowsadd`; when `detail.hidden` is not empty, say that the filter hides the new row and offer to show it.
- Something else may show the same things, such as a board. Listen for `rowsfilter` on the table: `detail.rows` holds the rows that are left, so set `hidden` on the other cards. Then one search serves both. `data-words` on a `tr` adds words to search that only the card shows. A long table does not send it. See `examples/screen-project.html`.
- Two or more filters go inside `<div class="table-filters">`, in `.table-tools` after the search. A wide screen shows them as before. A phone shows one button that counts those in use, with a chip for each. Leave a switch between views outside it. Give each filter an `aria-label`: the chips use it, as in "Person: Mei Tan".
- With `.stacks`, phones have no headings, so people cannot sort there. Start in the most useful order.

**Joined buttons.** The arrow button needs a name of its own that says what is behind it ("Other ways to lend"), never "More". The words do the usual thing at once; the menu holds only variants of that same action. Give all the buttons in one group the same look.

```html
<div class="joined split" role="group" aria-label="Lend the belt sander">
  <button class="button" type="button">Lend for 14 days</button>
  <button class="button icon" type="button" popovertarget="lend-ways" aria-haspopup="menu" aria-label="Other ways to lend"><svg aria-hidden="true"><use href="#icon-chevron-down"/></svg></button>
  <div class="menu" id="lend-ways" popover role="menu" aria-label="Other ways to lend">…</div>
</div>
```

**Folding section.** The arrow unrolls into a line beside what is open. It is the calm sibling of questions and answers. For sections a script adds later, call `foldSections(container)`. Say on the right how each part stands ("3 of 5 set", "Not set"), and change it when the values change, so people need not open it to know. Name a part in one to three words. Open the one people most likely came for. Browsers that can look inside open the right one when people search the page, and they print them all. When a form is sent, `fields.js` opens the part that holds the first mistake.

```html
<div class="folds">
  <details open><summary><svg class="glyph" aria-hidden="true"><use href="#icon-chevron-right"/></svg><span>Reminders</span><small>2 of 4 on</small></summary><div>…</div></details>
</div>
```

**Hover card.** The link goes to the full page, and everything in the card is there too: a phone never shows the card, and the keyboard cannot go into it. So show two to four facts, and no links or buttons. For cards from your server, answer the link's `peek` event with `detail.fill()` or `detail.failed()`. Escape words from your data first, because `fill()` takes HTML.

**Right-click menu.** Nobody can see it, so every action in it is also behind a button in sight, and that button opens the very same menu. Read `menu.about` to know which row it is for; it is right however the menu was opened. Links, fields and selected text keep the browser's own menu. On touch screens a long press opens it, so words inside cannot be selected there.

**Progress bar.** Count in things people know ("340 of 1,200 rows"). When nobody knows how much there is, leave out `value` or call `box.unknown("Counting rows")`: never make up a percentage. Say in the note that people may leave the page, if they may. `box.failed()` keeps what was reached, so say what is saved, why it stopped, and offer "Try again". Screen readers hear a quarter, a half and three quarters at most, and the end.

**A form that your code fills in.** Give every field a `name`, then use `fields.js` and never set fields one by one:

```js
fillForm(form, tool);                             // shows this record. Fields it does not name are emptied, and old messages go
fillForm(form);                                   // empty, as the page wrote it
fillForm(form, { branch: "Ampang" }, { keep: true });   // fills in only this, as if typed: it counts as a change
Object.assign(tool, readForm(form));              // what is in it now
```

Dropdowns, dates, tags, numbers and sliders follow by themselves, and a save bar takes the record as what is saved. A name the form does not have is left alone, so you can hand over the whole record. Dates are "2026-12-09". Ticks with one name take a list; a single tick takes true or false. A dropdown without that choice stays empty and says so in the console.

**A form in a dialog.** Add `data-guard` to the dialog, a `name` to each field, and `fields.js`. Then Close, Cancel, Escape, a click outside and the back gesture ask before typed things are lost, and leaving the page does too. Fill the form before you call `openDialog()`: what it holds then is the start. After Discard the form is back as it was, and `returnValue` is "dismiss". If your server has to answer first, stop the `submit` event and call `dialog.close("save")` when it did; that never asks. Do not put a second dialog on top for the question. `form.reset()` also clears old messages. A `required` field with only spaces counts as empty, and a date that cannot be read stops the form. Dropdowns and pickers that a script adds later need `enhanceControls(container)`. Your own `submit` listener runs only when every field is right.

**Field with an error**

```html
<div class="field">
  <label for="due">Due date</label>
  <input class="input" id="due" type="date" aria-describedby="due-hint due-error" aria-invalid="true">
  <span class="hint" id="due-hint">Loans run up to 14 days.</span>
  <span class="error" id="due-error">That date is in the past. Choose today or later.</span>
</div>
```

**Text field parts.** Load `fields.js` after `icons.js`. It runs the clear and show-password buttons, the character counter, and error messages: write the rule with `required`, `pattern` or `type`, and the words in `data-error`.

```html
<div class="field">
  <label for="deposit">Deposit</label>
  <div class="input-wrap"><span class="lead" aria-hidden="true">RM</span><input class="input" id="deposit" inputmode="decimal" pattern="[0-9]+(\.[0-9]{2})?" data-error="Enter an amount, like 50.00."></div>
</div>
```

In a form, submitting checks every field and moves to the first problem. The browser's own error bubbles are switched off.

A unit inside the field is hidden from screen readers, so name it in the label or the hint too. Never use `type="number"`: scrolling can change it by accident. Use `inputmode`.

**Table that scrolls on a phone.** The wrapper takes focus so keyboard users can scroll it.

```html
<div class="table-wrap" role="region" aria-label="Loans" tabindex="0">
  <table class="table">…</table>
</div>
```

**Panels in a row.** `.grid` makes them equal in height, and `.actions` lines up their buttons.

```html
<div class="grid" style="--column: 17rem">
  <div class="panel"><h3>…</h3><p>…</p><div class="actions"><button class="button secondary">Reserve</button></div></div>
  <div class="panel">…</div>
</div>
```

**Icon.** Load `assets/icons.css` and `assets/foundations/icons.js` once. For only the icons, without the rest, see `icons/README.md`. Look for a name with `node scripts/cli.mjs icons --find money` instead of reading the set. It plays by itself inside a link, button or label. Add `data-play` to play it as it appears, such as a tick on a success message. When an icon has to become another one, never swap the markup: `morphIcon(button, "check")` bends its lines into the new icon, and gives back a promise for when it is done. It takes the `svg` or whatever holds it. Change the button's `aria-label` with it. The shape of `.status` and the switch for light and dark do this by themselves. Hide the icon from screen readers when there is a word beside it; an icon-only button needs an `aria-label`.

```html
<svg class="glyph" aria-hidden="true"><use href="#icon-search"/></svg>
```

**Date options.** `min` and `max` set the limits. `data-closed="sat sun 2026-12-25"` blocks weekdays and single dates, and `data-closed-message` says why. In a range, choosing the first date opens the second.

**Dropdown options.** Use `<optgroup label="…">` for headings, `data-note` for a second line, `data-icon` for an icon on every option, and `hidden` for a first line such as "Choose a branch". When an option cannot be chosen, disable it and say why in its note.

**Dropdown, date and time.** Never show the browser's own list, calendar or clock. Write normal labelled controls with `data-control`, and load `icons.js` and then `controls.js`. The real control keeps the value, so forms and `change` events work as usual. People can also type dates and times; wrong text stays in the field with a message.

```html
<div class="field">
  <label for="condition">Condition</label>
  <select class="input" id="condition" data-control><option>Good</option><option>Needs repair</option></select>
</div>
<div class="field">
  <label for="due">Due date</label>
  <input class="input" id="due" type="date" min="2026-12-22" data-control>
</div>
```

**Sidebar.** Load `sidebar.js` in the head. Each item is an icon followed by a `span`, so it can close to a square. Keep names to one or two words, under about 18 letters: a name must end at least 12px before the edge of its row. The page can say it in full.

```html
<nav class="sidebar" id="menu" popover aria-label="Main">
  <div class="sidebar-head"><span class="brand">Tool library</span><button class="button light icon" type="button" data-sidebar-toggle>…</button></div>
  <div class="sidebar-find">…</div>   <!-- optional: a search field, for a long list. It stays put while the list scrolls -->
  <div class="sidebar-scroll">
    <h2>Desk</h2>
    <ul><li><a class="sidebar-item" href="/loans"><svg class="glyph" aria-hidden="true"><use href="#icon-calendar"/></svg><span>Loans</span></a></li></ul>
  </div>
  <div class="sidebar-foot"><button type="button" data-theme-toggle></button></div>
</nav>
```

With more than about four groups, add `data-folds` to `.sidebar-scroll`: each heading then folds its group, and what people fold is remembered. `data-folds="closed"` starts with only the group of the current page open. Put `<script>foldSidebar()</script>` right after the sidebar, so the list does not jump as the page opens. A search field above the list still finds what is folded. Collapsed, it is an icon: pressing it opens the sidebar with the cursor in the field, and the sidebar collapses again after the search. Give each heading its own icon too, `<h2 data-icon-name="users">`: collapsed, the group is then one square that opens its items under it. Open, its items step in on lines from the icon, and ink runs down to the current one. Pick icons that no item uses. A group without one keeps all its items in sight, under a short line.

**Folders in a sidebar.** Make `ul.tree` the list of a group, right after its heading: `<h2 data-icon-name="folder">Files</h2><ul class="tree" aria-label="Files">`. It then takes the sidebar's row, icon, gap and steps by itself, so write no CSS for it. On a phone and for a finger, such a sidebar is 20rem wide instead of 16rem, because taller rows step further in. On a narrow phone it still leaves 15% of the screen free, to press beside it. Collapsed, folders without names would say nothing: only the group's icon stays, and pressing it opens the sidebar until a file is chosen, Escape is pressed or the person goes elsewhere. So a tree in a sidebar that collapses needs `data-folds` and a heading with an icon. For the same list outside a sidebar, such as in a side panel, put the items and the tree in `.side-list`.

The measures have one home, `--side-row`, `--side-icon`, `--side-line`, `--side-gap`, `--side-space` and `--side-step` on `:root` in `components.css`. The padding, the lines and the collapsed width follow from them. Change them on `:root`, never on one row or one icon. `--side-row` has a second value there for narrow and touch screens. A tree reads them only inside `.sidebar` and `.side-list`; anywhere else it keeps its own.

A number goes in a second `span` after the name: `<span class="count">148</span>` for a total, `<span class="count new">3</span>` when something is waiting. Collapsed, a waiting one leaves a dot on its square.

**Top bar.** Copy the ones under `id="top-bar"` in `examples/navigation.html`, with and without search inside. Leave out any tool the product does not have. The tools keep this order: search, bell, theme, account. The bell's label says the number too, as in "Notifications, 2 new". Search must keep its `placeholder`, which is how the CSS knows it is empty.

**Flowing ink.** The current page in a sidebar or top bar, and the row you are on in a menu, dropdown or quick search, are one block of ink from `flow.js`. Load it before the scripts that use it. It inverts what it covers, so style the item under it as if the ink were not there. In a sidebar it moves only when the page changes; in the top bar it also follows the pointer.

**Empty state.** `empty.js` draws the frame once and stops 8px short of where it began, because something is still missing. Keep the gap that small: a wide one looks like a mistake. Do not close it, and do not use it around anything that has content.

**Chart.** Columns and rows are strokes of a brush that runs dry at the value, a ring is one stroke bent round, and a line swells as its value grows. Only the look is loose: every end and centre sits exactly on the number. The table is the data, so write it first; the chart hides it behind a button. Say the finding in the caption, such as "May was the busiest month". Put `data-mark` on the one row that shows it. The four fills are black, grey, hatched and pale, in that order, and a series keeps its fill when others are filtered out. Never use two scales on one chart.

**Statistics.** The tile is the drawing, so do not add a small chart or an arrow as well. Choose by the kind of number: its past matters (edge), it is part of a whole (level), or each one counts (tally). At most two levels in a row, so the ink stays special. Always say what the number is compared with, in words: "9% more than 2025", never a bare "+9%". A worse number is not an error, so it is not red. Put a link in the name when there is a list behind the number; the whole tile becomes the target. Change a number with `rollTo(figure, "1,183")`.

**Questions and answers.** Write the question as people say it. Put the answer in the first sentence, and mark at most one phrase in it with `<mark class="mark">`. Several can be open at once, so people can compare.

**Footer.** The name is the only big thing in it. At most three groups of links, three to five in each. The name repeats what the top bar says, so keep it short: over about 16 letters it gets small. One per page, and always last.

**Hero.** Say what people get, in under ten words, and mark the two or three words that matter with `<mark>`. One mark, never two. One main button and at most one other. At rest the ink has soaked in around the letters. It follows the pointer over the hero only, always changing shape, and goes home when the pointer rests for five seconds. `data-amount` (0.5 to 3, normally 1) is how much ink comes along; above 1 it sags and drips, so keep that for playful pages. Where people come back often, give them a switch with `data-ink-follows` to turn the following off. The ink wraps around links, buttons and the `.hero-side`; put `data-ink-around` on anything else it should hold as one thing, such as a filter. `data-drop-speed`, 0.3 to 2, is how fast its drops fall. Near a button, a link or the `.hero-side` it wraps around that, so put nothing else to press in the hero.

**Features.** One line draws every picture, so never put icons or photos beside it. The name says what people get ("Keep it for 14 days"), not what we built ("Flexible loan periods"). A new picture is a single stroke that starts and ends on the ground: see the top of `features.js`.

**Call to action.** One button, never two: the ink can only live in one place. The button says what happens ("Get a card"), not "Submit" or "Learn more". Say the cost and the time beside it, since that is what people wonder.

**Photo and file viewer.** Give every photo real alt text, because it is also its name in the viewer. Say who took it and when in `data-note`. Link to the large file and show a small one, so a page with 20 photos stays quick. Marks are kept in shares of the width and height, so they fit any size: save them beside the photo and never change the photo itself. Always answer `mark` with `saved()` or `failed()`. The words matter more than the ring, because a ring alone says nothing to someone who cannot see it.

**Before and after.** Take both pictures from the same place and in the same size; the line only helps when things do not jump. Give each a short name in `data-label` ("Before", "As taken") and an `alt` that says what is different in that one. Set `width` and `height`, so the page does not jump while they load. When the shapes differ, the second is shown whole with paper beside it; `data-fit="cover"` cuts it instead, so use that only when nothing at the edge matters. If one cannot be loaded, the other stays with a message and "Try again". It never moves by itself, not even once to show how: the grip does that.

**Sound and video player.** Name it with a `figcaption`, which is also what a screen reader calls it. Give every video with speech a captions `track`, and give a recording its words on the page. Set `preload="none"` when a page has several. `data-peaks` is a list of loudness from 0 to 100: make it on the server for long or large recordings, because the browser only measures files under 10 MB that it can fetch. A server must answer byte ranges, or Safari plays nothing. Nothing starts by itself, and playing one pauses the others.

**File upload.** Say the limits before people choose, in the hint: how many, how large, which kinds. A file that cannot be used stays in the list with its reason until people remove it. If one fails, the others carry on. `data-kinds` is the sentence that says which kinds work.

**Steps.** Name each step in one to three words. Check a step's fields when people go on, never at the very end. Keep every answer when they go back. The last step shows all the answers, and nothing is sent before it. Call `form.finish()` only once the answer is saved.

**Resizable panels.** Give each panel a `data-min` at which it still reads, and `data-close` only to one that people can do without. Set `--panes-height` so the panels scroll inside themselves. The panels send `resized` with `{ sizes, closed }`, sizes in %. At 40rem and narrower, panels side by side follow each other with no lines, so put them in the order people read.

**Side panel.** The list may be a table, a list or a board: each row or card needs its `.open-row`. Two of them that take turns, such as a board and a table of the same tasks, share one panel; call `show(key, { focus: false })` after you change the view. It never covers the list on a wide screen, so people can keep choosing. Show the five or six facts people look up most (`dl.record`), and one main button. On a phone, columns marked `.in-panel` leave the list, since the panel shows them. Put a link to the full page in it when there is more. `.dialog.side` is different: it covers the page and must be closed first.

**Folder tree.** Open the folders around the chosen file and leave the rest closed. A press on a folder only opens it, unless the tree is for choosing folders; then the icon opens it and the name chooses it. Put one short detail at the end of a row, such as the size. When a folder cannot be opened, say why in its place, with "Try again".

**On this page.** It is written from the headings, so give the page good ones and keep them short. Put it before the article in the markup: a phone shows it first, and the keyboard meets it first. Set `--contents-top` to the height of a bar that stays at the top. `data-skip` leaves out a heading. Two levels are enough.

**Tooltip.** One sentence at most, and never a link or button inside. Do not repeat words that are already on the control. For an explanation beside words, use `.info-tip`: `<span class="hinted">RM 12.00<button class="info-tip" type="button" aria-label="About late fees" data-tip="…">` + the info icon. It is 16px with no border, because it belongs to the words; never put a 30px button inside a sentence. It also works by touch and by keyboard.

**Page numbers.** On a table, `data-per="10" data-name="Loans"` is all it needs: sorting, search and filters then cover every page and go back to the first, and ticks are kept from page to page. When a server sends one page at a time, use `nav.pages` and its "page" event. They go under the list, on the right, with what is showing on the left ("Loans 16 to 20 of 120"). Keep the list the same height from page to page, so the controls stay under the pointer. Call `nav.update({ total, page: 1 })` after every search or filter. They hide themselves when everything fits on one page.

**Sortable list.** Start each row with its name in `strong`, because the button and the messages use it. Always answer `move` with `saved()` or `failed()`, and save `detail.ids`, the whole order, not only the row that moved. Dragging is never the only way: the button has a menu, and Shift with ↑ or ↓ moves the row. A finger drags by the button, so the page still scrolls. When you load the list again, change its rows and it notices.

**Rules.** Name fields as people say them, and give at most about ten. A row that is not finished is a hollow dot, and does not count. The line says what the words mean: one line through every row is "All", a line that splits is "Any". Save `box.value` and give it back in the same form. `matchRules()` is for records that are in the page already; on the server, check every field and value again before you ask the database. For a plain search, `groups: false` leaves out groups.

**Loading placeholder.** Build it from the same tags as the real content, so rows keep their height and nothing jumps. Give a table fixed columns for the same reason. Scribble only what will change; headings and column names that are already known stay as real words. At most about eight rows. If loading fails, replace it with a notice that says so and offers "Try again".

**Number, tags and code.** Say the limits in the hint, because a number out of range is an error and is never changed silently. The form sends tags as one text with commas, so a tag cannot hold a comma. A code checks itself after the last digit, so it needs no button, but always offer a way to get a new one and say how long it works. Check the code on the server, and limit the tries there.

**Slider.** Always give the unit (`data-after=" days"`), because the number stands alone in the handle. Use `data-ticks` up to about 20 steps. Show the result of the change straight away, or say when it takes effect. People can press the number, or type a digit, to write it. What they write goes to the nearest step; with `data-exact` any whole number is kept, so use that only when the server takes one. Up to about five `data-names` all stand under the line, and pressing one goes there.

**Rating.** Give the ends and the steps between them a word with `data-names`, because four stars mean something else to everyone. Leave `min="0"` so people can take the answer back, and say in the label what is judged. When you only show a rating, say how many people gave it.

**Colour picker.** Offer ready colours with `data-swatches`, since most people want one that already works. Set `data-on` to where words in the colour will sit, so the line under the pad judges the right pair. It is a note, not a rule: if the words must be readable, check again on the server, or show the colour as a mark beside words in ink. The input holds six digits only, so there is no see-through colour.

**Checkbox and radio.** A checkbox is always square and a radio always round, in every palette and size: the shape says how many people may choose, before they read a word. Never change it, and never draw your own. A part that needs to say more with a checkbox, as the permission table does, sets `--fill`, `--mark`, `--edge-ink` or `--drawing` on `input.check-box`, and keeps the rest. Press the words, not only the box: keep the input inside its `label`. Give a group a `fieldset` with a `legend`, and radios one `name`, so the arrow keys work.

**Permission table.** It is where people choose, and it protects nothing: your server checks every action, and checks who may change the table. The value holds only what was set there, so a role with `from` follows the other one also when that one changes later. Pressing a place back to what it follows takes the setting out again. Give `locked` in words people can act on ("Needs a signed agreement"), because the words are read out and shown. A whole row or column changes only what is not locked, says how many were, and can be undone; places somebody changed since stay as they are. Put roles that follow each other next to each other, or the thread between them cannot be drawn. Name rows by what people do ("Waive a late fee"), not by your code (`fees.waive`), and put more than eight in groups. With `data-name` it is a field, so `fillForm()`, `readForm()` and the save bar know it.

**Quick search.** Name each entry the way people say it, and start actions with a verb. Put other words people might use in `words`. Anything that deletes or sends still asks first. Show the button with the shortcut somewhere on the page, or nobody will know it is there. A search box elsewhere on the page can open it with `quick.open("their words")`, so there is one search to learn.

**Sign in.** Set `autocomplete="username"` and `autocomplete="current-password"`, so password managers work, and let people paste. Never say which of the two was wrong. The signature uses only the part of the email before the @.

**Approval.** Show what is being approved, with the amount, beside the paper, never on another page. Sending back always asks for a reason. Typing the name must stay possible, for the keyboard and for people who cannot draw. The drawing is a mark, not proof: on the server, record who was signed in, when, and exactly what they saw.

**Writing editor.** The textarea stays the real field and holds plain text with a few signs (`**bold**`, `==marked==`, `- item`), so it works with forms, the save bar and search, and nothing pasted can run. Always show it with `written(text)`, which builds the page itself; never put the text into `innerHTML`. Give `written(text, { level: 2 })` the heading level that fits the page. With `data-saves`, answer every `autosave` event with `detail.saved()` or `detail.failed()`; do not also put it in a form with a save bar. It has two sizes of heading and no colours, fonts or sizes to choose: the page decides how words look. Tab leaves the editor, so nobody using a keyboard gets stuck in it. Pictures, tables, lists inside lists and `@` names are not in it yet. Drafts in `localStorage` and limits on length count the signs too.

**Save bar.** One for each form, at its end. It holds on to the bottom of the window only while something is not saved. Listen for `savechanges` on the form and always answer with `detail.saved()`, `detail.failed()` or `detail.conflict("Mei Ling changed Opens at to 10:00 while you were writing.", { opens: "10:00" })`, or it stays on Saving. Send the version you loaded along with the changes, so your server can see that someone was first; after Keep mine, `detail.again` is true. Give `data-draft` a name that includes the record, such as `tool-118`, or one record's draft turns up in another. Passwords, codes and files are never kept; add `data-private` to any other field that should not be. In a page that changes without loading, check `form.unsaved` before you leave.

**Copy field.** Say in the label what it is, because the button's name is made from it ("Copy Secret key"). Show a secret only once if your server can do that, and say in the hint what it can do. A secret is copied without being shown. Copying needs a secure page (https or localhost); elsewhere the words are selected and people are told. `copyText(words)` does the same from your own code.

**Duration.** The value is always whole minutes, in the form, in `fillForm()` and on your server, so nothing has to guess what "1.5" means. Empty means nobody has said; 0 means no time at all. Set `data-step` to what you really count in, because other lengths are refused with the two nearest ones in the message. Use `data-exact` when any minute is fine and the step is only for the buttons. Say the limits in the hint. The ink has one loop for each hour, so it is a picture of the number and never the only way to read it.

**Shortcut.** Save the value as it is ("mod+shift+k"); it works on Windows, Linux and a Mac, and `shortcutText()` writes it the way each of them does. Always tell the field what is taken, with `data-taken` or `input.taken`, and give the name of what uses it, so the message can say it. Never promise people that any keys will work: the browser and the computer keep some, and nobody has the whole list. Everything must also work without the shortcut, and people must be able to empty it. Leave `data-bare` off for keys that work on the whole page, because one letter alone gets in the way of people who dictate or use a screen reader.

**Edit in place.** Leaving the field saves, so use it only where a wrong value is easy to put right. Give every one a `data-label`, because the words alone do not say what they are. Always answer with `saved()` or `failed()`, or the words stay wet. In a table, make only the columns people correct often editable. When the person may not change it, leave the class off instead of showing it disabled.

**Board.** Name the stages after where the work is ("In repair"), and put them in the order work goes through them. A card holds a name, one line, and at most one status and one person. Dragging is never the only way: keep the move button. `data-limit` warns and does not stop anyone, so stop a move on the server when a rule forbids it, and say why in `failed()`. Cards you add, remove, rename or give `hidden` are noticed: a stage with hidden cards says "2 of 5", and `data-unmatched` on the list is what it says when all are hidden. To move one from your own code, such as after a form, call `board.place(id, stage, index)`; it sends no `move`. After people search or filter, call `board.reveal()`: on a phone it brings the first stage with a result into sight, and goes back when the filter is cleared. Beside a table, do that only when `detail.asked` is true in its `rowsfilter`, so the board stays still when a row changes. While results are out of sight to the side, a line above the board names the stages that have them. Tab stops at one card; the arrow keys, Home and End go to the others, so do not give those keys another job inside a card. Moving a card must not send or pay anything by itself.

**Month calendar.** Mark the signed-in person's own events with `data-mine`, because full ink means "yours". Use `data-tone` only for something that is wrong or needs attention. Keep names short: a one-day stroke shows about 14 letters. Listen for `month` and load what is needed, a week more on each side. Always answer `book` and `move` with `saved()` or `failed()`. Only the person's own events can be moved. Closed days stop an event from starting there, not from running across them, so check that on the server if it matters.

**Week.** Everything about the month calendar holds here too: full ink is yours, `data-tone` is for what is wrong, and `book` and `move` are always answered. Times are "09:30", in the time of the place. An event ends on the day it starts; two days are two events, or one without hours. Set `data-hours` to when the place is open, because an empty night only makes people scroll. Listen for `week` and call `show()` with what is in it. On a phone it shows one day, and a tap adds an hour.

**Weekly hours.** It is a rule, not a calendar: no dates, no holidays, no time zone. Keep the zone beside it on your server and name it with `data-zone`; when you do not, the part says nothing about it, because a wrong guess moves every booking. A time belongs to the day it starts on, and one that ends earlier than it starts ends on the next day, which the row says in words. A closed day is an empty list, not a missing one. Times that overlap, also with the night before, are kept as people typed them and stop the form with the reason. Check again on your server. Copying to other days replaces what they had, so it says how many first and can be undone. Put days that are different once, such as a holiday, in a list of their own.

**Booking a time.** A time that looks free is not booked. `book` asks your server, and only `detail.saved()` says "Booked". Send `detail.key` along and let your server answer the same key with the same booking, because an answer can get lost on the way: after `failed()` the time stays chosen and the key stays the same. Say `detail.taken()` when somebody was faster; the times are loaded again and the nearest ones are offered. Write each time as the clock at the place shows it, with its offset (`2026-12-29T10:00+08:00`), and name the zone in `zone`. A time without an offset, or in `Z`, is an error on purpose: we do not work out zones or summer time. `openSlots()` can do the arithmetic from weekly hours, days that are different, and bookings, but your server has to check again. Name the days without times (`days: { "2027-01-01": "Closed for New Year" }`), or people think it is broken. Moving a booking keeps the old one until the new one is confirmed, and `detail.instead` says which it is.

**Timeline.** One row is one task, named by a verb and a thing ("Repair the floor"). Up to about 20 rows; group them with `li[data-group]`. `data-done` is how much work is finished, not how much time has passed: work that is behind must look behind. Only a task past its end is late, so set the end honestly. `data-after` draws a thread and warns when a task starts too soon; it does not move anything by itself. Always answer `plan` with `saved()` or `failed()`. Use `data-read` when the person may only look. Each group gets its own brush, which stays the same on every visit; it tells kinds of work apart and never means a status, so do not explain it in a legend. Set `data-brush` only when two timelines side by side should match or differ.

**Comments and activity.** Oldest first, because the line leads down to the writing box. Write activity as a sentence: who, what, in the past. Put events in it only when they change something for people; opening the page is not one. Always call `saved()` or `failed()`, or the comment stays wet. A failed comment keeps its words and offers "Try again". Deleting is immediate with Undo, so do not ask first; delete on the server only when `remove` arrives, and be ready for `restore`. Use `data-fold` once there are more than about 8 entries. Replies go one level deep. Give `box.people` the people who can see the record, and nobody else, so @ never names someone who cannot read it. Tell the people in `detail.mentions` that they were named.

**Chat.** The AI's face is a drop of ink with one wave of the pen. If the product's AI has its own picture, set it with `data-photo`; never use the Living Ink logo. Offer two to four real questions to start with, each one something the product can answer. Answer `ask` with `step()` while your server looks things up, `write()` for each piece as it arrives, then `done()` or `failed()`. Say in `step()` what is happening ("Reading the loan list"), never "Thinking" for more than a second or two. Pass `detail.signal` to `fetch`, so Stop also stops the cost. Give the sources whenever the answer comes from your data, and put their numbers, `[1]`, in the text. Ask the model for short answers and at most one `==marked==` phrase. `data-note` says that answers can be wrong; keep it. The AI has its own avatar, a solid drop of ink that stirs while it works; people keep pale circles, so nobody mistakes one for the other. Give it a name for screen readers with `data-name`, and never a person's name or face. Add `data-files` only when your model can read files, and list just the kinds it can. `data-voice` writes speech into the box and never sends by itself, so people can correct it. The browser's own service may send the sound to the browser's maker, and Firefox has none, so for private work set `box.listen` to your own. Never let an answer change data by itself: offer a button outside the chat that a person presses.

**Sources.** The part never makes one up: it shows what your server gives it, and a name without a source is a "?" that says so. Give every source an `id` of your own and use it in the text, `[^loans]`, because numbers change when the list does. Only the title is needed, but where it comes from, its date and the words it rests on are what lets people check. Quote the source exactly, never a summary written by the model. Lead to the exact place, not to the first page. Listen for `source` to open your own panel instead of the card.

**Composer.** Always answer `send` with `done()` or `failed()`; until then the button is Stop. `failed()` brings back the words, the files and the records, so say what went wrong and what to do, not that it was lost. Pass `detail.signal` to `fetch`. Name the choices by what people get ("Careful, slower"), not by the version of a model. Show only the records that are really sent. Enter sends and Shift Enter is a new line; on a touch keyboard, and with `data-enter="line"`, Enter is a new line and Ctrl Enter sends. Someone who writes Chinese, Japanese or Korean can press Enter to choose a word without sending it.

**Conversations.** Give `today` as the person's own date and write `at` in their zone: the list does not guess either, and without `today` it shows only months. `open` comes before anything is shown, so keep `form.text`, `.files` and `.context` of the old one first, and tell the list with `list.update({ id, draft: true })`. `detail.until(promise)` keeps the row wet and puts it back when it fails; look at `list.current` before you show an answer that came late. What people delete goes from the list at once, and `remove` comes when nobody pressed Undo, so delete on your server then and not before. When the page closes it comes with `detail.leaving`: send it with `keepalive`. Call `list.flush()` before people sign out. Give `load` for more than about a hundred, and `searches: true` when your server can search all of them; otherwise the list says that only the newest were looked through. It is 32rem high at most; `--conversations-height` changes that.

**Two answers.** Give them names that do not lean to one side: "Version 1", not "Better". Say what differs in `note`. Tell people which model wrote what only when it helps them decide. Taking one only sends `choose`; saving or sending it is your next step, with its own button. Both stay there to read. One that fails or is empty cannot be taken, and does not hold up the other. `data-differences` is for two versions of one text; between two models nearly everything differs, so leave it off. `doing()` says which step is running for the person ("Reading the loan"), never what the model is thinking.

**Suggested changes.** Nothing changes until people press "Use", and only what they accepted is in `detail.text` or `detail.values`. Answer with `done()`, `failed()` or `clash(now)`. Give each change its reason in a few words ("Gives a day"), and make it one thought: twenty changes of one word each are hard work. If your model writes the whole text again, give it as `becomes` and the changes are found for you. Words that are there more than once need `at`, or the change is listed as "could not be placed" and is not used. Give `current`, so the newest text is read again before anything is used: a change whose words were edited in the meantime is asked again with the words of today, and "Accept all" leaves it alone. The arrow keys go from change to change, Enter accepts, Delete rejects, and Ctrl Z takes back the last answer, also "Accept all". In a record the arrow keys move between the rows. Never accept anything for people, not even when the model is sure.

**Prompt template.** Write the text as a person would, with `{{name}}` for a gap, `{{name?}}` for one that may stay empty, and `{{#name}} … {{/name}}` for words that are only there with it. Give a label that asks ("Who is it for?"), and a value to start with when most people use the same one. Two to six gaps are enough. The preview is exactly the text that is used. "Put it in the box" does not send: people read it once more and press Send. What people type goes in once and as it is, so `{{name}}` or HTML in an answer stays plain words. Mark numbers, names of patients and the like as `private`: they are hidden, not taken along to another template, and emptied after use. They are in the text that is used, so do not ask for passwords or keys at all. This part keeps nothing. If you save templates or answers, that is your decision and your server.

**Voice.** Answer the event `talk` by sending `call.sound` to your model, then say whose turn it is with `listening()`, `thinking()` and `speaking(source)`. Give `speaking()` the sound itself, so the line in the drop is the real voice. Always pass on the words of both sides with `heard()` and `say()`: people read them in a loud room, and some cannot hear. Let people interrupt: stop the sound in `on.interrupt` at once. Keep spoken answers to two or three sentences, and never read out a table or an address on the web. Before it sends, spends or deletes, it says exactly what and waits for a clear yes; for anything that cannot be undone, ask on the screen as well. `data-note` says where the sound goes and whether it is kept. The microphone starts only when someone presses the button, never with the page.

**Agent steps.** Name each step by what it does for the person ("Reading the loan list"), never by the name of a function. End it with what it found ("3 late"), and put the long part in `detail()`. Say what did not work and carry on; do not hide it. Use `allow()` before anything that sends, spends, deletes or is seen by others, and not for reading. Its title is the whole question with the number in it ("Send 3 reminders?"), `list` names what it touches, and the button says the action ("Send 3 messages"), never "OK". Ask once for ten things, not ten times. `choose()` is for when a guess would waste the person's time: two to four options, and `other` for their own words. Stop rejects a question that is still open, so catch it as you do for `fetch`. It is only the asking: your server must refuse what this person or this AI may not do.

**Activity heatmap.** Choose the form by the question. Drops (no `data-form`): which weekdays are busy? `strokes`: how do the months compare, and which days stood out? `ring`: what does the year look like, on a report or a public page? `hours`: when in the week are we busy? Show one form for one question, not the same numbers twice. For rhythm, not for exact numbers, so say the total and the busiest day in words too; the part does that. Compare like with like by setting `data-top` to the same number on two of them. Never use it to watch how busy one employee is.

**No access.** Name what the page is, who it is for, and which account is signed in, because the wrong account is the usual cause. Do not confirm that a secret thing exists: then use the "missing" page. Say who answers and how soon. The lock is only a picture, so the server must refuse the page itself.

**First-time guide.** Show it once, with `once`, and keep a "Show me around" button in the help menu. One short title and one sentence for each step. Point at what people need today, never at everything. Start it after the page has loaded, and never on top of a dialog.

**Error pages.** Say what happened, what it means for the person's work, and give one way on. Never blame them and never show a stack trace. The number is decoration: the heading carries the meaning.

**Page header.** One `h1.page-title`. It draws its own dash and closing line, so put no border or rule under it. At most three buttons, the main one last; put the rest in a menu. The trail leaves out the current page, because the title says it, and its last link holds `<svg class="glyph back">` for phones. Use a `.lead` sentence for a list and `.facts` for one item, not both.

**Loader.** Load `loaders.js` in the head. Always say what is loading. Use one loader per screen.

```html
<p class="loader" data-loader role="status">Loading loans…</p>
```

**Busy button.** `aria-busy="true"` adds the same drop, small (`loaders.js`; without it, one drop that beats). Keep the button enabled so focus stays put, and ignore repeat clicks in code.

```html
<button class="button" type="submit" aria-busy="true">Saving…</button>
```

**Dialog.** `data-dialog` opens it from its button. `method="dialog"` closes it, and `returnValue` holds the value of the button pressed. `data-dismiss` closes without sending. Add `data-light` only when a stray click outside loses nothing. Put `autofocus` on the first field, or on the safe choice when something will be deleted.

```html
<button class="button" type="button" data-dialog="lend">Lend a tool</button>
<dialog class="dialog" id="lend" aria-labelledby="lend-title">
  <form method="dialog">
    <div class="dialog-head"><h2 id="lend-title">Lend a tool</h2><!-- close button --></div>
    <div class="dialog-body">…</div>
    <div class="actions">…</div>
  </form>
</dialog>
```

## Adding a component

1. Check that no existing component does the job.
2. Style it in `assets/components.css` with tokens only.
3. Add a row to the table above and an example to its group's page in `examples/`, including its states, and a line to `examples/shell.js`.
4. Run `node scripts/check.mjs`.
