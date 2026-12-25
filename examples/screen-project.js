// The project board. The list of tasks is the truth: the board, the table and the panel are drawn from it, and every change
// goes through put(). A real product saves to its server where answer() waits here.
const TODAY = "2026-12-23", OPENING = "2027-02-06";
const people = { "Mei Tan": "MT", "Farah Idris": "FI", "Arjun Nair": "AN", "Grace Lim": "GL", "陈伟明": "陈" };
const stages = { todo: "To do", doing: "Doing", check: "To check", done: "Done" };
// name, note, stage, person, due, area, steps (a + in front of a step that is done)
const tasks = [
  ["Renew the fire certificate", "The inspector found one blocked exit.", "doing", "Farah Idris", "2026-12-21", "Paperwork", ["+Clear the back exit", "Send photos to the inspector", "Book the second visit"]],
  ["Paint the shop front", "Two coats, and the shutters too.", "doing", "Arjun Nair", "2026-12-23", "Building", ["+Buy the paint", "+First coat", "Second coat"]],
  ["Move 60 tools from Bangsar", "The van holds about 25 at a time.", "doing", "陈伟明", "2027-01-08", "Tools", ["+Choose the tools", "First trip", "Second trip", "Third trip"]],
  ["Find two volunteers for Saturdays", "One of them should know power tools.", "doing", "Grace Lim", "2027-01-15", "People", []],
  ["Order shelves for the back room", "Three quotes are in. The middle one fits.", "todo", "Mei Tan", "2026-12-28", "Building", ["Measure the wall again", "Accept the quote"]],
  ["Label every tool with a number", "Carry on from 1240.", "todo", "陈伟明", "2027-01-12", "Tools", []],
  ["Agree opening hours with the landlord and the neighbours upstairs", "They asked for quiet before 09:00.", "todo", "", "2026-12-29", "Paperwork", []],
  ["Train the desk volunteers", "Lending, returns, and what to do when something is broken.", "todo", "Mei Tan", "2027-01-23", "People", ["Write the one-page guide", "Practise a return"]],
  ["Invite the first 100 members", "Start with the Ipoh waiting list.", "todo", "Grace Lim", "2027-01-20", "Publicity", []],
  ["Print the opening day poster", "", "todo", "", "", "Publicity", []],
  ["Test the smoke alarms", "One in each room, and the one on the stairs.", "check", "Farah Idris", "2026-12-24", "Building", ["+Front room", "+Back room", "+Stairs"]],
  ["Insure the new branch", "Cover starts on 1 Jan.", "check", "Mei Tan", "2026-12-30", "Paperwork", []],
  ["Sign the lease", "Two years, with a break after one.", "done", "Mei Tan", "2026-11-27", "Paperwork", []],
  ["Connect water and power", "", "done", "Farah Idris", "2026-12-04", "Building", []],
  ["Open a bank account for the branch", "", "done", "Mei Tan", "2026-12-11", "Paperwork", []],
  ["Choose the 60 tools to move", "What people in Ipoh asked for most.", "done", "陈伟明", "2026-12-18", "Tools", []],
].map(([name, note, stage, who, due, area, steps], i) => ({ id: String(i + 1), name, note, stage, who, due, area, steps: steps.map((one) => ({ words: one.replace("+", ""), done: one[0] === "+" })) }));

const $ = (part, from = document) => from.querySelector(part);
const board = $("#board"), table = $("#tasks"), list = $("#list"), work = $("#work"), view = $("#view"), dialog = $("#task"), form = $("form", dialog), tools = $(".table-tools");
const find = (id) => tasks.find((one) => one.id === id), cardOf = (id) => $(`.board-card[data-id="${id}"]`, board), rowOf = (id) => $(`tr[data-id="${id}"]`, table);
const make = (tag, className = "", text = "") => { const one = document.createElement(tag); if (className) one.className = className; one.textContent = text; return one; };
const days = (date) => Math.round((Date.parse(date) - Date.parse(TODAY)) / 864e5);
const short = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" }), full = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const answer = () => new Promise((done, fail) => setTimeout(() => (navigator.onLine ? done() : fail(new Error("offline"))), 400));

// How a task stands: its tone, its words, and the filter it belongs to
function standing({ due, stage }) {
  if (!due) return { tone: "", words: "No date", group: "Later" };
  if (stage === "done") return { tone: "", words: short.format(Date.parse(due)), group: "Done" };
  const left = days(due);
  if (left < 0) return { tone: "danger", words: left === -1 ? "1 day late" : `${-left} days late`, group: "Late" };
  return { tone: left === 0 ? "warn" : "", words: left === 0 ? "Due today" : `Due ${short.format(Date.parse(due))}`, group: left < 7 ? "This week" : "Later" };
}
function stand(task) {
  const { tone, words } = standing(task), one = make("span", tone ? `status ${tone}` : "quiet", words);
  if (task.due) one.title = full.format(Date.parse(task.due));
  return one;
}
function face(who) {
  const one = make("span", "avatar small", people[who]);
  one.setAttribute("role", "img");
  one.setAttribute("aria-label", who);
  return one;
}
const opener = (task) => { const one = make("button", "open-row", task.name); one.type = "button"; one.dataset.key = task.id; return one; };

/* ---------- Drawing ---------- */

function drawCard(task) {
  let card = cardOf(task.id);
  if (!card) {
    card = make("li", "board-card");
    card.dataset.id = task.id;
    card.innerHTML = '<strong></strong><p></p><div class="row"></div>';
    $("strong", card).append(opener(task));
  }
  $(".open-row", card).textContent = task.name;
  Object.assign($("p", card), { textContent: task.note, hidden: !task.note });
  $(".row", card).replaceChildren(stand(task), ...(task.who ? [face(task.who)] : []));
  return card;
}
function drawRow(task) {
  let row = rowOf(task.id);
  if (!row) {
    row = make("tr");
    row.dataset.id = task.id;
    row.innerHTML = '<th scope="row"></th><td></td><td class="in-panel"></td><td class="in-panel"></td><td class="in-panel"></td>';
    $("th", row).append(opener(task));
  }
  const [due, stage, who, area] = row.querySelectorAll("td:not(.select)");
  $(".open-row", row).textContent = task.name;
  row.dataset.words = task.note; // the card shows it, so a search finds it
  due.dataset.group = standing(task).group;
  due.dataset.value = `${task.stage === "done" ? "x" : ""}${task.due || "w"}`; // what is finished comes last, and before it what has no date
  due.replaceChildren(stand(task));
  stage.dataset.value = String(-Object.keys(stages).indexOf(task.stage));
  stage.textContent = stages[task.stage];
  who.textContent = task.who || "Nobody yet";
  area.textContent = task.area;
  return row;
}
function sum() {
  const open = tasks.filter((one) => one.stage !== "done"), late = open.filter((one) => standing(one).group === "Late"), line = $("#summary");
  const out = `${open.length === 1 ? "1 task is" : `${open.length || "No"} tasks are`} left, and the doors open in ${days(OPENING)} days. `;
  if (!late.length) return void (line.textContent = open.length ? `${out}Nothing is late.` : out);
  const mark = make("mark", "mark", late.length === 1 ? `“${late[0].name}” is ${standing(late[0]).words}` : `${late.length} tasks are late`);
  line.replaceChildren(out, mark, ".");
}
// One task has changed: draw it wherever it is shown
function put(task, index) {
  const card = drawCard(task), row = drawRow(task);
  if (!row.isConnected) table.tBodies[0].append(row);
  if (!card.isConnected) $(`[data-id="${task.stage}"] .board-cards`, board).append(card);
  if (card.closest(".board-column").dataset.id !== task.stage || index !== undefined) board.place(task.id, task.stage, index);
  if (shown === task.id) work.fill(task.id, $(".beside-panel"));
  sum();
}

/* ---------- The panel ---------- */

let shown = null;
work.fill = (key, panel) => {
  const task = find(key), facts = make("dl", "record"), actions = make("div", "actions");
  shown = key;
  $("h2", panel).textContent = task.name;
  for (const [term, what] of [["Stage", stages[task.stage]], ["Person", task.who || "Nobody yet"], ["Due", task.due ? full.format(Date.parse(task.due)) : "Not set"], ["Area", task.area]]) { const line = make("div"); line.append(make("dt", "", term), make("dd", "", what)); facts.append(line); }
  const { tone, words } = standing(task), parts = [];
  if (tone) { const line = make("p"); line.append(make("span", `status ${tone}`, words)); parts.push(line); }
  if (task.note) parts.push(make("p", "", task.note));
  const held = $(".beside-body", panel).contains(document.activeElement) ? document.activeElement.dataset.do : null;
  const next = make("button", "button", task.stage === "done" ? "Open again" : "Mark as done"), edit = make("button", "button secondary", "Edit"), gone = make("button", "button light", "Delete");
  for (const [one, does] of [[next, "finish"], [edit, "edit"], [gone, "delete"]]) { one.type = "button"; one.dataset.do = does; }
  next.addEventListener("click", () => finish([task], task.stage !== "done"));
  edit.addEventListener("click", () => write(task, edit));
  gone.addEventListener("click", () => remove(task));
  actions.append(next, edit, gone);
  $(".beside-body", panel).replaceChildren(...parts, facts, steps(task), actions);
  if (held) $(`[data-do="${held}"]`, panel).focus({ preventScroll: true }); // drawn again under someone's hands
};
work.addEventListener("closed", () => { shown = null; keep(); });

function steps(task) {
  const box = make("section", "field"), all = make("div", "check-list"), title = make("h3", "", "Steps"), add = make("input", "input");
  const count = () => { title.textContent = task.steps.length ? `Steps, ${task.steps.filter((one) => one.done).length} of ${task.steps.length} done` : "Steps"; };
  const line = (step) => {
    const one = make("label", "check"), tick = make("input");
    tick.type = "checkbox";
    tick.checked = step.done;
    tick.addEventListener("change", () => { step.done = tick.checked; count(); });
    one.append(tick, make("span", "", step.words));
    all.append(one);
  };
  Object.assign(add, { placeholder: "Add a step", autocomplete: "off", enterKeyHint: "done" });
  add.setAttribute("aria-label", "Add a step, then press Enter");
  add.addEventListener("keydown", (event) => {
    const words = add.value.trim();
    if (event.key !== "Enter" || event.isComposing || !words) return;
    event.preventDefault();
    task.steps.push({ words, done: false });
    line(task.steps.at(-1));
    count();
    add.value = "";
  });
  task.steps.forEach(line);
  count();
  box.append(title, all, add);
  return box;
}

/* ---------- Changing tasks ---------- */

function finish(some, done) {
  const was = some.map((one) => { const card = cardOf(one.id); return [one, one.stage, [...card.parentElement.children].indexOf(card)]; });
  for (const one of some) { one.stage = done ? "done" : "doing"; put(one); }
  notify(some.length > 1 ? `${some.length} tasks are done.` : `“${some[0].name}” is ${done ? "done" : "open again"}.`, { tone: "ok", action: "Undo", onAction: () => { for (const [one, stage, at] of was) { one.stage = stage; put(one, at); } } });
}
function remove(task) {
  const card = cardOf(task.id), column = card.parentElement, at = [...column.children].indexOf(card), place = tasks.indexOf(task);
  work.close();
  tasks.splice(place, 1);
  card.remove();
  rowOf(task.id).remove();
  sum();
  notify(`“${task.name}” was deleted.`, { tone: "ok", action: "Undo", onAction: () => { tasks.splice(place, 0, task); put(task, at); } });
}
board.addEventListener("move", async ({ detail }) => {
  const task = find(detail.id);
  task.stage = detail.to;
  put(task);
  try { await answer(); detail.saved(); } catch { detail.failed("You are offline."); task.stage = detail.card.closest(".board-column").dataset.id; put(task); }
});
$("#finish").addEventListener("click", () => {
  const some = [...table.querySelectorAll("tr[data-picked]")].map((row) => find(row.dataset.id)).filter((one) => one.stage !== "done");
  $("[data-deselect]", list).click();
  if (some.length) finish(some, true); else notify("Those tasks are done already.");
});

/* ---------- The form: one for a new task and for a change ---------- */

let writing = null; // the task being changed, or null for a new one
function write(task, from) {
  writing = task;
  fillForm(form, task ?? {}); // what is typed and not saved, the dialog asks about by itself
  $("#task-title").textContent = task ? "Change the task" : "Add a task";
  $("[value=save]", form).textContent = task ? "Save changes" : "Add task";
  openDialog(dialog, from);
}
dialog.addEventListener("close", () => {
  if (dialog.returnValue !== "save") return;
  const values = readForm(form), task = writing;
  for (const name of ["name", "note"]) values[name] = values[name].trim();
  if (task) { Object.assign(task, values); put(task); notify(`“${task.name}” is saved.`, { tone: "ok" }); return; }
  const fresh = { id: String(Math.max(0, ...tasks.map((one) => Number(one.id))) + 1), steps: [], ...values };
  tasks.push(fresh);
  added = fresh.id;
  put(fresh);
});
for (const one of document.querySelectorAll("#add-task, [data-add]")) one.addEventListener("click", () => write(null, one));
// A new task that the filters hide would look lost
let added = null;
table.addEventListener("rowsadd", ({ detail }) => {
  const task = detail.rows.length === 1 && detail.rows[0].dataset.id === added && find(added);
  if (!task) return;
  added = null;
  if (detail.hidden.length) notify(`“${task.name}” is added. Your filters hide it.`, { tone: "ok", action: "Show all", onAction: clear });
  else notify(`“${task.name}” is added.`, { tone: "ok", action: "Open it", onAction: () => work.show(task.id) });
});

/* ---------- Views, filters and the address ---------- */

const clear = () => $("[data-clear-filters]").click();
let ready = false, was = "board";
function look() {
  const as = $('[aria-pressed="true"]', view).value, none = !table.querySelector("tbody tr:not([hidden])");
  board.hidden = as !== "board";
  $("table", list).closest(".table-wrap").hidden = as !== "list" || none;
  work.hidden = none;
  if (shown && as !== was) work.show(shown, { focus: false }); // the other view marks the open task too
  if (as === "board" && as !== was) board.reveal({ smooth: false });
  was = as;
}
// The table does the searching. The board shows the same tasks
table.addEventListener("rowsfilter", ({ detail }) => {
  for (const card of board.querySelectorAll(".board-card")) card.hidden = rowOf(card.dataset.id)?.hidden ?? false;
  look();
  keep();
  if (detail.asked) board.reveal({ smooth: ready }); // on a phone the first result may be in a stage out of sight
});
view.addEventListener("click", ({ target }) => { if (target.closest("button")) { look(); keep(); } });

// What people see can be shared, and comes back after a reload
const chosen = () => ({ view: $('[aria-pressed="true"]', view).value, find: $("[data-search]", tools).value.trim(), due: $('[data-column="due"] [aria-pressed="true"]').dataset.value, who: $('[data-column="who"]').value, area: $('[data-column="area"]').value, task: shown ?? "" });
function keep() {
  if (!ready) return;
  const some = Object.entries(chosen()).filter(([name, value]) => value && value !== "board");
  history.replaceState(null, "", some.length ? `?${new URLSearchParams(some)}` : location.pathname);
}
function restore() {
  const from = new URLSearchParams(location.search), press = (group, value, by) => { for (const one of group.querySelectorAll("button")) if (by(one) === value) one.click(); };
  if (from.get("view") === "list") press(view, "list", (one) => one.value);
  if (from.get("due")) press($('[data-column="due"]'), from.get("due"), (one) => one.dataset.value);
  for (const name of ["who", "area"]) { const control = $(`[data-column="${name}"]`); if ([...control.options].some((one) => one.value === from.get(name))) { control.value = from.get(name); control.dispatchEvent(new Event("change", { bubbles: true })); } }
  if (from.get("find")) { const field = $("[data-search]", tools); field.value = from.get("find"); field.dispatchEvent(new Event("input", { bubbles: true })); }
  if (find(from.get("task"))) { work.show(from.get("task"), { focus: false }); document.activeElement.blur(); } // nobody has pressed anything yet
}

// Everything at once: built out of the page, and put in with one change
const rows = document.createDocumentFragment(), cards = Object.fromEntries(Object.keys(stages).map((stage) => [stage, document.createDocumentFragment()]));
for (const task of tasks) { rows.append(drawRow(task)); cards[task.stage].append(drawCard(task)); }
for (const [stage, some] of Object.entries(cards)) $(`[data-id="${stage}"] .board-cards`, board).append(some);
table.tBodies[0].append(rows);
sum();
const start = () => { restore(); look(); board.reveal({ smooth: false }); ready = true; keep(); }; // someone may have searched already
// After the table has taken in its rows
setTimeout(start, 100);

quickSearch({
  placeholder: "Find a task, or do something",
  empty: "Try the name of a task",
  items: [
    { name: "Add a task", group: "Actions", icon: "add", run: () => write(null, $("#add-task")) },
    { name: "Show the board", group: "Actions", icon: "board", run: () => $('[value="board"]', view).click() },
    { name: "Show the list", group: "Actions", icon: "list", run: () => $('[value="list"]', view).click() },
    { name: "Loans", group: "Pages", icon: "calendar", href: "screen-desk.html" },
  ],
  more: async () => tasks.map((task) => ({ name: task.name, group: "Tasks", icon: "checklist", detail: stages[task.stage], words: `${task.note} ${task.who}`, run: () => { if (cardOf(task.id).hidden) clear(); work.show(task.id); } })),
});
