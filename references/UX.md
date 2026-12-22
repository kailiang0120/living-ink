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

## Forms

- One column. Labels above fields, always visible, and hints below them. A placeholder is not a label.
- Ask only for what is needed now. Mark the optional fields, not the required ones.
- Match field width to the expected answer: a postcode is not 600px wide.
- Read only means "you can copy this but not change it". Disabled means "not available yet". Do not use one for the other.
- Do not stop people typing at a limit. Let them go over, say by how much, and let them trim.
- Validate when the person leaves a field, not while they type. Once a field shows an error, clear it as soon as it is fixed.
- On submit, move focus to the first error and keep every value.
- Name the button after what it does: "Record return", not "Submit".

## Lists and tables

- Start with the column people search by. Usually that is a name, not an ID.
- Offer search once a list is longer than one screen, and filters only for values people really filter by.
- Show the number of results whenever a filter is active.
- Put row actions at the end of the row and keep them visible. Hover does not exist on a phone.

## Dialogs

- Use one for a short, focused task or a decision that blocks the work. Anything with more than about five fields gets a page.
- Escape and Cancel both close it. Focus returns to the button that opened it.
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
