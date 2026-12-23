// Pretends to be the server for the sign-in samples, and works the buttons on the error samples
for (const box of document.querySelectorAll(".sign-in[data-sample]")) {
  box.addEventListener("signin", (event) => {
    const input = box.querySelector("[data-signs]"), wrong = box.querySelector(".input-wrap input").value === "wrong";
    setTimeout(() => {
      if (wrong) return box.refuse("That password does not match. Check it and try again.");
      // Letters only, since this goes into the page
      const name = input.value.split("@")[0].split(/[.\d_-]/)[0].replace(/[^\p{L}]/gu, "").slice(0, 16), level = box.querySelector("h1") ? "h1" : "h4";
      box.accept(`<${level}>Welcome back${name ? `, ${name[0].toUpperCase()}${name.slice(1)}` : ""}</${level}><p class="quiet">Two tools are due back today.</p><p><a class="button" href="tables.html#table-filter">Go to loans</a></p>`);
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

// AI chat: answers from a script, sent in small pieces the way a server does
for (const box of document.querySelectorAll(".chat[data-sample]")) {
  const wait = (ms, signal) => new Promise((done, stopped) => { const timer = setTimeout(done, ms); signal.addEventListener("abort", () => { clearTimeout(timer); stopped(new Error("stopped")); }); });
  const answers = [
    [/late|overdue/i, ["Reading the loan list", "Checking today's returns"], "Three tools are late today:\n\n1. **Belt sander**, borrowed by Farah Idris, ==6 days late== [1]\n2. **Tile cutter**, borrowed by Daniel Wong, 2 days late [1]\n3. **Extension ladder**, due this morning and not back yet [1]\n\nFarah has not answered two messages, so I would call her first. The sander is booked again for Saturday [2].", { sources: [{ title: "Loans due today", href: "tables.html#table", note: "just now" }, { title: "Workshop bookings", href: "planning.html#month" }], follow: ["Write a message to Farah", "Who has booked the sander next?"] }],
    [/sander|safe/i, ["Reading the maker's guide"], "Go through these with the borrower before they leave:\n\n- Unplug it before changing the belt [1]\n- The arrow inside the belt must point the way it turns\n- Wear a mask and glasses, and keep sleeves tight\n\n==Start the motor before it touches the wood==, and lift it off before stopping. Most of the damage we see comes from doing it the other way round [2].\n\n### Before you hand it over\n\nCheck that the cord is firm where it meets the handle. That was repaired in December.", { sources: [{ title: "Belt sander guide", href: "messages.html#guide", note: "page 4" }, { title: "Repair notes, 21 Dec", href: "#comments" }], follow: ["Which grit for old paint?"] }],
    [/compare|washer/i, ["Comparing two tools"], "The **K5** suits most people. The **K2** is lighter, and enough for a car.\n\n| | K2 | K5 |\n|---|---|---|\n| Pressure | 110 bar | 145 bar |\n| Weight | 4 kg | 13 kg |\n| Hose | 4 m | 8 m |\n| Each day | RM 15 | RM 28 |\n\nTo see which one is free, search the shelf for `washer`:\n\n```sql\nselect name, shelf from tools\nwhere name like '%washer%' and lent_to is null;\n```", { sources: [{ title: "Tool list", href: "tables.html#table" }] }],
    [/message|write/i, [], "Here is a short one:\n\nHi Farah, the belt sander was due back on 17 December and someone has booked it for Saturday. Could you bring it in by Friday evening? If something is wrong with it, tell us and we will sort it out.\n\nIt gives a day and leaves room for a reason. Shall I make it firmer?", { follow: ["Make it firmer"] }],
  ];
  const seen = [["Reading your files"], "I have your files, but this sample cannot look inside them.\n\nIn your product, they arrive with the question, ready to send to your own model.", {}];
  const other = [[], "I can only answer the questions this sample knows, such as which tools are late, how to lend the belt sander safely, or how the pressure washers compare.\n\nIn your product, this is where the words of your own model arrive.", { follow: ["Which tools are late today?"] }];
  let failed = false;
  box.addEventListener("ask", async ({ detail }) => {
    const [steps, text, end] = answers.find(([words]) => words.test(detail.text))?.slice(1) ?? (detail.files.length ? seen : other);
    try {
      for (const words of steps) { detail.step(words); await wait(1100, detail.signal); }
      await wait(500, detail.signal);
      const fails = /offline/i.test(detail.text) && !failed;
      failed = fails;
      for (let i = 0; i < text.length; ) { const size = 4 + Math.round(Math.random() * 22); if (fails && i > 60) return detail.failed(); detail.write(text.slice(i, i + size)); i += size; await wait(30 + Math.random() * 70, detail.signal); }
      detail.done(end);
    } catch { /* stopped */ }
  });
}
