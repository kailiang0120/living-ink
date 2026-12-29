// Chat with an AI: answers from a script, sent in small pieces the way a server does
for (const box of document.querySelectorAll(".chat[data-sample]")) {
  const wait = (ms, signal) => new Promise((done, stopped) => { const timer = setTimeout(done, ms); signal.addEventListener("abort", () => { clearTimeout(timer); stopped(new Error("stopped")); }); });
  const answers = [
    [/late|overdue/i, ["Reading the loan list", "Checking today's returns"], "Three tools are late today:\n\n1. **Belt sander**, borrowed by Farah Idris, ==6 days late== [1]\n2. **Tile cutter**, borrowed by Daniel Wong, 2 days late [1]\n3. **Extension ladder**, due this morning and not back yet [1]\n\nFarah has not answered two messages, so I would call her first. The sander is booked again for Saturday [2].", { sources: [{ title: "Loans due today", href: "data.html#table", note: "just now" }, { title: "Workshop bookings", href: "planning.html#month" }], follow: ["Write a message to Farah", "Who has booked the sander next?"] }],
    [/sander|safe/i, ["Reading the maker's guide"], "Go through these with the borrower before they leave:\n\n- Unplug it before changing the belt [1]\n- The arrow inside the belt must point the way it turns\n- Wear a mask and glasses, and keep sleeves tight\n\n==Start the motor before it touches the wood==, and lift it off before stopping. Most of the damage we see comes from doing it the other way round [2].\n\n### Before you hand it over\n\nCheck that the cord is firm where it meets the handle. That was repaired in December.", { sources: [{ title: "Belt sander guide", href: "feedback.html#guide", note: "page 4" }, { title: "Repair notes, 21 Dec", href: "#comments" }], follow: ["Which grit for old paint?"] }],
    [/compare|washer/i, ["Comparing two tools"], "The **K5** suits most people. The **K2** is lighter, and enough for a car.\n\n| | K2 | K5 |\n|---|---|---|\n| Pressure | 110 bar | 145 bar |\n| Weight | 4 kg | 13 kg |\n| Hose | 4 m | 8 m |\n| Each day | RM 15 | RM 28 |\n\nTo see which one is free, search the shelf for `washer`:\n\n```sql\nselect name, shelf from tools\nwhere name like '%washer%' and lent_to is null;\n```", { sources: [{ title: "Tool list", href: "data.html#table" }] }],
    [/message|write/i, [], "Here is a short one:\n\nHi Farah, the belt sander was due back on 17 December and someone has booked it for Saturday. Could you bring it in by Friday evening? If something is wrong with it, tell us and we will sort it out.\n\nIt gives a day and leaves room for a reason. Shall I make it firmer?", { follow: ["Make it firmer"] }],
  ];
  const seen = [["Reading your files"], "I have your files, but this sample cannot look inside them.\n\nIn your product, they arrive with the question, ready to send to your own model.", {}];
  const other = [[], "I can only answer the questions this sample knows, such as which tools are late, how to lend the belt sander safely, or how the pressure washers compare.\n\nIn your product, this is where the words of your own model arrive.", { follow: ["Which tools are late today?"] }];
  // The one that does something: it looks, asks, and only then sends
  async function remind({ step, allow, choose, write, done, signal }) {
    const list = step("Reading the loan list");
    await wait(1100, signal);
    list.detail("Farah Idris, belt sander: 6 days late\nDaniel Wong, tile cutter: 2 days late\nMei Tan, extension ladder: due this morning").done("3 late");
    step("Looking up how to reach them");
    await wait(1200, signal);
    const how = await choose({ title: "How should I write to them?", options: [{ value: "friendly", label: "Friendly", hint: "“Could you bring it in this week?”" }, { value: "firm", label: "Firm", hint: "“Please bring it back by Friday.”" }], other: "Or say it in your own words" });
    step("Writing the messages");
    await wait(1300, signal);
    if (!(await allow({ title: "Send 3 reminders?", words: "By text message, from the library’s number. They cannot be taken back.", list: ["Farah Idris, belt sander", "Daniel Wong, tile cutter", "Mei Tan, extension ladder"], yes: "Send 3 messages", no: "Do not send" }))) return [write("Nothing was sent. The three messages are kept as drafts."), done({ follow: ["Which tools are late today?"] })];
    const send = step("Sending");
    for (const name of ["Farah Idris", "Daniel Wong", "Mei Tan"]) { await wait(600, signal); send.write(`${name}: sent\n`); }
    send.done("3 sent");
    await wait(400, signal);
    write(`All three have a ${how === "firm" ? "firm" : how === "friendly" ? "friendly" : "short"} reminder now. ==Farah’s sander is booked for Saturday==, so I would call if there is no answer by tomorrow.`);
    done({ follow: ["Which tools are late today?"] });
  }
  let failed = false;
  box.addEventListener("ask", async ({ detail }) => {
    const [steps, text, end] = answers.find(([words]) => words.test(detail.text))?.slice(1) ?? (detail.files.length ? seen : other);
    try {
      if (/remind/i.test(detail.text)) return await remind(detail);
      for (const words of steps) { detail.step(words); await wait(1100, detail.signal); }
      await wait(500, detail.signal);
      const fails = /offline/i.test(detail.text) && !failed;
      failed = fails;
      for (let i = 0; i < text.length; ) { const size = 4 + Math.round(Math.random() * 22); if (fails && i > 60) return detail.failed(); detail.write(text.slice(i, i + size)); i += size; await wait(30 + Math.random() * 70, detail.signal); }
      detail.done(end);
    } catch { /* stopped */ }
  });
}

// Agent steps: one from this morning, and the same check run again
const stock = document.querySelector("#stock-check"), counts = "Shelf A   12 of 12\nShelf B    9 of 10   jigsaw missing\nShelf C   21 of 21";
inkAgent(stock).show([{ title: "Reading the shelf counts", note: "43 tools", detail: counts }, { title: "Comparing with the loan list", note: "1 does not match" }, { title: "Printing the shelf labels", state: "failed", note: "The printer did not answer" }, { title: "Mark the jigsaw as missing?", state: "yes", note: "You allowed it" }, { title: "Writing the report", note: "Saved to Reports" }], { open: true });
document.querySelector("#agent-play").addEventListener("click", async ({ currentTarget: button }) => {
  const run = inkAgent(stock), wait = (ms) => new Promise((done) => setTimeout(done, ms));
  button.disabled = true;
  const read = run.step("Reading the shelf counts");
  for (const line of counts.split("\n")) { await wait(500); read.write(`${line}\n`); }
  read.done("43 tools");
  const compare = run.step("Comparing with the loan list");
  await wait(1100);
  compare.done("1 does not match");
  const print = run.step("Printing the shelf labels");
  await wait(1300);
  print.failed("The printer did not answer");
  await run.allow({ title: "Mark the jigsaw as missing?", words: "Nobody has borrowed it and it is not on its shelf. People can no longer book it until it is found.", yes: "Mark as missing", no: "Leave it" });
  run.step("Writing the report");
  await wait(1200);
  run.done({ stay: true });
  button.disabled = false;
});
document.querySelector("#agent-card-next")?.addEventListener("click", () => {
  const card = document.querySelector("#coding-agent-card");
  if (card.hasAttribute("data-done")) card.goTo(0);
  else card.advance();
});

// Voice: the browser itself stands in for a model. It hears words where it can (not in Firefox), and reads the answer aloud
{
  const wait = (ms, signal) => new Promise((done, stopped) => { const timer = setTimeout(done, ms); signal.addEventListener("abort", () => { clearTimeout(timer); stopped(new Error("stopped")); }); });
  const answers = [
    [/late|overdue/i, "Three tools are late. The belt sander is the one to call about: it is six days late, and someone has booked it for Saturday."],
    [/sander|safe/i, "Unplug it before you change the belt, and start the motor before it touches the wood. Do you want the whole list by message?"],
    [/open|time|hour/i, "Bangsar is open until six today, and Petaling Jaya until eight."],
    [/thank|bye/i, "You are welcome. Press End whenever you are done."],
  ];
  // Syllables, for sounds that cannot be measured here
  const babble = () => { const t = performance.now() / 1000; return Math.max(0, 0.42 + 0.34 * Math.sin(t * 17) + 0.2 * Math.sin(t * 7.3)) * (Math.sin(t * 2.1) > -0.75 ? 1 : 0.1); };

  function connect(call) {
    const Ears = window.SpeechRecognition ?? window.webkitSpeechRecognition;
    let words = "", ears = null, busy = false;
    const hear = () => {
      words = "";
      busy = false;
      call.listening();
      if (!Ears) return;
      ears = new Ears();
      ears.lang = "en";
      ears.interimResults = ears.continuous = true;
      ears.onresult = ({ results }) => { if (!busy) { words = [...results].map((one) => one[0].transcript.trim()).join(" "); call.heard(words); } };
      try { ears.start(); } catch { /* it is still stopping */ }
    };
    const hush = () => { speechSynthesis.cancel(); ears?.abort(); };
    call.signal.addEventListener("abort", hush);
    call.on.interrupt = () => { hush(); hear(); };
    call.on.quiet = async () => {
      if (busy || (Ears && !words)) return;
      busy = true;
      ears?.abort();
      call.thinking();
      const text = Ears ? answers.find(([known]) => known.test(words))?.[1] ?? "I only know a few answers here. Ask which tools are late, how to use the sander, or when we are open." : "I heard you, but this browser cannot turn speech into words. In your product, your own model listens.";
      try { await wait(1100, call.signal); } catch { return; }
      const voice = new SpeechSynthesisUtterance(text);
      let told = 0;
      const tell = (to) => { if (busy && to > told) { call.say(text.slice(told, to)); told = to; } };
      voice.lang = "en-GB";
      voice.onboundary = ({ charIndex, charLength }) => tell(charIndex + (charLength || text.slice(charIndex).search(/\s|$/)));
      voice.onend = () => { if (busy) { tell(text.length); hear(); } };
      voice.onerror = ({ error }) => { if (busy && error !== "interrupted" && error !== "canceled") { tell(text.length); hear(); } };
      call.speaking(() => (speechSynthesis.speaking ? babble() : 0));
      setTimeout(() => { if (!told) tell(text.length); }, 900); // some voices do not say where they are
      speechSynthesis.speak(voice);
    };
    hear();
  }
  // Both sides from a script, with no microphone and no sound
  async function play(call) {
    const script = [["you", "Which tools are late today?"], ["ai", answers[0][1]], ["you", "Send Farah a message, please."], ["ai", "I have written one. Shall I read it to you before it goes?"]];
    try {
      for (const [from, text] of script) {
        if (from === "you") { call.listening(); await wait(700, call.signal); talking = true; } else { call.thinking(); await wait(1700, call.signal); call.speaking(babble); }
        let so = "";
        for (const word of text.split(" ")) { so += `${word} `; if (from === "you") call.heard(so.trim()); else call.say(`${word} `); await wait(130 + word.length * 38, call.signal); }
        talking = false;
        await wait(700, call.signal);
      }
      call.listening();
    } catch { talking = false; }
  }
  let demo = false, talking = false;
  const box = document.querySelector("#voice .voice");
  box.addEventListener("talk", ({ detail }) => (demo ? play : connect)(detail));
  box.addEventListener("talkend", () => { demo = false; });
  document.querySelector("#voice-demo").addEventListener("click", () => { box.end(); demo = true; box.start({ sound: () => (talking ? babble() : 0.02) }); });
  document.querySelector("#chat .chat").addEventListener("talk", ({ detail }) => connect(detail));
}

// Composer: nothing is sent. What it holds is told under it, and "offline" makes it fail
{
  const form = document.querySelector("#composer-sample"), said = document.querySelector("#composer-said");
  const loans = [{ id: 418, title: "Belt sander, Farah Idris", note: "6 days late", icon: "clock" }, { id: 421, title: "Tile cutter, Daniel Wong", note: "2 days late", icon: "clock" }, { id: 402, title: "Extension ladder with a very long name, Mei Tan", note: "due today", icon: "clock" }];
  form.addEventListener("context", ({ detail }) => { const next = loans.find((loan) => !form.context.some((one) => one.id === loan.id)); if (next) detail.add(next); else notify("All three loans of this sample are there."); });
  form.addEventListener("send", ({ detail }) => {
    said.textContent = "";
    const timer = setTimeout(() => {
      if (/offline/i.test(detail.text)) return detail.failed("It was not sent. You are offline.");
      detail.done();
      const many = detail.context.length + detail.files.length;
      said.textContent = `This sample received ${detail.text.length} letters${many ? ` and ${many} ${many === 1 ? "thing" : "things"} with them` : ""}, for “${detail.options.model}”${detail.options.rules ? ", with the house rules" : ""}.`;
    }, 2200);
    detail.signal.addEventListener("abort", () => { clearTimeout(timer); said.textContent = "Stopped. Nothing was sent."; });
  });
}

// Two answers, from a script
{
  const box = document.querySelector("#versus-sample"), said = document.querySelector("#versus-said");
  const texts = {
    short: "Hi Farah,\n\nThe belt sander was due back on 17 December. Someone has booked it for Saturday.\n\n==Could you bring it in by Friday evening?==\n\nThank you,\nThe tool library",
    full: "Hi Farah,\n\nThe belt sander was due back on 17 December. Someone has booked it for Saturday.\n\n==Could you bring it in by Friday evening?==\n\nIf that is hard, there are two other ways:\n\n- We collect it from you on Thursday\n- Your neighbour Mei brings it with the ladder\n\nIs something wrong with it? Tell us, and you will not pay for the late days.\n\nThank you,\nThe tool library",
  };
  const sides = inkVersus(box, [{ id: "short", name: "Version 1", note: "Short" }, { id: "full", name: "Version 2", note: "With other ways" }]);
  let round = 0;
  async function write(side, how, mine = round) {
    const text = texts[side.id], wait = (ms) => new Promise((done) => setTimeout(done, ms));
    side.doing("Reading the loan");
    await wait(side.id === "short" ? 500 : 900);
    for (let i = 0; i < text.length && how !== "empty" && mine === round; i += 16) { if (how === "fails" && i > 90) return side.failed(); side.write(text.slice(i, i + 16)); await wait(45); }
    if (mine === round) side.done();
  }
  for (const button of document.querySelectorAll("[data-versus]")) button.addEventListener("click", () => { round++; said.textContent = ""; for (const side of sides) side.reset(); write(sides[0]); write(sides[1], button.dataset.versus); });
  box.addEventListener("again", ({ detail }) => write(detail.side));
  box.addEventListener("choose", ({ detail }) => { said.textContent = detail.id ? `Your code receives “${detail.id}” and ${detail.text.length} letters.` : ""; });
  for (const side of sides) side.show(texts[side.id]);
}

// Suggested changes: one text and one record. What you accept is only shown here, nothing is saved
{
  const said = document.querySelector("#revise-said"), box = document.querySelector("#revise-text"), form = document.querySelector("#revise-record");
  const text = "Hi Farah,\n\nYour loan of the belt sander is overdue. You must return it immediately, because another member needs it soon.\n\nPlease make sure that the sander is clean and that all of the belts are in the box when you bring it back to us.\n\nThe tool library";
  const changes = [
    { id: "late", from: "Your loan of the belt sander is overdue.", to: "The belt sander was due back on 17 December.", why: "Says the day in place of a rule" },
    { id: "tone", from: "You must return it immediately", to: "Could you bring it in by Friday", why: "Asks, and gives a day" },
    { id: "when", from: "soon", to: "on Saturday" },
    { id: "short", from: "make sure that the sander is clean and that all of the belts are", to: "clean it and put all the belts", why: "Half as long" },
    { id: "thanks", at: text.indexOf("The tool library"), from: "", to: "Thank you,\n" },
  ];
  let review, fails = false, now;
  function start() { now = text; fails = false; said.textContent = ""; review = inkRevise(box, { text, changes, current: async () => now }); }
  box.addEventListener("use", ({ detail }) => setTimeout(() => {
    if (fails) { fails = false; return detail.failed(); }
    now = detail.text;
    detail.done();
    said.textContent = `Your code receives the new text, ${detail.text.length} letters, and which changes were taken: ${detail.taken.join(", ") || "none"}.`;
  }, 700));
  const act = {
    again: () => { start(); record(); },
    fails: () => { fails = true; notify("The next time you press “Use”, saving fails."); },
    other: () => { now = now.replace("return it immediately", "return it this week"); review.now(now); said.textContent = "Somebody else wrote “this week” in place of “immediately”. The change about those words is asked again."; },
  };
  for (const button of document.querySelectorAll("[data-revise]")) button.addEventListener("click", () => act[button.dataset.revise]());
  const day = (value) => new Date(`${value}T00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "long" });
  const record = () => inkRevise(form, {
    record: { due: "2026-12-17", fee: 6, note: "", remind: false },
    fields: { due: { label: "Due back", show: day }, fee: { label: "Late fee", show: (value) => `RM ${value}` }, note: "Note", remind: "Remind by message" },
    changes: [{ field: "due", from: "2026-12-17", to: "2026-12-26", why: "Farah asked for Friday" }, { field: "fee", from: 4, to: 0, why: "First time late" }, { field: "note", to: "Belt has to be changed before Saturday" }, { field: "remind", from: false, to: true }],
  });
  form.addEventListener("use", ({ detail }) => { detail.done(); said.textContent = `Your code receives ${JSON.stringify(detail.values)}.`; });
  start();
  record();
}

// Prompt templates, and the box they go into. Sending is only shown
{
  const box = document.querySelector("#prompt-box"), said = document.querySelector("#prompt-said");
  inkPrompt(document.querySelector("#prompt-sample"), {
    composer: box, edit: true,
    templates: [
      { id: "late", name: "Remind someone", about: "A message about a tool that is late", text: "Write a {{tone}} message to {{name}} about the {{tool}}. It was due back on {{due}}.{{#reason}}\n\nSay that we need it because {{reason}}.{{/reason}}\n\nSign it with “The tool library”.", fields: { name: { label: "Who is it for?", hint: "The first name is enough" }, tool: { label: "Tool", value: "belt sander" }, tone: { label: "How should it sound?", kind: "choice", options: ["friendly", "short", "firm but polite"], value: "friendly" }, due: { label: "Due back", kind: "date", value: "2026-12-17" }, reason: { label: "Why is it needed?", kind: "long", example: "somebody has booked it for Saturday" } } },
      { id: "guide", name: "Explain a tool", about: "Short steps for somebody who has never used it", text: "Explain how to {{task}} with the {{tool}}, in {{steps}} short steps. Write for somebody who has never done it.\n\nSay first what could hurt them.", fields: { task: { label: "What do they want to do?", example: "change the belt" }, tool: { label: "Tool", value: "belt sander" }, steps: { label: "Steps", kind: "choice", options: ["3", "5", "8"], value: "5" } } },
      { id: "account", name: "Ask about an account", about: "With a number that is not shown", text: "What is still open for customer {{number}}?{{#since}} Only since {{since}}.{{/since}}", fields: { number: { label: "Customer number", private: true }, since: { label: "Since", kind: "date" } } },
    ],
  });
  box.addEventListener("send", ({ detail }) => setTimeout(() => { detail.done(); said.textContent = `This sample received ${detail.text.length} letters. Nothing was sent.`; }, 900));
}

// Conversations beside a chat, from a made-up server that takes a moment
{
  const place = document.querySelector("#talks-list"), chat = document.querySelector("#talks-chat"), said = document.querySelector("#talks-said"), wait = (ms) => new Promise((done) => setTimeout(done, ms));
  const first = [
    ["late", "Who is late this week", "2026-12-25T09:40+08:00", "Six tools are late. The belt sander is the only one that somebody else is waiting for."],
    ["sander", "A message to Farah about the belt sander, friendly but clear, with Friday evening as the last day and two other ways if that is hard", "2026-12-25T08:05+08:00", "Hi Farah, the belt sander was due back on 17 December. Could you bring it in by Friday evening?"],
    ["rules", "House rules for new members", "2026-12-20T17:30+08:00", "People can keep a tool for seven days, and longer when nobody is waiting."],
    ["ladder", "Which ladder for a stairwell", "2026-12-24T19:12+08:00", "The folding one. It stands on two heights."],
    ["fees", "Late fees in December", "2026-12-24T11:00+08:00", "18 fees, and 4 of them were waived."],
    ["opening", "Opening hours over New Year", "2026-12-21T10:15+08:00", "Closed on 1 January. On 31 December we close at noon."],
    ["drill", "Bits for a tiled wall", "2026-12-14T15:45+08:00", "Use a diamond bit, slowly and with water, and do not let the drill hammer."],
  ].map(([id, title, at, answer]) => ({ id, title, at, answer, pinned: id === "rules" }));
  const older = Array.from({ length: 130 }, (_, i) => { const day = new Date(Date.UTC(2026, 10, 24 - i * 2)).toISOString().slice(0, 10); return { id: `week-${i}`, title: `${["Stock check", "Reminders to send", "Broken tools", "New members", "What to buy next"][i % 5]}, list ${130 - i}`, at: `${day}T09:00+08:00`, answer: "Everything was in its place." }; });
  let server, drafts, list, fails = false, offline = false, id = 0;
  const reach = async (ms = 500) => { await wait(ms); if (offline) throw new Error("offline"); };
  const form = () => chat.querySelector(".composer"), one = (key) => server.find((item) => item.id === key);
  const show = (key) => { const item = one(key); if (item?.answer) chat.show([{ from: "you", text: item.title }, { from: "ai", text: item.answer }]); else chat.clear(); form().text = drafts.get(key) ?? ""; };
  const keep = (key) => { if (!key) return; const text = form().text; if (text.trim()) drafts.set(key, text); else drafts.delete(key); list.update({ id: key, draft: drafts.has(key) }); };
  function start(items, more = {}) {
    server = items;
    drafts = new Map();
    list = inkConversations(place, { today: "2026-12-25", current: items[0]?.id, load: async ({ next = 0 }) => {
      const breaks = fails;
      fails = false;
      await reach(700);
      if (breaks) throw new Error("sample");
      return { items: server.slice(next, next + 60).map(({ answer, ...item }) => item), next: next + 60 < server.length ? next + 60 : undefined };
    }, ...more });
    show(items[0]?.id);
    said.textContent = "";
  }
  place.addEventListener("open", ({ detail }) => {
    keep(detail.from); // before anything else, so nothing they wrote is lost
    if (!detail.id) return show(null);
    detail.until(reach(450).then(() => { if (list.current === detail.id) show(detail.id); }));
  });
  place.addEventListener("new", ({ detail }) => {
    keep(detail.from);
    detail.until(reach().then(() => { const item = { id: `new-${++id}`, title: "New conversation", at: "2026-12-25T10:00+08:00" }; server.unshift(item); list.add({ ...item }, { current: true }); show(item.id); form().querySelector("textarea").focus(); }));
  });
  place.addEventListener("rename", ({ detail }) => detail.until(reach().then(() => { one(detail.id).title = detail.title; })));
  place.addEventListener("pin", ({ detail }) => detail.until(reach().then(() => { one(detail.id).pinned = detail.pinned; })));
  place.addEventListener("remove", ({ detail }) => detail.until(reach().then(() => { server = server.filter((item) => item.id !== detail.id); drafts.delete(detail.id); said.textContent = `Now your server deletes “${detail.item.title}”.`; })));
  // The first question gives a new one its name
  chat.addEventListener("ask", async ({ detail }) => {
    const item = one(list.current);
    if (item) { if (item.title === "New conversation") item.title = detail.text.slice(0, 80); item.at = "2026-12-25T10:05+08:00"; item.answer ??= "This is a sample, so there is no real answer."; list.update({ id: item.id, title: item.title, at: item.at, draft: false }); drafts.delete(item.id); }
    await wait(500);
    detail.write("This is a sample, so there is no real answer. The conversation moved to the top of the list.");
    detail.done();
  });
  const act = { again: () => start([...first, ...older].map((item) => ({ ...item }))), fails: () => { fails = true; act.again(); }, none: () => start([]) };
  for (const button of document.querySelectorAll("[data-talks]")) button.addEventListener("click", () => {
    if (button.dataset.talks !== "offline") return act[button.dataset.talks]();
    offline = !offline;
    button.setAttribute("aria-pressed", String(offline));
    button.lastChild.data = offline ? "Go online" : "Go offline";
  });
  act.again();
}
