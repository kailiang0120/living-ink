# UX

How things behave. Visual rules are in `design.md`.

## Principles

1. **One screen, one job.** Be able to say what the person came to do. That action is the primary button, and there is only one.
2. **Show what needs attention first.** Sort by urgency or by the next action, not by creation date out of habit.
3. **Answer every action.** People should always know that it worked, that it is running, or that it failed.
4. **Prefer undo to "are you sure?"** Ask first only when something cannot be undone.
5. **Never lose what someone typed.** Not on an error, a timeout or a wrong click.
6. **Keep people where they were.** After an action, the list keeps its filter, page and scroll position. If the filter hides something they just added, say so and offer to show it.

## Response times

| Wait | Show |
|---|---|
| Under 100ms | Just the result |
| 100ms to 1s | The control's pressed or busy state |
| 1s to 10s | A busy label that says what is happening: "Saving…" |
| Over 10s | Progress, and a way to leave and come back |

## Every view has five states

| State | What to design |
|---|---|
| Normal | Realistic content |
| Empty | What will appear here and the action that starts it |
| Loading | Keep the layout still, so nothing jumps when content arrives |
| Error | What happened, what is safe, and how to retry |
| Extreme | A 60-character name, 0 items, 10,000 items |

"No results" is different from "nothing here yet". The first offers to clear the filter; the second offers to add the first item.

## Opening, folding and moving

Most screens look right in a picture and feel wrong in use. These details are the difference. They hold for our parts and for anything new you build.

**Where motion starts and ends**

1. **It starts at what people pressed.** A line, a panel or a menu grows out of its button, heading or row, so people see what caused it. Nothing just appears.
2. **It goes straight to where they are going.** When someone picks a place further down, the marker runs to that place. It does not stop at everything the page scrolls past on the way.
3. **Closing is opening, played backwards, and a little faster.** What came out of a heading goes back into it.
4. **It can be turned round half way.** Pressed again while it moves, it goes back from where it is. It never jumps to the end first, and never makes people wait.
5. **What belongs together moves together.** The line, the block and the list share one clock. If one part finishes while another is still moving, it looks broken.

**While it moves**

A part that changes shape keeps being the same part. A search field that becomes an icon closes to a square around its icon; it is not swapped for a button. Opening a sidebar draws the ink on the current place again, from its icon.

6. **Nothing is left behind.** When a group folds, everything in it folds: highlight, lines, badges and open tips. Nothing may float over what comes after it, not even for one frame.
7. **What is below slides, and never jumps.** Animate the space around a part as well as its height, or the last few pixels snap.
8. **Words stay readable in every frame.** Whatever covers them turns them over.

**Showing where people are**

9. **A closed group still says you are in it.** If the current place is inside, its heading is marked.
10. **Things inside step in under their parent,** on a line that comes down from it. Bold words alone do not show what belongs to what.
11. **Smaller still shows the same order.** Collapsed, each group is one icon with its name beside it on hover and focus. Do not drop the headings and leave one long column of icons. Search stays too, as an icon that opens ready to type.
12. **One icon, one meaning.** A group and an item in it never share an icon, and it stays the same open or collapsed.

13. **A finger hides what is under it.** While someone drags, what they need to read rises above the hand, and goes back when they let go.

**Waiting**

14. **Never look like progress when nobody knows how much is left.** Such a bar moves to and fro. One that only runs from left to right promises an end.
15. **Moving things look like what they are.** Ink runs, piles up and leaves the glass wet. A blurred spot or a sliding block says nothing.

**See it before you call it done.** Press each thing, press it again while it moves, and press the one next to it. Slow it down and look at single frames: in the browser's animation panel, or by taking pictures while it runs. Most of these mistakes last a tenth of a second, and people still feel them.

## Staying quick

- Never measure the page while it scrolls (`getBoundingClientRect`, `offsetTop`, `scrollHeight`). Use an `IntersectionObserver`, which tells you when something comes into view.
- Watching for new elements? Look inside what was added, never at everything around it.
- Make a date or number formatter once and keep it. Making one takes far longer than using it.
- Do not move more than about 50 things at the same time. Wipe the group in as one, and let the last few move.
- Several heavy drawings that come into view together are drawn one in each frame.
- Nothing runs while it is at rest or out of sight.
- Test with the processor slowed down 4 times, and aim for no step of a scroll over 50 ms.

## Forms

- One column. Labels above fields, always visible, and hints below them. A placeholder is not a label.
- Ask only for what is needed now. Mark the optional fields, not the required ones.
- Match field width to the expected answer: a postcode is not 600px wide.
- Read only means "you can copy this but not change it". Disabled means "not available yet". Do not use one for the other.
- Do not stop people typing at a limit. Let them go over, say by how much, and let them trim.
- Validate when the person leaves a field, not while they type. Once a field shows an error, clear it as soon as it is fixed.
- On submit, move focus to the first error and keep every value.
- Name the button after what it does: "Record return", not "Submit".

## Saving

| What people change | How it saves |
|---|---|
| One switch or setting that takes effect alone | At once, with a short confirmation and Undo |
| One fact on a record | When they leave it: edit in place |
| Several values that belong together | With a button: a form with a save bar |
| Long writing | By itself every few seconds, with the time it was last saved in sight |
| Anything that sends, pays, publishes or deletes | Only with its own button, never by itself |

- Never mix ways inside one form. People must be able to tell whether they still have to press Save.
- While something is not saved, say what, and let the browser ask before the page closes. iPhones do not ask, so keep a draft as well.
- Never keep passwords, codes, card numbers or anything else private in a draft. Clear it once it is saved or discarded.
- A failed save changes nothing on the screen. Say that the entries are safe, and offer to try again.
- When someone else saved the same thing first, never overwrite it in silence. Say who changed what, and let the person choose. If the two changed different things, keep both without asking.

## Permissions

| The person | Show |
|---|---|
| Will never be allowed to do this | Nothing. Leave the action out |
| Could do it once something is finished | The button, disabled, with the reason in words beside it |
| Could be allowed by someone else | What it is, who can give access, and a way to ask |
| May look but not change | The values as plain text, not as disabled fields |

- Say why in words that are always in sight. A tooltip on a disabled button cannot be reached by keyboard or finger.
- When a link leads somewhere closed, show the no-access page, not "not found". If even its existence is private, say "not found".
- Hiding a button protects nothing. The server checks every action again.

## Long jobs

- Work of more than 10 seconds goes on without the page. Say so: "You can leave this page. We will tell you when it is ready."
- Show real progress in things people know, "340 of 1,200 rows", or say what has been found so far: "18 found so far". Never invent a percentage.
- Keep it findable: one place lists what is running, what is done and what failed. The notification leads to the result, not to the home page.
- Offer Stop, and say what happens to the part already done.
- When some of it fails, keep what worked. List only what failed, each with its reason, and offer to try those again.
- Pressing the button twice must not start it twice.

## AI answers

- Say that it is AI wherever its words or numbers appear, also after they are copied into a record: "Drafted by AI, checked by Mei Ling".
- Show the sources, and lead to the exact place. If there are none, say so.
- It suggests and people decide. Nothing it writes is sent, saved or deleted before someone has seen it.
- Show what it would change, old beside new, and let people take one part and leave the rest.
- While it works, show each step in people's words, and keep the steps so they can be read afterwards. It asks before it sends, spends or deletes.
- Anything it changed can be undone like any other change, and the history names it as the one who did it.
- When it does not know, it says so and leads to a person or a page. A guess that looks certain is worse than no answer.
- Say before the first question what is sent to it and who can read it.

## Keyboard shortcuts

These mean the same in every product:

| Keys | Do |
|---|---|
| Ctrl K | Quick search |
| / | Go to the search in the top bar |
| Ctrl S | Save the form |
| Ctrl Enter | Send or save a text of several lines |
| Ctrl B, Ctrl I | Bold and italic, only while writing in an editor |
| Ctrl Z, Ctrl Y | Undo and do again |
| Escape | Close the top thing, or stop editing |
| Arrow keys, Home, End | Move inside one part, such as tabs, a tree or a calendar |

- On a Mac, Ctrl is Command.
- A shortcut is always a second way. The same action has a button in sight.
- Never take a key that the browser or a screen reader uses, such as Ctrl W, Ctrl F or Ctrl T. Ctrl S and Ctrl K are the only two we take over.
- A single letter works only where nobody is typing, and people can turn it off.
- Show the keys where the action is: in the button, the menu or its tooltip.

## Lists and tables

- Start with the column people search by. Usually that is a name, not an ID.
- Offer search once a list is longer than one screen, and filters only for values people really filter by.
- Show the number of results whenever a filter is active.
- On a phone, two or more filters fold into one button beside the search. It counts those in use, and each stays in sight as a chip that removes it.
- Put row actions at the end of the row and keep them visible. Hover does not exist on a phone.

## Dialogs

- Use one for a short, focused task or a decision that blocks the work. Anything with more than about five fields gets a page.
- Escape and Cancel both close it. Focus returns to the button that opened it.
- When something typed would be lost, ask inside the same dialog: say what is not saved, and offer "Discard" and "Keep editing". When nothing changed, just close.
- Never open a dialog from a dialog.

## Destructive actions

1. Can it be undone? Do it at once and offer **Undo**.
2. If not, confirm. Name the item and the consequence, and repeat the verb on the button: "Delete 3 files".
3. Never put a destructive action next to the primary one without space between them.

## Printing

- Any page prints without extra work: `components.css` leaves out bars, buttons and filters, and prints every page of a table. Rows hidden by a filter stay hidden, so people print what they chose.
- Add `.no-print` to anything else that only works on a screen, such as a column of row buttons, and `.only-print` for what paper needs, such as the date it was printed.

## Navigation

- With one destination there is nothing to navigate: use a top bar with the product's name and no links.
- With more than about 7 destinations, use the sidebar, grouped by category. On phones it becomes a menu.
- The current place is always marked, and the page title matches the link that led there.
- Links go somewhere. Buttons do something. Do not mix them.
- The browser's Back button always works. Filters and tabs worth sharing belong in the URL.
