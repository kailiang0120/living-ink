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
const [name, ...words] = process.argv.slice(2), only = words.join(" ").toLowerCase(), port = 4900 + ["chromium", "firefox", "webkit"].indexOf(name);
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
// Where something is, once it has stopped moving
async function rest(page, part) {
  let was = await page.locator(part).first().boundingBox();
  for (let i = 0; i < 40; i++) {
    await page.waitForTimeout(100);
    const now = await page.locator(part).first().boundingBox();
    if (Math.abs(now.x - was.x) + Math.abs(now.y - was.y) + Math.abs(now.width - was.width) < 0.05) return now;
    was = now;
  }
  throw new Error(`${part} never stops moving`);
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
});
test("date picker", async (page) => {
  await see(page, "#start");
  await page.locator("#date-time .picker button").first().click();
  const day = page.locator("#date-time td button:visible:not([disabled])").nth(9), number = await day.innerText();
  await day.click();
  same(Number((await page.inputValue("#start")).slice(-2)), Number(number), "day");
});
test("number: the + button", async (page) => {
  await see(page, "#loan-days");
  const before = Number(await page.inputValue("#loan-days")), more = page.locator(".number:has(#loan-days) button").last();
  await more.click();
  await more.click();
  same(Number(await page.inputValue("#loan-days")), before + 2);
});
test("tags: typing two and removing one", async (page) => {
  await see(page, "#skills");
  await page.click("#skills");
  await page.keyboard.type("Oak,Ash");
  await page.keyboard.press("Enter");
  same(await page.evaluate(() => document.querySelector("#skills").tags.slice(-2)), ["Oak", "Ash"]);
  const many = await page.evaluate(() => document.querySelector("#skills").tags.length);
  await page.locator(".tag-chip").first().click();
  await until(page, "one tag less", (n) => document.querySelector("#skills").tags.length === n - 1, many);
});
test("one-time code: wrong, then right", async (page) => {
  await see(page, "#otp");
  await page.click("#otp");
  await page.keyboard.type("999999");
  await until(page, "an error", () => document.querySelector("#otp").closest(".field").querySelector(".error")?.textContent);
  await page.keyboard.type("123456");
  await until(page, "accepted", () => document.querySelector("#otp").parentElement.dataset.state === "done");
});
test("edit in place", async (page) => {
  const part = "#edit-in-place .edit[data-name=title]";
  await see(page, part);
  await page.locator(`${part} button`).first().click();
  await page.keyboard.press("ControlOrMeta+a");
  await page.keyboard.type("New name");
  await page.keyboard.press("Enter");
  await until(page, "the new words", (one) => document.querySelector(one).innerText.trim() === "New name", part);
});
test("edit in place: long text grows", async (page) => {
  await see(page, "#edit-in-place .edit[data-name=note]");
  await page.locator("#edit-in-place .edit[data-name=note] button").first().click();
  const high = () => page.evaluate(() => document.querySelector(".edit-box textarea").offsetHeight), before = await high();
  await page.keyboard.type("Many long words here and there. ".repeat(12));
  if (await high() <= before) throw new Error("the box did not grow");
});
test("slider: keys and dragging", async (page) => {
  await see(page, "#slide-days");
  const value = async () => Number(await page.inputValue("#slide-days")), before = await value();
  await page.locator("#slide-days").focus();
  await page.keyboard.press("ArrowRight");
  same(await value(), before + 1, "key");
  const at = await page.locator("#slide-days").boundingBox(), knob = await page.evaluate(() => { const one = document.querySelector("#slide-days").closest(".slider-box").querySelector(".slider-knob").getBoundingClientRect(); return one.x + one.width / 2; });
  await drag(page, knob, at.y + at.height / 2, at.x + at.width - 4);
  if (await value() <= before + 1) throw new Error("dragging changed nothing");
});
test("steps: an empty first step says so", async (page) => {
  await see(page, "#steps form");
  await page.locator("#steps form button[type=submit]").first().click();
  await page.locator("#steps .error:visible").first().waitFor({ timeout: 4000 });
});

/* ---------- Feedback and navigation ---------- */

test("dialog: opens, Escape closes, focus returns", async (page) => {
  await see(page, "[data-dialog=dialog]");
  const button = page.locator("#dialog-part [data-dialog=dialog]").first(), label = (await button.innerText()).trim();
  await button.click();
  await until(page, "open", () => document.querySelector("#dialog").open);
  await page.keyboard.press("Escape");
  await until(page, "closed", () => !document.querySelector("#dialog").open);
  same(await focused(page), label, "focus");
});
test("menu", async (page) => {
  await see(page, "[popovertarget=menu-sort]");
  await page.locator("[popovertarget=menu-sort]").click();
  const item = page.locator("#menu-sort [role]").nth(1);
  await item.click();
  same(await item.getAttribute("aria-checked"), "true");
});
test("quick search", async (page) => {
  await page.keyboard.press("ControlOrMeta+k");
  await page.locator(".quick").waitFor({ timeout: 4000 });
  await page.keyboard.type("tool");
  await page.locator(".quick [role=option]:visible").first().waitFor({ timeout: 4000 });
});
test("tooltip", async (page) => {
  await see(page, "#tooltip .button.icon");
  await page.locator("#tooltip .button.icon").first().hover();
  await until(page, "the tip opens", () => document.querySelector(".tip").matches(":popover-open"));
});
test("tabs", async (page) => {
  await see(page, "#tab-loans");
  await page.click("#tab-loans");
  same([await page.locator("#panel-loans").isVisible(), await page.locator("#panel-details").isVisible()], [true, false]);
});
test("first-time guide: next, then leave", async (page) => {
  await see(page, "[data-guide]");
  await page.locator("[data-guide]").click();
  const first = await page.locator("#guide-title").innerText();
  await page.locator(".guide [data-next]").click();
  await until(page, "the second step", (words) => document.querySelector("#guide-title")?.innerText !== words, first);
  await page.keyboard.press("Escape");
  await until(page, "gone", () => !document.querySelector(".guide"));
});

test("finding a part by another library's name", async (page) => {
  const shown = () => page.evaluate(() => [...document.querySelectorAll(".sidebar-scroll li:not([hidden]) > a")].map((one) => one.hash));
  await page.locator(".find-part input").fill("gantt");
  same(await shown(), ["#timeline"]);
  await page.keyboard.press("Enter");
  await until(page, "it is on screen", () => { const { top } = document.querySelector("#timeline").getBoundingClientRect(); return top > -20 && top < innerHeight / 2; });
  await page.locator(".find-part [data-clear]").click();
  if ((await shown()).length < 50) throw new Error("the others did not come back");
});

/* ---------- Layout ---------- */

test("board: dragging a card to another stage", async (page) => {
  await see(page, ".board");
  const from = await rest(page, '.board-card[data-id="1"] strong'), to = await rest(page, '.board-card[data-id="6"] strong');
  const was = await page.evaluate(() => document.querySelector('.board-card[data-id="1"]').closest(".board-column").dataset.id);
  await drag(page, from.x + 10, from.y + 8, to.x + 20, to.y + 10);
  await until(page, "the card is in the other stage", (old) => { const card = document.querySelector('.board-card[data-id="1"]'); return card.closest(".board-column").dataset.id !== old && !document.querySelector(".board-gap, .board-damp, [data-lifted]"); }, was);
});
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
});
test("timeline: moving, stretching and a save that fails", async (page) => {
  await page.evaluate(() => { window.plans = []; document.querySelector(".timeline").addEventListener("plan", ({ detail: { id, from, to } }) => window.plans.push(`${id} ${from} ${to}`)); });
  await see(page, ".timeline");
  await until(page, "the strokes are painted", () => !document.querySelector(".timeline [data-blank]"));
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
});
test("comments: adding one", async (page) => {
  await see(page, "#comments textarea");
  const before = await page.locator("#comments .comment").count();
  await page.locator("#comments textarea").last().click();
  await page.keyboard.type("Looks fine.");
  await page.locator("#comments form button.button:visible").last().click();
  await until(page, "one comment more", (n) => document.querySelectorAll("#comments .comment").length === n + 1, before);
});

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
});

/* ---------- Colour and pages ---------- */

test("every ink can be chosen, and is remembered", async (page) => {
  await see(page, "[data-inks]");
  for (const [label, ink] of [["Copying pencil", "copying-pencil"], ["Verdigris", "verdigris"], ["Black and white", "black"], ["Graphite", "graphite"], ["Verdigris", "verdigris"]]) {
    await page.locator(".ink-choice", { hasText: label }).click();
    await until(page, label, (one) => document.documentElement.dataset.ink === one && !document.documentElement.hasAttribute("data-inking"), ink);
  }
  await page.reload();
  same(await page.evaluate(() => document.documentElement.dataset.ink), "verdigris", "after a reload");
});
test("hero: the ink goes around the button", async (page) => {
  await see(page, "#hero .hero .button");
  await page.waitForTimeout(500);
  await page.locator("#hero .hero .button").first().hover();
  await until(page, "the button is covered", () => document.querySelector("#hero .hero .button").hasAttribute("data-inked"));
});
test("asking for access", async (page) => {
  await page.locator("[data-ask] .button").first().click();
  await page.locator("[data-asked]").waitFor({ timeout: 5000 });
}, { page: "no-access" });
for (const file of ["index", "sign-in", "not-found", "no-access"]) for (const scheme of ["light", "dark"]) {
  test(`${file} fits a phone, ${scheme}`, async (page) => {
    // Every section comes into view once, so everything that wakes up on scrolling does
    for (const part of await page.locator("section.sample").all()) { await part.evaluate((one) => one.scrollIntoView({ behavior: "instant" })); await page.waitForTimeout(30); }
    await page.waitForTimeout(300);
    const wide = await page.evaluate(() => [document.documentElement, ...document.querySelectorAll("section.sample")].filter((one) => one.scrollWidth > innerWidth).map((one) => one.id || "the page"));
    same(wide, [], "too wide");
  }, { ...phone, page: file, scheme });
}

/* ---------- Running them ---------- */

const server = spawn(process.execPath, [join(root, "scripts/serve.mjs")], { env: { ...process.env, PORT: String(port) }, stdio: ["ignore", "pipe", "inherit"] });
await new Promise((ready, stop) => { server.stdout.once("data", ready); server.once("exit", () => stop(new Error("The sample display did not start."))); });
const browser = await playwright[name].launch({ executablePath: process.env.BROWSER || undefined });
const chosen = tests.filter((one) => one.title.toLowerCase().includes(only)), wrong = [], shaky = [], began = Date.now();

async function run(one) {
  const context = await browser.newContext({ viewport: one.size ?? { width: 1280, height: 900 }, colorScheme: one.scheme ?? "light" });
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
await Promise.all(Array.from({ length: 2 }, async () => {
  for (let one; (one = queue.shift());) {
    let fault = await run(one);
    // A second try tells a slow machine from a real fault. It is still reported
    if (fault) { const again = await run(one); if (!again) shaky.push(`${one.title}: ${fault}`); fault = again; }
    if (fault) wrong.push(`${one.title}: ${fault}`);
    console.log(`${fault ? "FAILED" : "ok    "} ${one.title}`);
  }
}));
console.log(`\n${name} ${browser.version()}: ${chosen.length - wrong.length} of ${chosen.length} passed in ${Math.round((Date.now() - began) / 1000)} seconds.`);
if (shaky.length) console.log(`Passed only the second time:\n  ${shaky.join("\n  ")}`);
if (wrong.length) console.error(`Failed:\n  ${wrong.join("\n  ")}`);
await browser.close();
server.removeAllListeners("exit");
server.kill();
process.exitCode = wrong.length || !chosen.length ? 1 : 0;
