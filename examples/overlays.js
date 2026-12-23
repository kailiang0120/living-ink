// Side panel: the record for each row
const loans = {
  418: ["Belt sander", "Overdue by 6 days.", { Borrower: "Farid Hassan", Lent: "2 Dec 2026", Due: "16 Dec 2026", Branch: "Ampang", "Late fee": "RM 12.00" }],
  421: ["Cordless drill", "Due back today.", { Borrower: "Mei Ling Tan", Lent: "8 Dec 2026", Due: "22 Dec 2026", Branch: "Bangsar" }],
  424: ["Extension ladder, 6 m", "Due back today.", { Borrower: "Arjun Nair", Lent: "8 Dec 2026", Due: "22 Dec 2026", Branch: "Cheras", Deposit: "RM 50.00" }],
  427: ["Heat gun", "Due in 3 days.", { Borrower: "Siti Aminah", Lent: "11 Dec 2026", Due: "25 Dec 2026", Branch: "Ampang" }],
  430: ["Jigsaw", "Due in 5 days.", { Borrower: "Daniel Wong", Lent: "13 Dec 2026", Due: "27 Dec 2026", Branch: "Bangsar" }],
  433: ["Tile cutter", "Due in 9 days.", { Borrower: "Grace Lim", Lent: "17 Dec 2026", Due: "31 Dec 2026", Branch: "Cheras", Deposit: "RM 50.00" }],
};
document.querySelector("#loans-beside").fill = (key, panel) => {
  const [name, state, facts] = loans[key];
  panel.querySelector("h4").textContent = name;
  panel.querySelector(".beside-body").innerHTML = `<p>${state}</p><dl class="record">${Object.entries(facts).map(([term, value]) => `<div><dt>${term}</dt><dd>${value}</dd></div>`).join("")}</dl><div class="actions"><button class="button" type="button">Record return</button><button class="button secondary" type="button">Extend</button></div>`;
};

// Photo viewer: a mark is saved after a moment, and "offline" fails the first time
for (const box of document.querySelectorAll(".shots[data-sample]")) {
  let failed = false;
  box.addEventListener("mark", ({ detail }) => setTimeout(() => {
    if (/offline/i.test(detail.note) && !failed) { failed = true; return detail.failed(); }
    detail.saved();
  }, 900));
}

// Hover card: two that are fetched. The ladder fails the first time
{
  const cards = {
    priya: '<div class="person"><span class="avatar" aria-hidden="true">PR</span><div><strong>Priya Raman</strong><span>Member since Jan 2025</span></div></div><dl class="record"><div><dt>Has now</dt><dd>1 tool</dd></div><div><dt>Always on time</dt><dd>12 of 12 loans</dd></div></dl>',
    ladder: '<strong>Extension ladder, 6 m</strong><dl class="record"><div><dt>Status</dt><dd><span class="status warn">Due today</span></dd></div><div><dt>Kept at</dt><dd>Ampang, wall rack</dd></div></dl>',
  };
  let failed = false;
  for (const link of document.querySelectorAll("[data-peek][data-sample]")) link.addEventListener("peek", ({ detail }) => setTimeout(() => {
    if (link.dataset.sample === "ladder" && !failed) { failed = true; return detail.failed("The ladder's card did not load. Open the link to see it."); }
    detail.fill(cards[link.dataset.sample]);
  }, 900));
}

// Right-click menu: one menu for every row, which says what it is about
for (const menu of document.querySelectorAll("#menu-loan, #menu-file")) menu.addEventListener("click", (event) => {
  const item = event.target.closest("[data-does]");
  if (item) notify(`${item.dataset.does}${menu.about.dataset.name}.`, { tone: "ok" });
});
