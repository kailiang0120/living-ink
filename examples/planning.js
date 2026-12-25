// Month calendar: saved after a moment, and "offline" fails the first time
for (const box of document.querySelectorAll(".month[data-sample]")) {
  let failed = false, id = 200;
  box.addEventListener("book", ({ detail }) => setTimeout(() => {
    if (/offline/i.test(detail.title) && !failed) { failed = true; return detail.failed(); }
    failed = false;
    detail.saved(++id);
  }, 1000));
  // Moving the year-end check fails the first time
  let stuck = false;
  box.addEventListener("move", ({ detail }) => setTimeout(() => {
    if (detail.id === "11" && !stuck) { stuck = true; return detail.failed("Priya is away that week."); }
    detail.saved();
  }, 900));
}

// Board: saved after a moment, and the jigsaw fails the first time
for (const box of document.querySelectorAll(".board[data-sample]")) {
  let failed = false;
  box.addEventListener("move", ({ detail }) => setTimeout(() => {
    if (detail.id === "3" && !failed) { failed = true; return detail.failed(); }
    detail.saved();
  }, 900));
}

// Timeline: saved after a moment, and training the volunteers fails the first time
for (const box of document.querySelectorAll(".timeline[data-sample]")) {
  let failed = false;
  box.addEventListener("plan", ({ detail }) => setTimeout(() => {
    if (detail.id === "6" && !failed) { failed = true; return detail.failed(); }
    detail.saved();
  }, 900));
}

// Week: saved after a moment. "offline" and the call with Ampang fail the first time
for (const box of document.querySelectorAll(".week[data-sample]")) {
  let failed = false, stuck = false, id = 300;
  box.addEventListener("book", ({ detail }) => setTimeout(() => {
    if (/offline/i.test(detail.title) && !failed) { failed = true; return detail.failed(); }
    failed = false;
    detail.saved(++id);
  }, 1000));
  box.addEventListener("move", ({ detail }) => setTimeout(() => {
    if (detail.id === "5" && !stuck) { stuck = true; return detail.failed("Ampang is closed then."); }
    detail.saved();
  }, 900));
}

// Weekly hours: the form says what your server would get
document.querySelector("#hours-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const open = Object.values(event.target.opening.hours).filter((day) => day.length).length;
  notify(`Saved in this sample. Open on ${open} ${open === 1 ? "day" : "days"}.`, { tone: "ok" });
});
