// The three full sample screens. A real product talks to its server here; this one keeps everything in the page.
const TODAY = "2026-12-23";
const icon = (name) => `<svg aria-hidden="true"><use href="#icon-${name}"/></svg>`;
const day = (date) => new Date(`${date}T00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

for (const one of document.querySelectorAll("[data-say]")) one.addEventListener("click", () => notify(one.dataset.say, { tone: "ok" }));

// Loans: the list is the truth, so the panel and the summary are always read from its rows
const loans = document.querySelector("#loans");
if (loans) {
  const body = loans.querySelector("tbody"), summary = document.querySelector("#summary"), lend = document.querySelector("#lend");
  const rowOf = (key) => body.querySelector(`[data-id="${key}"]`);
  const read = (row) => { const [tool, status, who, due, branch] = [...row.cells].map((cell) => cell.textContent.trim()); return { tool, who, due, branch, status, date: row.querySelector("time").dateTime }; };
  const low = (tool) => tool[0].toLowerCase() + tool.slice(1);

  function sum() {
    const rows = [...body.rows], late = rows.filter((row) => row.querySelector(".status.danger"));
    const out = `${rows.length === 1 ? "1 tool is" : `${rows.length || "No"} tools are`} out. `;
    if (!late.length) { summary.textContent = `${out}${rows.length ? "None is late." : ""}`; return; }
    const mark = document.createElement("mark"), { tool, status } = read(late[0]);
    mark.className = "mark";
    mark.textContent = late.length === 1 ? `The ${low(tool)} is ${status}` : `${late.length} are late`;
    summary.replaceChildren(out, mark, ".");
  }

  loans.fill = (key, panel) => {
    const row = rowOf(key), { tool, who, due, branch, status } = read(row), tone = row.querySelector(".status").className;
    panel.querySelector("h2").textContent = tool;
    const facts = document.createElement("dl"), actions = document.createElement("div");
    facts.className = "record";
    for (const [term, words] of [["Borrower", who], ["Due", due], ["Branch", branch], ["Loan", key]]) { const line = document.createElement("div"); line.innerHTML = "<dt></dt><dd></dd>"; line.firstChild.textContent = term; line.lastChild.textContent = words; facts.append(line); }
    const state = document.createElement("p"), said = document.createElement("span");
    said.className = tone;
    said.textContent = status;
    state.append(said);
    actions.className = "actions";
    actions.innerHTML = `<button class="button" type="button" data-return>Record return</button><button class="button secondary" type="button" data-extend>Extend 7 days</button>${key === "418" ? '<a class="button light" href="screen-record.html">Open the tool</a>' : ""}`;
    actions.querySelector("[data-return]").addEventListener("click", () => giveBack(row));
    actions.querySelector("[data-extend]").addEventListener("click", () => extend(row, key));
    panel.querySelector(".beside-body").replaceChildren(state, facts, actions);
  };

  function giveBack(row) {
    const { tool } = read(row), next = row.nextElementSibling;
    loans.close();
    row.remove();
    sum();
    notify(`Return recorded for the ${low(tool)}.`, { tone: "ok", action: "Undo", onAction: () => { body.insertBefore(row, next?.isConnected ? next : null); sum(); } });
  }
  function extend(row, key) {
    const { tool, date } = read(row), was = row.innerHTML, from = date < TODAY ? TODAY : date;
    const to = new Date(`${from}T12:00`);
    to.setDate(to.getDate() + 7);
    const next = `${to.getFullYear()}-${String(to.getMonth() + 1).padStart(2, "0")}-${String(to.getDate()).padStart(2, "0")}`;
    due(row, next);
    loans.show(key);
    sum();
    notify(`The ${low(tool)} is now due on ${day(next)}.`, { tone: "ok", action: "Undo", onAction: () => { row.innerHTML = was; loans.close(); sum(); } });
  }
  function due(row, date) {
    const cell = row.cells[3], state = row.cells[1];
    cell.dataset.value = date;
    cell.innerHTML = `<time datetime="${date}">${day(date)}</time>`;
    delete state.dataset.group;
    state.innerHTML = '<span class="status info">On loan</span>';
  }

  let count = 439;
  lend.addEventListener("close", () => {
    const form = lend.querySelector("form");
    if (lend.returnValue === "lend") {
      const [who, tool, date] = ["who", "tool", "due"].map((name) => form.querySelector(`#lend-${name}`).value.trim()), row = document.createElement("tr"), key = String((count += 3));
      row.dataset.id = key;
      row.innerHTML = '<th scope="row"><button class="open-row" type="button"></button></th><td></td><td class="in-panel"></td><td></td><td class="in-panel">Bangsar</td>';
      row.querySelector("button").dataset.key = key;
      row.querySelector("button").textContent = tool;
      row.cells[2].textContent = who;
      due(row, date);
      body.append(row);
      sum();
      notify(`${tool} lent to ${who} until ${day(date)}.`, { tone: "ok" });
    }
    lend.returnValue = "";
    form.reset();
  });
}

// One tool: what people change is saved after a moment
const back = document.querySelector("#return");
if (back) {
  const now = () => new Date().toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  const thread = document.querySelector(".thread"), state = document.querySelector("#state");
  let id = 100;
  document.querySelector("#details").addEventListener("inplace", ({ detail }) => setTimeout(() => detail.saved(), 700));
  document.querySelector(".shots").addEventListener("mark", ({ detail }) => setTimeout(() => detail.saved(), 700));
  for (const type of ["comment", "edit"]) thread.addEventListener(type, ({ detail }) => setTimeout(() => detail.saved(now(), detail.item.dataset.id ?? String(++id)), 700));
  back.addEventListener("click", () => {
    back.disabled = true;
    state.className = "status ok tag";
    state.textContent = "Available";
    thread.add({ name: "Mei Tan", event: "recorded the return.", time: now(), tone: "ok" });
    notify("Return recorded for the belt sander.", { tone: "ok" });
  });
}

// The public site: a job in, a tool and a branch out
const find = document.querySelector("#find");
find?.addEventListener("submit", (event) => {
  event.preventDefault();
  const words = find.querySelector("input").value.trim(), found = find.querySelector(".found");
  const [, tool, where] = [[/shelf|hang|drill|hole|curtain/i, "cordless drill", "Cheras"], [/sand|paint|floor|furniture/i, "orbital sander", "Bangsar"], [/tile|bath|kitchen/i, "tile cutter", "Cheras"], [/clean|wash|drive|car/i, "pressure washer", "Ampang"], [/grass|lawn|garden/i, "lawn mower", "Ampang"], [/cut|saw|wood/i, "circular saw", "Ampang"]].find(([match]) => match.test(words)) ?? [];
  found.hidden = false;
  found.textContent = !words ? "Tell us the job first, such as: hang a shelf." : tool ? `You need a ${tool}. There is one in ${where} today.` : "Not sure yet. Ask at any branch and we will find the right tool.";
});
