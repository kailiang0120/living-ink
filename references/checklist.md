# Review checklist

Go through this before calling a screen done. When reviewing someone else's work, report the failures in this order, each with the fix.

## Purpose
- [ ] I can say who this is for and what they came to do.
- [ ] There is one primary action, and it does that job.
- [ ] What needs attention is the first thing seen, and it is the only thing marked.

## Behaviour
- [ ] Empty, loading, error and extreme states exist.
- [ ] Every action gives an answer. Work of over 10 seconds goes on without the page.
- [ ] An action someone may not use is left out, or says why.
- [ ] AI words are named as AI, show their sources and wait for a person.
- [ ] Nothing typed can be lost, and people can see what is not saved yet.
- [ ] Destructive actions can be undone or are confirmed by name.

## Opening, folding and moving
Press each thing, press it again while it moves, then press its neighbour. The reasons are in `UX.md`.
- [ ] Everything that opens grows out of what was pressed, and goes back into it when it closes.
- [ ] Pressed again half way, it turns round from where it is.
- [ ] When a group folds, no highlight, line or tip stays behind or floats over what is below. Checked in single frames.
- [ ] What changes shape shrinks or grows into its new form. Nothing is swapped for something else in one frame.
- [ ] Nothing jumps by a few pixels at the start or the end.
- [ ] Picking a far place moves the marker straight to it.
- [ ] On a phone, nothing people need to read while dragging is under the finger.
- [ ] A closed group that holds the current place is marked.
- [ ] Items step in under their group, and a collapsed sidebar shows one named icon for each group.
- [ ] A bar for work of unknown length moves to and fro, and says what has been found so far.

## Access
- [ ] The main task works by keyboard, with visible focus.
- [ ] Every input has a label, and errors are linked to their field.
- [ ] No meaning depends on colour alone.

## Look
- [ ] Every colour, size and space comes from a token.
- [ ] Colour appears only on the mark, on ink in use and on one big ink, plus the four status colours, and those only for status.
- [ ] Light and dark both checked.
- [ ] At rest the page uses almost no processor: whatever moves by itself stops when it is out of sight
- [ ] 375px, 768px and 1280px checked, with no sideways page scroll, no zoom when a field is tapped, and nothing missing on the phone.
- [ ] Components in the same row have the same height, and their buttons line up.
- [ ] `scripts/layout.js`, run in the page at 375 and 1280 wide with its tabs and panels open, returns an empty list.
- [ ] A button or icon beside one line of words is centred on it. Beside more lines, it is level with the first.
- [ ] Joined things touch: tabs and their panel, joined buttons, a field and what is inside it. No box stands in a box in a box.
- [ ] In a bento grid, titles, controls and buttons share the same lines, nothing is centred, and no tile is left alone in a row.
- [ ] Icons look as big as the words beside them, use only the sizes in `design.md`, and are the same size along a row, a list or a toolbar, also when its rows come from different parts.
- [ ] No part of a moving icon cuts through another part, at any moment.
- [ ] Every icon moves, and nothing shows a focus ring or a default browser control.
- [ ] Every corner uses `--radius`.
- [ ] The logo, the tab icon and the name are the product's own. The Living Ink ones appear nowhere, also not in the footer.
- [ ] Nothing from the "What we avoid" list in `taste.md`.
- [ ] It passes the squint, remove and swap tests.

## Words
- [ ] Buttons say what happens.
- [ ] Errors say how to fix the problem.
- [ ] Dates and numbers follow `content.md`.

## Living ink

- [ ] Every piece of ink marks, measures or answers something
- [ ] Ink is still whenever the person is, unless something is loading
- [ ] There is at most one big ink moment on the screen, and none on a work screen
- [ ] Only one thing moves by itself at a time
