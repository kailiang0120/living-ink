# Decisions

For changing the system. To build a screen, you do not need this file: `taste.md`, `design.md` and `UX.md` hold the rules that came out of it.

## Taste log

Corrections that apply everywhere, newest first. This is how the system learns the owner's taste.

| Date | Decision | Reason |
|---|---|---|
| 2026-12-29 | An agent card keeps its steps on the page while the run goes on, and says when a step did not work. Paused, its drop is hollow and still | Drawing them again with each new token count closed what people were reading and lost their place. "Done" above a step that failed is not true |
| 2026-12-29 | Autocomplete marks the first suggestion only after people type. Enter in an untouched field sends the form | It chose the first maker for people who only passed through the field |
| 2026-12-29 | In a compact file list, what went wrong takes a second line | The reason and the way to try again matter more than one line for each file. On a phone they were out of sight |
| 2026-12-28 | Centred `.skip-link` revealed on `:focus-visible`, plus prose styles scoped to `.prose` (`ul`, `ol`, `hr`, `kbd`, `blockquote`, `figure`) | Keyboard users need a direct jump past navigation to `<main>` without shifting layout; scoping prose to `.prose` keeps other components untouched |
| 2026-12-28 | Form error summary (`form[data-summary]`) opens and closes smoothly, lists every problem without repeating the icon or underlining links at rest, and spotlights the target field on click | One icon on the notice is enough, medium weight makes the list readable without underlines, and growing smoothly avoids pushing the form down in one frame |
| 2026-12-28 | `.listing-tabs` shares the open-border sheet of `.tabs`, and `data-pin` lets mouse and keyboard users copy chosen lines — all in one ink | Code blocks stay monochrome in three pressures; tabs connect cleanly to their panel and line pinning works without a mouse |
| 2026-12-28 | Compact `.agent-card` builds on `inkAgent`, `.steps` gains `data-failed`, and `.bubbles` uses pale fill for your messages and `writing.js` while someone is writing | Same meaning, same ink: one moving drop on the agent line, one knotted line for steps, Send stays the only filled button in chat, and the scribbling pen replaces generic bouncing dots |
| 2026-12-26 | Every row of a sidebar has one set of measures, also the folders of a tree. The icon stands in a square of 19px there, and in 16px when the tree is by itself | Asked for by the owner. Each part was right alone, but together their icons and words stood on different lines: 3.5px apart on a desktop, 11px on a phone. 19px is what the sidebar had, open and collapsed, so on a desktop its pages stay where they were. Only the arrows of its groups move, 3px, to stand above the numbers |
| 2026-12-26 | In a collapsed sidebar a folder tree goes, and the icon of its group opens the sidebar until something is chosen, as the search does | A column of the same folder icons says nothing, and a tree cut off at the edge was all there was before |
| 2026-12-26 | On a touch screen every row of a sidebar is 44px, also on a tablet where the sidebar stays open | Folders were 44px there and pages 30px. The one that suits a finger won |
| 2026-12-25 | `scripts/site.mjs` puts the website together and stops when a file is missing. The sample pages load only from `examples/` and `assets/`, and there is a real 404 page | The icon page was empty on the live site for a day. Its list came from a new folder that the host was never told to publish, the host answered with the first page and "all is well", and the tests only knew this folder |
| 2026-12-25 | The icon page says when its icons do not load, and offers to try again at another address | An empty page looks as if there are no icons. Browsers and the host may keep a bad answer for hours |
| 2026-12-25 | Checkbox, radio and the boxes of the permission table are one drawing: a drop of ink runs to the edge, then a pen writes the mark. The table only sets its colours and what the pen writes | Asked for by the owner, who saw that the new table had better ink than the parts it is made of. Two drawings of one thing drift apart |
| 2026-12-25 | A checkbox stays square and a radio stays round. The drop shape of the first permission table is gone | A round box that takes several looks like a radio. The shape is the only sign people have before they press |
| 2026-12-25 | Something deleted from the conversations goes from the list at once, and the server hears of it when the time to undo is over | "Undo" that has to make a new copy is not undo. When the page closes, the wait ends and the server is told, so nothing stays half deleted |
| 2026-12-25 | The conversations and the times to book take their day and zone from the product. A time without an offset is an error | The computer of the person who looks may be in another place. A wrong guess looks right until somebody stands at a closed door |
| 2026-12-25 | A time that is taken stays, struck through by a pen. A time you choose is a stroke as long as the booking, and it is wet until the server says yes | People see that a day is busy, not broken. Seeing a time free is not having it, and wet ink has meant "not saved yet" everywhere else |
| 2026-12-25 | In the permission table, ink that was set here is full, and what follows another role is pale and hangs on it by a thread. Turned off here, the thread is cut | People ask "why can this role do that?", and the thread is the answer. Colours for yes and no would say that yes is good |
| 2026-12-25 | A permission table on a phone shows one role at a time, not a table that slides sideways | With the names out of sight, a tick in the wrong column is a real mistake |
| 2026-12-25 | Suggested changes are answered in the text itself, with one bar that stays in sight, not with two buttons at every change | Buttons between the words tear the text apart, and people have to read it to decide. The bar also gives a thumb one place on a phone |
| 2026-12-25 | A change that is accepted is not saved yet. "Use" gives your code the result, and a change whose words were edited in the meantime is asked again, never by "Accept all" | An AI suggests and people decide. A change made for yesterday's words can undo what somebody wrote today |
| 2026-12-25 | Struck words have a pen line, new words are wet, and accepted words dry into the text with a thin line under them. No red and green | The same ink that writes an answer. Red and green say wrong and right, which nobody knows yet, and many people cannot tell them apart |
| 2026-12-25 | A finished template goes into the writing box and is not sent. What people type is put in last and never read as a template or as HTML | People see what leaves before it leaves. A name with `{{` in it must not open another gap |
| 2026-12-25 | Prompt templates keep nothing, and private gaps are emptied after use | A page cannot know what a customer number is worth, so the default has to be the careful one |
| 2026-12-25 | The writing box, the answer and the sources were taken out of the chat and are parts of their own. The chat is made of them | Asked for by the owner: AI parts that work alone and together. A second writing box beside the chat's would have drifted away from it within a month |
| 2026-12-25 | A source is found by an id, and one that is missing shows "?" | A number points somewhere else as soon as the list changes, and a number that leads nowhere looks like proof |
| 2026-12-25 | The card of a source hangs on its number by a neck of ink. The chosen one of two answers gets a ring from the pen. No sparkles for AI anywhere | The ink says what belongs together and what a person decided. Sparkles say only "this is AI", which the words already do |
| 2026-12-25 | Two answers stand beside each other on a wide screen and follow each other on a phone, with the name staying in sight. Not two tabs | People compare by going back and forth, and a tab hides half of what they compare |
| 2026-12-25 | A duration is whole minutes, wound as one loop of ink for each hour | One unit everywhere, so no code has to ask. Loops can be counted at a glance, and a bar would need an end |
| 2026-12-25 | Weekly hours name each day and hold no zone. A time past midnight belongs to the day it starts on, and its ink goes on at the start of the next day's line | "Friday until 2" is how people say it. A zone we guessed would be wrong without anyone noticing |
| 2026-12-25 | Weekly hours use typed times, not our time picker | A week can have twenty of them. Typing 9 and pressing Tab is faster than turning a wheel twenty times |
| 2026-12-25 | A shortcut is saved as "mod", not as Ctrl or ⌘, and the keys we know the browser keeps are refused. The field listens only while people are in it, and never takes Tab or Enter | One setting works on every computer. A field that swallows Tab is a trap |
| 2026-12-25 | Before and after is a real range input under a line of wet ink, and never moves by itself | Arrow keys and screen readers work without a line of ours, and a picture that slides on its own takes the comparison away from people |
| 2026-12-25 | 16 more icons, 816 in all, only for these parts and what is next to them. An icon for duration was drawn and left out | Everything else we thought of was there already. The loop between two lines looked like a letter at 16px |
| 2026-12-25 | Six new parts for things most products need and we did not have: rating, copy field, on this page, sortable list, rules and week. A carousel, a price comparison and a list with two sides were left out | Chosen by going through every part we have. People miss what is in a carousel, and a dropdown for several already does the work of two lists |
| 2026-12-25 | A sortable list is beads on one thread. The thread gives when a bead is pulled, and swings back | The thread says "this is one order" without a number, and shows where the row came from |
| 2026-12-25 | In rules, one line through every row means "all", and a line that splits means "any" | People mix up "and" and "or". A path that has to go through everything, or may choose, can be seen |
| 2026-12-25 | The week uses the month's brush, pulled down instead of across. It is a part of its own, not another view of the month | The two hold different facts: days without hours, and hours in one day |
| 2026-12-25 | A rating is a real range input under drawn stars | The arrow keys, forms, `required` and `fillForm()` work without one line of ours |
| 2026-12-25 | What is copied turns over for a moment, as on blotting paper. A secret stays hidden while it is copied | People see which words were taken, and nobody beside them sees the key |
| 2026-12-25 | After a filter the board goes to the first stage with a result, but only when none is in sight and only when people asked. It goes back when the filter is cleared, unless they moved it themselves | On a phone one matching task was hidden behind "Nothing here matches". A board that moved after every change would lose people's place |
| 2026-12-25 | A board is one stop for the Tab key, with arrow keys inside, and has one menu for all its cards | 16 cards were 32 stops, and their menus a fifth of all the elements on the page. Our tabs, trees and calendars already work this way |
| 2026-12-25 | One way to fill a form, `fillForm()`, which empties what it is not given. The save bar and the dialog use the same code to see what changed | The project board had to set six fields one by one and send an event for each. A field left over from the last record is worse than an empty one |
| 2026-12-25 | A dialog asks about unsaved typing inside itself, where its buttons were, and only when `data-guard` is set | "Never open a dialog from a dialog". Undo after closing was tried first in the project board: the notice was easy to miss. It is off by default so that dialogs people already have keep working |
| 2026-12-25 | Filters fold in the page on a phone, not in a sheet | The results change in sight while people choose, and there is no layer to close. The chips keep a folded filter from being forgotten |
| 2026-12-25 | Parts that show the same things follow the table: it searches and filters, sends `rowsfilter`, and a board hides the same cards. No shared store and no new part | Building a project board showed that every part worked alone and four of them did not work together. An event is enough, and people can use it with their own views |
| 2026-12-25 | A board under a filter keeps its hidden cards in their places, and says "2 of 5" | Counting only what is seen would hide that a stage is too full, and a moved card would land in the wrong place for everyone else |
| 2026-12-24 | 117 more icons, 611 in all, with a new group for home and kitchen. A line that crosses something out runs from the bottom left to the top right, except in the no-entry sign | The owner asked for wider cover before the release. The older icons already crossed out that way, and two directions side by side look like a mistake |
| 2026-12-24 | 800 icons: 189 new, and 169 of the older ones drawn again or opened up. A test now measures at 16px how much paper is too narrow to see | The owner found firewall, blender, the balloon and the kite muddy at 16px. Measured, 79 of the 611 had the same fault, so it became a rule and a test instead of four repairs |
| 2026-12-24 | Every icon starts from the thing itself. About thirty that looked like another icon of ours, or that nobody could name, were left out | The owner wants a set that is recognisably ours. 800 is a round number, not a reason to fill up |
| 2026-12-24 | The icons are a module of their own, `icons/`: one record holds the drawing, the movement and the search words, and all other files are made from it. The movement travels with the icon as a class and a few settings, not as rules in a stylesheet | Drawing, movement and words were in three files, and the stylesheet grew with every icon. Now one icon can be loaded alone |
| 2026-12-24 | The icon library has its own page. All names are there, but an icon is drawn only near the window and moves only in sight | 800 icons at four sizes would be 3,200 drawings at once. The names stay so that a browser's own search and a screen reader find them |
| 2026-12-24 | Every icon has to move at least 25 pixels of ink at 32px, and a test compares pictures of all of them. An outline is drawn first and its detail after it, or the whole thing moves as one | The owner saw icons that seemed to stand still. One did, because of a unit written twice, and in a hundred others only a dot moved. An animation that runs is not yet one that people see |
| 2026-12-24 | 170 more icons, 494 in all. Other sets told us only which subjects people expect, never how to draw them | The owner asked for more cover, and for no reference to anyone's drawings. A borrowed drawing would also not match our pen |
| 2026-12-24 | No part of a moving icon cuts through another | Asked for by the owner. About 15 older icons did it, such as link, rain and sofa, and a test now looks at every icon |
| 2026-12-24 | Avatar: a pen writes the initials, in neat capitals of their own | Chosen by the owner over an ink blot and a pen ring, "but not too messy". The capitals of a signature were too hard to read at 24px, so these are simpler and never run dry |
| 2026-12-24 | Board: no grey columns and no line under a heading. The last card moved keeps a dab of ink | Chosen by the owner. The line under each heading was in the sketch, and they did not want it |
| 2026-12-24 | Page header: one short dash of the brush under the title, and a pen line under the whole header that is straight but not ruled. Menu: the ink is one brush stroke | Chosen by the owner |
| 2026-12-24 | The menu and the right-click menu are one sample | They are one part, opened in two ways, and two samples looked like a duplicate |
| 2026-12-24 | The switch stays as it is | The owner looked at three ink versions and prefers today's |
| 2026-12-24 | `morphIcon` bends any icon into any other, and our own copy, show password, send and microphone buttons use it | Icons used to swap in one frame, while a status and the light and dark switch already morphed. Lines are paired by how near they are, so no pair of icons needs its own drawing |
| 2026-12-24 | The notice stays a plain tinted box | Three soaked layers with wavy edges were built, and the owner found them ugly |
| 2026-12-24 | Status tag: a ring drawn with a pen, in three thicknesses (`--ring`), once more round when something is wrong. Rings differ a little by their place in the row (`--ring-loose`) | Chosen by the owner over a dab of the brush and a rubber stamp, because a ring cannot be mistaken for the mark. Rings that are all the same look printed. By place, not by chance, so nothing jumps when a page loads again |
| 2026-12-24 | Table: no box, no lines, and a ticked row is one brush stroke that is as neat as `--tidy` says | Chosen by the owner over a table ruled with a pen. The table was the most used part with the least ink. Coloured statuses failed the contrast check on the stroke in four palettes, so there they use its one colour |
| 2026-12-24 | Four sizes for controls with one class that also works around a whole form, five more text sizes, and half steps of space. The usual sizes stay the default, and the old names keep their values | Asked for by the owner, for as much choice as Tailwind gives. Classes for every value, as Tailwind has, would put design decisions back into each page |
| 2026-12-24 | Icons come in six sizes, each with its own line weight, and look as big as the words beside them. Two strays of 18px became 20px | Asked for by the owner: neither too small nor too big to the eye, and the same everywhere |
| 2026-12-24 | Our own cursors: a hand-drawn arrow that is empty at rest and full of ink over something to press. They are plain CSS and a separate file, off for touch and for more contrast | Asked for by the owner, who chose the arrow over a drop and a pen nib. People who need a large cursor must be able to keep it |
| 2026-12-24 | A line that gets wet swells itself: line and drop are one shape that tapers on both sides, never a drop laid on a line | Asked for by the owner, who could see two things bound together |
| 2026-12-24 | A sound is one thin pale line, and ink runs along every bend of it as it plays, leaving it thick and dark. The front of the ink swells into a drop only when pointed at or held. It replaces the line of handwriting with a ball | Asked for by the owner: a ball sliding straight over a zigzag did not belong to it. A tube with two walls was tried and was too much |
| 2026-12-24 | The Living Ink logo and name never appear in a product made with it. The AI's face is a wave of the pen instead of our two letters | Asked for by the owner. The logo is ours, and every product with a chat would have shown it |
| 2026-12-24 | Nothing is measured while people scroll. A script asks the browser to tell it what comes into view, watches only what is new, and makes each date format once | Asked for by the owner. On a slow phone one step of a scroll took up to 0.4 seconds, because scripts measured the page again and again |
| 2026-12-24 | Signing in, getting a card, the code and a forgotten password are forms on one sheet, and the signature stays while they change | Asked for by the owner, who wanted the whole visit in one flow |
| 2026-12-24 | A long table keeps its rows as data and draws only those in sight. Its columns are measured once, on the longest words | 10,000 rows in a normal table froze the page for 31 seconds, and sorting them for 15. Columns that move while people scroll make a table hard to read |
| 2026-12-24 | The stylesheet stays one file. A command writes a smaller one with only what a project uses | One file for each part would change which rule wins, and nobody should have to know which files a part needs |
| 2026-12-24 | A changelog, in the words of the people who use the system | Asked for by the owner. People update only when they know what will change |
| 2026-12-24 | A colour picker: a pad for how strong and how light, a strip for the hue, and a code to paste. A ready colour sends the drop running to its place. One plain line says how well words in the colour read, without a status colour | The browser's own picker looks different in every browser and says nothing about whether the colour can be read |
| 2026-12-24 | Resizable panels have a 1px line that turns to ink with a small drop when pointed at. Held, it bends towards the pointer and springs straight, drawn on top so the panels follow exactly. At a panel's smallest size it resists, and past half of that a closable end panel shuts, leaving a handle | The line must stay quiet at rest, and say without words that it is held, that it will not go further, and where a closed panel went |
| 2026-12-24 | A sound is drawn as one stroke of handwriting, taller where it is louder, with a wet drop at the place reached. A video keeps one bar over its lower edge, drawn for dark whatever the page is, and its big play mark is a drop that opens | Asked for by the owner. Separate bars are what every player draws, and a line of writing is what this system is about |
| 2026-12-23 | Seven more palettes: Water lily, Harbour, Poolside, Parasol, Terrace, Bouquet and Meadow. Their paper is tinted and their main button is the palette's darkest shade. Where a colour came too close to a status colour, or words became hard to read, it was shifted | The owner gave five-colour combinations to turn into themes |
| 2026-12-23 | A slider's number rises above a finger, can be pressed to type, and its marks and names stay in sight. The ink between two handles keeps one thickness | The thumb hid the number, an exact value was out of reach, and thinner ink for a wider range said the opposite of the slider with one handle |
| 2026-12-23 | Parts can be imported by name, and set themselves up whenever their markup appears. The Code panel shows the import first | Asked for by the owner. In React or Vue the markup comes after the script, and nobody should have to know which script needs which |
| 2026-12-23 | How things open, fold and move is written as rules, with a list to press through before a screen is done | Asked for by the owner. A screen can look right in a picture and still feel wrong, and other agents only know what is written down |
| 2026-12-23 | Every part has a Code button. Its example is the smallest version that works, and is tried by itself in the browser tests | People and agents copy from it, so it must be right without the page around it |
| 2026-12-23 | In a collapsed sidebar each group is one icon, and its items open under it on a tinted strip. Open, they step in under it on lines, as in the folder tree | Asked for by the owner: without headings, every folded group spilled into one long column |
| 2026-12-23 | The logo is "li" for Living Ink, written in one line, dotted last with a tap of the pen, not a perfect circle, in the colour of the chosen ink. The line starts firmly and leaves the paper lightly. The AI's drop carries the same two letters. It replaces "the line that wakes" | Chosen by the owner from four. It says the name, and is the handwriting the system is about |
| 2026-12-23 | Alignment is measured by a script that agents run in the page, `scripts/layout.js`, not only written as a rule | A rule was not enough: a tab split from its panel and a copy button off its line were both made with the rules at hand |
| 2026-12-23 | In a call, a person's voice moves the edge of the drop, and the AI's voice is handwriting inside it. No loose droplets: a louder voice is a taller wave | One glance says whose turn it is. Droplets floated away from the ink and said nothing |
| 2026-12-23 | "Talk" takes the place of Send while the box is empty | It needs no room of its own, also on a phone |
| 2026-12-23 | Code is written in one ink with three pressures, not in many colours | The four status colours keep their meaning, and it fits every palette |
| 2026-12-23 | A part's code lives once, in `examples/code/`. The page shows it, agents read it, and the tests run each one by itself | What people copy is known to work, and cannot drift from what is shown |
| 2026-12-23 | An AI's steps hang on one line of ink: wet where it is, dry behind it. They fold into one line once the answer starts | People want to see that it is working, and later only that it did. The words are what they came for |
| 2026-12-23 | A question from an AI ignores presses for its first 0.4 seconds | It arrives by itself, and must not be answered by a press meant for something else |
| 2026-12-23 | The groups have one familiar word each: Foundations, Actions, Inputs, Selection, Navigation, Data, Planning, People, AI, Feedback, Overlays, States and Website. Pages and folders have the same names | Names such as "Finding and moving around" were long, and not what people look for |
| 2026-12-23 | A progress bar is ink soaking along a strip of paper, with the water running ahead. Its front has its own shape at each place, so it changes only when the amount does | A flat bar looks like everyone's. This one moves while the job does, and is still when it is not |
| 2026-12-23 | When nobody knows how much there is, the strip is a glass tube, and the ink in it rolls to and fro like a liquid | It goes both ways, so it never looks like progress. Soft drops looked like dirt to the owner, and a sliding bead did not feel like ink |
| 2026-12-23 | A folding section moves like questions and answers: its arrow unrolls into a line beside what is open. How it stands is written on the right | Asked for by the owner. The two are siblings: question marks for public pages, arrows for settings |
| 2026-12-23 | A hover card holds only facts, and never links or buttons | The keyboard and the finger cannot reach into it, so nothing may depend on it |
| 2026-12-23 | A right-click menu is the same menu as the button in the row, never one of its own | Two lists of actions drift apart, and nobody can see a right-click menu |
| 2026-12-23 | Joined buttons are one filled shape with thin cuts, pressed as a whole. Icon buttons share one border | Each growing by itself, as single buttons do, would tear the shape apart |
| 2026-12-23 | No spreadsheet import | Built, tried and taken out: too particular for a system that every product shares |
| 2026-12-23 | The heatmap has four forms: drops by week, a stroke for each month, a year ring and the hours of the week | The first alone looked like the one on GitHub. A stroke pressed harder on busy days is our own, and each form answers another question |
| 2026-12-23 | Whatever waits to be seen reads the last message of its observer, and the rules check looks for it | A page opened straight at a chart sometimes left it blank for good |
| 2026-12-23 | The writing editor keeps plain text with a few signs, not HTML, and offers no colours, fonts or sizes | Plain text is safe to show, easy to search and compare, and still readable in ten years. Pasted words take the page's look instead of bringing their own |
| 2026-12-23 | What is not saved is wet: a line above the save bar, and a drop beside each changed field. Saving dries it | A form showed nothing until it was too late. The bar keeps its place in the page, so nothing jumps when it wakes |
| 2026-12-23 | There is a limit on ink: one big one in sight on a public page, none on a work screen, and one thing moving by itself | With over 60 parts that can move, a busy screen could tire people out |
| 2026-12-23 | Shared rules for saving, permissions, long jobs, AI answers and shortcuts | Every product would have invented its own |
| 2026-12-23 | A link to a place on the same page glides there. Arriving from another page and going back stay instant, and the wheel and the finger are never touched | The glide shows where you went. On arrival it was a second of waiting, and a page that takes over scrolling feels broken |
| 2026-12-23 | The hero's ink is sharpened to match its blur and the screen, not by a fixed amount | On a phone-size heading the edge was thinner than a pixel and turned into steps |
| 2026-12-23 | The hero's ink has two limiting layers, white with darken and black with lighten | Its strong contrast goes past black and white. Computers cut that off, an iPhone keeps it, and in the dark theme the whole hero turned grey |
| 2026-12-23 | The footer's ink is light in the dark theme | Everywhere else the ink turns light on a dark page. A dark grey footer looked like a panel, not ink |
| 2026-12-23 | The website sections show Living Ink itself. The full screens keep the made-up tool library | Those sections are the display's own footer and first words, so they should be true and their links should work |
| 2026-12-23 | A timeline has four brushes: round, dry, pointed and slanted. The stroke is the same calm, solid one each time, and only the way it leaves the paper differs | Seven textures (dabs, waves, specks, loose dots) looked ugly side by side and drew the eye from the work |
| 2026-12-23 | The sample pages ask for each stylesheet and script by a mark made from its contents | After an update, the live site was drawn with stylesheets saved two versions earlier, and the logo filled the screen |
| 2026-12-23 | 105 more icons: what most systems still lacked, then the objects of particular fields such as law, health, building, farming and energy. Left out are logos, second drawings of one meaning, and anything people would have to guess | Asked for by the owner. A field without its own objects ends up with a box or a star that says nothing |
| 2026-12-23 | Three whole screens show the parts at work: a loans desk, one tool and the public site. Agents start from the nearest one | Parts that are right alone can still fit badly together. Building these found five such gaps |
| 2026-12-23 | The logo is "the line that wakes": a page of three lines in an L for Living, where the L's foot lifts off the paper and the other two follow its curve. The right side is one smooth outline with one tip | Chosen by the owner from four. It is the main idea of the system in one drawing. It belongs to Living Ink, so `copy` leaves it out |
| 2026-12-23 | The AI in a chat is a solid drop of ink with one pen line; its edge stirs while it works. The button to ask is our send icon | Asked for by the owner. People are pale circles, so the machine is never mistaken for one |
| 2026-12-23 | In a chat, speech is written into the box and waits to be sent. The button is not there when the browser cannot listen | People can correct what was heard, and no button does nothing |
| 2026-12-23 | The display has one page for each group, and the scripts sit in folders with the same names | One page with 60 parts was hard to look through. Old addresses still arrive |
| 2026-12-23 | Each heading in a long sidebar folds its group. Only the group you are in is open at first, and what people fold is remembered | Asked for by the owner. A search still looks inside folded groups |
| 2026-12-23 | In the AI chat only the question sits in a box. The answer is written straight on the paper, wet at first, and the pen marks what matters last | An answer is something to read, not a speech bubble, and wet ink shows what is new without a blinking cursor |
| 2026-12-23 | The chat sets its own even pace, whatever the network does, and stops following when people scroll up | Words that arrive in lumps are hard to read, and a page that moves by itself is worse |
| 2026-12-23 | In the heatmap the area of a drop is the number, in one colour | Shades of one colour are hard to tell apart; size is not, for anyone |
| 2026-12-23 | Only your own events can be dragged in the calendar, with the same keys as the timeline and buttons in the card | Dragging alone would leave out a finger and a keyboard |
| 2026-12-23 | In the first-time guide the line goes all the way round first, and only then the note pours out of the point where it ends | The owner's idea. People see what it is about before they read about it |
| 2026-12-23 | A mark's edge is one soft wave, without nicks | The owner asked for a smoother edge |
| 2026-12-23 | `data-drop-speed` sets how fast the ink drips, and the ink lies outside the paper of whatever it holds | The owner asked for slow and fast; the paper hid nearly all of the ink |
| 2026-12-23 | A droplet grows out of the ink's edge as it is drawn at that moment, never where something covers the ink | Started from an estimate, some appeared below the ink with a gap |
| 2026-12-23 | The loader's moments are drawn once on a sheet that slides past a small window | Moving its shapes redrew the whole page every frame, and kept the processor about 40% busy |
| 2026-12-23 | The loader is one drop that falls, soaks into the paper and climbs back up | Four neat circles could belong to anyone. This is the hero's ink, small |
| 2026-12-23 | The ink section is one sheet, and the ink can wrap anything marked `data-ink-around` | In a card of its own the ink had nothing to touch |
| 2026-12-23 | A mark is handwritten from the first moment, and fairly neat. `--tidy` runs from 0 (messy) to 1 (neat), and starts at 0.7 | The owner: nobody highlights that messily, though some like it. Going from flat to rough looked like a fault |
| 2026-12-23 | Every brush leaves a solid body of ink. Hatching, zigzags and dots were taken out | They looked like patterns in a chart, not like ink |
| 2026-12-23 | A pen writes a line under a text link while it is pointed at, from left to right | The owner's idea. It is the one exception to having no underlines |
| 2026-12-23 | People can turn off ink that follows the cursor, and the browser remembers it | Some find a moving thing under the pointer distracting |
| 2026-12-23 | Marked words in a text have a soaked, uneven edge too, and stay still | They match the hero's ink. People are reading there, so nothing moves |
| 2026-12-23 | The hero's ink never holds one shape while it is out, around a button as well. It calms down after seven seconds without input | The owner: it needs a soul. Coming to rest keeps the page light |
| 2026-12-23 | A page's scrollbar starts under a bar that stays on top, as a table's starts under its headings | It should run beside what moves, and nothing else |
| 2026-12-23 | The hero's ink soaks in around the letters and fills the space inside them: one wet patch with an uneven edge | A rounded shape behind the words looked like a pill, not like ink |
| 2026-12-23 | A timeline has seven brushes, one for each group, worked out from its name instead of picked at random | Different work looks different, and it never changes between visits |
| 2026-12-23 | Whatever moves by itself, such as a loader, stops while it is out of sight | One loader off screen kept the whole page repainting |
| 2026-12-23 | Columns in a chart are upright brush strokes, with no tube around them | Filled tubes looked like an ordinary bar chart beside the brushed rows |
| 2026-12-23 | On touch screens every field is at least 16px, a double tap does not zoom, and the page never slides sideways. Pinching still works | Tapping a field must not move the screen. People with weak eyes need to be able to pinch |
| 2026-12-23 | In a folder tree, one line of ink runs from the top folder to the chosen file and fills its row | It shows where the file is without reading a path |
| 2026-12-22 | A photo spreads open from its small picture like a drop, and marks on it use the palette's mark colour | It shows where the photo came from. The mark means "look here", which is what a ring says |
| 2026-12-22 | GitHub tests every push in Chromium, Firefox and WebKit. The test tool is installed outside the project | The parts must work in all three, and the system keeps having no dependencies |
| 2026-12-22 | On the timeline, a task fills with ink as work gets done, and late work bleeds past its end to today | Progress and lateness can be seen without reading a date |
| 2026-12-22 | New parts come before complete sample screens | The owner asked for components first |
| 2026-12-22 | Graphite and yellow is the default palette. Copying pencil, Verdigris, and black and white are separate files, and choosing one recolours the whole page | The owner chose Graphite, and asked for each palette to be separate |
| 2026-12-22 | Three palettes were dropped: Cyanotype, Newsprint and Walnut | They looked like the blue, green and amber of a status |
| 2026-12-22 | Parts must work in Chrome, Firefox and Safari. `theme.js` gives a pressed button focus where the browser does not, and `fields.js` grows long text where CSS cannot | Safari and Firefox on a Mac leave focus behind on a click, which closes lists early |
| 2026-12-22 | The first-time guide does not darken the page. Ink draws around one thing and runs to the next, and the page keeps working | People learn by doing it, and a dark page hides what they came for |
| 2026-12-22 | A page without access is a full well behind a keyhole, and the ink runs out when access is given | It is not broken and not gone, and people can do something about it |
| 2026-12-22 | Code cells are 36 by 44px, larger than other controls. Each digit lands as wet ink and dries, and all of them stay wet while the code is checked | People copy digits one by one from another screen, so they must be easy to compare |
| 2026-12-22 | On a board, ink runs ahead of the card to the place where it will land, and a damp mark stays where it was | Both ends of a move are in view, so people can let go without guessing |
| 2026-12-22 | The icon set grows past 200, with new groups for text, access, development, weather and health | The owner wants a library that covers real products |
| 2026-12-22 | Calendar events are brush strokes: your own in full ink, others in ink with water. You add one by painting over its days | The gesture is the picture, and whose it is shows without any new colour |
| 2026-12-22 | Near something to press, the hero's ink wraps around it instead of lying behind it as a ball | The owner's idea. The ink then points at what to do, and never hides a button |
| 2026-12-22 | Words you click get an ink outline and do not move. Leaving the field saves | Correcting one fact should feel like touching the paper, not like opening a form |
| 2026-12-22 | Comments and activity share one ink line that ends at the person writing. Words are wet until saved | The history leads to the next thing said, and people can see at a glance whether theirs arrived |
| 2026-12-22 | Paper gets the content only: black on white, every page of a table, no buttons or bars | People print to file or to hand over, not to use the screen |
| 2026-12-22 | Chinese, Japanese and Korean use the device's own font, picked by the page's `lang`. Names our pen cannot write appear in a brush font | A Chinese font is several megabytes, and every device already has a good one |
| 2026-12-22 | Four status colours are global: blue, green, amber and red. They come before any theme, and a theme never changes them | A late loan must look late in every product. The theme follows in the next release |
| 2026-12-22 | On approval, the signature moves from the paper to its place in the trail | People see their name land on the record, so no "success" picture is needed |
| 2026-12-22 | Tally marks share a top line, a bottom line and even gaps. The hand shows in the lean, the pressure and under a pixel of wobble | More wobble than that looked untidy, not handwritten |
| 2026-12-22 | One block of ink marks where you are: sidebar, top bar, menus, dropdowns and quick search all move the same way | Navigation was still grey, apart from the ink idea |
| 2026-12-22 | Rows are brush strokes and lines swell with their value | Charts looked like every other library. The numbers stay exact |
| 2026-12-22 | An empty state has a frame a pen left open by a small gap, 8px; a busy button has ink drops, not a spinning ring | The frame says something is missing, and there is only one way to say "working" |
| 2026-12-22 | Every letter is one line, capitals too: K, T, F and H turn in small loops, and only the dots of i and j lift the pen | Letters built from separate strokes looked printed, not signed |
| 2026-12-22 | A signature is plain joined letters that can roughly be read, a little uneven, written with a small brush that lands wet and runs dry | The character belongs in the stroke (笔触), not in fancy letters. Tried and dropped: an even line, a thick-and-thin pen with loops, sharp calligraphy, and an initial with a plain line |
| 2026-12-22 | Signing in draws a signature, and the paper floods with ink once people are in | Each person gets their own, and it says "you are in" without words |
| 2026-12-22 | On error pages the zero is a well of ink: still there, leaking or dry | The ink says what kind of problem it is |
| 2026-12-22 | In quick search one bar of ink flows from row to row, and the letters typed turn black | It shows where Enter goes and why each result is there |
| 2026-12-22 | A slider is a stroke of ink that swells with the value; its handle holds the number | The thickness means something, and no separate read-out is needed |
| 2026-12-22 | While loading, a pen draws one thick, slightly uneven line per line of words, as if by hand. No grey bars and no shimmer. Scribbled words and loops were tried and were too messy | It is ink doing real work, and it stops when the content arrives |
| 2026-12-22 | Page numbers are the edge of a book, one line for each page. A line swells into the box with its number, the lines lean and flick past, and the old box thins back into a line. A version with a drawn border was tried and dropped | It shows how long the list is and where you are in it, and any page is one press away |
| 2026-12-22 | An info icon is always the icon only: no border, no fill, 16px, 6px after the word and centred on its capitals | A 30px bordered button pushed the line out of place |
| 2026-12-22 | A tooltip is a drop of ink that grows out of its button and flows to the next | Every icon button gets its name, without a grey box appearing from nowhere |
| 2026-12-22 | A side panel's edge bulges towards the open row and flows to the next one | It shows which row you are looking at |
| 2026-12-22 | Steps are one line that ties a knot at each finished one and ends as a tick | Numbered circles are everywhere |
| 2026-12-22 | A file held over the upload box makes the ink rise, and each file fills with ink as it uploads | No dashed box and no thin progress bar |
| 2026-12-22 | Living ink is the main point of the system; animated icons are part of it | Chosen by the owner. The strongest parts had all grown from it already |
| 2026-12-22 | Ink drops change size every time they split, rest apart for a moment and morph slowly | With equal, faster drops the turning did not show |
| 2026-12-22 | Long text grows as you type and has no drag handle | Our own look instead of the browser's |
| 2026-12-22 | No libraries: every component, icon and motion is our own | The owner wants to build our own design system |
| 2026-12-22 | Responsive layout follows Apple and Google | The owner likes how their sites adapt |
| 2026-12-22 | Components in the same row have the same height | They look aligned |
| 2026-12-22 | Corner radius is 8px | Changed from 10px, which looked too round on 30px buttons |
| 2026-12-22 | Time is chosen on two spinning wheels, like the clock on an iPhone | The owner likes how it feels |
| 2026-12-22 | Time wheels loop without an end, also when hours are limited | The owner asked for it; a wheel that stops feels stuck |
| 2026-12-22 | Checkbox, radio and switch fill with ink from the edge, then the mark is drawn | Same motion as the fields, in a smaller size |
| 2026-12-22 | Filters slide one block of ink to the choice; tabs join their panel with an open border | No underlines, and the motion shows where you went |
| 2026-12-22 | The first tab lines up with the left side of its panel, and its icon with the text below | The owner wants edges aligned |
| 2026-12-22 | A tab curves outward where it meets its panel | The owner asked for it; no hard corners |
| 2026-12-22 | A pop-up notice opens from its icon, and its border runs down the time left | The icon is the star; the border does the work |
| 2026-12-22 | An icon alone in a button is 20px, not 16px | At 16px it looked lost in the button |
| 2026-12-22 | Sorted rows slide to their new places, and actions for ticked rows cover the header | People can follow a row, and nothing on the page jumps |
| 2026-12-22 | A table header keeps its full width; the scrollbar never takes space from it | The owner: the header is independent |
| 2026-12-22 | The search icon is one line, drawn round the lens and out along the handle | The owner prefers drawing to wandering |
| 2026-12-22 | Dialogs and menus open out of the button that was pressed | It shows where they came from |
| 2026-12-22 | Filter counts change with the other filters, and hidden rows are never ticked | A number should say what you will get |
| 2026-12-22 | Up to 4 filters sit above a table; more go in the headings, and those in use always show above | A filter must never be on without people noticing |
| 2026-12-22 | Every table heading reads word, sort arrow, filter, in number columns too | Icons on different sides look like a mistake |
| 2026-12-22 | In a call to action the ink pours out of the button over the section | It shows where to press, and what the ink idea is for |
| 2026-12-22 | Features are told by one ink line that bends into each picture | Three cards with icons look like every other site |
| 2026-12-22 | The hero's mark is alive: it follows the pointer in drops, then runs back to its words | The mark, the ink and the loader's drops in one idea |
| 2026-12-22 | The page's ink collects in the footer, with the name floating half under it | The ink idea, carried to the end of the page |
| 2026-12-22 | A question mark straightens into an exclamation mark beside its answer | The part itself is the drawing, as with statistics |
| 2026-12-22 | A statistic's tile is the drawing: its edge is the trend, ink fills it, or tally marks count it | Number, arrow and tiny chart looked like every other library |
| 2026-12-22 | Big numbers roll into place, digit by digit | Same feeling as the time wheels |
| 2026-12-22 | An icon with no obvious movement draws its own outline, like File and Search | Better than a made-up movement |
| 2026-12-22 | Charts are ours, drawn from a table, and tell series apart by black, grey, hatching and pale grey | No library, and it works without colour or in print |
| 2026-12-22 | The page title and its main button follow you down a long page, in a slim bar | The next step is always in reach |
| 2026-12-22 | When a pop-up's text wraps, the icon stays on the first line and the buttons centre | Buttons at the top looked stuck there |
| 2026-12-22 | Pop-up notices are plain: white, a thin border and a soft shadow | Black felt too bold for a routine message; the opening motion is enough to notice it |
| 2026-12-22 | Avatars are round, the one exception to 8px corners | A person should stand apart from things you press |
| 2026-12-22 | Buttons with only an icon have a border; buttons with words have a fill and none | Replaces "every button has a border". Words already make the shape clear |
| 2026-12-22 | Top bar search is a square icon that opens into a field | Keeps the bar quiet until search is needed |
| 2026-12-22 | Sidebar icons are 19px, 1px smaller than the collapse icon | At 16px they felt small |
| 2026-12-22 | The hourglass icon means waiting, and nothing else | People already read it that way |
| 2026-12-22 | The filter icon is a funnel with grains dropping through | Chosen over three shrinking lines and an hourglass, which reads as "waiting" |
| 2026-12-22 | Errors are red | In black they looked the same as a selected field |
| 2026-12-22 | Calendar months slide in from the side they come from | Motion should show direction |
| 2026-12-22 | Every kind of dropdown is ours: search, several, groups, notes and icons | A grouped list still showed the browser default |
| 2026-12-22 | Sidebar items have no border | Borders are for icon buttons; a list of them looks heavy |
| 2026-12-22 | The sidebar collapses by shrinking each item to a square icon button, smoothly | Items keep their place, so people do not lose their bearings |
| 2026-12-22 | No underlines on buttons or text | The owner does not like them |
| 2026-12-22 | Buttons keep 12px each side of the text | Compact |
| 2026-12-22 | Icons line up with the middle of the capitals | They looked lower than the text |
| 2026-12-22 | Black and white only for now; colours come in the next release | Get the form right first |
| 2026-12-22 | Bento tiles share the same lines and start at the top left; hints go below fields | Uneven tiles make a page look messy |
| 2026-12-22 | The display is one page with a sidebar by category | Easier to see every component |
| 2026-12-22 | Animated icons are the main feature of the system | The owner's star point |
| 2026-12-22 | The theme switch is an icon, not text | A sun that turns into a moon |
| 2026-12-22 | Scrollbars are barely visible, and start below a fixed table header | The owner dislikes scrollbars |
| 2026-12-22 | No raise effect when selected | The owner did not like it |
| 2026-12-22 | Field titles never move or change when a field is selected | Only the component itself should react |
| 2026-12-22 | Dropdowns, date pickers and time pickers are our own, never the browser default | The defaults look out of place |
| 2026-12-22 | Button text is weight 500 | Bold text is too heavy at this size |
| 2026-12-22 | Ink drops, four drops that turn slowly, is the only loader for now | The shape and line versions were not good enough yet. Tried and dropped: circle to square to triangle, odd blobs, a wave, a running knot, a curling stroke |
| 2026-12-22 | The border animation plays on hover; a click only presses in; corners never change | The animated icon is enough |
| 2026-12-22 | A selected field draws its line along its own border, not just the bottom | The owner asked for it; it follows the rounded corners |
| 2026-12-22 | No ring outside a selected component | Rings look common |
| 2026-12-22 | We draw our own icons, with a "pen lift" gap | The owner asked for a brand new set |
| 2026-12-22 | Colours are graphite and yellow | Chosen from six palettes. Replaced for now by black and white |
| 2026-12-22 | Controls are 30px high | Shorter looks more premium |
| 2026-12-22 | Google Sans is the system font | Chosen by the owner after comparing options |

## Progress

`examples/index.html` leads to them all, one page for each group. Agreed one at a time with the owner. "Done" means the owner has seen it and moved on. The parts people press, type in or drag are tested in Chromium, Firefox and WebKit on every push.

| Order | Part | State |
|---|---|---|
| 1 | Button, icons and selected state | Done |
| 2 | Dropdown | Done |
| 3 | Date and time pickers | Done |
| 4 | Text field and long text | Done |
| 5 | Checkbox, radio, switch | Done |
| 5a | File upload | Done |
| 5b | Steps | Done |
| 5c | Side panel | Done |
| 5d | Tooltip | Done |
| 5e | Page numbers | Done |
| 5f | Loading placeholder | Done |
| 5g | Slider | Done |
| 5h | Quick search | Done |
| 5i | Sign in and error pages | Done |
| 5j | Approval | Done |
| 5k | Comments and activity | Done |
| 5l | Edit in place | Done |
| 5r | Save bar | For the owner to see |
| 5s | Writing editor | For the owner to see |
| 5m | Month calendar | Done |
| 5n | Board | Done |
| 5o | Number, tags and one-time code | Done |
| 5p | No-access page and first-time guide | Done |
| 5q | AI chat, mentions and activity heatmap | Done |
| 5t | Joined buttons, folding section, hover card, right-click menu and progress bar | For the owner to see |
| 6 | Palettes and choosing the ink | Done |
| 7a | Timeline | Done |
| 7b | Browser tests on GitHub | Done |
| 7c | Photo and file viewer | Done |
| 7d | Folder tree | Done |
| 6 | Filter and tabs | Done |
| 7 | Status and notice | Done |
| 7a | Loader | Done |
| 8 | Panel and bento | Done |
| 9 | Table and empty state | Done |
| 9a | Charts | Done |
| 10 | Dialog and menu | Done |
| 10a | Avatar | Done |
| 11 | Top bar and sidebar | Done |
| 12 | Page header section | Done |
| 13 | Hero section | Done |
| 14 | Feature section | Done |
| 15 | Statistics section | Done |
| 16 | Questions and answers section | Done |
| 17 | Call to action section | Done |
| 18 | Footer | Done |
