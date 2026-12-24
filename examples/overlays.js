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

// Resizable panels: the list chooses the message beside it
document.querySelector(".resize-list")?.addEventListener("click", (event) => {
  const row = event.target.closest("button");
  if (!row) return;
  for (const one of row.closest("ul").querySelectorAll("button")) one.toggleAttribute("aria-current", one === row);
  const [subject, from, body, more] = document.querySelector(".resize-message").children;
  [subject.textContent, from.textContent, body.textContent, more.textContent] = [row.dataset.subject, row.dataset.from, row.dataset.body, row.dataset.more];
});
// Sound and video: a short tune of plucked notes, made here so there is no file to fetch
{
  const RATE = 22050, LONG = 20;
  const tune = [[0.3, 262, 0.5], [0.8, 330, 0.6], [1.3, 392, 0.8], [1.8, 523, 1], [3.4, 440, 0.7], [3.9, 392, 0.5], [4.4, 330, 0.4], [6.2, 294, 0.5], [6.6, 349, 0.6], [7, 440, 0.8], [7.4, 587, 1], [8.2, 523, 0.7], [10, 392, 0.3], [10.6, 330, 0.25], [11.2, 262, 0.35], [13, 330, 0.6], [13.4, 392, 0.7], [13.8, 494, 0.8], [14.2, 523, 1], [14.6, 659, 0.9], [15.4, 523, 0.6], [17, 440, 0.5], [17.8, 392, 0.4], [18.6, 262, 0.7]];
  const samples = new Float32Array(RATE * LONG);
  for (const [at, pitch, strength] of tune) for (let i = 0; i < RATE * 1.4 && at * RATE + i < samples.length; i++) {
    const t = i / RATE, wave = Math.sin(2 * Math.PI * pitch * t) + 0.3 * Math.sin(4 * Math.PI * pitch * t);
    samples[Math.floor(at * RATE) + i] += 0.3 * strength * wave * Math.min(1, t / 0.008) * Math.exp(-t * 3.2);
  }
  // A WAV file: a short header, then the samples as whole numbers
  const file = new DataView(new ArrayBuffer(44 + samples.length * 2));
  const write = (at, text) => [...text].forEach((one, i) => file.setUint8(at + i, one.charCodeAt(0)));
  write(0, "RIFF"); file.setUint32(4, 36 + samples.length * 2, true); write(8, "WAVEfmt ");
  for (const [at, value, size] of [[16, 16, 4], [20, 1, 2], [22, 1, 2], [24, RATE, 4], [28, RATE * 2, 4], [32, 2, 2], [34, 16, 2]]) file[size === 4 ? "setUint32" : "setUint16"](at, value, true);
  write(36, "data"); file.setUint32(40, samples.length * 2, true);
  samples.forEach((one, i) => file.setInt16(44 + i * 2, Math.max(-1, Math.min(1, one)) * 32767, true));
  const address = URL.createObjectURL(new Blob([file], { type: "audio/wav" }));
  const each = samples.length / 160;
  const peaks = Array.from({ length: 160 }, (_, n) => Math.max(...samples.subarray(Math.floor(n * each), Math.floor((n + 1) * each)).map(Math.abs)));
  const top = Math.max(...peaks);
  for (const audio of document.querySelectorAll("audio[data-sample]")) {
    audio.dataset.peaks = JSON.stringify(peaks.map((one) => Math.round((one / top) * 100)));
    audio.src = address;
  }
}
