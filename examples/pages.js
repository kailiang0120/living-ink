// Pretends to be the server for the sign-in samples, and works the buttons on the error samples
for (const box of document.querySelectorAll(".sign-in[data-sample]")) {
  box.addEventListener("signin", (event) => {
    const input = box.querySelector("[data-signs]"), wrong = box.querySelector(".input-wrap input").value === "wrong";
    setTimeout(() => {
      if (wrong) return box.refuse("That password does not match. Check it and try again.");
      // Letters only, since this goes into the page
      const name = input.value.split("@")[0].split(/[.\d_-]/)[0].replace(/[^\p{L}]/gu, "").slice(0, 16), level = box.querySelector("h1") ? "h1" : "h4";
      box.accept(`<${level}>Welcome back${name ? `, ${name[0].toUpperCase()}${name.slice(1)}` : ""}</${level}><p class="quiet">Two tools are due back today.</p><p><a class="button" href="index.html#table-filter">Go to loans</a></p>`);
    }, 1100);
  });
}
document.querySelector("[data-mend]")?.addEventListener("click", (event) => { const box = event.target.closest(".lost"); box.mend(); setTimeout(() => box.again(), 3200); });
document.querySelector("[data-pull]")?.addEventListener("click", (event) => {
  const button = event.target.closest("button"), out = button.textContent !== "Pull the plug";
  button.closest(".lost").show(!out);
  button.textContent = out ? "Pull the plug" : "Plug it back in";
});

// Approval: the server says yes after a moment
for (const box of document.querySelectorAll(".approval[data-sample]")) {
  const done = (time, title, words) => setTimeout(() => {
    if (!time) box.querySelector("[data-here]").dataset.state = "Sent back";
    box.finish(time, `<h4>${title}</h4><p class="quiet">${words}</p><div class="actions"><button class="button light" type="button" data-start-over>Start over</button></div>`);
    box.querySelector("[data-start-over]").addEventListener("click", () => { location.hash = "approval"; location.reload(); });
  }, 900);
  const today = () => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(new Date());
  box.addEventListener("approve", () => done(today(), "Approved", "Priya can order the sander now."));
  box.addEventListener("sendback", () => done(null, "Sent back", "Priya will see your reason and can ask again."));
}

// Comments: the server saves after a moment, and fails for the word "offline" the first time
for (const box of document.querySelectorAll(".thread[data-sample]")) {
  const now = () => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(new Date());
  let failed = false, id = 100;
  const save = ({ detail }) => setTimeout(() => {
    if (/offline/i.test(detail.text) && !failed) { failed = true; return detail.failed(); }
    failed = false;
    detail.saved(now(), detail.item.dataset.id ?? String(++id));
  }, 1200);
  box.addEventListener("comment", save);
  box.addEventListener("edit", save);
  const visits = [{ name: "Farid Hassan", text: "The new one arrives on Thursday." }, { name: "Priya Raman", photo: "portrait.svg", text: "Thank you, Farid.", parent: "2" }, { name: "Farid Hassan", event: "put the new sander on the shelf.", tone: "ok" }];
  let turn = 0;
  document.querySelector("[data-visitor]").addEventListener("click", () => box.add({ ...visits[turn++ % visits.length], time: now() }));
}

// Edit in place: saved after a moment, and "offline" fails the first time
let missed = false;
document.querySelector("[data-inplace-sample]")?.addEventListener("inplace", ({ detail }) => setTimeout(() => {
  if (/offline/i.test(detail.value) && !missed) { missed = true; return detail.failed(); }
  missed = false;
  detail.saved();
}, 900));

// Month calendar: saved after a moment, and "offline" fails the first time
for (const box of document.querySelectorAll(".month[data-sample]")) {
  let failed = false, id = 200;
  box.addEventListener("book", ({ detail }) => setTimeout(() => {
    if (/offline/i.test(detail.title) && !failed) { failed = true; return detail.failed(); }
    failed = false;
    detail.saved(++id);
  }, 1000));
}

// Board: saved after a moment, and the jigsaw fails the first time
for (const box of document.querySelectorAll(".board[data-sample]")) {
  let failed = false;
  box.addEventListener("move", ({ detail }) => setTimeout(() => {
    if (detail.id === "3" && !failed) { failed = true; return detail.failed(); }
    detail.saved();
  }, 900));
}

// Photo viewer: a mark is saved after a moment, and "offline" fails the first time
for (const box of document.querySelectorAll(".shots[data-sample]")) {
  let failed = false;
  box.addEventListener("mark", ({ detail }) => setTimeout(() => {
    if (/offline/i.test(detail.note) && !failed) { failed = true; return detail.failed(); }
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

// One-time code: 123 456 is accepted, and anything else fails
for (const input of document.querySelectorAll("[data-code][data-sample]")) {
  input.addEventListener("code", ({ detail }) => setTimeout(() => detail.code === "123456" ? detail.saved() : detail.failed(), 1200));
}

// No access: the request is sent after a moment, and in this sample the answer comes a few seconds later
for (const box of document.querySelectorAll('.lost[data-lost="locked"][data-sample]')) {
  box.addEventListener("ask", ({ detail }) => setTimeout(() => { detail.saved(); setTimeout(() => box.open(), 4000); }, 900));
}

// First-time guide, from a button. A real product also starts it by itself, with { once: "name" }
document.querySelector("[data-guide]")?.addEventListener("click", () => window.inkGuide([
  { on: "[data-guide-two]", title: "Lend a tool", words: "Start here when someone is at the counter." },
  { on: "[data-guide-one]", title: "Find a loan", words: "Search by name, tool or number. Press the button to go on.", press: true },
  { on: "#guide-branch", title: "Your branch", words: "You only see loans from this one. Change it at any time." },
]));
