# Accessibility

The minimum for everything built with this system. The target is WCAG 2.2 AA.

## Seeing

- Text contrast is at least 4.5:1. Control edges and focus rings are at least 3:1. `node scripts/check.mjs` tests the token pairs in light and dark.
- Links have no line under them until someone points at one, so they always need the heavier weight and an arrow icon.
- Colour is never the only signal. Status has a word; an error has a message.
- The page works at 200% zoom and at 320px wide.

## Operating

- Everything works with a keyboard, in reading order.
- Include a centred `.skip-link` as the first focusable element in `<body>` pointing to `<main id="main">`, so keyboard users can bypass the navigation bar.
- Focus is always visible. We replace the ring with an inked border on fields and a thicker border on buttons, plus a clear outline that appears in Windows high-contrast mode. Never remove one without the other.
- Controls are 30px high, above the 24px minimum in WCAG 2.2 AA. On touch screens, buttons and several-choice filters take taps 6px above and below, for a 42px target. Every row of a sidebar and of a folder tree is 44px high there. Inputs and one-choice filters stay at 30px.
- On touch screens no field is smaller than 16px, because iPhones zoom in on anything less. Never block pinching with `maximum-scale` or `user-scalable`.
- Leave at least `--space-3` between stacked buttons, so their touch areas do not collide.
- Dialogs use the native `<dialog>` with `showModal()`, which traps focus and handles Escape.
- Motion respects `prefers-reduced-motion`.

## Understanding

- Use the HTML element that already does the job: `button`, `a`, `label`, `table`, `dialog`. Add ARIA only for what HTML cannot say.
- One `h1` per page, and no skipped heading levels.
- Every input has a `<label>`. Link its hint and error with `aria-describedby`, and set `aria-invalid="true"` on an error.
- Results that appear without a page load go in a `role="status"` region that is already in the page.
- Repeated buttons need distinct names: "Record return, belt sander", with the second part in `.visually-hidden`.
- Set `lang` on `<html>` and give each page its own `<title>`.

## Check by hand

Automated tools miss most problems. Before calling a screen done, unplug the mouse and complete the main task once.
