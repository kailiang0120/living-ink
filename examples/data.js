// Page numbers: 120 loans, five on each page
{
  const tools = ["Belt sander", "Cordless drill", "Heat gun", "Jigsaw", "Tile cutter", "Circular saw", "Angle grinder"];
  const people = ["Farid Hassan", "Mei Ling Tan", "Arjun Nair", "Siti Aminah", "Daniel Wong", "Grace Lim", "Priya Raman", "Hafiz Omar"];
  document.querySelector("#loan-table tbody").innerHTML = Array.from({ length: 120 }, (_, n) => `<tr><th scope="row">${1120 - n}</th><td>${tools[(n * 3) % 7]}</td><td>${people[(n * 5) % 8]}</td></tr>`).join("");
}

// The fund: each gift is a drop of ink
let raised = 11820;
document.querySelector("#add-gift").addEventListener("click", (event) => {
  raised = Math.min(20000, raised + 500);
  const fund = document.querySelector("#fund");
  rollTo(fund.querySelector(".figure"), `RM ${raised.toLocaleString("en-US")}`);
  fillTo(fund, `${raised}/20000`);
  fund.querySelector(".change span").innerHTML = raised < 20000 ? `<strong>RM ${(20000 - raised).toLocaleString("en-US")} to go</strong> to reach RM 20,000` : "<strong>Goal reached</strong>";
  event.currentTarget.disabled = raised === 20000;
});

for (const button of document.querySelectorAll("[data-print]")) {
  button.addEventListener("click", () => {
    const count = button.closest(".table-wrap").querySelectorAll("tr[data-picked]").length;
    notify(`${count} ${count === 1 ? "label" : "labels"} sent to the printer.`, { tone: "ok" });
  });
}

// The heatmap's strokes and ring show the same year as its drops
const loansEachDay = JSON.parse(document.querySelector("#activity .heat:not([data-form]) script").textContent);
document.querySelectorAll("#activity :is([data-form=strokes], [data-form=ring])").forEach((heat) => heat.show(loansEachDay));

// The long table: ten thousand loans, made here. The same every time
{
  const tools = ["Belt sander", "Cordless drill", "Heat gun", "Jigsaw", "Tile cutter", "Circular saw", "Angle grinder", "Pressure washer", "Extension ladder, 6 m", "Orbital sander", "Spirit level", "Lawn mower"];
  const first = ["Farid", "Mei Ling", "Arjun", "Siti", "Daniel", "Grace", "Priya", "Hafiz", "Wei Jie", "Nurul", "Kavitha"], second = ["Hassan", "Tan", "Nair", "Aminah", "Wong", "Lim", "Raman", "Omar", "Ismail", "Chong", "Lee", "Yusof", "Pillai"];
  const table = document.querySelector("#every-loan"), wrap = table.closest(".table-wrap"), start = Date.UTC(2027, 0, 5), tones = { Returned: "ok", "On loan": "info", Overdue: "danger" };
  let loans;
  // Made in a quiet moment after loading, so nothing above it waits
  wrap.style.height = "22rem";
  (window.requestIdleCallback ?? ((job) => setTimeout(job, 300)))(() => { fill(); wrap.style.height = ""; });
  function fill() {
    const rows = Array.from({ length: 10000 }, (_, n) => {
      const days = Math.floor(n / 9), status = days < 14 ? "On loan" : days < 40 && n % 11 === 3 ? "Overdue" : "Returned";
      return { id: 20000 - n, tool: tools[(n * 7 + (n >> 4)) % 12], who: `${first[(n * 5 + (n >> 3)) % 11]} ${second[(n * 3 + (n >> 5)) % 13]}`, due: new Date(start - days * 864e5).toISOString().slice(0, 10), status, fee: status === "Overdue" ? (days - 13) * 2 : 0 };
    });
    const day = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
    loans = inkRows(table, {
      rows,
      cells: {
        status: ({ status }) => Object.assign(document.createElement("span"), { className: `status ${tones[status]}`, textContent: status }),
        due: ({ due }) => day.format(new Date(due)),
        fee: ({ fee }) => (fee ? `RM ${fee.toFixed(2)}` : "None"),
      },
    });
  }
  document.querySelector("#long-remind").addEventListener("click", () => {
    const many = loans.picked().length;
    notify(`${many.toLocaleString("en-US")} ${many === 1 ? "reminder" : "reminders"} sent.`, { tone: "ok" });
  });
}

// How neat a ticked row, a mark and a link are drawn
document.querySelector("#tidy").addEventListener("input", ({ target }) => document.documentElement.style.setProperty("--tidy", target.value));

// Sortable list: saved after a moment, and the heat gun fails the first time
for (const list of document.querySelectorAll(".order[data-sample]")) {
  let failed = false;
  list.addEventListener("move", ({ detail }) => setTimeout(() => {
    if (detail.id === "3" && !failed) { failed = true; return detail.failed(); }
    detail.saved();
  }, 900));
}

// Rules: how many of these loans fit
{
  const tools = ["Belt sander", "Cordless drill", "Heat gun", "Jigsaw", "Tile cutter"], box = document.querySelector("#loan-rules"), said = document.querySelector("#loan-fits");
  const loans = Array.from({ length: 48 }, (_, n) => { const status = n % 5 === 0 ? "Late" : n % 3 ? "On loan" : "Returned"; return { status, fee: status === "Late" ? 4 + (n % 9) * 2 : 0, due: new Date(Date.UTC(2026, 11, 28 - (n % 30))).toISOString().slice(0, 10), branch: ["Cheras", "Ampang", "Ipoh"][n % 3], tool: tools[(n * 3) % 5], note: n % 4 ? "" : "Asked for a week more" }; });
  const show = (value) => { said.textContent = `${loans.filter((loan) => matchRules(value, loan)).length} of ${loans.length} loans fit.`; };
  box.addEventListener("rules", ({ detail }) => show(detail.value));
  addEventListener("DOMContentLoaded", () => show(box.value));
}
