// Sample data and behaviour. "days" counts from today: negative is late.
const loans = [
  { tool: "Belt sander", person: "Farah Idris", days: -6 },
  { tool: "Extension ladder, 6 m", person: "Tomasz Wieczorek", days: -1 },
  { tool: "Cordless drill", person: "Mei Ling Goh", days: 0 },
  { tool: "Tile cutter", person: "Priya Raman", days: 0 },
  { tool: "Pressure washer with patio attachment", person: "Oluwaseun Adebayo-Richardson", days: 9 },
];
const $ = (id) => document.getElementById(id);
const table = $("loans");
const body = table.tBodies[0];
const plural = (n, one, many = one + "s") => `${n} ${n === 1 ? one : many}`;

function dueDate(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

function status({ days }) {
  if (days < 0) return ["danger", `${plural(-days, "day")} late`];
  if (days === 0) return ["warn", "Due today"];
  return ["", `${plural(days, "day")} left`];
}

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

// The sentence at the top marks one thing: the latest loan.
function renderSummary() {
  const summary = $("summary");
  const worst = loans.filter((loan) => loan.days < 0).sort((a, b) => a.days - b.days)[0];
  summary.replaceChildren(`${plural(loans.length, "tool")} out. `);
  if (worst) summary.append(element("mark", "mark", `${worst.tool} is ${plural(-worst.days, "day")} late.`));
  else summary.append("Nothing is late.");
}

// One row, made once. Search, filters, counts and empty states all come from tables.js
function rowFor(loan) {
  const row = element("tr");
  const tool = element("th", "", loan.tool);
  tool.scope = "row";
  const person = element("td", "", loan.person);
  const [tone, label] = status(loan);
  const state = element("td");
  state.append(element("span", `status ${tone}`, label));
  state.dataset.group = loan.days < 0 ? "Overdue" : label; // what the filter looks for
  const due = element("td", "num", dueDate(loan.days));
  const action = element("td", "num");
  const button = element("button", "button light", "Record return");
  button.type = "button";
  button.append(element("span", "visually-hidden", `, ${loan.tool}`));
  button.addEventListener("click", () => recordReturn(loan));
  action.append(button);
  person.dataset.label = "Borrower";
  state.dataset.label = "Status";
  due.dataset.label = "Due";
  row.append(tool, person, state, due, action);
  return row;
}

// The most urgent loan comes first
function add(loan) {
  loan.row ??= rowFor(loan);
  loans.push(loan);
  loans.sort((a, b) => a.days - b.days);
  body.insertBefore(loan.row, loans[loans.indexOf(loan) + 1]?.row ?? null);
  renderSummary();
}
function remove(loan) {
  const next = [...body.rows].filter((row) => !row.hidden && row !== loan.row).find((row) => loan.row.compareDocumentPosition(row) & Node.DOCUMENT_POSITION_FOLLOWING);
  loans.splice(loans.indexOf(loan), 1);
  loan.row.remove();
  renderSummary();
  // The button that was pressed is gone, so move to the next one; the search field would open a phone's keyboard
  ((next ?? body.querySelector("tr:not([hidden])"))?.querySelector("button") ?? document.querySelector(".page-header [data-dialog]")).focus();
}

function recordReturn(loan) {
  remove(loan);
  notify(`Return recorded for ${loan.tool}.`, { tone: "ok", action: "Undo", onAction: () => { add(loan); loan.row.querySelector("button").focus(); } });
}

// fields.js has checked the form before this runs
$("lend-form").addEventListener("submit", (event) => {
  const loan = { tool: $("tool").value.trim(), person: $("person").value.trim(), days: 14 };
  event.target.reset();
  // The filter stays as it was. If it hides the new loan, say so and offer to show it
  table.addEventListener("rowsadd", ({ detail }) => {
    const words = `${loan.tool} lent to ${loan.person} until ${dueDate(14)}.`;
    if (!detail.hidden.length) return notify(words, { tone: "ok" });
    notify(`${words} Your filter hides it.`, { tone: "ok", action: "Show all", onAction: () => document.querySelector("[data-clear-filters]").click() });
  }, { once: true });
  add(loan);
});

for (const loan of loans.splice(0)) add(loan);
