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
