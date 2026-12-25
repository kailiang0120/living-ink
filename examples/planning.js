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

// Booking a time, worked out from weekly hours and what is booked. The clock of this sample stands still, so it looks the same every day
{
  const box = document.querySelector("#slots-visit"), said = document.querySelector("#slots-said"), wait = (ms) => new Promise((done) => setTimeout(done, ms));
  const hours = { mon: [{ from: "09:00", to: "12:30" }, { from: "13:30", to: "18:00" }], tue: [{ from: "09:00", to: "18:00" }], wed: [{ from: "09:00", to: "18:00" }], thu: [{ from: "09:00", to: "18:00" }], fri: [{ from: "14:00", to: "22:00" }], sat: [{ from: "18:00", to: "02:00" }] };
  const except = { "2026-12-31": [{ from: "09:00", to: "12:00" }], "2027-01-01": [] }, at = (from, to) => ({ from: `${from}+08:00`, to: `${to}+08:00` });
  const busy = [at("2026-12-28T09:00", "2026-12-28T18:00"), at("2026-12-29T09:00", "2026-12-29T10:00"), at("2026-12-29T12:00", "2026-12-29T13:30"), at("2026-12-29T16:00", "2026-12-29T18:00"), at("2026-12-30T10:00", "2026-12-30T15:00"), at("2027-01-02T21:00", "2027-01-02T23:00")];
  let fails = false, full = false, stuck = false, lost = false, id = 700;
  const start = () => inkSlots(box, {
    zone: "Kuala Lumpur time", from: "2026-12-28", to: "2027-02-28", lengths: [30, 60, 120], length: 60, notice: 120, now: () => Date.parse("2026-12-28T08:10+08:00"),
    load: async ({ from, to, length, instead }) => {
      const breaks = fails;
      fails = false;
      await wait(500);
      if (breaks) throw new Error("offline");
      const slots = openSlots({ hours, except, busy: full && from < "2027-01-04" ? [at("2026-12-28T00:00", "2027-01-04T00:00")] : busy.filter((one) => !instead || one.id !== instead.id), from, to, length, step: 30, offset: "+08:00" });
      return { slots, days: { "2027-01-01": "closed for New Year", "2027-01-03": "closed on Sundays", "2027-01-10": "closed on Sundays" } };
    },
  });
  box.addEventListener("book", async ({ detail }) => {
    const { start: from, end: to } = detail.slot, clock = from.slice(11, 16);
    said.textContent = "";
    await wait(1100);
    if (clock === "11:00" && !lost) { lost = true; busy.push({ from, to }); return detail.taken(); }
    if (clock === "14:00" && !stuck) { stuck = true; return detail.failed(); }
    if (detail.instead) busy.splice(busy.findIndex((one) => one.id === detail.instead.id), 1);
    busy.push({ id: ++id, from, to });
    detail.saved({ id });
    said.textContent = `Your server gets ${from} for ${detail.length} minutes, and a key that is the same when it is tried again.`;
  });
  box.addEventListener("cancel", async ({ detail }) => { await wait(900); busy.splice(busy.findIndex((one) => one.id === detail.booked.id), 1); detail.saved(); });
  let visit = start();
  const act = { again: () => { full = stuck = lost = false; said.textContent = ""; visit = start(); }, fails: () => { fails = true; visit = start(); }, full: () => { full = true; visit = start(); } };
  for (const button of document.querySelectorAll("[data-slots]")) button.addEventListener("click", () => act[button.dataset.slots]());
}
