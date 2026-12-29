# Changelog

What changed in each version of Living Ink, newest first. **Change your code** lists what to do when you update. If a version has no such list, updating is safe.

## Next

**New**

- **Prose and skip link:** a centred `.skip-link` to jump past navigation, plus quiet reading styles inside `.prose` for lists, rules, keys, quotes and figures.
- **Error summary:** add `data-summary` to a form (`fields.js`) to list every problem at the top, jump straight to each field on click, and clear items as they are fixed.
- **Compact file upload:** `data-upload="compact"` in `upload.js` keeps the same ink-filling file tile in a tighter single-line row.
- **Failed steps:** `data-failed` on `nav.steps` (`steps.js`) stops the knotted ink line at a stage that failed.
- **Autocomplete:** `input.input[list][data-control]` in `controls.js` filters suggestions as you type and lets people enter their own value.
- **Quick feedback:** `.helpful` asks a fast yes or no at the end of a guide or answer, with an optional note when someone presses No (`rating.js`).
- **Navigation additions:** `.filter.icons` for switching views by icon, and `.bottom-bar` for primary links on a phone with flowing ink and working Back history.
- **Data additions:** table `tfoot` totals, expandable `tr[data-sub]` + `tr.sub-row` details (`tables.js`), multi-column `dl.record.cols`, stacked column charts (`data-chart="stacked"`), inline sparklines drawn in ink (`.spark[data-spark]`), and tabbed code blocks with keyboard- and mouse-pinnable lines (`.listing-tabs`, `data-pin`).
- **Bubble chat (`assets/people/bubbles.js`):** direct messages between people, with a pen that scribbles while someone is writing.
- **Agent card (`assets/ai/agentcard.js`):** a compact card for an agent run built on Agent steps, with tool inspection and pause. `card.advance()`, `card.fail("Why")` and `card.goTo(index)` move it from your code.
- **Website sections:** dismissible `.announcement` bar, `.pricing` tiers that align across the row, and `.testimonials` with a featured quote.

## 0.1.3

26 December 2026

**Change your code**

- **If you load the chat's scripts one by one,** add `sources.js`, `answer.js` and `composer.js` from `assets/ai/` before `chat.js`. With `import "living-ink/chat"` there is nothing to do.
- **If you changed `--stem` or `--step` of the sidebar,** the old names no longer do anything. Set `--side-step` on `:root` instead. The stem follows from `--side-row`, the height of a row, so set that one, and say it again for touch screens if you want another height there.
- **If you gave the rows or icons of a sidebar a size of your own,** set `--side-row`, `--side-icon` and `--side-gap` on `:root` instead, so headings, pages and folders stay alike. If you made folders in a sidebar line up with your own styles, take those out.
- **If you have your own styles for the inside of the chat,** some classes have new names: `.chat-write` is `.composer`, `.chat-files` and `.chat-file` are `.composer-items` and `.composer-item`, `.chat-mic` is `.composer-mic`, `.chat-problem` is `.composer-problem`, `.chat-cite` is `.cite`, and `.chat-sources` is `.sources`.

**New for AI**

- **Sources:** numbers in a text that open a card with the title, where it comes from, its date and the exact words. The arrow keys go from one to the next, and it is a sheet on a phone. You give the sources; one that is missing says so.
- **Composer:** the writing box of the chat, to use anywhere. Records from your product, files, your own choices such as a model, Send that becomes Stop, and nothing lost when sending fails.
- **Two answers:** two models or two versions, beside each other, or one after the other on a phone. Take one and a pen goes round its name. It can mark what differs, fold long ones, and try again when one fails.
- **Suggested changes:** an AI's changes to a text or a record, to accept or reject one by one. The old words are struck, the new ones are wet, and they dry when they are accepted. Accept the rest in one go, take anything back, and use only what you chose. If somebody edited the same words in the meantime, that change is asked again.
- **Prompt template:** words with gaps to fill in, and a preview of exactly what will be sent. Your own list of templates, gaps that may stay empty, dates and choices, private gaps that are hidden and emptied, and one button that puts it in the writing box, where people send it themselves.
- **Conversations:** the list beside a chat, by day, with search, names, pins, and Undo for what is deleted. Your server is told only when the time to undo is over. It asks you to keep what is half written before another one opens, and loads older ones a page at a time.
- **An answer by itself:** `inkAnswer()` writes one in wet ink in your own layout.
- The chat has all of this too: `data-context` for records, `.composer-options` for choices, and sources by id.

**New**

- **Duration:** hours and minutes for how long something takes. Type 1:30 or 1.5h, or use the keys. The ink has one loop for every hour, and your form gets whole minutes.
- **Shortcut:** people press the keys they want. It says when they are taken, and shows them the Mac or the Windows way.
- **Weekly hours:** opening hours, times to book or somebody's working week. Several times a day, past midnight, copying to other days with Undo, and a clear message when two overlap.
- **Booking a time:** for the person who books. Ink on a day shows how much of it is free, and the time people choose is a stroke as long as the booking. When somebody is faster, it offers the nearest free times; when the connection fails, nothing is lost. `openSlots()` works the free times out of weekly hours and what is booked.
- **Permission table:** what each role may do, or which message goes by which channel. What a role takes from another hangs on it by a thread of ink, and turning it off cuts the thread. Whole rows and columns in one press, with Undo, and locked places that say why.
- **Before and after:** two pictures with a line of wet ink to drag between them, also flat for wide pictures.
- **16 more icons,** 816 in all: citation, rewrite, summarize, image-add, image-broken, aspect-ratio, blur, straighten, time-zone, calendar-repeat, overnight, and the keys option, tab, space, caps lock and backspace.
- **Rating:** stars drawn by hand. Ink runs to the one people point at, and pressing the same star again takes the answer back. Halves, words for each star, and a small one that only shows what others said.
- **Copy field:** a link, a code or a secret key with a copy button. The words turn over as ink on blotting paper, and a secret is copied without being shown. Any button can copy too, with `data-copy`.
- **On this page:** a list made from the headings of a long page, with a pen line that is full of ink where people are reading. It folds into one button on a phone.
- **Sortable list:** beads on one ink thread. Drag them, use the menu or the keyboard. A new order that cannot be saved goes back, with "Try again".
- **Rules:** people build a condition, such as "status is Late and fee is more than RM 10". The line beside the rows runs through all of them, or splits when any is enough. `matchRules()` finds the records that fit.
- **Week:** a calendar by the hour. Paint down a day to add something, drag it to another time, or pull its end. A phone shows one day.
- **Project board,** a whole screen to try and copy: tasks as a board and as a list, a form to add and change them that never loses what you typed, one search and filter for both, a panel for details, Undo, and an address that keeps what you see. It works on a phone too.
- **A board can be filtered.** Give a card `hidden` and its stage says "2 of 5"; dragging and the arrow keys go around it. `board.place(id, stage)` moves a card from your own code.
- **One search for two views:** a table sends `rowsfilter` after each search, so a board or a map can show the same things. `data-words` on a row adds words to search that the table does not show.

- **Fill a whole form in one line:** `fillForm(form, record)` sets every field by its name, dropdowns, dates and tags too, and clears old messages. `readForm(form)` gives it back.
- **A dialog that does not lose what people typed:** add `data-guard`. Close, Cancel, Escape and a click outside then ask "Discard" or "Keep editing", but only when something changed.
- **Filters fold into one button on a phone:** put them inside `.table-filters`. The button counts those in use, and each is a chip that removes it. Wide screens stay the same.

**Better**

- **Folders in a sidebar line up with the other places.** They share the size of the icon, the distances and the height of a row, on a desktop, on a tablet and on a phone. Put a folder tree under a heading of the sidebar and it happens by itself. A folder tree anywhere else stays as it was.
- **A collapsed sidebar can hold folders.** Press the icon of their group: the sidebar opens, and closes again after you choose a file or press Escape.
- The chosen file of a folder tree shows a ring when the keyboard is on it. The ink covered it before.
- `.side-list` gives pages and folders the same lines outside a sidebar, such as in a side panel.
- On a tablet, the rows of a sidebar are as tall as on a phone, so a finger finds them. One with folders is a little wider there, so their names fit.
- `data-reveal="Customer number"` names what a show and hide button is for, when it is not a password.
- **The icon library on the website was empty.** Its list of names was never published. It now loads, says so when something goes wrong, and offers to try again.
- **The icon library fits again after you turn your phone or make the window narrower.** It stayed as wide as before, and icons were cut off on the right.
- **Checkboxes and radios are drawn with the same ink as the new permission table.** A drop of ink runs to the edges, a pen writes the tick with a thick and a thin end, and the line around the box is a little heavier below. Checkboxes stay square and radios round. There is nothing to change in your code, unless you styled the inside: the ink is now `--fill` and the mark `--mark`.
- **A checkbox without words beside it,** for a table of your own: `<input class="check-box" type="checkbox" aria-label="…">`.
- A pop-up notice takes `onClose`, which is called when it goes without its action being pressed: the moment to really delete what could be undone.
- Lists in an answer of the chat have their marks and spacing back.
- Fields side by side start at the same height, also when only one has a hint.
- Statistics with tally marks no longer make a page too wide on a tablet.
- A table or a project board with many rows shows up sooner.
- **On a phone, a filtered board goes to the first stage with a result,** and a line above it says which stages have more. It goes back when you clear the filter. Call `board.reveal()` after your own filter.
- **A board is one stop for the Tab key.** The arrow keys, Home and End go from card to card, and Shift with an arrow key still moves the card. A card keeps the keyboard when it moves or goes back.
- All cards of a board share one menu. A board with 300 cards has 5,000 fewer elements, loads about a fifth faster and moves a card a third faster.
- On a phone, the board follows a card that you move from its menu.
- A record that a search or a notice opens in the side panel is brought into sight in its list.
- A save bar can show a record that your code loads later. Before, that counted as a change.
- Discard takes chosen files out of an upload field too.
- A date that cannot be read counts as not saved, so it no longer disappears in silence.
- A board notices cards you add, remove or rename. `refresh()` still works, and you no longer need it.
- The side panel works with a board, and with two views of the same records. Shift with an arrow key moves the card and no longer jumps to another one.
- In a table with tick boxes, the row that is open in the side panel is marked.
- When the open record is deleted, the keyboard goes to the next one, not to the top of the page. After "Clear search and filters" it stays with the filters.
- Search and filters that you add to a page later work.
- Dropdowns and dates side by side are equally wide, and no longer stick out on a phone.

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
