// A status that moves through its five states
const states = [["", "Reserved"], ["info", "On loan"], ["warn", "Due today"], ["danger", "Overdue"], ["ok", "Returned"]];
let state = 0;
document.querySelector("#next-status").addEventListener("click", () => {
  state = (state + 1) % states.length;
  const status = document.querySelector("#changing");
  [status.className, status.textContent] = [`status ${states[state][0]}`, states[state][1]];
});

/* Status tag: how thick the ring is, and how much rings differ */
for (const name of ["ring", "ring-loose"]) document.querySelector(`#${name}`).addEventListener("input", ({ target }) => document.documentElement.style.setProperty(`--${name}`, target.value));

/* Mark: how neat the hand is */
document.querySelector("#tidy").addEventListener("input", ({ target }) => document.documentElement.style.setProperty("--tidy", target.value));

// First-time guide, from a button. A real product also starts it by itself, with { once: "name" }
document.querySelector("[data-guide]")?.addEventListener("click", () => window.inkGuide([
  { on: "[data-guide-two]", title: "Lend a tool", words: "Start here when someone is at the counter." },
  { on: "[data-guide-one]", title: "Find a loan", words: "Search by name, tool or number. Press the button to go on.", press: true },
  { on: "#guide-branch", title: "Your branch", words: "You only see loans from this one. Change it at any time." },
]));
