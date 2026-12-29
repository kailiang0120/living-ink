// File upload: pretends to send, and the second sample fails the first time
const photos = document.querySelector("#photos");
let stumbled = false;
const pretend = (file, { progress, signal }) => new Promise((resolve, reject) => {
  let share = 0;
  const timer = setInterval(() => {
    if (signal.aborted) { clearInterval(timer); return; }
    share += 0.04 + Math.random() * 0.08;
    if (file.name === "blade-guard.jpg" && !stumbled && share > 0.5) { stumbled = true; clearInterval(timer); reject(new Error("The connection dropped. Try again.")); return; }
    progress(share);
    if (share >= 1) { clearInterval(timer); resolve(); }
  }, 160);
});
photos.send = pretend;
document.querySelector("#receipt").send = pretend;
const docsCompact = document.querySelector("#docs-compact");
if (docsCompact) docsCompact.send = pretend;
document.querySelector("#sample-files").addEventListener("click", () => {
  const made = (name, bytes, type) => new File([new Uint8Array(bytes)], name, { type, lastModified: 1 });
  photos.add([made("sander-front.jpg", 2400000, "image/jpeg"), made("blade-guard.jpg", 1300000, "image/jpeg"), made("price-list.xlsx", 84000, "application/vnd.ms-excel")]);
});
document.querySelector("#sample-compact")?.addEventListener("click", () => {
  const made = (name, bytes, type) => new File([new Uint8Array(bytes)], name, { type, lastModified: Date.now() });
  docsCompact.add([made(`workshop-guide-${String(Date.now()).slice(-2)}.pdf`, 2400000, "application/pdf")]);
});
document.getElementById("compact-preview")?.addEventListener("click", (event) => {
  if (event.target.closest("button")) event.target.closest("li")?.remove();
});
document.querySelector("#summary-form")?.addEventListener("submit", (event) => {
  event.preventDefault();
  notify("Loan saved.", { tone: "ok" });
});

document.querySelector("#upload-tiles").addEventListener("click", (event) => { if (event.target.closest(".panel > .files button")) event.target.closest("li").remove(); });

// Steps: the last button sends, then the line becomes a tick
document.querySelector("#fault-form").addEventListener("submit", (event) => {
  event.preventDefault();
  event.target.finish();
  event.target.querySelector(".row").hidden = true;
  event.target.querySelectorAll(".review button").forEach((button) => { button.disabled = true; });
  notify("Report sent. We will reply within 2 days.", { tone: "ok" });
});

// Edit in place: saved after a moment, and "offline" fails the first time
let missed = false;
document.querySelector("[data-inplace-sample]")?.addEventListener("inplace", ({ detail }) => setTimeout(() => {
  if (/offline/i.test(detail.value) && !missed) { missed = true; return detail.failed(); }
  missed = false;
  detail.saved();
}, 900));

// One-time code: 123 456 is accepted, and anything else fails
for (const input of document.querySelectorAll("[data-code][data-sample]")) {
  input.addEventListener("code", ({ detail }) => setTimeout(() => detail.code === "123456" ? detail.saved() : detail.failed(), 1200));
}

// Save bar: answers the way the filter above it says
document.querySelector("#shop-form").addEventListener("savechanges", ({ detail }) => setTimeout(() => {
  const how = document.querySelector("[data-save-how] [aria-pressed=true]").value;
  if (how === "failed") return detail.failed();
  if (how === "conflict" && !detail.again) return detail.conflict("Mei Ling changed Opens at to 10:00 while you were writing.", { opens: "10:00" });
  detail.saved();
}, 900));

// Writing editor: saved after a moment, and shown beside it the way others see it
const note = document.querySelector("#tool-note"), noteShown = () => document.querySelector("#tool-note-shown").replaceChildren(written(note.value, { level: 4 }));
let noteSoon = 0;
note.addEventListener("input", () => { clearTimeout(noteSoon); noteSoon = setTimeout(noteShown, 120); });
noteShown();
let noteMissed = false;
note.addEventListener("autosave", ({ detail }) => setTimeout(() => {
  if (/offline/i.test(detail.value) && !noteMissed) { noteMissed = true; return detail.failed(); }
  noteMissed = false;
  detail.saved();
}, 700));
