// Pretends to be the server for the sign-in samples, and works the buttons on the error samples
for (const box of document.querySelectorAll(".sign-in[data-sample]")) {
  box.addEventListener("signin", (event) => {
    const input = box.querySelector("[data-signs]"), wrong = box.querySelector(".input-wrap input").value === "wrong";
    setTimeout(() => {
      if (wrong) return box.refuse("That password does not match. Check it and try again.");
      // Letters only, since this goes into the page
      const name = input.value.split("@")[0].split(/[.\d_-]/)[0].replace(/[^\p{L}]/gu, "").slice(0, 16), level = box.querySelector("h1") ? "h1" : "h4";
      box.accept(`<${level}>Welcome back${name ? `, ${name[0].toUpperCase()}${name.slice(1)}` : ""}</${level}><p class="quiet">Two tools are due back today.</p><p><a class="button" href="data.html#table-filter">Go to loans</a></p>`);
    }, 1100);
  });
}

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
  const visits = [{ name: "Farid Hassan", text: "The new one arrives on Thursday." }, { name: "Priya Raman", photo: "pictures/portrait.svg", text: "Thank you, Farid.", parent: "2" }, { name: "Farid Hassan", event: "put the new sander on the shelf.", tone: "ok" }];
  let turn = 0;
  document.querySelector("[data-visitor]").addEventListener("click", () => box.add({ ...visits[turn++ % visits.length], time: now() }));
}

// Bubble chat: simulated teammate reply with typing indicator
const bubbles = document.querySelector("#desk-bubbles");
if (bubbles) {
  const replies = [
    "Yes, fitted the new guard and tested it for ten minutes.",
    "I left two 80-grit belts in the case as well.",
    "Let me know if Farah picks it up before noon.",
  ];
  let idx = 0;
  bubbles.addEventListener("send", ({ detail }) => {
    bubbles.typing(true, { initials: "FH", name: "Farid" });
    setTimeout(() => detail.reply(replies[idx++ % replies.length], { name: "Farid", initials: "FH" }), 900);
  });
}
