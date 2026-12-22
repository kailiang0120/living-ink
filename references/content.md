# Content

How the interface speaks: like a competent colleague. Brief, specific, never cute about a problem.

## Rules

- Sentence case everywhere, including buttons and headings.
- Use the words the reader uses. "Loan", not "transaction record".
- Same thing, same word. If the button says "Record return", the message says "Return recorded".
- Buttons start with a verb and make sense out of context.
- Address the reader as "you". Avoid "please", "successfully" and exclamation marks.

## Messages

| Kind | Pattern | Example |
|---|---|---|
| Error | What happened + how to fix it | "That date is in the past. Choose today or later." |
| Failure | What happened + what is safe + next step | "We couldn't save the loan. Your entries are still here. Try again." |
| Done | What is now true | "Return recorded for the belt sander." |
| Empty | What goes here + first step | "No loans yet. Lend a tool to start the list." |
| Confirm | Question naming the item + consequence | "Delete the belt sander? Its loan history goes too." |

Avoid "Something went wrong", "Invalid input" and "Oops".

## Numbers and dates

- Dates: `9 Dec 2026`. Never `09/12/26`, which means two different days. In code: `date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })`. September comes out as "Sept", which is fine.
- Times: 24-hour, `14:30`.
- Recent times can be relative ("2 days late"). Keep the exact date nearby.
- Separate thousands: `12,480`. Put the unit next to the number.
- Money: currency code, space, two decimals: `RM 1,250.00`.
- A missing value is "Not set" or "None", not a blank or a dash.
