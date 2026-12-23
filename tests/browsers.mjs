// Uses every part the way a person would, in one real browser. GitHub runs it in three: .github/workflows/check.yml
//   node tests/browsers.mjs chromium|firefox|webkit [only these words in the name]
// It needs Playwright, which is never installed in this folder. Say where it is:
//   PLAYWRIGHT=/somewhere/node_modules/playwright     BROWSER=/path/to/a/browser (optional)     PICTURES=/folder for failures (optional)
import { spawn } from "node:child_process";
import { mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const [name, ...words] = process.argv.slice(2), only = words.join(" ").toLowerCase(), port = (Number(process.env.PORT_FROM) || 4900) + ["chromium", "firefox", "webkit"].indexOf(name);
if (port < 4900 || !process.env.PLAYWRIGHT) { console.error("Say which browser: chromium, firefox or webkit. And set PLAYWRIGHT to the folder it is installed in."); process.exit(2); }
const playwright = createRequire(import.meta.url)(resolve(process.env.PLAYWRIGHT));
const address = `http://localhost:${port}/examples`;
const tests = [];
const test = (title, run, more = {}) => tests.push({ title, run, page: "index", ...more });
const phone = { size: { width: 375, height: 812 } };

function same(got, wanted, what = "") {
  if (JSON.stringify(got) !== JSON.stringify(wanted)) throw new Error(`${what && `${what}: `}wanted ${JSON.stringify(wanted)}, got ${JSON.stringify(got)}`);
}
// Waits for something to become true, so nothing depends on how fast the machine is
async function until(page, what, check, arg) {
  try { await page.waitForFunction(check, arg, { timeout: 6000 }); } catch { throw new Error(`never happened: ${what}`); }
}
const see = (page, part) => page.locator(part).first().evaluate((one) => one.scrollIntoView({ block: "center", behavior: "instant" }));
const focused = (page) => page.evaluate(() => { const one = document.activeElement; return one.id || one.getAttribute("aria-label") || one.textContent.trim().slice(0, 20); });
// Where something is, once it has stopped moving and is drawn in full: a press goes through what is not drawn yet
async function rest(page, part) {
  let was = await page.locator(part).first().boundingBox();
  for (let i = 0; i < 40; i++) {
    await page.waitForTimeout(100);
    const now = await page.locator(part).first().boundingBox();
    const drawn = await page.locator(part).first().evaluate((one) => one.getAnimations().every((move) => move.playState === "finished" || move.effect.getComputedTiming().endTime === Infinity));
    if (drawn && Math.abs(now.x - was.x) + Math.abs(now.y - was.y) + Math.abs(now.width - was.width) < 0.05) return now;
    was = now;
  }
  throw new Error(`${part} never stops moving`);
}
// Every script that draws frame after frame has to stop by itself. A slow machine gets a little longer
async function atRest(page) {
  let many = 1;
  for (let i = 0; i < 12 && many; i++) many = await page.evaluate(async () => { const ask = window.requestAnimationFrame; let count = 0; window.requestAnimationFrame = (next) => { count++; return ask(next); }; await new Promise((done) => setTimeout(done, 500)); window.requestAnimationFrame = ask; return count; });
  same(many, 0, "frames drawn at rest");
}
async function drag(page, x, y, toX, toY = y) {
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + Math.sign(toX - x) * 8, y, { steps: 3 });
  await page.mouse.move(toX, toY, { steps: 12 });
  await page.waitForTimeout(150);
  await page.mouse.up();
}

/* ---------- Form controls ---------- */

test("nothing keeps moving out of sight", async (page) => {
  await see(page, "#errors");
  await page.waitForTimeout(400);
  // Every script that draws frame after frame has to come to rest
  await page.waitForTimeout(3500);
  await atRest(page);
  same(await page.evaluate(() => [...document.querySelectorAll("svg:has(animate)")].filter((svg) => { const { top, bottom } = svg.getBoundingClientRect(); return (bottom < -60 || top > innerHeight + 60) && !svg.animationsPaused(); }).length), 0, "loaders still running");
  same(await page.evaluate(() => [...document.querySelectorAll(".loader-ink")].filter((ink) => { const { top, bottom } = ink.getBoundingClientRect(); return (bottom < -60 || top > innerHeight + 60) && ink.firstElementChild.getAnimations().some((one) => one.playState === "running"); }).length), 0, "loaders running out of sight");
}, { page: "waiting" });
test("timeline: each group has its own brush, the same every time", async (page) => {
  const brushes = () => page.evaluate(() => [...document.querySelectorAll(".timeline-stroke")].map((one) => one.dataset.kind).join(" "));
  await page.locator(".timeline-stroke").first().waitFor({ state: "attached" });
  const first = await brushes();
  if (new Set(first.split(" ")).size < 4) throw new Error(`too few brushes: ${first}`);
  await page.reload();
  await page.locator(".timeline-stroke").first().waitFor({ state: "attached" });
  same(await brushes(), first, "after a reload");
}, { page: "planning" });

test("dropdown: choosing, and closing again", async (page) => {
  await see(page, "#condition");
  const button = page.locator("#dropdown .dropdown > .input").first();
  await button.click();
  await page.locator("[role=option]:visible").nth(1).click();
  await until(page, "the choice is kept", () => document.querySelector("#condition").value === "Needs repair");
  await button.click();
  same(await button.getAttribute("aria-expanded"), "true", "open");
  await button.click();
  await until(page, "a second press closes it", () => document.querySelector("#dropdown .dropdown > .input").getAttribute("aria-expanded") === "false");
}, { page: "choosing" });
test("date picker", async (page) => {
  await see(page, "#start");
  await page.locator("#date-time .picker button").first().click();
  const day = page.locator("#date-time td button:visible:not([disabled])").nth(9), number = await day.innerText();
  await day.click();
  same(Number((await page.inputValue("#start")).slice(-2)), Number(number), "day");
}, { page: "choosing" });
test("number: the + button", async (page) => {
  await see(page, "#loan-days");
  const before = Number(await page.inputValue("#loan-days")), more = page.locator(".number:has(#loan-days) button").last();
  await more.click();
  await more.click();
  same(Number(await page.inputValue("#loan-days")), before + 2);
}, { page: "typing" });
test("tags: typing two and removing one", async (page) => {
  await see(page, "#skills");
  await page.click("#skills");
  await page.keyboard.type("Oak,Ash");
  await page.keyboard.press("Enter");
  same(await page.evaluate(() => document.querySelector("#skills").tags.slice(-2)), ["Oak", "Ash"]);
  const many = await page.evaluate(() => document.querySelector("#skills").tags.length);
  await page.locator(".tag-chip").first().click();
  await until(page, "one tag less", (n) => document.querySelector("#skills").tags.length === n - 1, many);
}, { page: "typing" });
test("one-time code: wrong, then right", async (page) => {
  await see(page, "#otp");
  await page.click("#otp");
  await page.keyboard.type("999999");
  await until(page, "an error", () => document.querySelector("#otp").closest(".field").querySelector(".error")?.textContent);
  await page.keyboard.type("123456");
  await until(page, "accepted", () => document.querySelector("#otp").parentElement.dataset.state === "done");
}, { page: "typing" });
test("edit in place", async (page) => {
  const part = "#edit-in-place .edit[data-name=title]";
  await see(page, part);
  await page.locator(`${part} button`).first().click();
  await page.keyboard.press("ControlOrMeta+a");
  await page.keyboard.type("New name");
  await page.keyboard.press("Enter");
  await until(page, "the new words", (one) => document.querySelector(one).innerText.trim() === "New name", part);
}, { page: "typing" });
test("edit in place: long text grows", async (page) => {
  await see(page, "#edit-in-place .edit[data-name=note]");
  await page.locator("#edit-in-place .edit[data-name=note] button").first().click();
  const high = () => page.evaluate(() => document.querySelector(".edit-box textarea").offsetHeight), before = await high();
  await page.keyboard.type("Many long words here and there. ".repeat(12));
  if (await high() <= before) throw new Error("the box did not grow");
}, { page: "typing" });
test("slider: keys and dragging", async (page) => {
  await see(page, "#slide-days");
  const value = async () => Number(await page.inputValue("#slide-days")), before = await value();
  await page.locator("#slide-days").focus();
  await page.keyboard.press("ArrowRight");
  same(await value(), before + 1, "key");
  const at = await page.locator("#slide-days").boundingBox(), knob = await page.evaluate(() => { const one = document.querySelector("#slide-days").closest(".slider-box").querySelector(".slider-knob").getBoundingClientRect(); return one.x + one.width / 2; });
  await drag(page, knob, at.y + at.height / 2, at.x + at.width - 4);
  if (await value() <= before + 1) throw new Error("dragging changed nothing");
}, { page: "choosing" });
test("steps: an empty first step says so", async (page) => {
  await see(page, "#steps form");
  await page.locator("#steps form button[type=submit]").first().click();
  await page.locator("#steps .error:visible").first().waitFor({ timeout: 4000 });
}, { page: "typing" });

/* ---------- Feedback and navigation ---------- */

const inked = (page, name) => until(page, `the ink reaches ${name}`, (one) => document.querySelector("#tree-files [data-inked] > .tree-row > .tree-name")?.textContent === one, name);
test("folder tree: choosing, closing and keys", async (page) => {
  await see(page, "#tree-files");
  await inked(page, "Loose cord.jpg");
  const row = (name) => page.locator("#tree-files .tree-row", { hasText: name });
  await row("Lawn mower").click();
  await row("Blade order").click();
  await inked(page, "Blade order.pdf");
  same(await page.locator("#tree-path").innerText(), "Repairs, Lawn mower, Blade order.pdf", "path");
  await row("Repairs").click();
  await until(page, "the closed folder holds it", () => document.querySelector("#tree-files [data-holds] .tree-name")?.textContent === "Repairs");
  await page.keyboard.press("ArrowRight");
  await inked(page, "Blade order.pdf");
  for (const key of ["ArrowRight", "ArrowRight", "ArrowDown", "Enter"]) await page.keyboard.press(key);
  await inked(page, "Loose cord.jpg");
  await page.keyboard.type("op");
  same(await page.evaluate(() => document.activeElement.querySelector(".tree-name").textContent), "Opening hours.txt", "typing a name");
}, { page: "finding" });
test("folder tree: a folder that fails, then opens", async (page) => {
  await see(page, "#tree-files");
  await page.locator("#tree-files .tree-row", { hasText: "Shared drive" }).click();
  await page.locator("#tree-files .tree-says button").click();
  await page.locator("#tree-files .tree-row", { hasText: "Loan rules" }).click();
  await inked(page, "Loan rules.pdf");
}, { page: "finding" });

test("dialog: opens, Escape closes, focus returns", async (page) => {
  await see(page, "[data-dialog=dialog]");
  const button = page.locator("#dialog-part [data-dialog=dialog]").first(), label = (await button.innerText()).trim();
  await button.click();
  await until(page, "open", () => document.querySelector("#dialog").open);
  await page.keyboard.press("Escape");
  await until(page, "closed", () => !document.querySelector("#dialog").open);
  same(await focused(page), label, "focus");
}, { page: "windows" });
test("menu", async (page) => {
  await see(page, "[popovertarget=menu-sort]");
  await page.locator("[popovertarget=menu-sort]").click();
  const item = page.locator("#menu-sort [role]").nth(1);
  await item.click();
  same(await item.getAttribute("aria-checked"), "true");
}, { page: "buttons" });
test("quick search", async (page) => {
  await page.keyboard.press("ControlOrMeta+k");
  await page.locator(".quick").waitFor({ timeout: 4000 });
  await page.keyboard.type("tool");
  await page.locator(".quick [role=option]:visible").first().waitFor({ timeout: 4000 });
});
test("a link to a place on the page glides there", async (page) => {
  await page.evaluate(() => { const html = document.documentElement; new MutationObserver(() => { window.glides ||= getComputedStyle(html).scrollBehavior === "smooth"; }).observe(html, { attributes: true, attributeFilter: ["style"] }); });
  const link = page.locator('.sidebar a[href="#statistics"]');
  if (!await link.isVisible()) await page.locator(".sidebar h2 button", { hasText: "Tables" }).click();
  await link.click();
  await until(page, "it arrives", () => { const top = Math.round(document.querySelector("#statistics").getBoundingClientRect().top); const still = top === window.was; window.was = top; return still && top > 0 && top < 160; });
  // Safari glides for 0.2 seconds, too short to count positions on a busy machine
  if (!await page.evaluate(() => window.glides)) throw new Error("it jumped");
}, { page: "tables" });
test("phone: a link in the menu glides there", async (page) => {
  await page.locator(".menu-bar button").first().tap();
  await page.waitForTimeout(500);
  await page.evaluate(() => { const html = document.documentElement; new MutationObserver(() => { window.glides ||= getComputedStyle(html).scrollBehavior === "smooth"; }).observe(html, { attributes: true, attributeFilter: ["style"] }); });
  const link = page.locator('.sidebar a[href="#statistics"]');
  if (!await link.isVisible()) await page.locator(".sidebar h2 button", { hasText: "Tables" }).click();
  await link.click();
  await until(page, "it arrives", () => { const top = Math.round(document.querySelector("#statistics").getBoundingClientRect().top); const still = top === window.was; window.was = top; return still && top > 0 && top < 160; });
  // Safari glides for 0.2 seconds, too short to count positions on a busy machine
  if (!await page.evaluate(() => window.glides)) throw new Error("it jumped");
}, { ...phone, page: "tables", touch: true });
test("AI chat: a pressed thumb is filled with ink", async (page) => {
  const thumb = page.locator('#chat .chat-tools [aria-pressed]').first();
  await see(page, ".chat");
  await page.locator(".chat [data-ask]").first().tap();
  await thumb.waitFor({ timeout: 20000 }); // once the answer is written
  await thumb.tap();
  await page.waitForTimeout(500);
  same(await thumb.getAttribute("aria-pressed"), "true", "pressed");
  // The icon and what lies behind it are far apart: one light, one dark
  const [icon, behind] = await thumb.evaluate((one) => { const { color, backgroundColor } = getComputedStyle(one); return [color, backgroundColor].map((text) => { const [r, g, b, a = 1] = text.match(/[\d.]+/g).map(Number); return a ? (r + g + b) / 3 : 255; }); });
  if (Math.abs(icon - behind) < 120) throw new Error(`the icon is lost: ${icon} on ${behind}`);
}, { ...phone, page: "people", touch: true });
test("phone: a tap opens the menu, and a tap beside it closes it", async (page) => {
  await page.waitForTimeout(400);
  const open = () => document.querySelector("#menu").matches(":popover-open"), at = await page.locator(".menu-bar button").first().boundingBox();
  await page.touchscreen.tap(at.x + 15, at.y + 15);
  await until(page, "the menu opens", open);
  await page.waitForTimeout(500);
  await page.touchscreen.tap(370, 500);
  await until(page, "it closes", () => !document.querySelector("#menu").matches(":popover-open"));
}, { ...phone, touch: true });
test("hero: its search finds the part and goes there", async (page) => {
  const rows = page.locator(".quick [role=option]"), find = async (words) => { await page.locator("#hero-need").fill(words); await page.keyboard.press("Enter"); await page.locator(".quick[open]").waitFor({ timeout: 4000 }); };
  await find("zebra");
  same(await rows.count(), 0, "for a word nobody uses");
  await page.keyboard.press("Escape");
  await find("I want to show a gantt chart");
  same(await rows.first().locator(".quick-name").textContent(), "Timeline");
  await page.keyboard.press("Escape");
  await find("pick a date");
  same(await rows.first().locator(".quick-name").textContent(), "Date and time");
  await page.keyboard.press("Enter");
  await page.waitForURL("**/choosing.html#date-time");
}, { page: "website" });
test("tooltip", async (page) => {
  await see(page, "#tooltip .button.icon");
  await page.locator("#tooltip .button.icon").first().hover();
  await until(page, "the tip opens", () => document.querySelector(".tip").matches(":popover-open"));
}, { page: "messages" });
test("tabs", async (page) => {
  await see(page, "#tab-loans");
  await page.click("#tab-loans");
  same([await page.locator("#panel-loans").isVisible(), await page.locator("#panel-details").isVisible()], [true, false]);
}, { page: "finding" });
test("first-time guide: next, then leave", async (page) => {
  await see(page, "[data-guide]");
  await page.locator("[data-guide]").click();
  const first = await page.locator("#guide-title").innerText();
  await page.locator(".guide [data-next]").click();
  await until(page, "the second step", (words) => document.querySelector("#guide-title")?.innerText !== words, first);
  await page.keyboard.press("Escape");
  await until(page, "gone", () => !document.querySelector(".guide"));
}, { page: "messages" });

test("finding a part by another library's name", async (page) => {
  const shown = () => page.evaluate(() => [...document.querySelectorAll(".sidebar-scroll li:not([hidden]) > a")].map((one) => one.hash));
  await page.locator(".find-part input").fill("gantt");
  same(await shown(), ["#timeline"]);
  await page.locator(".find-part [data-clear]").click();
  if ((await shown()).length < 50) throw new Error("the others did not come back");
  await page.locator(".find-part input").fill("gantt");
  await page.keyboard.press("Enter");
  await page.waitForURL("**/planning.html#timeline");
  await until(page, "it is on screen", () => { const { top } = document.querySelector("#timeline").getBoundingClientRect(); return top > -20 && top < innerHeight / 2; });
  await until(page, "the sidebar marks it", () => document.querySelector(".sidebar [aria-current]")?.hash === "#timeline");
});
test("an old address arrives on the page that has the part now", async (page) => {
  const old = page.url() + "#month";
  await page.goto("about:blank");
  await page.goto(old).catch(() => {}); // it leaves before it has finished loading
  await page.waitForURL("**/planning.html#month");
});
test("sidebar: a group folds, is remembered, and is still found", async (page) => {
  const group = page.locator(".sidebar h2 button", { hasText: "Typing" }), item = page.locator('.sidebar a[href$="#upload"]');
  same(await item.isVisible(), false, "folded at first");
  await group.click();
  await item.waitFor();
  await page.goto(page.url().replace("index", "people"));
  same(await item.isVisible(), true, "still open on the next page");
  await group.click();
  await item.waitFor({ state: "hidden" });
  await page.locator(".find-part input").fill("upload");
  await item.waitFor();
});
test("AI chat: asking, stopping, and a failure tried again", async (page) => {
  await see(page, ".chat");
  const busy = () => document.querySelector(".chat [aria-busy]"), idle = () => !document.querySelector(".chat [aria-busy]");
  await page.locator(".chat [data-ask]").first().click();
  await until(page, "it is answering", busy);
  await page.locator(".chat textarea").fill("Are we offline?");
  await page.getByRole("button", { name: "Stop" }).click();
  await until(page, "it stopped", idle);
  await page.locator(".chat textarea").press("Enter");
  await page.locator(".chat-answer .error").waitFor({ timeout: 8000 });
  await page.locator(".chat").getByRole("button", { name: "Try again" }).last().click();
  await until(page, "it is answering again", busy);
}, { page: "people" });
test("AI chat: files and speaking", async (page) => {
  await see(page, ".chat");
  const file = (name, type, bytes = 20) => ({ name, mimeType: type, buffer: Buffer.alloc(bytes, 1) });
  await page.locator(".chat input[type=file]").setInputFiles([file("prices.pdf", "application/pdf"), file("run.exe", "application/octet-stream"), file("notes.txt", "text/plain")]);
  same(await page.locator(".chat-write .chat-file").count(), 2, "files kept");
  await page.locator(".chat-problem", { hasText: "run.exe" }).waitFor();
  await page.getByRole("button", { name: "Remove notes.txt" }).click();
  await page.evaluate(() => { document.querySelector(".chat").listen = ({ signal, words }) => new Promise((done) => { words("what does"); words("what does it cost"); signal.addEventListener("abort", done); }); });
  await page.getByRole("button", { name: "Speak" }).click();
  await until(page, "the words are in the box", () => document.querySelector(".chat textarea").value === "what does it cost");
  await page.getByRole("button", { name: "Speak" }).click();
  await page.evaluate(() => document.querySelector(".chat").addEventListener("ask", ({ detail }) => { window.asked = [detail.text, detail.files.map((one) => one.name)]; }));
  await page.getByRole("button", { name: "Send", exact: true }).click();
  same(await page.evaluate(() => window.asked), ["what does it cost", ["prices.pdf"]]);
}, { page: "people" });
test("loans desk: a return, undone, then a longer loan", async (page) => {
  const says = (words) => until(page, words, (some) => document.querySelector("#summary").textContent.includes(some), words);
  await page.locator('.open-row[data-key="418"]').click();
  await page.locator("[data-return]").click();
  await says("7 tools are out. None is late");
  await page.getByRole("button", { name: "Undo" }).click();
  await says("The belt sander is 7 days late");
  await page.locator('.open-row[data-key="418"]').click();
  await page.locator("[data-extend]").click();
  await until(page, "the filter counts again", () => document.querySelector('[data-value="Overdue"] .count').textContent.trim() === "0");
}, { page: "screen-desk" });
test("comments: naming someone", async (page) => {
  await see(page, "#comments .thread-pen");
  await page.locator("#comments .thread-pen textarea").click();
  await page.keyboard.type("Can you check it, @ha");
  await page.locator(".mention-list").first().waitFor();
  await page.keyboard.press("Enter");
  await page.keyboard.type("today?");
  await page.keyboard.press("Control+Enter");
  await until(page, "the name is written in the comment", () => [...document.querySelectorAll("#comments .comment-text")].at(-1).querySelector(".mention"));
}, { page: "people" });
test("month calendar: moving and stretching an event", async (page) => {
  await page.evaluate(() => { window.moves = []; document.querySelector(".month").addEventListener("move", ({ detail: { id, from, to } }) => window.moves.push(`${id} ${from} ${to}`)); });
  await see(page, ".month-grid");
  const wide = (await page.locator(".month-cell").first().boundingBox()).width, moves = () => page.evaluate(() => window.moves);
  const told = (many) => until(page, `move ${many} is told`, (n) => window.moves.length >= n, many); // it is told just after the hand lets go
  let at = await rest(page, '.month-stroke[data-id="3"]');
  // What the mouse really touched, for when this fails on a machine nobody can look at
  await page.evaluate(() => {
    const name = (one) => one?.closest?.("[data-id]")?.dataset.id ?? `${one?.tagName} ${one?.className?.baseVal ?? one?.className ?? ""}`;
    window.touched = [];
    for (const type of ["pointerdown", "pointerup", "pointercancel", "lostpointercapture", "gotpointercapture", "dragstart", "scroll", "resize"]) addEventListener(type, (event) => window.touched.push(`${type} ${event.pointerType ?? ""} ${Math.round(event.clientX ?? 0)},${Math.round(event.clientY ?? 0)} ${name(event.target)}`), true);
  });
  await drag(page, at.x + 60, at.y + 10, at.x + 60 + wide * 2);
  try { await told(1); } catch (error) {
    const now = await page.locator('.month-stroke[data-id="3"]').first().boundingBox();
    throw new Error(`${error.message}. Was at ${JSON.stringify(at)}, now ${JSON.stringify(now)}, a day is ${wide}. ${await page.evaluate(() => window.touched.join("; "))}`);
  }
  same(await moves(), ["3 2026-12-12 2026-12-17"], "moved");
  await page.waitForTimeout(1200);
  at = await rest(page, '.month-stroke[data-id="2"]');
  await drag(page, at.x + at.width - 3, at.y + 10, at.x + at.width - 3 + wide * 2);
  await told(2);
  same((await moves()).at(-1), "2 2026-12-03 2026-12-05", "stretched");
}, { page: "planning" });
test("activity heatmap: the arrow keys", async (page) => {
  await see(page, ".heat");
  const name = () => page.evaluate(() => document.activeElement.getAttribute("aria-label"));
  await page.locator('.heat [role=gridcell][tabindex="0"]').focus();
  const first = await name();
  await page.keyboard.press("ArrowLeft");
  if (await name() === first) throw new Error("it stayed on the same day");
}, { page: "tables" });
test("icons: finding one", async (page) => {
  await page.locator("#find-icon").fill("trash");
  await until(page, "only a few are left", () => { const many = [...document.querySelectorAll("#icon-groups li")].filter((one) => one.offsetWidth).length; return many > 0 && many < 12; });
}, { page: "foundations" });

/* ---------- Layout ---------- */

test("board: dragging a card to another stage", async (page) => {
  await see(page, ".board");
  const from = await rest(page, '.board-card[data-id="1"] strong'), to = await rest(page, '.board-card[data-id="6"] strong');
  const was = await page.evaluate(() => document.querySelector('.board-card[data-id="1"]').closest(".board-column").dataset.id);
  await drag(page, from.x + 10, from.y + 8, to.x + 20, to.y + 10);
  await until(page, "the card is in the other stage", (old) => { const card = document.querySelector('.board-card[data-id="1"]'); return card.closest(".board-column").dataset.id !== old && !document.querySelector(".board-gap, .board-damp, [data-lifted]"); }, was);
}, { page: "planning" });
test("month calendar: painting an event", async (page) => {
  await see(page, ".month-grid");
  await page.locator("#month .month-stroke").first().waitFor();
  const before = await page.locator("#month .month-stroke").count();
  const at = await page.evaluate(() => [...document.querySelectorAll("#month [data-date]")].filter((one) => one.offsetWidth).slice(7, 10).map((one) => { const { x, width, bottom } = one.getBoundingClientRect(); return [x + width / 2, bottom - 8]; }));
  await drag(page, ...at[0], ...at[2]);
  await page.locator(".month-card input").waitFor({ timeout: 4000 });
  await page.keyboard.type("Fair");
  await page.keyboard.press("Enter");
  await until(page, "one stroke more, and dry", (n) => document.querySelectorAll("#month .month-stroke").length > n && !document.querySelector("#month [data-wet]"), before);
}, { page: "planning" });
test("timeline: moving, stretching and a save that fails", async (page) => {
  await page.evaluate(() => { window.plans = []; document.querySelector(".timeline").addEventListener("plan", ({ detail: { id, from, to } }) => window.plans.push(`${id} ${from} ${to}`)); });
  await see(page, ".timeline");
  await until(page, "the strokes are painted", () => !document.querySelector(".timeline").querySelector("[data-blank]"));
  const third = '.timeline [data-id="3"]', plans = () => page.evaluate(() => window.plans);
  let at = await rest(page, third);
  await drag(page, at.x + at.width / 2, at.y + 11, at.x + at.width / 2 - 133);
  same(await plans(), ["3 2026-12-19 2026-12-26"], "moved");
  at = await rest(page, third);
  await drag(page, at.x + at.width + 1, at.y + 11, at.x + at.width + 71);
  same((await plans()).at(-1), "3 2026-12-19 2026-12-28", "stretched");
  await page.locator('.timeline [data-id="6"]').focus();
  await page.keyboard.press("Shift+ArrowRight");
  await page.locator(".toasts").getByText("went back").waitFor({ timeout: 6000 });
  same((await page.locator('.timeline [data-id="6"]').getAttribute("aria-label")).includes("4 to 8 Jan"), true, "back where it was");
}, { page: "planning" });
test("comments: adding one", async (page) => {
  await see(page, "#comments textarea");
  const before = await page.locator("#comments .comment").count();
  await page.locator("#comments textarea").last().click();
  await page.keyboard.type("Looks fine.");
  await page.locator("#comments form button.button:visible").last().click();
  await until(page, "one comment more", (n) => document.querySelectorAll("#comments .comment").length === n + 1, before);
}, { page: "people" });

test("photo viewer: next, larger, a mark that fails then saves, and closing", async (page) => {
  await page.evaluate(() => { window.marked = []; document.querySelector(".shots").addEventListener("mark", ({ detail: { id, points, note } }) => window.marked.push([id, points.length > 5, note])); });
  const ready = () => until(page, "open and still", () => document.querySelector(".viewer").open && !document.querySelector(".viewer").hasAttribute("data-moving"));
  const title = () => page.locator("#viewer-name").innerText(), sheet = ".viewer-sheet";
  await see(page, ".shots");
  await page.locator(".shots a").first().click();
  await ready();
  same(await title(), "Belt sander from the side");
  await page.keyboard.press("ArrowRight");
  same(await title(), "Its cord, close up", "next");
  await page.keyboard.press("ArrowLeft");
  const before = await rest(page, sheet);
  await page.locator('.viewer [data-do="in"]').click();
  const after = await rest(page, sheet);
  if (after.width < before.width * 1.5) throw new Error("it did not get larger");
  await page.keyboard.press("0");
  await rest(page, sheet);
  await page.locator('.viewer [data-do="mark"]').click();
  const now = await rest(page, sheet), spot = (i) => [now.x + now.width * (0.35 + 0.1 * Math.cos(i / 3)), now.y + now.height * (0.6 + 0.12 * Math.sin(i / 3))];
  await page.mouse.move(...spot(0));
  await page.mouse.down();
  for (let i = 1; i < 20; i++) await page.mouse.move(...spot(i));
  await page.mouse.up();
  await page.keyboard.type("Worn wheel, offline");
  await page.keyboard.press("Enter");
  await page.locator(".viewer-form .error:visible").waitFor({ timeout: 5000 });
  await page.keyboard.press("Enter");
  await until(page, "the mark is in the list", () => document.querySelector(".viewer-list")?.textContent.includes("Worn wheel") && document.querySelector(".viewer-form").hidden);
  same(await page.evaluate(() => window.marked), [["1", true, "Worn wheel, offline"], ["1", true, "Worn wheel, offline"]], "sent");
  await page.keyboard.press("Escape");
  await until(page, "closed, and back at the photo", () => !document.querySelector(".viewer").open && document.activeElement === document.querySelector(".shots a"));
  same(await page.locator(".shots a").first().locator(".shot-marks [aria-hidden]").innerText(), "1", "marks shown");
  await page.locator(".shots a").nth(3).click();
  await ready();
  same(await page.locator(".viewer-file a").innerText(), "Open in a new tab", "a file");
}, { page: "windows" });

/* ---------- Colour and pages ---------- */

test("every ink can be chosen, and is remembered", async (page) => {
  await see(page, "[data-inks]");
  for (const [label, ink] of [["Copying pencil", "copying-pencil"], ["Verdigris", "verdigris"], ["Black and white", "black"], ["Graphite", "graphite"], ["Verdigris", "verdigris"]]) {
    await page.locator(".ink-choice", { hasText: label }).click();
    await until(page, label, (one) => document.documentElement.dataset.ink === one && !document.documentElement.hasAttribute("data-inking"), ink);
  }
  await page.reload();
  same(await page.evaluate(() => document.documentElement.dataset.ink), "verdigris", "after a reload");
}, { page: "foundations" });
test("hero: a lot of ink drips, and all of it comes to rest again", async (page) => {
  await see(page, "#hero .hero");
  await page.evaluate(() => { document.querySelector("#hero .hero").dataset.amount = 3; });
  const box = await page.locator("#hero .hero").first().boundingBox();
  await page.mouse.move(box.x + box.width * 0.7, box.y + 60);
  await page.mouse.move(box.x + box.width * 0.7, box.y + 80, { steps: 4 });
  // Well below the pointer, a small drop on its own
  await until(page, "a drop falls", (low) => [...document.querySelectorAll("#hero .hero .hero-tone > div > i")].some((one) => { const at = one.getBoundingClientRect(); return at.width > 2 && at.width < 40 && at.top > low; }), box.y + box.height * 0.72);
  await page.mouse.move(2, 2);
  await page.waitForTimeout(6000);
  await atRest(page);
}, { page: "website" });
test("link: a line is written under it, and leaves again", async (page) => {
  await see(page, "#links p a");
  const lines = () => page.evaluate(() => document.querySelectorAll("#links .link-line path").length);
  same(await lines(), 0, "at rest");
  await page.locator("#links p a").first().hover();
  await until(page, "a line", () => document.querySelector("#links p a .link-line path"));
  await page.locator("#links h3").hover();
  await until(page, "no line", () => !document.querySelector("#links .link-line"));
}, { page: "buttons" });
test("mark: it is drawn once, and as neat as asked", async (page) => {
  const item = page.locator(".questions details:has(.mark)").first(), mark = item.locator(".mark").first();
  await see(page, ".questions details:has(.mark)");
  if (await item.evaluate((one) => one.open)) { await item.locator("summary").click(); await page.waitForTimeout(700); }
  await item.evaluate((one) => one.addEventListener("animationstart", (event) => { if (event.animationName === "mark-ink") window.penStarted = true; })); // quick enough to miss by looking
  await item.locator("summary").click();
  await until(page, "the pen has started", () => window.penStarted);
  await until(page, "and finished", () => !document.querySelector(".questions .mark.inking"));
  const middle = () => mark.evaluate((one) => getComputedStyle(one).backgroundSize.split(",").pop().trim()), before = await middle();
  await page.evaluate(() => document.documentElement.style.setProperty("--tidy", "0")); // what the slider on the Messages page does
  if (await middle() === before) throw new Error("tidiness changed nothing");
}, { page: "website" });
test("ink: following can be turned off, and that is remembered", async (page) => {
  await see(page, "#ink .hero");
  const button = page.locator("#ink .hero .row .button"), covered = () => document.querySelector("#ink .hero .row .button").hasAttribute("data-inked");
  await button.hover();
  await until(page, "the button is covered", covered);
  await page.locator("[data-ink-follows]").uncheck();
  await see(page, "#ink .hero");
  await button.hover();
  await page.waitForTimeout(1200);
  same(await page.evaluate(covered), false, "covered while off");
  await page.reload();
  same(await page.locator("[data-ink-follows]").isChecked(), false, "after a reload");
  await page.locator("[data-ink-follows]").check();
  await see(page, "#ink .hero");
  await button.hover();
  await until(page, "covered again", covered);
}, { page: "foundations" });
test("hero: the ink goes around the button", async (page) => {
  await see(page, "#hero .hero .button");
  await page.waitForTimeout(500);
  await page.locator("#hero .hero .button").first().hover();
  await until(page, "the button is covered", () => document.querySelector("#hero .hero .button").hasAttribute("data-inked"));
}, { page: "website" });
test("asking for access", async (page) => {
  await page.locator("[data-ask] .button").first().click();
  await page.locator("[data-asked]").waitFor({ timeout: 5000 });
}, { page: "no-access" });
const screens = ["screen-desk", "screen-record", "screen-home"];
const groups = ["foundations", "buttons", "typing", "choosing", "finding", "tables", "planning", "people", "messages", "windows", "waiting", "website"];
for (const file of ["index", ...groups, ...screens, "sign-in", "not-found", "no-access"]) for (const scheme of ["light", "dark"]) {
  test(`${file} fits a phone, ${scheme}`, async (page) => {
    // Every section comes into view once, so everything that wakes up on scrolling does
    for (const part of await page.locator("section.sample").all()) { await part.evaluate((one) => one.scrollIntoView({ behavior: "instant" })); await page.waitForTimeout(30); }
    await page.waitForTimeout(300);
    const wide = await page.evaluate(() => [document.documentElement, ...document.querySelectorAll("section.sample")].filter((one) => one.scrollWidth > innerWidth).map((one) => one.id || "the page"));
    same(wide, [], "too wide");
  }, { ...phone, page: file, scheme });
}

for (const file of ["index", ...groups, ...screens, "sign-in", "no-access"]) test(`${file}: tapping a field does not zoom`, async (page) => {
  if (!await page.evaluate(() => matchMedia("(pointer: coarse)").matches)) throw new Error("this browser is not acting as a touch screen");
  const small = await page.evaluate(() => [...document.querySelectorAll("input, textarea, select")].filter((one) => !/checkbox|radio|range|hidden|file/.test(one.type) && parseFloat(getComputedStyle(one).fontSize) < 16).map((one) => one.id || one.className || one.type));
  same(small, [], "below 16px");
}, { ...phone, page: file, touch: true });

/* ---------- Running them ---------- */

const server = spawn(process.execPath, [join(root, "scripts/serve.mjs")], { env: { ...process.env, PORT: String(port) }, stdio: ["ignore", "pipe", "inherit"] });
await new Promise((ready, stop) => { server.stdout.once("data", ready); server.once("exit", () => stop(new Error("The sample display did not start."))); });
// Two tests run at once, each in a browser of its own: in Firefox, a click in one test ends a drag in the other when they share
const browsers = await Promise.all([1, 2].map(() => playwright[name].launch({ executablePath: process.env.BROWSER || undefined }))), [browser] = browsers;
const chosen = tests.filter((one) => one.title.toLowerCase().includes(only)), wrong = [], shaky = [], began = Date.now();

async function run(one, browser) {
  const context = await browser.newContext({ viewport: one.size ?? { width: 1280, height: 900 }, colorScheme: one.scheme ?? "light", hasTouch: one.touch ?? false });
  const page = await context.newPage(), errors = [];
  page.setDefaultTimeout(8000);
  page.on("pageerror", (error) => errors.push(error.message));
  try {
    await page.goto(`${address}/${one.page}.html`, { timeout: 30000 });
    await page.evaluate(() => document.fonts.ready.then(() => true));
    await one.run(page);
    if (errors.length) throw new Error(`script error: ${errors[0]}`);
    return null;
  } catch (error) {
    if (process.env.PICTURES) { mkdirSync(process.env.PICTURES, { recursive: true }); await page.screenshot({ path: join(process.env.PICTURES, `${name} ${one.title.replace(/[^\w-]+/g, " ").trim()}.png`) }).catch(() => {}); }
    return errors.length ? `script error: ${errors[0]}` : error.message.split("\n")[0];
  } finally { await context.close(); }
}
const queue = [...chosen];
await Promise.all(browsers.map(async (browser) => {
  for (let one; (one = queue.shift());) {
    let fault = await run(one, browser);
    // A second try tells a slow machine from a real fault. It is still reported
    if (fault) { const again = await run(one, browser); if (!again) shaky.push(`${one.title}: ${fault}`); fault = again; }
    if (fault) wrong.push(`${one.title}: ${fault}`);
    console.log(`${fault ? "FAILED" : "ok    "} ${one.title}`);
  }
}));
console.log(`\n${name} ${browser.version()}: ${chosen.length - wrong.length} of ${chosen.length} passed in ${Math.round((Date.now() - began) / 1000)} seconds.`);
if (shaky.length) console.log(`Passed only the second time:\n  ${shaky.join("\n  ")}`);
if (process.env.GITHUB_ACTIONS) for (const one of wrong) console.log(`::error title=${name}::${one}`); // shown on the page of the run, without opening the log
if (wrong.length) console.error(`Failed:\n  ${wrong.join("\n  ")}`);
await Promise.all(browsers.map((one) => one.close()));
server.removeAllListeners("exit");
server.kill();
process.exitCode = wrong.length || !chosen.length ? 1 : 0;
