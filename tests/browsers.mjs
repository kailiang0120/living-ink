// Uses every part the way a person would, in one real browser. GitHub runs it in three: .github/workflows/check.yml
//   node tests/browsers.mjs chromium|firefox|webkit [only these words in the name]
// It needs Playwright, which is never installed in this folder. Say where it is:
// To run them in parts side by side, give each PART=1/3, 2/3 and 3/3, and a PORT_FROM of its own.
//   PLAYWRIGHT=/somewhere/node_modules/playwright     BROWSER=/path/to/a/browser (optional)     PICTURES=/folder for failures (optional)
import { execFileSync, spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { build as buildSite } from "../scripts/site.mjs";
import { stylesFor } from "../scripts/slim.mjs";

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
}, { page: "states" });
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
}, { page: "selection" });
test("date picker", async (page) => {
  await see(page, "#start");
  await page.locator("#date-time .picker button").first().click();
  const day = page.locator("#date-time td button:visible:not([disabled])").nth(9), number = await day.innerText();
  await day.click();
  same(Number((await page.inputValue("#start")).slice(-2)), Number(number), "day");
}, { page: "selection" });
test("number: the + button", async (page) => {
  await see(page, "#loan-days");
  const before = Number(await page.inputValue("#loan-days")), more = page.locator(".number:has(#loan-days) button").last();
  await more.click();
  await more.click();
  same(Number(await page.inputValue("#loan-days")), before + 2);
}, { page: "inputs" });
test("tags: typing two and removing one", async (page) => {
  await see(page, "#skills");
  await page.click("#skills");
  await page.keyboard.type("Oak,Ash");
  await page.keyboard.press("Enter");
  same(await page.evaluate(() => document.querySelector("#skills").tags.slice(-2)), ["Oak", "Ash"]);
  const many = await page.evaluate(() => document.querySelector("#skills").tags.length);
  await page.locator(".tag-chip").first().click();
  await until(page, "one tag less", (n) => document.querySelector("#skills").tags.length === n - 1, many);
}, { page: "inputs" });
test("one-time code: wrong, then right", async (page) => {
  await see(page, "#otp");
  await page.click("#otp");
  await page.keyboard.type("999999");
  await until(page, "an error", () => document.querySelector("#otp").closest(".field").querySelector(".error")?.textContent);
  await page.keyboard.type("123456");
  await until(page, "accepted", () => document.querySelector("#otp").parentElement.dataset.state === "done");
}, { page: "inputs" });
const site = "https:/".concat("/example.com"); // no page here may lead outside, so the rules check looks for whole addresses
const noteText = (page) => page.evaluate(() => document.querySelector("#tool-note").value);
// An empty editor with the caret in it, and saving by itself still going on
const toEnd = process.platform === "darwin" ? "Meta+ArrowDown" : "Control+End"; // on a Mac, End only scrolls
async function blankNote(page, text = "") {
  await page.locator(".writer-page").waitFor();
  await see(page, ".writer-page");
  await page.evaluate((words) => { const area = document.querySelector("#tool-note"); area.value = words; area.dispatchEvent(new Event("input", { bubbles: true })); }, text);
  await page.locator(".writer-page > *").last().click();
  await page.keyboard.press(toEnd);
}
const paste = (page, html, text) => page.evaluate(([rich, plain]) => { const data = new DataTransfer(); if (rich) data.setData("text/html", rich); data.setData("text/plain", plain); const event = new ClipboardEvent("paste", { bubbles: true, cancelable: true, clipboardData: data }); if (!event.clipboardData?.types.length) Object.defineProperty(event, "clipboardData", { value: data }); document.querySelector(".writer-page").dispatchEvent(event); }, [html, text]);
const tool = (page, words) => page.locator(".writer-tools").getByRole("button", { name: words }).click();
test("writing editor: what is stored comes back the same", async (page) => {
  await page.locator(".writer-page").waitFor();
  const odd = await page.evaluate((site) => {
    const area = document.querySelector("#tool-note"), wrong = [];
    for (const text of [area.defaultValue, "**a***b*", "*x***y**", "One ==**both** of it== here", "2 \\* 3 \\* 4", "\\- not a list", "1\\. not a list", `[a **bold** link](${site}/a%28b%29)`, "- one\n  still one\n- two", "> said\n> twice", "a \\[note] and \\\\ a slash", "你好 **世界**"]) {
      area.value = text;
      area.dispatchEvent(new Event("input", { bubbles: true }));
      // Any change makes the editor write the text out again
      const page = document.querySelector(".writer-page");
      page.dispatchEvent(new InputEvent("input", { bubbles: true }));
      if (area.value !== text) wrong.push([text, area.value]);
    }
    return wrong;
  }, site);
  same(odd, []);
}, { page: "inputs" });
test("writing editor: typing, lists, Enter and Backspace", async (page) => {
  await blankNote(page);
  await page.keyboard.type("# Title");
  await page.keyboard.press("Enter");
  await page.keyboard.type("Some words");
  await page.keyboard.press("Enter");
  await page.keyboard.type("- one");
  await page.keyboard.press("Enter");
  await page.keyboard.type("two");
  await page.keyboard.press("Enter");
  await page.keyboard.press("Enter");
  await page.keyboard.type("after");
  same(await noteText(page), "# Title\n\nSome words\n\n- one\n- two\n\nafter");
  for (let i = 0; i < 6; i++) await page.keyboard.press("Backspace");
  await page.keyboard.type("!");
  same(await noteText(page), "# Title\n\nSome words\n\n- one\n- two!", "joined to the list");
  await page.keyboard.press("Shift+Enter");
  await page.keyboard.type("more");
  same(await noteText(page), "# Title\n\nSome words\n\n- one\n- two!\n  more", "a line in the same item");
}, { page: "inputs" });
test("writing editor: bold, mark and undo", async (page) => {
  await blankNote(page, "Check the belt now");
  await page.keyboard.press("Shift+ControlOrMeta+ArrowLeft").catch(() => {});
  await page.evaluate(() => { const text = document.querySelector(".writer-page p").firstChild; getSelection().setBaseAndExtent(text, 10, text, 14); });
  await page.waitForTimeout(60);
  await page.keyboard.press("ControlOrMeta+b");
  same(await noteText(page), "Check the **belt** now");
  await tool(page, "Mark");
  same(await noteText(page), "Check the ==**belt**== now");
  await until(page, "both buttons are pressed", () => [...document.querySelectorAll(".writer-tools [aria-pressed=true]")].length === 2);
  await page.keyboard.press("ControlOrMeta+z");
  await page.keyboard.press("ControlOrMeta+z");
  same(await noteText(page), "Check the belt now", "undone");
  await tool(page, "Redo");
  same(await noteText(page), "Check the **belt** now", "done again");
  await page.keyboard.press(toEnd);
  await page.keyboard.type(" ");
  await page.keyboard.press("ControlOrMeta+i");
  await page.keyboard.type("soon");
  await page.keyboard.press("ControlOrMeta+i");
  await page.keyboard.type(" ok");
  same(await noteText(page), "Check the **belt** now *soon* ok", "italic from here on");
}, { page: "inputs" });
test("writing editor: pasting keeps the shape, not the look, and nothing that runs", async (page) => {
  await blankNote(page);
  await paste(page, `<div style="color:red"><h2><b>Rules</b></h2><p>Be <b>kind</b>, <a href="javascript:alert(1)">bad</a> <a href="${site}/">good</a></p><script>window.ran = 1</script><img src=x onerror="window.ran = 1"><ul><li>one</li><li>two</li></ul></div>`, "x");
  same(await noteText(page), `# Rules\n\nBe **kind**, bad [good](${site}/)\n\n- one\n- two`);
  await page.keyboard.type(" three");
  same((await noteText(page)).slice(-11), "- two three", "the caret is after it");
  same(await page.evaluate(() => [window.ran ?? 0, document.querySelectorAll(".writer-page :is([style], img, script, h2)").length]), [0, 0]);
  await page.keyboard.press("ControlOrMeta+a");
  await page.keyboard.press("Backspace");
  same(await noteText(page), "", "all gone");
  await paste(page, "", "first\nsame\n\nsecond");
  same(await noteText(page), "first\nsame\n\nsecond", "plain words");
}, { page: "inputs" });
test("writing editor: every button says its name", async (page) => {
  await page.locator(".writer-page").waitFor();
  await see(page, ".writer-tools");
  const buttons = page.locator(".writer-tools button"), found = [];
  for (let i = 0; i < await buttons.count(); i++) {
    const name = await buttons.nth(i).getAttribute("aria-label");
    await buttons.nth(i).hover();
    await until(page, `a tip for ${name}`, (words) => document.querySelector(".tip").matches(":popover-open") && document.querySelector("#tip-words").innerText.startsWith(words), name);
    found.push(name);
  }
  same(found.join(), "Heading,Bold,Italic,Mark,Link,List,Numbered list,Quote,Undo,Redo");
}, { page: "inputs" });
test("writing editor: a link", async (page) => {
  await blankNote(page, "See the desk");
  await page.evaluate(() => { const text = document.querySelector(".writer-page p").firstChild; getSelection().setBaseAndExtent(text, 8, text, 12); });
  await page.waitForTimeout(60);
  await tool(page, "Link");
  await page.keyboard.type("javascript:alert(1)");
  await page.keyboard.press("Enter");
  await until(page, "a bad address is refused", () => document.querySelector(".writer-link .error")?.textContent.includes("example.com"));
  await page.keyboard.press("ControlOrMeta+a");
  await page.keyboard.type("example.com");
  await page.keyboard.press("Enter");
  same(await noteText(page), `See the [desk](${site}/)`);
  await page.keyboard.type(" now");
  same(await noteText(page), `See the [desk](${site}/) now`, "the link ends where it ended");
  await page.evaluate(() => { const text = document.querySelector(".writer-page a").firstChild; getSelection().setBaseAndExtent(text, 2, text, 2); });
  await page.waitForTimeout(60);
  await tool(page, "Link");
  same(await page.inputValue(".writer-link input"), `${site}/`, "its address");
  await page.locator(".writer-link").getByText("Remove link").click();
  same(await noteText(page), "See the desk now", "removed");
}, { page: "inputs" });
test("writing editor on a phone: the buttons stay in sight", async (page) => {
  await blankNote(page, Array.from({ length: 30 }, (_, i) => `Line ${i}`).join("\n\n"));
  const at = await rest(page, ".writer-tools"), bar = await page.locator(".menu-bar").boundingBox();
  if (Math.abs(at.y - bar.y - bar.height) > 2) throw new Error(`the buttons are at ${at.y}, under the bar at ${bar.y + bar.height}`);
  if (at.height > 50) throw new Error("the buttons take two rows");
}, { page: "inputs", ...phone });
test("writing editor: saves by itself, and says when it cannot", async (page) => {
  await blankNote(page, "Ready");
  const foot = (words) => until(page, words, (text) => document.querySelector(".writer-foot").innerText.includes(text), words);
  await page.keyboard.type(" offline");
  await foot("Not saved yet");
  same(await blocked(page), true, "leaving before it is saved");
  await foot("Not saved. Your words are still here.");
  await page.locator(".writer-foot button").click();
  await foot("Saved at");
  same(await blocked(page), false, "leaving after");
}, { page: "inputs" });
const heat = (form) => `#activity [data-form=${form}]`;
test("heatmap: never blank when a page opens straight at it", async (page) => {
  for (let i = 0; i < 4; i++) {
    await page.goto("about:blank");
    await page.goto(`${address}/data.html#activity`);
    await until(page, "the drops and strokes are drawn", () => { const all = [...document.querySelectorAll("#activity .heat")].filter((one) => { const { top, bottom } = one.getBoundingClientRect(); return top >= 0 && bottom <= innerHeight; }); return all.length && all.every((one) => !one.hasAttribute("data-waiting")); });
  }
}, { page: "data" });
test("heatmap strokes: a tip, and the arrow keys", async (page) => {
  await see(page, heat("strokes"));
  await rest(page, heat("strokes"));
  const said = () => page.evaluate(() => document.activeElement.getAttribute("aria-label"));
  await page.locator(`${heat("strokes")} [data-best]`).hover();
  await until(page, "the tip of the busiest day", () => document.querySelector(".tip").matches(":popover-open") && document.querySelector("#tip-words").innerText.startsWith("17 loans, Sat, 2 May"));
  await page.locator(`${heat("strokes")} [tabindex="0"]`).focus();
  if (!(await said()).includes("23 Dec")) throw new Error(`starts at ${await said()}`);
  await page.keyboard.press("ArrowUp");
  if (!(await said()).includes("23 Nov")) throw new Error(`up goes to ${await said()}`);
  await page.keyboard.press("Home");
  if (!(await said()).includes("1 Jan")) throw new Error(`Home goes to ${await said()}`);
}, { page: "data" });
test("heatmap ring: a month says its number", async (page) => {
  await see(page, heat("ring"));
  const middle = (words) => until(page, words, ([form, text]) => document.querySelector(`${form} .heat-middle`).innerText.replace(/\s+/g, " ") === text, [heat("ring"), words]);
  await middle("961 loans in 12 months");
  await page.locator(`${heat("ring")} .heat-month`).nth(5).hover();
  await middle("161 loans in June");
  await page.mouse.move(2, 2);
  await middle("961 loans in 12 months");
  await page.locator(`${heat("ring")} [tabindex="0"]`).focus();
  await page.keyboard.press("ArrowRight");
  await middle("48 loans in February");
}, { page: "data" });
test("heatmap hours: closed days are passed over", async (page) => {
  await see(page, heat("hours"));
  await page.locator(`${heat("hours")} [tabindex="0"]`).focus();
  await page.keyboard.press("End");
  same(await page.evaluate(() => document.activeElement.getAttribute("aria-label")), "2 visits, Saturday 19:00 to 20:00");
  await page.keyboard.press("ArrowDown");
  same(await page.evaluate(() => document.activeElement.getAttribute("aria-label")), "2 visits, Saturday 19:00 to 20:00", "Sunday is closed");
}, { page: "data" });
const saveBar = "#shop-form .save-bar", saveWords = (page, words) => until(page, words, ([bar, text]) => document.querySelector(`${bar} .save-words`).innerText.includes(text), [saveBar, words]);
const blocked = (page) => page.evaluate(() => !window.dispatchEvent(new Event("beforeunload", { cancelable: true })));
const saveHow = (page, how) => page.click(`[data-save-how] [value=${how}]`);
test("save bar: counts, warns, saves and dries", async (page) => {
  await see(page, "#shop-name");
  await saveWords(page, "Nothing to save");
  same(await blocked(page), false, "leaving a clean page");
  await page.fill("#shop-name", "Ampang Tools");
  await page.locator("#shop-form [name=remind]").uncheck();
  await saveWords(page, "2 changes not saved");
  same(await page.locator("#shop-form [data-changed]").count(), 2, "drops");
  same(await blocked(page), true, "leaving with changes");
  await page.fill("#shop-name", "Bangsar Tool Library");
  await saveWords(page, "1 change not saved");
  await page.locator(`${saveBar} button:not([type])`).click();
  await saveWords(page, "Saved");
  same(await page.locator("#shop-form [data-changed]").count(), 0, "drops after saving");
  same(await blocked(page), false, "leaving after saving");
}, { page: "inputs" });
test("a message never pushes away the button being pressed", async (page) => {
  await see(page, saveBar);
  await page.fill("#shop-note", "Bring it back dry.");
  await page.fill("#shop-name", "");
  const at = await rest(page, `${saveBar} button:not([type])`);
  await page.mouse.move(at.x + at.width / 2, at.y + 4);
  await page.mouse.down();
  await page.waitForTimeout(80);
  await page.mouse.up();
  await until(page, "it goes to the empty field", () => document.activeElement.id === "shop-name" && document.querySelector("#shop-name").getAttribute("aria-invalid") === "true");
}, { page: "inputs" });
test("save bar: discard and undo, with every kind of field", async (page) => {
  await see(page, "#shop-kinds");
  await page.click("#shop-kinds");
  await page.keyboard.type("Garden,");
  await page.locator("#shop-form .number button, #shop-form .stepper button, #shop-days ~ button").last().click();
  await page.locator("#shop-form .dropdown > .input").click();
  await page.locator("[role=option]:visible").nth(1).click();
  await saveWords(page, "3 changes not saved");
  const now = () => page.evaluate(() => Object.fromEntries(new FormData(document.querySelector("#shop-form")))), changed = await now();
  same([changed.branch, changed.days, changed.kinds], ["Ampang", "8", "Wood, Metal, Garden"], "changed");
  await page.locator(`${saveBar} button`, { hasText: "Discard" }).click();
  await saveWords(page, "Nothing to save");
  const back = await now();
  same([back.branch, back.days, back.kinds], ["Bangsar", "7", "Wood, Metal"], "discarded");
  await page.locator(".toast-action").click();
  await saveWords(page, "3 changes not saved");
  same(await now(), changed, "undone");
}, { page: "inputs" });
test("save bar: failing keeps everything, and someone was first", async (page) => {
  await see(page, "#shop-name");
  await page.fill("#shop-name", "Ampang Tools");
  await saveHow(page, "failed");
  await page.locator("#shop-name").focus();
  await page.keyboard.press("ControlOrMeta+s");
  await saveWords(page, "Not saved.");
  same(await page.inputValue("#shop-name"), "Ampang Tools", "still there");
  await saveHow(page, "conflict");
  await page.locator(saveBar).getByText("Try again").click();
  await saveWords(page, "Mei Ling changed");
  await page.locator(saveBar).getByText("Use theirs").click();
  await saveWords(page, "1 change not saved");
  same(await page.inputValue("#shop-form [name=opens]"), "10:00", "theirs");
  await page.locator(`${saveBar} button:not([type])`).click();
  await saveWords(page, "Mei Ling changed");
  await page.locator(saveBar).getByText("Keep mine").click();
  await saveWords(page, "Saved");
  same(await page.inputValue("#shop-name"), "Ampang Tools", "mine");
}, { page: "inputs" });
test("save bar on a phone: in sight, and a draft survives", async (page) => {
  await see(page, "#shop-name");
  await page.fill("#shop-name", "Ampang Tools");
  await saveWords(page, "1 change not saved");
  await see(page, "#shop-name");
  const at = await rest(page, saveBar);
  if (at.y + at.height > 813 || at.y > 780) throw new Error(`the bar is out of sight: ${at.y}`);
  page.on("dialog", (one) => one.accept());
  await page.reload();
  await saveWords(page, "We kept your changes");
  same(await page.inputValue("#shop-name"), "Ampang Tools", "draft");
  await page.locator(`${saveBar} button:not([type])`).click();
  await saveWords(page, "Saved");
  const done = await page.locator(saveBar).boundingBox();
  if (done.y > 780) throw new Error("Saved is out of sight");
}, { page: "inputs", ...phone });
test("edit in place", async (page) => {
  const part = "#edit-in-place .edit[data-name=title]";
  await see(page, part);
  await page.locator(`${part} button`).first().click();
  await page.keyboard.press("ControlOrMeta+a");
  await page.keyboard.type("New name");
  await page.keyboard.press("Enter");
  await until(page, "the new words", (one) => document.querySelector(one).innerText.trim() === "New name", part);
}, { page: "inputs" });
test("edit in place: long text grows", async (page) => {
  await see(page, "#edit-in-place .edit[data-name=note]");
  await page.locator("#edit-in-place .edit[data-name=note] button").first().click();
  const high = () => page.evaluate(() => document.querySelector(".edit-box textarea").offsetHeight), before = await high();
  await page.keyboard.type("Many long words here and there. ".repeat(12));
  if (await high() <= before) throw new Error("the box did not grow");
}, { page: "inputs" });
test("slider: keys and dragging", async (page) => {
  await see(page, "#slide-days");
  const value = async () => Number(await page.inputValue("#slide-days")), before = await value();
  await page.locator("#slide-days").focus();
  await page.keyboard.press("ArrowRight");
  same(await value(), before + 1, "key");
  const at = await page.locator("#slide-days").boundingBox(), knob = await page.evaluate(() => { const one = document.querySelector("#slide-days").closest(".slider-box").querySelector(".slider-knob").getBoundingClientRect(); return one.x + one.width / 2; });
  await drag(page, knob, at.y + at.height / 2, at.x + at.width - 4);
  if (await value() <= before + 1) throw new Error("dragging changed nothing");
}, { page: "selection" });
test("slider: the number can be typed, and names pressed", async (page) => {
  await see(page, "#slide-days");
  const value = (id) => page.inputValue(id), knob = async (id) => { await page.waitForTimeout(500); const one = await page.evaluate((id) => { const input = document.querySelector(id), all = [...input.closest(".slider-box").querySelectorAll("input[type=range]")], box = input.closest(".slider-box").querySelectorAll(".slider-knob")[all.indexOf(input)].getBoundingClientRect(); return [box.x + box.width / 2, box.y + box.height / 2]; }, id); return one; };
  await page.mouse.click(...await knob("#slide-days"));
  await page.locator(".slider-type").waitFor({ timeout: 2000 });
  await page.keyboard.type("12");
  await page.keyboard.press("Enter");
  same([await value("#slide-days"), await page.locator(".slider-type").count(), await page.evaluate(() => document.activeElement.id)], ["12", 0, "slide-days"], "typed");
  await page.keyboard.press("9");
  await page.keyboard.press("9");
  await page.keyboard.press("Escape");
  same(await value("#slide-days"), "12", "Escape keeps the old one");
  await page.keyboard.press("9");
  await page.keyboard.press("9");
  await page.keyboard.press("Enter");
  same(await value("#slide-days"), "14", "too much goes to the end");
  const to = '#slider .slider-pair input[aria-label="To"]';
  await page.mouse.click(...await knob(to));
  await page.keyboard.type("545");
  await page.keyboard.press("Enter");
  same(await value(to), "545", "between two steps");
  await page.keyboard.press("ArrowRight");
  same(Number(await value(to)) % 10, 0, "the arrows go back to the steps");
  await page.locator("#slider .slider-ends button", { hasText: "Daily" }).click();
  same(await value("#slide-remind"), "3", "pressed a name");
}, { page: "selection" });
test("colour picker: keys say each value, Escape gives it back and Enter keeps it", async (page) => {
  await see(page, "#tag-colour");
  const value = () => page.inputValue("#tag-colour"), was = await value();
  const button = page.locator("#colour-picker .mixer-field > .input").first(), open = () => button.getAttribute("aria-expanded");
  const now = () => page.evaluate(() => [document.activeElement.getAttribute("aria-label"), document.activeElement.getAttribute("aria-valuetext")]);
  await button.focus();
  await page.keyboard.press("Enter");
  same((await now())[0], "Strength", "starts on the pad");
  await page.keyboard.press("Shift+ArrowUp");
  same((await now())[0], "Lightness", "up and down are lightness");
  if (!/^\d+%, \w+$/.test((await now())[1])) throw new Error(`not said in words: ${(await now())[1]}`);
  if (await value() === was) throw new Error("the keys changed nothing");
  await page.keyboard.press("Escape");
  same([await value(), await open()], [was, "false"], "Escape");
  await page.keyboard.press("Enter");
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Enter");
  same([await value() === was, await open()], [false, "false"], "Enter");
}, { page: "selection" });
test("colour picker: a typed code, a ready colour, and words on how it reads", async (page) => {
  await see(page, "#tag-colour");
  const value = () => page.inputValue("#tag-colour"), hex = (digits) => "#" + digits;
  await page.evaluate(() => { window.heard = []; for (const type of ["input", "change"]) document.querySelector("#colour-picker").addEventListener(type, (event) => window.heard.push(`${type} ${event.target.id}`)); });
  await page.locator("#colour-picker .mixer-field > .input").first().click();
  const panel = page.locator(".mixer:popover-open"), code = panel.getByRole("textbox", { name: "Colour code" }), words = panel.locator(".mixer-note > :first-child");
  await code.fill("fff");
  await code.press("Enter");
  same(await value(), hex("ffffff"), "three digits");
  same(await page.evaluate(() => window.heard), ["input tag-colour", "change tag-colour"], "only the real input is heard");
  await page.locator("#colour-picker .mixer-field > .input").first().click();
  same(await words.innerText(), "Too pale for text on paper");
  await code.fill("rgb(0, 0, 0)");
  same(await value(), hex("000000"));
  await until(page, "the words follow in the next frame", () => document.querySelector(".mixer:popover-open .mixer-note > :first-child").innerText === "Easy to read on paper");
  await code.fill("nonsense");
  await code.press("Enter");
  same([await value(), await code.getAttribute("aria-invalid")], [hex("000000"), "true"], "a wrong code changes nothing");
  await panel.locator(".ink-choice").nth(1).click();
  await until(page, "the ready colour is chosen", () => document.querySelector(".mixer:popover-open input[type=radio]:checked")?.value === document.querySelector("#tag-colour").value);
  same(await code.inputValue(), (await value()).toUpperCase(), "the code follows");
  await atRest(page);
}, { page: "selection" });
test("colour picker: dragging, and a grey keeps its hue", async (page) => {
  await see(page, "#tag-colour");
  await page.locator("#colour-picker .mixer-field > .input").first().click();
  const hue = () => page.locator(".mixer:popover-open").getByRole("slider", { name: "Hue" }).inputValue(), before = await hue();
  const pad = await rest(page, ".mixer:popover-open .mixer-pad");
  await drag(page, pad.x + pad.width / 2, pad.y + pad.height / 2, pad.x - 60, pad.y + pad.height / 2);
  const [r, g, b] = (await page.inputValue("#tag-colour")).slice(1).match(/../g);
  same([r === g && g === b, await hue()], [true, before], "grey, and the hue stays");
  const inside = await page.evaluate(() => { const pad = document.querySelector(".mixer:popover-open .mixer-pad").getBoundingClientRect(), drop = document.querySelector(".mixer:popover-open .mixer-drop").getBoundingClientRect(); return drop.left >= pad.left && drop.right <= pad.right && drop.top >= pad.top && drop.bottom <= pad.bottom; });
  same(inside, true, "the drop stays on the pad");
}, { page: "selection" });
for (const page of ["foundations", "icons", "actions", "inputs", "selection", "navigation", "data", "planning", "people", "ai", "feedback", "overlays", "states", "website"]) test(`nothing on ${page} grows by itself`, async (view) => {
  const sizes = () => view.evaluate(() => [...document.querySelectorAll(".sample .panel, .sample .field, .sample .slider-box, .sample > *")].map((one) => one.offsetWidth));
  await view.waitForTimeout(800);
  const before = await sizes();
  await view.waitForTimeout(700);
  same(await sizes(), before, "widths");
}, { page });
test("slider: the number rises above a finger", async (page) => {
  await see(page, "#slide-days");
  const above = () => page.evaluate(() => { const knob = document.querySelector("#slide-days").closest(".slider-box").querySelector(".slider-knob"); return Math.round(knob.getBoundingClientRect().top - knob.firstChild.getBoundingClientRect().top); });
  const touch = (type) => page.evaluate((type) => document.querySelector("#slide-days").dispatchEvent(new PointerEvent(type, { pointerType: "touch", bubbles: true })), type);
  await touch("pointerdown");
  await page.waitForTimeout(700);
  if (await above() < 40) throw new Error("the number stays under the finger");
  await touch("pointerup");
  await page.waitForTimeout(700);
  same(Math.abs(await above()) < 2, true, "and comes back");
}, { page: "selection" });
test("steps: an empty first step says so", async (page) => {
  await see(page, "#steps form");
  await page.locator("#steps form button[type=submit]").first().click();
  await page.locator("#steps .error:visible").first().waitFor({ timeout: 4000 });
}, { page: "inputs" });

/* ---------- Feedback and navigation ---------- */

const inked = (page, name) => until(page, `the ink reaches ${name}`, (one) => document.querySelector("#tree-files [data-inked] > .tree-row > .tree-name")?.textContent === one, name);
const paneWidths = (page) => page.evaluate(() => [...document.querySelector("#resize .panes").children].filter((one) => !one.matches(".panes-line")).map((one) => Math.round(one.getBoundingClientRect().width)));
const paneLine = async (page, i) => { const box = await page.locator("#resize .panes-line").nth(i).boundingBox(); return { x: box.x + box.width / 2, y: box.y + 100 }; };
test("resizable panels: dragging, the smallest size, closing and opening", async (page) => {
  await see(page, "#resize .panes");
  const start = await paneWidths(page);
  let at = await paneLine(page, 0);
  await drag(page, at.x, at.y, at.x + 80);
  same(await paneWidths(page), [start[0] + 80, start[1] - 80, start[2]], "follows the pointer");
  at = await paneLine(page, 0);
  await drag(page, at.x, at.y, at.x - 600);
  same((await paneWidths(page))[0], 170, "stops at its smallest");
  // Just past the smallest it resists. Well past half of it, the last panel closes
  at = await paneLine(page, 1);
  await drag(page, at.x, at.y, at.x + start[2] - 100);
  same((await paneWidths(page))[2], 160, "resists");
  at = await paneLine(page, 1);
  await drag(page, at.x, at.y, at.x + 140);
  await until(page, "closed", () => document.querySelector("#resize .panes").lastElementChild.getBoundingClientRect().width < 1);
  same(await page.locator("#resize .panes-line").nth(1).getAttribute("aria-valuetext"), "Borrower closed");
  await rest(page, "#resize .panes-line >> nth=1");
  at = await paneLine(page, 1);
  await page.mouse.click(at.x, at.y);
  await until(page, "a press opens it again", () => document.querySelector("#resize .panes").lastElementChild.getBoundingClientRect().width > 150);
  await page.mouse.move(0, 0);
  await page.waitForTimeout(600);
  await atRest(page);
}, { page: "overlays" });
test("resizable panels: keys, Escape, double click, and remembered", async (page) => {
  await see(page, "#resize .panes");
  const start = await paneWidths(page), line = page.locator("#resize .panes-line").first();
  await line.focus();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Shift+ArrowRight");
  same((await paneWidths(page))[0], start[0] + 80, "arrows");
  await page.keyboard.press("Home");
  same([(await paneWidths(page))[0], await line.getAttribute("aria-valuenow") === await line.getAttribute("aria-valuemin")], [170, true], "Home");
  await page.locator("#resize .panes-line").nth(1).focus();
  await page.keyboard.press("Enter");
  await until(page, "Enter closes", () => document.querySelector("#resize .panes").lastElementChild.getBoundingClientRect().width < 1);
  await page.reload();
  await see(page, "#resize .panes");
  same([(await paneWidths(page))[0], (await paneWidths(page))[2]], [170, 0], "after a reload");
  await page.locator("#resize .panes-line").nth(1).focus();
  await page.keyboard.press("Enter");
  await until(page, "Enter opens", () => document.querySelector("#resize .panes").lastElementChild.getBoundingClientRect().width > 150);
  await rest(page, "#resize .panes-line >> nth=1");
  let at = await paneLine(page, 0);
  await page.mouse.dblclick(at.x, at.y);
  await until(page, "the starting sizes", (wide) => Math.abs(document.querySelector("#resize .panes").firstElementChild.getBoundingClientRect().width - wide) < 2, start[0]);
  await rest(page, "#resize .panes-line >> nth=0");
  at = await paneLine(page, 0);
  await page.mouse.move(at.x, at.y);
  await page.mouse.down();
  await page.mouse.move(at.x + 90, at.y, { steps: 6 });
  await page.keyboard.press("Escape");
  await page.mouse.up();
  await until(page, "Escape puts it back", (wide) => Math.abs(document.querySelector("#resize .panes").firstElementChild.getBoundingClientRect().width - wide) < 2, start[0]);
}, { page: "overlays" });
test("resizable panels on a phone: they follow each other, with no lines", async (page) => {
  await see(page, "#resize .panes");
  same(await page.locator("#resize .panes-line:visible").count(), 0, "lines");
  same(await page.evaluate(() => { const all = [...document.querySelector("#resize .panes").children].filter((one) => !one.matches(".panes-line")).map((one) => one.getBoundingClientRect()); return all.every((one, i) => one.height > 0 && (!i || one.top >= all[i - 1].bottom - 1)); }), true, "stacked in order");
}, { ...phone, page: "overlays" });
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
  same(await page.evaluate(() => [document.activeElement.matches("[data-inked]:focus-visible"), getComputedStyle(document.activeElement.firstElementChild, "::before").boxShadow.split("inset").length > 2]), [true, true], "the keyboard is seen on the chosen file, on top of its ink");
  await page.keyboard.type("op");
  same(await page.evaluate(() => document.activeElement.querySelector(".tree-name").textContent), "Opening hours.txt", "typing a name");
}, { page: "navigation" });
test("folder tree: a folder that fails, then opens", async (page) => {
  await see(page, "#tree-files");
  await page.locator("#tree-files .tree-row", { hasText: "Shared drive" }).click();
  await page.locator("#tree-files .tree-says button").click();
  await page.locator("#tree-files .tree-row", { hasText: "Loan rules" }).click();
  await inked(page, "Loan rules.pdf");
}, { page: "navigation" });

test("dialog: opens, Escape closes, focus returns", async (page) => {
  await see(page, "[data-dialog=dialog]");
  const button = page.locator("#dialog-part [data-dialog=dialog]").first(), label = (await button.innerText()).trim();
  await button.click();
  await until(page, "open", () => document.querySelector("#dialog").open);
  await page.keyboard.press("Escape");
  await until(page, "closed", () => !document.querySelector("#dialog").open);
  same(await focused(page), label, "focus");
}, { page: "overlays" });
test("menu", async (page) => {
  await see(page, "[popovertarget=menu-sort]");
  await page.locator("[popovertarget=menu-sort]").click();
  const item = page.locator("#menu-sort [role]").nth(1);
  await item.click();
  same(await item.getAttribute("aria-checked"), "true");
}, { page: "actions" });
test("joined buttons: the arrow opens its menu, and focus returns", async (page) => {
  await see(page, "#joined");
  const arrow = page.getByRole("button", { name: "Other ways to lend" });
  await arrow.focus();
  await page.keyboard.press("ArrowDown");
  await until(page, "the first item has focus", () => document.activeElement.textContent.trim() === "Lend for 7 days");
  // It hangs from the whole of the split button, not only from the arrow
  const [menu, whole] = [await rest(page, "#menu-lend"), await page.locator("#joined .joined").first().boundingBox()];
  if (Math.abs(menu.x - whole.x) > 1) throw new Error(`the menu starts at ${menu.x}, the button at ${whole.x}`);
  await page.keyboard.press("Escape");
  await until(page, "closed", () => !document.querySelector("#menu-lend").matches(":popover-open"));
  same(await focused(page), "Other ways to lend", "focus");
}, { page: "actions" });
test("folding section: opening, one at a time, and the words that keep count", async (page) => {
  await see(page, "#folds");
  const open = (name) => page.evaluate((words) => [...document.querySelectorAll("#folds details")].find((one) => one.querySelector("summary span").textContent === words).open, name);
  const press = (name) => page.locator("#folds summary", { hasText: name }).click();
  await press("Late fees");
  same([await open("Reminders"), await open("Late fees")], [true, true], "several at once");
  await press("Late fees");
  await until(page, "it closes again", () => !document.querySelectorAll("#folds-settings details")[1].open && !document.querySelector("#folds [data-moving]"));
  await page.locator("#folds label", { hasText: "Every day while it is late" }).click();
  same(await page.locator("#folds [data-count-on]").innerText(), "3 of 4 on");
  await page.locator("#folds summary", { hasText: "While you have it" }).focus();
  await page.keyboard.press("Enter");
  await until(page, "the other one closes", () => [...document.querySelectorAll("#folds .panel:last-child details")].map((one) => one.open).join() === "false,true,false");
}, { page: "navigation" });
test("folding section: a mistake inside a closed one is opened", async (page) => {
  await page.evaluate(() => document.querySelector("#folds").insertAdjacentHTML("beforeend", '<form id="fold-form"><div class="folds"><details><summary><span>Fee</span></summary><div><div class="field"><label for="fold-need">Fee</label><input class="input" id="fold-need" required data-error="Enter a fee."></div></div></details></div><button>Save</button></form>'));
  await page.locator("#fold-form button").click();
  same([await page.evaluate(() => document.querySelector("#fold-form details").open), await focused(page)], [true, "fold-need"]);
}, { page: "navigation" });
test("hover card: opens, stays under the pointer, and Escape closes it", async (page) => {
  await see(page, "#peek");
  const link = page.locator("[data-peek=peek-farid]"), open = () => document.querySelector(".peek").matches(":popover-open");
  await link.hover();
  await until(page, "it opens", open);
  const card = await rest(page, ".peek");
  await page.mouse.move(card.x + 60, card.y + 40, { steps: 6 });
  await page.waitForTimeout(500);
  same(await page.evaluate(open), true, "with the pointer inside");
  await page.keyboard.press("Escape");
  same(await page.evaluate(open), false, "after Escape");
  await link.hover();
  await until(page, "it opens again", open);
  await page.mouse.move(5, 5);
  await until(page, "it closes when the pointer leaves", () => !document.querySelector(".peek").matches(":popover-open"));
}, { page: "overlays" });
test("hover card: loading, failing, and then kept", async (page) => {
  await see(page, "#peek");
  const link = page.locator("[data-peek][data-sample=ladder]"), says = (words) => until(page, words, (text) => document.querySelector(".peek:popover-open")?.textContent.includes(text), words);
  await link.hover();
  await says("Loading extension ladder");
  await says("did not load");
  await page.keyboard.press("Escape");
  await page.mouse.move(5, 5);
  await link.hover();
  await says("wall rack");
  await page.keyboard.press("Escape");
  await page.mouse.move(5, 5);
  await link.hover();
  await until(page, "it opens", () => document.querySelector(".peek").matches(":popover-open"));
  same(await page.locator(".peek .loader").count(), 0, "loaders the third time");
}, { page: "overlays" });
test("hover card on a phone: a tap only follows the link", async (page) => {
  await see(page, "#peek");
  await page.locator("[data-peek=peek-farid]").evaluate((one) => one.addEventListener("click", (event) => { event.preventDefault(); one.dataset.pressed = ""; }));
  await page.locator("[data-peek=peek-farid]").tap();
  await page.waitForTimeout(700);
  same(await page.evaluate(() => [document.querySelector("[data-peek=peek-farid]").hasAttribute("data-pressed"), document.querySelector(".peek").matches(":popover-open")]), [true, false]);
}, { ...phone, page: "overlays", touch: true });
test("right-click menu: opens at the pointer, for the right row, and stays in the window", async (page) => {
  await see(page, "#menu-part");
  const row = await page.locator("#menu-part tbody tr").nth(1).boundingBox(), at = [row.x + 120, row.y + 20];
  await page.mouse.click(...at, { button: "right" });
  await until(page, "it opens", () => document.querySelector("#menu-loan").matches(":popover-open"));
  const menu = await rest(page, "#menu-loan");
  if (Math.abs(menu.x - at[0]) > 3 || Math.abs(menu.y - at[1]) > 4) throw new Error(`the menu is at ${menu.x}, ${menu.y} and not at ${at}`);
  same(await page.evaluate(() => document.querySelector("#menu-loan").about.dataset.name), "Extension ladder");
  await page.locator("#menu-loan [role=menuitem]").first().click();
  await page.getByText("Return recorded for: Extension ladder.").waitFor();
  // In the corner of a small window it turns to the other side
  await page.setViewportSize({ width: 700, height: 420 });
  await see(page, "#menu-part tbody tr:last-child");
  const last = await page.locator("#menu-part tbody tr").last().boundingBox();
  await page.mouse.click(last.x + last.width - 60, last.y + 10, { button: "right" });
  await until(page, "it opens again", () => document.querySelector("#menu-loan").matches(":popover-open"));
  const box = await rest(page, "#menu-loan");
  if (box.x < 0 || box.y < 0 || box.x + box.width > 700 || box.y + box.height > 420) throw new Error(`outside the window: ${JSON.stringify(box)}`);
  await page.mouse.click(3, 3);
  await until(page, "a press outside closes it", () => !document.querySelector("#menu-loan").matches(":popover-open"));
}, { page: "actions" });
test("right-click menu: with the keyboard, and its button says the same row", async (page) => {
  await see(page, "#menu-part");
  const button = page.getByRole("button", { name: "More actions, Heat gun" }), open = () => document.querySelector("#menu-loan").matches(":popover-open"), about = () => page.evaluate(() => document.querySelector("#menu-loan").about?.dataset.name);
  await button.focus();
  await page.keyboard.press("Shift+F10");
  await until(page, "it opens with focus inside", () => document.querySelector("#menu-loan").contains(document.activeElement));
  same(await about(), "Heat gun");
  await page.keyboard.press("Escape");
  await until(page, "closed", () => !document.querySelector("#menu-loan").matches(":popover-open"));
  same(await focused(page), "More actions, Heat gun", "focus");
  await page.getByRole("button", { name: "More actions, Belt sander" }).click();
  await until(page, "its button opens it", open);
  same(await about(), "Belt sander", "from the button");
}, { page: "actions" });
test("right-click menu: links and selected text keep the browser's own", async (page) => {
  await see(page, "#menu-part");
  const ours = (part) => page.evaluate((where) => { const one = document.querySelector(where), box = one.getBoundingClientRect(), at = { bubbles: true, cancelable: true, clientX: box.left + 8, clientY: box.top + 8 }; one.dispatchEvent(new PointerEvent("pointerdown", { ...at, pointerType: "mouse", button: 2 })); const taken = !one.dispatchEvent(new MouseEvent("contextmenu", at)); document.querySelector("#menu-loan:popover-open")?.hidePopover(); return taken; }, part);
  await page.evaluate(() => document.querySelector("#menu-part tbody th .quiet").insertAdjacentHTML("afterend", ' <a href="#menu-part" id="own-link">Open</a>'));
  same(await ours("#own-link"), false, "on a link");
  same(await ours("#menu-part tbody th .quiet"), true, "on words");
  await page.evaluate(() => getSelection().selectAllChildren(document.querySelector("#menu-part tbody th .quiet")));
  same(await ours("#menu-part tbody th .quiet"), false, "on selected words");
}, { page: "actions" });
test("right-click menu on a phone: a long press opens it and stays open, a scroll does not", async (page) => {
  await see(page, "#menu-part");
  // Playwright has no long press, so the finger is played by its events
  const finger = (type, down = 0) => page.evaluate(([kind, dy]) => { const one = document.querySelector("#menu-part tbody th .quiet"), box = one.getBoundingClientRect(); one.dispatchEvent(new PointerEvent(kind, { bubbles: true, cancelable: true, pointerType: "touch", isPrimary: true, clientX: box.left + 10, clientY: box.top + 8 + dy })); }, [type, down]);
  const open = () => document.querySelector("#menu-loan").matches(":popover-open");
  await finger("pointerdown");
  await finger("pointermove", 30);
  await page.waitForTimeout(700);
  same(await page.evaluate(open), false, "after moving");
  await finger("pointerup");
  await finger("pointerdown");
  await until(page, "it opens", open);
  await finger("pointerup");
  await page.waitForTimeout(200);
  same(await page.evaluate(open), true, "after letting go");
}, { ...phone, page: "actions", touch: true });
const recording = '#player figure[data-kind="sound"] >> nth=0';
// The sample's tune is made in the page, and is ready once its length is known
async function tune(page) {
  if (name === "webkit" && process.platform === "win32") return false; // WebKit for Windows loads no sound. Safari does, and GitHub tests it on a Mac
  await see(page, "#player");
  await until(page, "the recording is ready", () => document.querySelector("#player audio").readyState > 0 && Boolean(document.querySelector("#player .player-ink path").getAttribute("d")));
  return true;
}
test("player: plays and pauses, one at a time, and rests", async (page) => {
  if (!await tune(page)) return;
  const sound = page.locator(recording), playing = () => page.evaluate(() => [...document.querySelectorAll("#player audio")].map((one) => !one.paused));
  await sound.locator(".player-play").click();
  await until(page, "it plays on", () => document.querySelector("#player audio").currentTime > 0.3);
  same(await sound.locator(".player-play").getAttribute("aria-label"), "Pause");
  await page.evaluate(() => { const one = document.querySelector("#player figure").cloneNode(false); one.innerHTML = `<audio controls src="${document.querySelector("#player audio").src}"></audio>`; one.id = "second"; document.querySelector("#player figure").after(one); });
  await page.locator("#second .player-play").click();
  await until(page, "the first one stops", () => document.querySelector("#player audio").paused);
  same((await playing()).slice(0, 2), [false, true], "one at a time");
  await page.keyboard.press("k");
  await until(page, "K pauses", () => document.querySelector("#second audio").paused);
  await page.waitForTimeout(700);
  await atRest(page);
}, { page: "overlays" });
test("player: the line by keys and by dragging", async (page) => {
  if (!await tune(page)) return;
  const sound = page.locator(recording), line = sound.locator("input[type=range]"), at = () => sound.locator("audio").evaluate((one) => Math.round(one.currentTime));
  await line.focus();
  await page.keyboard.press("ArrowRight");
  same(await at(), 5, "arrow");
  same(await line.getAttribute("aria-valuetext"), "5 seconds of 20 seconds");
  // The drop is on the line, at the front of the ink
  const off = await sound.locator(".player-line").evaluate((one) => {
    const ink = one.querySelector(".heard path"), share = parseFloat(ink.getAttribute("stroke-dasharray")) / ink.getAttribute("pathLength"), at = ink.getPointAtLength(share * ink.getTotalLength());
    const box = one.getBoundingClientRect(), drop = one.querySelector(".player-drop").getBoundingClientRect();
    return Math.hypot(drop.x - box.x - at.x, drop.y - box.y - at.y);
  });
  if (off > 1) throw new Error(`the drop is ${off.toFixed(1)}px from the front of the ink`);
  await page.keyboard.press("Shift+ArrowRight");
  same(await at(), 20, "arrow with Shift");
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("Home");
  same(await at(), 0, "Home");
  const box = await sound.locator(".player-line").boundingBox();
  await drag(page, box.x + 8, box.y + box.height / 2, box.x + box.width / 2);
  const half = await at();
  if (half < 9 || half > 11) throw new Error(`dragged to the middle of 20 seconds, got ${half}`);
}, { page: "overlays" });
test("player: speed, sound off, and the space bar", async (page) => {
  if (!await tune(page)) return;
  const sound = page.locator(recording), speed = sound.locator(".player-speed"), of = (key) => sound.locator("audio").evaluate((one, key) => one[key], key);
  const size = () => speed.evaluate((one) => one.offsetWidth), width = await size(); // the box itself, not as it swells under the pointer
  await speed.click();
  same([await of("playbackRate"), (await speed.textContent()).trim()], [1.25, "1.25×"]);
  same(await size(), width, "the button keeps its size");
  await page.keyboard.press("m");
  same(await of("muted"), true, "M");
  await page.keyboard.press("m");
  same(await of("muted"), false, "M again");
  await sound.locator("input[type=range]").focus();
  await page.keyboard.press(" ");
  await until(page, "the space bar plays", () => !document.querySelector("#player audio").paused);
}, { page: "overlays" });
test("player: a file that does not load says so, and can be tried again", async (page) => {
  await see(page, "#player");
  const broken = page.locator("#player figure[data-failed]:has([src$=\"missing.mp3\"])");
  await broken.locator(".player-fail").waitFor();
  same((await broken.locator(".player-fail p").textContent()).trim(), "This sound did not load.");
  await broken.getByRole("button", { name: "Try again" }).click();
  await broken.locator(".player-fail").waitFor();
}, { page: "overlays" });
test("player on a video: captions, and its sound", async (page) => {
  await see(page, "#player .player-screen");
  const screen = page.locator("#player .player-screen"), captions = screen.getByRole("button", { name: "Captions" });
  same(await captions.getAttribute("aria-pressed"), "true", "on to begin with");
  await screen.hover(); // before the first play the bar waits for a pointer or a key
  await captions.click();
  same(await captions.getAttribute("aria-pressed"), "false");
  await page.keyboard.press("c");
  same(await captions.getAttribute("aria-pressed"), "true", "C");
  await screen.getByRole("button", { name: "Turn sound off" }).click();
  same(await screen.locator("video").evaluate((one) => one.muted), true);
  same(await screen.locator("video").evaluate((one) => [one.controls, one.paused]), [false, true], "our controls, and nothing starts by itself");
}, { page: "overlays" });
test("player on a phone: it fits, and a finger finds the place", async (page) => {
  if (!await tune(page)) return;
  same(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, "nothing sticks out"); // on a Mac the scrollbar takes some of it
  const sound = page.locator(recording), box = await sound.locator(".player-line").boundingBox();
  await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
  const at = await sound.locator("audio").evaluate((one) => Math.round(one.currentTime));
  if (at < 9 || at > 11) throw new Error(`tapped the middle of 20 seconds, got ${at}`);
}, { page: "overlays", ...phone, touch: true });
test("progress bar: moves, rests, finishes, fails, and does not invent an amount", async (page) => {
  await see(page, "#progress");
  const front = () => page.evaluate(() => { const strip = document.querySelector("#job-run .progress-strip").getBoundingClientRect(), ink = document.querySelector("#job-run .progress-ink"); return new DOMMatrix(getComputedStyle(ink).transform).e / strip.width; });
  const bar = page.locator("#job-run progress");
  same(await bar.getAttribute("aria-valuetext"), "340 of 1,200 rows");
  await page.evaluate(() => document.querySelector("#job-run").to(600));
  await until(page, "the ink arrives at the half", () => { const strip = document.querySelector("#job-run .progress-strip").getBoundingClientRect(); return Math.abs(new DOMMatrix(getComputedStyle(document.querySelector("#job-run .progress-ink")).transform).e / strip.width - 0.5) < 0.005; });
  await page.evaluate(() => document.querySelector("#job-run").failed("Row 601 has no name."));
  same([await page.locator("#job-run .progress-words").innerText(), (await page.locator("#job-run .progress-note").innerText()).trim(), Math.round(100 * await front())], ["600 of 1,200 rows", "Row 601 has no name.", 50], "failed");
  await page.evaluate(() => document.querySelector("#job-run").unknown("Counting rows"));
  same([await bar.getAttribute("value"), await bar.getAttribute("aria-valuetext"), await page.locator("#job-run .progress-words").innerText()], [null, null, "Counting rows"], "not known");
  await page.evaluate(() => document.querySelector("#job-run").done("Every row is in."));
  same([await page.locator("#job-run .progress-words").innerText(), await page.locator("#job-run [role=status]").textContent()], ["1,200 of 1,200 rows", "Every row is in."], "done");
  await page.evaluate(() => document.querySelectorAll(".progress:not(#job-run)").forEach((one) => one.done())); // one of them has no known end, so it goes on
  await atRest(page);
}, { page: "states" });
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
}, { page: "data" });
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
}, { ...phone, page: "data", touch: true });
test("chat: a pressed thumb is filled with ink", async (page) => {
  const thumb = page.locator('#chat .chat-tools [aria-pressed]').first();
  await see(page, "#chat .chat");
  await page.locator("#chat .chat [data-ask]").first().tap();
  await thumb.waitFor({ timeout: 20000 }); // once the answer is written
  // The sources and the next questions still push it down for a moment
  await until(page, "it holds still for 20 frames", () => { const { top } = document.querySelector("#chat .chat-tools [aria-pressed]").getBoundingClientRect(); window.still = window.topWas === top ? (window.still ?? 0) + 1 : 0; window.topWas = top; return window.still > 20; });
  await thumb.tap();
  await page.waitForTimeout(500);
  same(await thumb.getAttribute("aria-pressed"), "true", "pressed");
  // The icon and what lies behind it are far apart: one light, one dark
  const [icon, behind] = await thumb.evaluate((one) => { const { color, backgroundColor } = getComputedStyle(one); return [color, backgroundColor].map((text) => { const [r, g, b, a = 1] = text.match(/[\d.]+/g).map(Number); return a ? (r + g + b) / 3 : 255; }); });
  if (Math.abs(icon - behind) < 120) throw new Error(`the icon is lost: ${icon} on ${behind}`);
}, { ...phone, page: "ai", touch: true });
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
  await page.waitForURL("**/selection.html#date-time");
}, { page: "website" });
test("tooltip", async (page) => {
  await see(page, "#tooltip .button.icon");
  await page.locator("#tooltip .button.icon").first().hover();
  await until(page, "the tip opens", () => document.querySelector(".tip").matches(":popover-open"));
}, { page: "feedback" });
test("tabs", async (page) => {
  await see(page, "#tab-loans");
  await page.click("#tab-loans");
  same([await page.locator("#panel-loans").isVisible(), await page.locator("#panel-details").isVisible()], [true, false]);
}, { page: "navigation" });
test("first-time guide: next, then leave", async (page) => {
  await see(page, "[data-guide]");
  await page.locator("[data-guide]").click();
  const first = await page.locator("#guide-title").innerText();
  await page.locator(".guide [data-next]").click();
  await until(page, "the second step", (words) => document.querySelector("#guide-title")?.innerText !== words, first);
  await page.keyboard.press("Escape");
  await until(page, "gone", () => !document.querySelector(".guide"));
}, { page: "feedback" });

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
test("sidebar: collapsed, search is an icon that opens for as long as it takes", async (page) => {
  await page.setViewportSize({ width: 1200, height: 800 });
  const state = () => page.evaluate(() => document.documentElement.dataset.sidebar ?? "open");
  await page.locator("#menu [data-sidebar-toggle]").click();
  await page.locator(".find-open").click();
  same([await state(), await page.evaluate(() => document.activeElement.matches(".sidebar-find input"))], ["open", true], "ready to type");
  await page.keyboard.type("calendar");
  await page.keyboard.press("Escape");
  same([await state(), await page.evaluate(() => document.activeElement.className.includes("find-open")), await page.locator(".sidebar-find input").inputValue()], ["collapsed", true, ""], "after Escape");
  await page.locator(".find-open").click();
  await page.locator('.sidebar a[href="#filter"]').click();
  same(await state(), "collapsed", "after choosing");
  await page.locator("#menu [data-sidebar-toggle]").click();
}, { page: "navigation" });
test("sidebar: folding takes the ink along, and choosing goes straight there", async (page) => {
  await page.setViewportSize({ width: 1200, height: 800 });
  const heading = page.locator('.sidebar h2 button[aria-label="Navigation"]');
  await page.waitForTimeout(700);
  // In every frame of the fold, the ink ends where its list ends
  const loose = await page.evaluate(() => new Promise((done) => {
    const list = document.querySelector('.sidebar h2:has([aria-label="Navigation"]) + ul'), ink = document.querySelector(".sidebar-scroll > .flow-ink");
    let worst = 0;
    document.querySelector('.sidebar h2 button[aria-label="Navigation"]').click();
    const look = () => {
      if (!ink.hidden) { const [, right, bottom] = /inset\(0(?:px)? ([\d.]+)% ([\d.]+)/.exec(ink.style.clipPath) ?? [0, 0, 0]; if (+right < 100) worst = Math.max(worst, ink.getBoundingClientRect().bottom - bottom - list.getBoundingClientRect().bottom); }
      if (list.hasAttribute("data-folded")) done(worst); else requestAnimationFrame(look);
    };
    requestAnimationFrame(look);
  }));
  same(loose < 2, true, `the ink hangs ${loose}px below its list`);
  same(await heading.getAttribute("aria-expanded"), "false");
  await heading.click();
  await page.locator('.sidebar a[href="#filter"]').click();
  await until(page, "the ink is on the chosen one", () => { const ink = document.querySelector(".sidebar-scroll > .flow-ink").getBoundingClientRect(), item = document.querySelector('.sidebar a[href="#filter"]').getBoundingClientRect(); return Math.abs(ink.top - item.top) < 1 && document.querySelector('.sidebar a[href="#filter"]').hasAttribute("aria-current"); });
}, { page: "navigation" });
test("sidebar: an item found by a search and reached by keyboard keeps its corners", async (page) => {
  const corners = () => page.evaluate(() => getComputedStyle(document.querySelector('.sidebar a[href$="#icon-morph"]')).borderTopLeftRadius);
  const before = await corners();
  await page.locator(".find-part input").fill("morph");
  await page.locator('.sidebar a[href$="#icon-morph"]').focus();
  await until(page, "it is filled for the keyboard", () => document.activeElement.matches(".sidebar-item:focus-visible"));
  same([before, await corners()], ["8px", "8px"], "corners before and after");
}, { page: "foundations" });

test("sidebar: collapsed, each group is one icon that opens", async (page) => {
  await page.setViewportSize({ width: 1200, height: 800 });
  await page.locator("#menu [data-sidebar-toggle]").click();
  const group = page.locator('.sidebar h2 button[aria-label="People"]'), items = page.locator(".sidebar h2:has([aria-label=People]) + ul a");
  same([await group.isVisible(), await items.first().isVisible()], [true, false], "folded");
  await group.hover();
  await until(page, "its name shows", () => [...document.querySelectorAll("#tip-words")].some((tip) => tip.textContent === "People"));
  await group.click();
  await items.first().waitFor();
  same(await group.getAttribute("aria-expanded"), "true");
  await page.locator("#menu [data-sidebar-toggle]").click();
}, { page: "navigation" });
test("sizes: one class around a row sizes everything in it, on one line", async (page) => {
  const rows = await page.locator(".size-row").evaluateAll((all) => all.map((row) => {
    const box = (what) => row.querySelector(what).getBoundingClientRect(), middle = (r) => r.top + r.height / 2;
    const high = [".button", ".button.icon", ".input-wrap .input", ".dropdown > .input", ".filter > button", ".avatar"].map((what) => Math.round(box(what).height * 10) / 10);
    const tick = box(".check input"), words = box(".check span");
    return [[...new Set(high)].join(), Math.round(tick.width), Math.abs(middle(tick) - middle(words)) < 1.6];
  }));
  same(rows, [["24", 16, true], ["30", 18, true], ["36", 20, true], ["44", 24, true]], "heights, ticks and their line");
}, { page: "foundations" });
test("table: a ticked row is one stroke of ink, and its words change sides", async (page) => {
  const row = page.locator("#table tbody tr").nth(1);
  const look = () => row.evaluate((one) => { const cell = one.cells[2], ink = getComputedStyle(cell, "::before"); return [ink.backgroundSize, getComputedStyle(cell).colorScheme, ink.clipPath]; });
  await row.locator("[data-row-select]").click({ force: true });
  await until(page, "the stroke", () => { const cell = document.querySelector("#table tbody tr:nth-child(2)").cells[2]; return getComputedStyle(cell, "::before").backgroundSize === "100% 100%"; });
  const [size, side, edge] = await look();
  same([size, side], ["100% 100%", "dark"], "a ticked row");
  await page.locator("#tidy").evaluate((one) => { one.value = 0; one.dispatchEvent(new Event("input", { bubbles: true })); });
  if ((await look())[2] === edge) throw new Error("the tidiness does not change the stroke");
  await row.locator("[data-row-select]").click({ force: true });
  await until(page, "the stroke", () => { const cell = document.querySelector("#table tbody tr:nth-child(2)").cells[2], before = getComputedStyle(cell, "::before"); return before.content === "none" || before.backgroundSize.startsWith("0%"); });
}, { page: "data" });
test("status tag: three thicknesses, once more round when something is wrong", async (page) => {
  const times = () => page.evaluate(() => [".tag.ok", ".tag.danger"].map((one) => getComputedStyle(document.querySelector(`#status ${one}`), "::before").maskSize.split(",").filter((size, i) => i % 3 === 0 && !size.trim().startsWith("0px") && !size.includes("* 0)")).length));
  const set = (id, value) => page.locator(id).evaluate((one, value) => { one.value = value; one.dispatchEvent(new Event("input", { bubbles: true })); }, value);
  const seen = []; for (const ring of [1, 2, 3]) { await set("#ring", ring); seen.push(await times()); }
  same(seen, [[1, 2], [2, 3], [3, 3]], "times round");
  const looks = () => page.locator("#status .tag").evaluateAll((all) => new Set(all.map((one) => { const { rotate, scale } = getComputedStyle(one, "::before"); return `${rotate} ${scale}`; })).size);
  await set("#ring-loose", 0); same(await looks(), 1, "all the same at 0");
  await set("#ring-loose", 1); same(await looks(), 5, "five rings, all different");
}, { page: "feedback" });
test("cursor: ours on every part, in the colour of the page, and never in the way", async (page) => {
  const worn = (part) => page.locator(part).first().evaluate((one) => { const { cursor } = getComputedStyle(one); return [cursor.includes("svg"), cursor.split(",").at(-1).trim()]; });
  same(await worn("main"), [true, "default"], "the page");
  same(await worn("#colour button"), [true, "pointer"], "a button");
  same(await worn("#ink-draws"), [true, "text"], "a field");
  same(await worn("#cursor li:nth-child(8)"), [true, "not-allowed"], "a tile");
  // The browser can draw every one of them
  same(await page.evaluate(async () => {
    const look = getComputedStyle(document.documentElement), names = [...document.querySelectorAll("#cursor li")].map((one) => /--art-[\w-]+/.exec(one.getAttribute("style").split("--art:")[1])[0]);
    const wrong = [];
    for (const name of names) for (const side of ["light", "dark"]) {
      const image = new Image();
      image.src = look.getPropertyValue(`${name}-${side}`).trim().slice(5, -2);
      try { await image.decode(); if (image.naturalWidth !== 32) wrong.push(name); } catch { wrong.push(`${name}-${side}`); }
    }
    return [names.length, wrong];
  }), [12, []], "the drawings");
  const ink = () => page.evaluate(() => getComputedStyle(document.documentElement).cursor);
  const light = await ink();
  await page.evaluate(() => { document.documentElement.dataset.theme = "dark"; });
  if (await ink() === light) throw new Error("the dark theme keeps the dark cursor");
}, { page: "foundations" });
test("cursor: people who ask for more contrast keep their own", async (page) => {
  await page.emulateMedia({ contrast: "more" });
  await page.reload();
  same(await page.evaluate(() => [getComputedStyle(document.body).cursor, getComputedStyle(document.querySelector("#colour button")).cursor]), ["auto", "pointer"], "plain cursors");
}, { page: "foundations" });
test("sidebar: every name ends well before the edge of its row", async (page) => {
  const tight = await page.evaluate(() => {
    for (const fold of document.querySelectorAll('.sidebar h2 > button[aria-expanded="false"]')) fold.click();
    return new Promise((done) => setTimeout(() => done([...document.querySelectorAll(".sidebar-scroll li > a")].map((link) => {
      const words = document.createRange();
      words.selectNodeContents(link.querySelector("span"));
      return [link.querySelector("span").textContent, Math.round(link.getBoundingClientRect().right - words.getBoundingClientRect().right), link.offsetWidth];
    }).filter(([, room, wide]) => !wide || room < 12)), 900));
  });
  same(tight, [], "names without room");
}, { page: "inputs" });
test("sidebar: a search that hides the current page hides its line too", async (page) => {
  const line = () => { const stem = document.querySelector(".sidebar-stem"); return stem.style.display !== "none" && stem.getBoundingClientRect().height > 0; };
  await until(page, "the line", line);
  await page.locator(".sidebar-find input").fill("board");
  await until(page, "no line", () => document.querySelector(".sidebar-stem").style.display === "none" && !document.querySelector(".sidebar [aria-current].sidebar-item")?.offsetHeight);
  // The bar stays under the current item while the list gets shorter
  await page.locator(".sidebar-find input").fill(await page.locator(".sidebar-item[aria-current] span").first().innerText());
  await until(page, "the bar and the line", () => { const [bar, item] = [".sidebar-scroll > .flow-ink", ".sidebar-item[aria-current]"].map((one) => document.querySelector(one).getBoundingClientRect()); return item.height > 0 && Math.abs(bar.top - item.top) < 1 && Math.abs(bar.height - item.height) < 1 && document.querySelector(".sidebar-stem").style.display !== "none"; });
  await page.locator(".sidebar-find input").fill("");
  await until(page, "the line again", line);
}, { page: "feedback" });
test("sidebar: a group folds, is remembered, and is still found", async (page) => {
  const group = page.locator(".sidebar h2 button", { hasText: "Inputs" }), item = page.locator('.sidebar a[href$="#upload"]');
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
// Pages and folders in one list. Every row says where its icon and its words stand, counted from the row, and how far the row is stepped in
const rowsOf = (page, part) => page.evaluate((part) => {
  const box = (one) => one.getBoundingClientRect(), round = (n) => Math.round(n * 4) / 4, range = document.createRange(), left = box(document.querySelector(part)).left;
  return [...document.querySelectorAll(`${part} :is(.sidebar-item, .tree-row, h2 > button)`)].filter((one) => one.checkVisibility({ visibilityProperty: true })).map((one) => {
    const row = box(one), icon = box([...one.querySelectorAll(".glyph")].find((glyph) => glyph.checkVisibility())), words = one.querySelector("span, a");
    range.selectNodeContents(words);
    const measures = [row.height, icon.width, icon.height, icon.left - row.left, range.getBoundingClientRect().left - icon.right].map(round), middle = Math.abs(icon.top + icon.height / 2 - row.top - row.height / 2) < 0.6;
    return { name: words.textContent, measures, middle, step: round(row.left - left), top: round(row.top), bottom: round(row.bottom) };
  });
}, part);
function oneList(rows, measures, step) {
  for (const row of rows) same([row.measures, row.middle], [measures, true], `row, icon, icon from the left and gap of ${row.name}`);
  const steps = [...new Set(rows.map((row) => row.step))].sort((a, b) => a - b);
  same(steps.slice(1).map((one, i) => one - steps[i]), steps.slice(1).map(() => step), "whole steps to the right");
  return steps.length;
}
const withFolders = async (page) => {
  const code = readFileSync(join(root, "examples/code/side-folders.html"), "utf8"), tags = execFileSync(process.execPath, [join(root, "scripts/cli.mjs"), "tags", "sidebar", "tree", "--base", "../assets/"], { encoding: "utf8" }).split("<!-- At the end of <body> -->");
  await page.route("**/try.html", (route) => route.fulfill({ contentType: "text/html", body: `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Try</title>${tags[0]}</head><body>${code}${tags[1]}</body></html>` }));
  await page.goto(`${address}/try.html`);
  await page.locator(".tree [data-inked]").waitFor({ state: "attached" });
};
test("folders in a sidebar: every row shares one set of measures", async (page) => {
  await withFolders(page);
  for (const [width, height, measures, step] of [[1280, 900, [30, 19, 19, 5.5, 10], 29], [768, 900, [44, 19, 19, 12.5, 10], 36], [375, 812, [44, 19, 19, 12.5, 10], 36], [320, 568, [44, 19, 19, 12.5, 10], 36]]) {
    await page.setViewportSize({ width, height });
    if (width < 1025 && !await page.locator(".sidebar").isVisible()) await page.locator(".menu-bar button").first().click();
    await page.waitForTimeout(500);
    const rows = await rowsOf(page, ".sidebar-scroll");
    same([rows.length, oneList(rows, measures, step)], [8, 3], `rows and levels at ${width}`);
    const beside = rows.slice(1).map((row, i) => row.top - rows[i].bottom);
    same([beside[1], beside[4], beside[5], beside[6]], [2, 2, 2, 2], `between rows of one list at ${width}`);
    same(await page.evaluate(() => { const bar = document.querySelector(".sidebar"), box = bar.getBoundingClientRect(); return [document.documentElement.scrollWidth <= innerWidth, bar.scrollWidth <= bar.clientWidth, box.left, innerWidth - box.right >= 44]; }), [true, true, 0, true], `nothing sideways, and room beside it to close it, at ${width}`);
  }
});
test("folders in a sidebar: with a finger, pages are as tall as folders", async (page) => {
  await withFolders(page);
  await rest(page, ".tree");
  same(oneList(await rowsOf(page, ".sidebar-scroll"), [44, 19, 19, 12.5, 10], 36), 3, "levels");
  same(await page.evaluate(() => [document.querySelector(".sidebar").offsetWidth, [...document.querySelectorAll(".tree-name")].filter((one) => one.checkVisibility() && one.textContent.length < 20 && one.scrollWidth > one.clientWidth).map((one) => one.textContent)]), [320, []], "room for names that are not long");
  await page.locator("[data-sidebar-toggle]").tap();
  await page.waitForTimeout(700);
  const middles = await page.evaluate(() => [...new Set([...document.querySelectorAll(".sidebar :is(.glyph, .sidebar-head svg)")].filter((one) => one.checkVisibility({ opacityProperty: true })).map((one) => { const box = one.getBoundingClientRect(); return box.left + box.width / 2; }))]);
  same([middles, await page.evaluate(() => document.querySelector(".sidebar").offsetWidth)], [[34], 69], "one middle line when collapsed");
}, { touch: true });
test("folders beside pages in a panel line up, and a tree by itself keeps its own size", async (page) => {
  await see(page, "#side-mixed");
  await until(page, "both are ready", () => document.querySelectorAll("#side-folders .tree [data-inked]").length === 2);
  same(oneList(await rowsOf(page, "#side-mixed"), [30, 19, 19, 5.5, 10], 29), 3, "levels");
  same(oneList(await rowsOf(page, "#side-alone"), [30, 16, 16, 7, 8], 30), 3, "levels by itself");
  // A long name gives way, never the icon
  await page.evaluate(() => { document.querySelector("#side-folders .panel").style.width = "13rem"; });
  same(oneList(await rowsOf(page, "#side-mixed"), [30, 19, 19, 5.5, 10], 29), 3, "with little room");
  same(await page.evaluate(() => { const name = [...document.querySelectorAll("#side-mixed .tree-name")].find((one) => one.textContent.startsWith("Receipt")), row = name.parentElement.getBoundingClientRect(); return [name.scrollWidth > name.clientWidth, name.getBoundingClientRect().right <= row.right]; }), [true, true], "the long name is cut inside its row");
}, { page: "navigation" });
test("folders in a collapsed sidebar: their icon opens it until something is chosen", async (page) => {
  await withFolders(page);
  const files = page.locator('h2 button[aria-label="Files"]'), tree = page.locator(".tree");
  const state = async () => [await page.evaluate(() => document.documentElement.dataset.sidebar ?? "open"), await tree.isVisible(), await files.getAttribute("aria-expanded")];
  const shut = ["collapsed", false, "false"], open = ["open", true, "true"];
  // The folders close with the edge. Not every browser can wait with taking them away by itself, and then the list would jump
  same(await page.evaluate(() => { document.querySelector("[data-sidebar-toggle]").click(); const tree = document.querySelector(".tree"); return [document.documentElement.dataset.sidebar, tree.checkVisibility(), tree.offsetHeight > 60]; }), ["collapsed", true, true], "still there as the edge starts");
  await tree.waitFor({ state: "hidden" });
  await page.waitForTimeout(600);
  same(await state(), shut, "collapsed");
  same(await page.evaluate(() => [...new Set([...document.querySelectorAll(".sidebar :is(.glyph, .sidebar-head svg)")].filter((one) => one.checkVisibility({ opacityProperty: true })).map((one) => { const box = one.getBoundingClientRect(); return box.left + box.width / 2; }))]), [27], "one middle line");
  await files.focus();
  await page.keyboard.press("Enter");
  await rest(page, ".tree");
  same(await state(), open, "opened for the folders");
  await page.keyboard.press("Escape");
  await tree.waitFor({ state: "hidden" });
  same([await state(), await focused(page)], [shut, "Files"], "after Escape");
  await page.keyboard.press("Enter");
  await rest(page, ".tree");
  await page.locator(".tree li[aria-selected=true]").focus();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await tree.waitFor({ state: "hidden" });
  same([await state(), await focused(page), await page.evaluate(() => document.querySelector(".tree [aria-selected=true] .tree-name").textContent)], [shut, "Files", "Receipt for the new cord.pdf"], "after choosing");
  await files.click();
  await rest(page, ".tree");
  await page.mouse.click(1000, 500);
  await tree.waitFor({ state: "hidden" });
  same(await state(), shut, "after a press elsewhere");
  // It was open for a moment only: the choice people made is still "collapsed"
  await page.reload();
  same(await page.evaluate(() => document.documentElement.dataset.sidebar), "collapsed", "after a reload");
  same(await state(), shut, "after a reload");
  await page.locator("[data-sidebar-toggle]").click();
  await rest(page, ".tree");
  same(await state(), open, "opened to stay");
  await files.click();
  await until(page, "its group is folded and says it holds the file", () => document.querySelector(".tree").hasAttribute("data-folded") && getComputedStyle(document.querySelector('h2 button[aria-label="Files"]')).backgroundColor !== "rgba(0, 0, 0, 0)");
  await atRest(page);
});
test("chat: asking, stopping, and a failure tried again", async (page) => {
  await see(page, "#chat .chat");
  const busy = () => document.querySelector("#chat .chat [aria-busy]"), idle = () => !document.querySelector("#chat .chat [aria-busy]");
  await page.locator("#chat .chat [data-ask]").first().click();
  await until(page, "it is answering", busy);
  await page.locator("#chat .chat textarea").fill("Are we offline?");
  await page.getByRole("button", { name: "Stop" }).click();
  await until(page, "it stopped", idle);
  await page.locator("#chat .chat textarea").press("Enter");
  await page.locator(".chat-answer .error").waitFor({ timeout: 8000 });
  await page.locator("#chat .chat").getByRole("button", { name: "Try again" }).last().click();
  await until(page, "it is answering again", busy);
}, { page: "ai" });
// Every piece of code people can copy is run by itself, with exactly the tags it says it needs
for (const file of readdirSync(join(root, "examples/code"))) test(`code to copy: ${file.replace(".html", "")} works by itself`, async (page) => {
  const text = readFileSync(join(root, "examples/code", file), "utf8").replace(/\r/g, ""), names = /^<!-- parts: ([\w ]*?) ?-->/.exec(text)[1].split(" ").filter(Boolean), wrong = [];
  const tags = execFileSync(process.execPath, [join(root, "scripts/cli.mjs"), "tags", ...names, "--base", "../assets/"], { encoding: "utf8" }).split("<!-- At the end of <body> -->");
  page.on("pageerror", (error) => wrong.push(error.message));
  // Firefox reports the glide between two sample pages as an error when its window is hidden. It is not the part's
  page.on("console", (one) => { if (one.type() === "error" && !one.text().includes("Skipped ViewTransition due to document being hidden")) wrong.push(one.text()); });
  page.on("response", (one) => { if (one.status() >= 400) wrong.push(one.url()); });
  await page.route("**/try.html", (route) => route.fulfill({ contentType: "text/html", body: `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Try</title><link rel="icon" href="data:,">${tags[0]}</head><body style="padding-inline: var(--gutter)">${text}${tags[1]}</body></html>` }));
  await page.route("**/pictures/*", (route) => route.fulfill({ path: join(root, "examples/pictures", route.request().url().split("/").pop()) }));
  await page.goto(`${address}/try.html`);
  await page.waitForTimeout(600);
  same(wrong, []);
  // The smaller stylesheet that "living-ink css" writes must look the same, down to every element
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.evaluate(() => { window.looks = () => [...document.querySelectorAll("body, body *")].map((one) => [null, "::before", "::after"].map((side) => { const look = getComputedStyle(one, side); return `${one.tagName}.${one.getAttribute("class")}${side ?? ""} ${[...look].filter((name) => !/^(?:--|animation|transition|will-change)/.test(name)).map((name) => `${name}: ${look.getPropertyValue(name)}`).join("; ")}`; })).flat(); });
  same(await page.evaluate(async (css) => {
    for (const move of document.getAnimations()) move.cancel();
    looks(); // Firefox does not know the columns inside a closed section until it is asked a second time
    const before = looks(), full = [...document.querySelectorAll('link[href$="components.css"], link[href$="icons.css"]')], style = document.createElement("style");
    style.textContent = css;
    full[0].before(style);
    full.forEach((one) => one.remove());
    const after = looks(), other = before.findIndex((look, i) => look !== after[i]);
    if (other < 0) return "the same";
    const [a, b] = [before[other], after[other]].map((look) => look.split("; "));
    return `${a[0].slice(0, 80)} ${a.filter((one, i) => one !== b[i]).slice(0, 3)} became ${b.filter((one, i) => one !== a[i]).slice(0, 3)}`;
  }, stylesFor(text + tags.join("")).css), "the same", "with only its own styles");
  same(await page.evaluate(() => [document.body.offsetHeight > 20, [...document.querySelectorAll("svg use")].every((use) => document.querySelector(use.getAttribute("href"))), document.documentElement.scrollWidth <= innerWidth, [...document.querySelectorAll("button, input, select")].filter((one) => one.checkVisibility({ visibilityProperty: true })).every((one) => one.innerText?.trim() || one.getAttribute("aria-label") || one.labels?.length || one.getAttribute("aria-labelledby") || one.hidden || one.tabIndex < 0)]), [true, true, true, true], "seen, icons, width, names");
}, phone);
test("code panel: the same tags as the command, and one button that copies", async (page) => {
  await page.evaluate(() => { window.clip = []; Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: async (text) => { window.clip.push(text); } } }); });
  await page.getByRole("button", { name: "Code of Dialog" }).click();
  const panel = page.locator("#dialog-part-code");
  await panel.getByRole("tab", { name: "Without npm" }).click();
  const shown = await panel.locator(".tab-panel:not([hidden]) pre code").textContent(), said = execFileSync(process.execPath, [join(root, "scripts/cli.mjs"), "tags", "dialogs", "notices", "--base", "/ink/"], { encoding: "utf8", env: { ...process.env, MSYS_NO_PATHCONV: "1" } });
  for (const some of said.trim().split("\n\n")) same(shown.includes(some.trim()), true, "the same tags");
  await panel.getByRole("tab", { name: "Import" }).click();
  await panel.locator(".tab-panel:not([hidden])").getByRole("button", { name: "Copy the code" }).click();
  const [code] = await page.evaluate(() => window.clip);
  same([code.startsWith('<script type="module">\nimport "living-ink/css";\n'), code.includes('import { notify } from "living-ink/notices";'), code.trim().endsWith("</dialog>")], [true, true, true], "the imports, then the part");
}, { page: "overlays" });
test("parts set themselves up when their markup comes later, and once", async (page) => {
  const twice = await page.evaluate(async () => {
    const box = document.createElement("div");
    box.innerHTML = '<div class="field"><label for="later">Later</label><input type="range" class="slider" id="later" min="0" max="5" value="2"></div><button type="button" data-theme-toggle></button>';
    document.querySelector("main").append(box);
    await new Promise((done) => setTimeout(done, 300));
    const count = () => [box.querySelectorAll(".slider-box").length, box.querySelectorAll("[data-theme-toggle] svg").length], first = count();
    box.remove();
    document.querySelector("main").append(box);
    await new Promise((done) => setTimeout(done, 300));
    return [first, count()];
  });
  same(twice, [[1, 1], [1, 1]]);
}, { page: "selection" });
test("code block: a difference copies as the new version", async (page) => {
  await page.evaluate(() => Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: async (text) => { window.clip = text; } } }));
  await page.locator('.listing[data-lang="diff"] .button').click();
  same(await page.evaluate(() => window.clip), "const LIMIT = 3;\nconst DAYS = 14;\nconst REMIND = 2;\nconst FINE = 5;");
  same(await page.evaluate(() => { const text = '<a href="x">1 &lt; 2</a>\n<script>\nlet a = "</b>"; // no\n<\/script>\n'.replace("<\\/", "</"), box = document.createElement("code"); box.append(inkCode.lines(text, "html")); return box.textContent === text; }), true, "nothing is lost");
}, { page: "data" });
test("voice: a call from beginning to end, without a microphone", async (page) => {
  if (await page.evaluate(() => !(window.AudioContext ?? window.webkitAudioContext))) return; // WebKit for Windows has no sound. Safari has
  await see(page, "#voice .voice");
  const state = (name) => until(page, name, (name) => document.querySelector("#voice .voice").dataset.state === name, name);
  await page.evaluate(() => {
    const box = document.querySelector("#voice .voice");
    window.loud = 0.02; window.log = [];
    box.addEventListener("talk", (event) => { event.stopImmediatePropagation(); const call = (window.call = event.detail); call.on = { quiet: () => { log.push("quiet"); call.thinking(); }, interrupt: () => log.push("interrupt"), mute: (on) => log.push(`mute ${on}`) }; call.signal.addEventListener("abort", () => log.push("abort")); }, true);
    box.addEventListener("talkend", ({ detail }) => { window.words = detail.words; });
    box.start({ sound: () => window.loud });
  });
  await state("listening");
  await page.evaluate(() => { window.loud = 0.7; call.heard("Which tools"); });
  await state("hearing");
  await page.evaluate(() => { call.heard("Which tools are late?"); window.loud = 0.02; });
  await state("thinking");
  await page.evaluate(() => { call.speaking(() => 0.5); call.say("Three "); call.say("<b>tools</b>."); });
  await state("speaking");
  await page.getByRole("button", { name: "Interrupt Tool helper" }).click();
  await state("listening");
  await page.evaluate(() => call.speaking(() => 0.5));
  await page.evaluate(() => { window.loud = 0.9; }); // talking over it
  await until(page, "talking over it is heard", () => log.filter((one) => one === "interrupt").length === 2);
  await page.getByRole("button", { name: "Turn the microphone off" }).click();
  await state("muted");
  await page.getByRole("button", { name: "Turn the microphone on" }).click();
  await page.locator("#voice").getByRole("button", { name: "End", exact: true }).click();
  await state("idle");
  same(await page.evaluate(() => [log, words, document.querySelectorAll("#voice .voice-words b").length]), [["quiet", "interrupt", "interrupt", "mute true", "mute false", "abort"], [{ from: "you", text: "Which tools are late?" }, { from: "ai", text: "Three <b>tools</b>." }], 0]);
}, { page: "ai" });
test("voice: a blocked microphone says so, and Talk in the chat keeps what was said", async (page) => {
  if (await page.evaluate(() => !(window.AudioContext ?? window.webkitAudioContext))) return; // WebKit for Windows has no sound. Safari has
  // The sound never gets to start, and closing it then refuses the start, as Safari does
  await page.evaluate(() => { const { prototype } = window.AudioContext ?? window.webkitAudioContext, { close } = prototype; prototype.resume = function () { return new Promise((_, no) => { this.no = no; }); }; prototype.close = function () { this.no?.(new DOMException("Context is closed", "InvalidStateError")); return close.call(this); }; });
  await page.evaluate(() => Object.defineProperty(navigator, "mediaDevices", { configurable: true, value: { getUserMedia: async () => { throw new DOMException("no", "NotAllowedError"); } } }));
  await see(page, "#voice .voice");
  await page.getByRole("button", { name: "Start talking" }).last().click();
  await page.locator("#voice .error", { hasText: "blocked" }).waitFor();
  await page.evaluate(() => {
    Object.defineProperty(navigator, "mediaDevices", { configurable: true, value: { getUserMedia: async () => new (window.AudioContext ?? window.webkitAudioContext)().createMediaStreamDestination().stream } });
    document.querySelector("#chat .chat").addEventListener("talk", (event) => { event.stopImmediatePropagation(); const { detail } = event; detail.heard("Hello"); detail.speaking(); detail.say("Hi there"); }, true);
  });
  await see(page, "#chat .chat");
  await page.locator("#chat").getByRole("button", { name: "Talk", exact: true }).click();
  await page.locator(".chat-talk .voice-ai").waitFor();
  await page.locator(".chat-talk").getByRole("button", { name: "End", exact: true }).click();
  await until(page, "the words are in the chat", () => document.querySelector("#chat .chat-question")?.innerText.includes("Hello") && document.querySelector("#chat .chat-words")?.innerText.includes("Hi there") && !document.querySelector(".chat-talk"));
  await page.locator("#chat textarea").fill("a");
  same(await page.locator("#chat").getByRole("button", { name: "Send", exact: true }).count(), 1, "Send is back");
}, { page: "ai" });
test("the journey: a card, a loan and a receipt", async (page) => {
  await page.getByRole("link", { name: "Get a card" }).click();
  await page.getByLabel("Your name").fill("Farah Idris");
  await page.locator("#join-email").fill("farah@example.com");
  await page.locator("#join-pass").fill("short");
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByText("Use 8 characters or more.").waitFor();
  await page.locator("#join-pass").fill("made-up-words");
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("heading", { name: "Check your email" }).waitFor();
  await page.locator("#visit-code").pressSequentially("000000");
  await page.getByText("That code is not right.").first().waitFor();
  await page.locator("#visit-code").pressSequentially("482913");
  await page.getByRole("heading", { name: "Welcome, Farah" }).waitFor();
  await page.getByRole("link", { name: "Borrow your first tool" }).click();
  await page.waitForURL(/screen-borrow/);
  const on = () => page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("heading", { name: "When and where?" }).waitFor();
  await on();
  await page.locator(".choice", { hasText: "Three spare belts" }).click();
  same(await page.locator("#total").innerText(), "RM 68.00", "the bill adds up");
  await on();
  await page.locator("#card-number").pressSequentially("4000123412341234");
  same(await page.locator("#card-number").inputValue(), "4000 1234 1234 1234", "the digits in groups");
  await page.locator("#card-end").pressSequentially("0828");
  await page.locator("#card-safe").pressSequentially("123");
  await on();
  await page.getByRole("button", { name: "Borrow it" }).click();
  await page.getByText("Your bank refused this card").waitFor();
  await page.getByRole("button", { name: "Change: Pay with" }).click();
  await page.locator(".choice", { hasText: "At the desk" }).click();
  await on(); // the card is no longer asked for
  await page.getByRole("button", { name: "Borrow it" }).click();
  await page.getByRole("heading", { name: "It is yours to collect" }).waitFor();
  same((await page.locator(".receipt").innerText()).includes("To pay at the desk"), true, "the receipt says how");
}, { page: "screen-home" });
test("sign-in: forms share the paper, and the back button goes back", async (page) => {
  await page.locator("#in-email").fill("mei@example.com");
  await page.getByRole("link", { name: "Forgot your password?" }).click();
  await until(page, "the other form, with the email in it", () => !document.querySelector("[data-view=forgot]").hidden && document.querySelector("#forgot-email").value === "mei@example.com");
  await page.goBack();
  await until(page, "back at the first form", () => !document.querySelector("[data-view=in]").hidden && document.querySelector("[data-view=forgot]").hidden);
  await page.locator("#in-pass").fill("wrong");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await page.getByText("That password does not match.").waitFor();
}, { page: "sign-in" });
test("long table: only the rows in sight are there, and every row is counted", async (page) => {
  await see(page, "#long-table .table-wrap");
  await until(page, "the rows are made", () => document.querySelector("#every-loan").hasAttribute("aria-rowcount"));
  const table = page.locator("#every-loan"), wrap = page.locator("#long-table .table-wrap"), wide = () => table.evaluate((one) => [...one.tHead.rows[0].cells].map((cell) => Math.round(cell.getBoundingClientRect().width)).join());
  const before = await wide();
  same(await table.evaluate((one) => [one.rows.length < 60, one.getAttribute("aria-rowcount")]), [true, "10001"], "few are drawn, all are told");
  await wrap.evaluate((one) => { one.scrollTop = one.scrollHeight; });
  await until(page, "the last row", () => document.querySelector('#every-loan [aria-rowindex="10001"]'));
  same(await wide(), before, "the columns stay where they are");
  await table.getByRole("button", { name: "Late fee" }).click();
  await until(page, "the highest fee first, from the top", () => document.querySelector('#every-loan [aria-rowindex="2"] td:last-child')?.innerText === "RM 52.00");
  await page.locator("#long-table [data-search]").fill("mei drill");
  await until(page, "the search reads every row", () => document.querySelector("#long-table [data-results]").innerText === "77 of 10,000 loans");
  await table.getByRole("checkbox", { name: "Select all rows" }).check();
  await table.locator("[data-row-select]").nth(1).uncheck();
  same(await page.locator("#long-table [data-selected]").innerText(), "76 selected");
  await page.locator("#long-table [data-search]").fill("nothing like this");
  await page.locator("#long-table [data-clear-filters]").click();
  await until(page, "all of them again", () => document.querySelector("#long-table [data-results]").innerText === "10,000 loans" && !document.querySelector("#long-table .table-wrap").hidden);
}, { page: "data" });
for (const file of ["foundations", "icons", "actions", "inputs", "selection", "navigation", "data", "planning", "people", "ai", "feedback", "overlays", "states", "website", "screen-desk", "screen-project", "screen-record", "screen-home", "screen-borrow", "screen-account", "sign-in"]) for (const width of [375, 1280]) test(`layout: ${file} at ${width}`, async (page) => {
  for (const button of await page.locator(".sample-head button").all()) { await button.click(); await page.waitForTimeout(150); }
  await page.waitForTimeout(400);
  same(await page.evaluate(readFileSync(join(root, "scripts/layout.js"), "utf8")), []);
}, { page: file, size: { width, height: 900 } });
test("agent steps: it asks, waits, and does what it was told", async (page) => {
  await see(page, "#chat .chat");
  const step = (name) => page.locator("#chat .chat .agent-step", { has: page.locator(".agent-name", { hasText: name }) }), state = (name) => step(name).getAttribute("data-state");
  await page.getByRole("button", { name: "Remind everyone who is late" }).click();
  await step("How should I write").waitFor({ timeout: 9000 });
  same([await state("Reading the loan list"), await state("How should I write")], ["done", "asking"]);
  await page.waitForTimeout(500);
  await page.locator("#chat .chat .agent-ask input").fill("Short and kind");
  // Pressed from inside the page the moment the next question is there, so a slow machine cannot make it late
  await page.evaluate(() => new MutationObserver((_, seen) => {
    const item = [...document.querySelectorAll("#chat .chat .agent-step")].find((one) => one.querySelector(".agent-name").textContent === "Send 3 reminders?"), button = item?.querySelector(".agent-ask .button");
    if (!button) return;
    seen.disconnect();
    button.click();
    window.early = item.dataset.state;
  }).observe(document.querySelector("#chat .chat"), { childList: true, subtree: true }));
  await page.keyboard.press("Enter");
  await step("Send 3 reminders?").waitFor({ timeout: 9000 });
  same(await step("How should I write").locator(".agent-note").innerText(), "Short and kind");
  same([await page.evaluate(() => window.early), await state("Send 3 reminders?")], ["asking", "asking"], "a press that came too early");
  await page.waitForTimeout(500);
  await page.getByRole("button", { name: "Do not send" }).click();
  await until(page, "the answer", () => document.querySelector(".chat-words")?.innerText.includes("Nothing was sent"));
  await until(page, "folded into one line", () => document.querySelector("#chat .chat .agent").hasAttribute("data-folded"));
  const sum = page.locator("#chat .chat .agent-sum");
  same((await sum.innerText()).includes("You did not allow 1."), true, "what the line says");
  await sum.click();
  await page.locator("#chat .chat .agent-more").first().click();
  same(await page.locator("#chat .chat .agent-detail pre").first().isVisible(), true, "the detail opens");
}, { page: "ai" });
test("agent steps: stopping while it asks", async (page) => {
  await see(page, "#chat .chat");
  await page.evaluate(() => document.querySelector("#chat .chat").addEventListener("ask", (event) => { event.stopImmediatePropagation(); const { detail } = event; detail.step("Looking"); detail.allow({ title: "Delete it?", danger: true }).catch((error) => { window.ended = error.name; detail.step("Too late"); }); }, true));
  await page.evaluate(() => document.querySelector("#chat .chat").ask("Go"));
  await page.locator("#chat .chat .agent-ask").waitFor();
  await page.getByRole("button", { name: "Stop" }).click();
  await until(page, "it was rejected", () => window.ended === "AbortError");
  same(await page.locator("#chat .chat .agent-step").evaluateAll((all) => all.map((one) => one.dataset.state)), ["done", "stopped"]);
  same(await page.locator("#chat .chat .agent-ask").count(), 0, "questions left");
}, { page: "ai" });
test("agent steps: several choices, and one from before", async (page) => {
  const got = await page.evaluate(async () => {
    const box = document.querySelector("#stock-check"), run = inkAgent(box), wait = (ms) => new Promise((done) => setTimeout(done, ms));
    const asked = run.choose({ title: "Which?", options: ["<b>A</b>", { value: 2, label: "B" }, "C"], several: true, other: "More" });
    await wait(450);
    const go = box.querySelector(".agent-ask .button"), was = go.disabled;
    box.querySelectorAll("[type=checkbox]")[0].click(); box.querySelectorAll("[type=checkbox]")[1].click();
    go.click();
    const answer = await asked, html = box.querySelector(".agent-step b:not(.agent-dot b)");
    run.done();
    document.querySelector("#chat .chat").show([{ from: "you", text: "Hi" }, { from: "ai", text: "Hello", steps: [{ title: "Looked", note: "2 found" }] }]);
    return [was, answer, html === null, document.querySelector("#chat .chat .agent-sum").innerText.trim(), run.steps[0].note];
  });
  same(got, [true, ["<b>A</b>", 2], true, "1 step.", "<b>A</b>, B"]);
}, { page: "ai" });
test("chat: files and speaking", async (page) => {
  await see(page, "#chat .chat");
  const file = (name, type, bytes = 20) => ({ name, mimeType: type, buffer: Buffer.alloc(bytes, 1) });
  await page.locator("#chat .chat input[type=file]").setInputFiles([file("prices.pdf", "application/pdf"), file("run.exe", "application/octet-stream"), file("notes.txt", "text/plain")]);
  same(await page.locator("#chat .chat > .composer .composer-item").count(), 2, "files kept");
  await page.locator(".composer-problem", { hasText: "run.exe" }).waitFor();
  await page.getByRole("button", { name: "Remove notes.txt" }).click();
  await page.evaluate(() => { document.querySelector("#chat .chat").listen = ({ signal, words }) => new Promise((done) => { words("what does"); words("what does it cost"); signal.addEventListener("abort", done); }); });
  await page.getByRole("button", { name: "Speak" }).click();
  await until(page, "the words are in the box", () => document.querySelector("#chat .chat textarea").value === "what does it cost");
  await page.getByRole("button", { name: "Speak" }).click();
  await page.evaluate(() => document.querySelector("#chat .chat").addEventListener("ask", ({ detail }) => { window.asked = [detail.text, detail.files.map((one) => one.name)]; }));
  await page.locator("#chat .chat").getByRole("button", { name: "Send", exact: true }).click();
  same(await page.evaluate(() => window.asked), ["what does it cost", ["prices.pdf"]]);
}, { page: "ai" });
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
  await page.locator('.heat:not([data-form]) [role=gridcell][tabindex="0"]').focus();
  const first = await name();
  await page.keyboard.press("ArrowLeft");
  if (await name() === first) throw new Error("it stayed on the same day");
}, { page: "data" });
test("icons: one bends into another, turns round halfway, and all of them can", async (page) => {
  const button = page.locator('#icon-morph [data-morphs="copy check"]'), clean = () => { const svg = document.querySelector('#icon-morph [data-morphs="copy check"] svg'); return !svg.querySelector(".i-morph") && !svg.hasAttribute("data-morph") && svg.dataset.icon; };
  await button.click();
  await until(page, "the tick", () => document.querySelector("#icon-morph [data-morphs] svg").dataset.icon === "check" && !document.querySelector("#icon-morph .i-morph"));
  same(await button.getAttribute("aria-label"), "Copied");
  // Pressed twice at once: it ends as it began, with nothing left over
  await button.evaluate(async (one) => { one.click(); await new Promise((done) => setTimeout(done, 120)); one.click(); });
  await until(page, "back to the tick", () => !document.querySelector("#icon-morph .i-morph"));
  same(await page.evaluate(clean), "check");
  // Every line of every icon can be read, and stays inside its box
  same(await page.evaluate(async () => {
    const svg = document.querySelector("#any-icon"), wrong = [];
    for (const name of Object.values(window.designIcons).flat()) {
      if (name === svg.dataset.icon) continue;
      const done = window.morphIcon(svg, name), d = svg.querySelector(".i-morph")?.getAttribute("d") ?? "";
      if (!d || d.includes("NaN") || d.match(/-?[\d.]+/g).some((one) => +one < -3 || +one > 23)) wrong.push(name);
      window.morphIcon(svg, name);
      if (Math.random() < 0.01) await done;
    }
    return wrong;
  }), [], "icons that cannot");
}, { page: "icons" });
// The website as visitors get it, from a server that answers like its host. "whole" is what site.mjs makes. "pages" has only the sample
// pages and assets/, which is all the host published when the icon library was empty there
const sites = {};
function website(kind) {
  return (sites[kind] ??= (async () => {
    const folder = buildSite(mkdtempSync(join(tmpdir(), "living-ink-")), kind === "whole" ? undefined : ["", "assets"]);
    const its = port + (kind === "whole" ? 3 : 6), host = spawn(process.execPath, [join(root, "scripts/serve.mjs")], { env: { ...process.env, PORT: String(its), FOLDER: folder }, stdio: ["ignore", "pipe", "inherit"] });
    closing.push(() => { host.kill(); rmSync(folder, { recursive: true, force: true }); });
    await new Promise((ready, stop) => { host.stdout.once("data", ready); host.once("exit", () => stop(new Error("The website did not start."))); });
    return `http://localhost:${its}`;
  })());
}
const closing = [];
const library = (page) => page.evaluate(() => [document.querySelectorAll("#icon-groups li").length, document.querySelector("#icon-count").textContent, document.querySelector("#icons-failed").hidden]);
const names = Object.values((await import("../icons/names.js")).groups).flatMap(Object.keys).length;
for (const kind of ["whole", "pages"]) for (const width of [375, 1280]) test(`website, ${kind}: the icon library at /icons, ${width} wide`, async (page) => {
  await page.goto(`${await website(kind)}/icons`);
  await until(page, "the icons", () => document.querySelector("#icon-groups li svg"));
  same(await library(page), [names, `${names} icons`, true]);
  await see(page, "#icon-groups li");
  await until(page, "they are drawn", () => [...document.querySelectorAll("#icon-groups li")].slice(0, 6).every((one) => one.querySelector("svg path, svg g") && one.getBoundingClientRect().height > 20));
  same(await page.evaluate(() => document.querySelectorAll("#icon-groups svg").length < 1000), true, "only those near the window are drawn");
  await page.locator("#find-icon").fill("money");
  await until(page, "found", (all) => { const some = [...document.querySelectorAll("#icon-groups li")].filter((one) => !one.hidden).length; return some > 3 && some < 80 && document.querySelector("#icon-count").textContent === `${some} of ${all} icons`; }, names);
  await page.evaluate(() => { const one = document.querySelector("#icon-group"); one.value = one.options[2].value; one.dispatchEvent(new Event("change", { bubbles: true })); });
  same(await page.evaluate(() => [[...document.querySelectorAll("#icon-groups section")].filter((one) => !one.hidden).length, document.querySelector("#find-icon").value]), [1, ""], "one group");
  await page.locator("#icon-morph [data-morphs]").first().click();
  await until(page, "it bends", () => document.querySelector("#icon-morph [data-morphs] svg").dataset.icon === "check");
}, { size: { width, height: 812 } });
// Groups out of sight are not drawn, and a browser remembers how large they were. That must not keep the page wide
for (const [what, from, to, more] of [
  ["opened at 375", [375, 812]],
  ["from 1280 to 375", [1280, 812], [375, 812]],
  ["from 1280 to 768", [1280, 812], [768, 812]],
  ["from 768 to 375", [768, 812], [375, 812]],
  ["a phone turned upright after scrolling", [812, 375], [375, 812], { touch: true }],
]) test(`website: the icon library fits, ${what}`, async (page) => {
  await page.goto(`${await website("whole")}/icons`);
  await until(page, "the icons", () => document.querySelector("#icon-groups li svg"));
  // Several groups have to be seen first: only what was drawn is remembered
  await page.evaluate(async () => { for (let y = 0; y < 9000; y += 300) { scrollTo({ top: y, behavior: "instant" }); await new Promise((done) => setTimeout(done, 30)); } });
  if (to) await page.setViewportSize({ width: to[0], height: to[1] });
  const fits = async (when) => {
    await page.waitForTimeout(300); // a moment too wide is no fault, staying so is
    same(await page.evaluate(() => { const wide = document.documentElement.clientWidth; return [document.documentElement.scrollWidth <= wide, [...document.querySelectorAll("#icon-groups li")].filter((one) => one.getBoundingClientRect().right > wide).length]; }), [true, 0], `${when}: it fits, and no icon is cut off`);
  };
  await fits("after scrolling");
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  await fits("at the top");
  await until(page, "the first icons are drawn", () => [...document.querySelectorAll("#icon-groups li")].slice(0, 4).every((one) => one.querySelector("svg path, svg g")));
  await page.locator("#find-icon").fill("money");
  await until(page, "found", (all) => new RegExp(`^\\d+ of ${all} icons$`).test(document.querySelector("#icon-count").textContent), names);
  await fits("while searching");
  await page.locator("#find-icon").fill("");
  await until(page, "all of them again", (all) => document.querySelector("#icon-count").textContent === `${all} icons`, names);
  await fits("after the search");
  same(await page.evaluate(() => [getComputedStyle(document.querySelector(".icon-group")).contentVisibility, document.querySelectorAll("#icon-groups svg").length < 1000]), ["auto", true], "what is out of sight is still not drawn");
}, { size: { width: from[0], height: from[1] }, ...more });
test("website: public files are what they say, and what is not there says so", async (page) => {
  const host = await website("whole"), get = async (path) => { const answer = await page.request.get(host + path); return [answer.status(), answer.headers()["content-type"].split(";")[0], (await answer.text()).startsWith("<!DOCTYPE")]; };
  for (const path of ["icons/names.js", "icons/lazy.js", "icons/core.js", "icons/engine.js", "icons/moves.js", "icons/css.js", "icons/all.js", "icons/one/bell.js", "icon-names.js", "icons.js", "assets/foundations/icons.js"]) same(await get(`/${path}`), [200, "text/javascript", false], path);
  same([await get("/icons"), await get("/"), await get("/icons/gone.js"), await get("/a/b/c")], [[200, "text/html", true], [200, "text/html", true], [404, "text/html", true], [404, "text/html", true]]);
  await page.goto(`${host}/a/b/c`);
  same(await page.evaluate(() => [document.querySelector("h1").textContent, getComputedStyle(document.querySelector(".button")).borderRadius]), ["This page is not here", "8px"], "also deep down it has its styles");
  await page.evaluate(() => { document.body.innerHTML = '<button><svg class="glyph" aria-hidden="true"><use href="#icon-kettle"/></svg>Tea</button>'; document.head.append(Object.assign(document.createElement("script"), { type: "module", src: "/icons/lazy.js" })); });
  await until(page, "lazy.js draws it", () => document.querySelector("button svg path"));
});
test("website: the icon library says when it cannot load, and tries again", async (page) => {
  const host = await website("pages"), bad = (route) => route.fulfill({ status: 200, contentType: "text/html", body: "<!DOCTYPE html><title>The first page</title>" }), gone = (route) => route.fulfill({ status: 404, contentType: "text/html", body: "" });
  const broken = async (what, how = gone) => { await page.route(what, how); await page.goto(`${host}/icons`); await page.getByRole("alert").getByText("The icons did not load").waitFor(); };
  await broken("**/icon-names.js*", bad); // as the host answered
  same(await library(page), [0, "", false], "not an empty page");
  await page.locator("#find-icon").fill("money");
  const button = page.getByRole("button", { name: "Try again" });
  await button.click(); await until(page, "it failed again", () => !document.querySelector("#icons-failed").hidden && !document.querySelector("#icons-failed button").hasAttribute("aria-disabled"));
  await page.unroute("**/icon-names.js*");
  await button.focus(); await page.keyboard.press("Enter");
  await until(page, "now they are here, and found", (all) => document.querySelector("#icons-failed").hidden && new RegExp(`^\\d+ of ${all} icons$`).test(document.querySelector("#icon-count").textContent), names);
  same(await focused(page), "find-icon", "the keyboard is not lost");
  // Only the usual address is bad, as when a browser kept it: nobody has to press anything
  await page.route("**/icon-names.js*", (route) => (route.request().url().includes("try=") ? route.continue() : bad(route)));
  await page.goto(`${host}/icons`);
  await until(page, "it mends itself", () => document.querySelectorAll("#icon-groups li").length > 700 && document.querySelector("#icons-failed").hidden);
  await page.unroute("**/icon-names.js*");
  await broken("**/foundations/icons.js*"); await page.unroute("**/foundations/icons.js*");
  await button.click(); await until(page, "the drawings", () => document.querySelector("#icon-groups li svg path, #icon-groups li svg g"));
  await broken("**/icons.js?v=*"); // the page's own script, and the drawings with it
  await page.unroute("**/icons.js?v=*");
  await button.click(); await until(page, "the page's script comes, and the icons", () => document.querySelectorAll("#icon-groups li").length > 700);
}, phone);
test("icons: every one moves, and no moving part runs into another", async (page) => {
  const found = await page.evaluate(async () => {
    // Allowed: paper that goes into its box, out of sight, and sand that runs through the neck
    const allowed = new Set(["vote", "hourglass"]), names = Object.values(window.designIcons).flat(), sheet = document.createElement("div"), bad = [];
    sheet.innerHTML = names.map((name) => `<svg class="glyph" aria-hidden="true"><use href="#icon-${name}"/></svg>`).join("");
    document.body.append(sheet);
    await new Promise((done) => setTimeout(done, 300));
    const gap = (a, b) => { let least = 99; for (const [x, y] of a) for (const [u, v] of b) least = Math.min(least, Math.hypot(x - u, y - v)); return least; };
    for (const [n, svg] of [...sheet.children].entries()) {
      const parts = [...svg.children], points = parts.map((part) => { const long = part.getTotalLength(); return Array.from({ length: Math.ceil(long / 0.5) + 1 }, (_, i) => part.getPointAtLength(Math.min(long, i * 0.5))); });
      const now = () => { const back = svg.getScreenCTM().inverse(); return parts.map((part, i) => { const m = back.multiply(part.getScreenCTM()); return points[i].map((p) => [m.a * p.x + m.c * p.y + m.e, m.b * p.x + m.d * p.y + m.f]); }); };
      const rest = now(), apart = [];
      parts.forEach((_, i) => parts.forEach((_, j) => { if (j > i && gap(rest[i], rest[j]) >= 1.5) apart.push([i, j]); }));
      window.playIcon(svg);
      const moves = svg.getAnimations({ subtree: true });
      if (!moves.length) bad.push(`${names[n]} does not move`);
      if (!apart.length || allowed.has(names[n])) continue;
      for (const move of moves) move.pause();
      const end = Math.max(...moves.map((move) => move.effect.getComputedTiming().endTime));
      for (const at of Array.from({ length: 24 }, (_, i) => (i + 0.5) / 24)) {
        for (const move of moves) move.currentTime = end * at;
        const then = now(), seen = parts.map((part) => +getComputedStyle(part).opacity > 0.05);
        const hit = apart.find(([i, j]) => seen[i] && seen[j] && gap(then[i], then[j]) < 1.1);
        if (hit) { bad.push(`${names[n]}: ${hit.map((i) => parts[i].getAttribute("class")).join(" and ")}`); break; }
      }
    }
    sheet.remove();
    return bad;
  });
  same(found, [], "icons whose parts collide");
}, { page: "icons" });

test("icons: every movement is large enough to see", async (page) => {
  // Pictures of all of them at rest and at eight moments, compared pixel by pixel. An animation that runs is not enough: it can move nothing
  await page.evaluate(async () => {
    const sheet = document.createElement("div");
    sheet.id = "sheet";
    sheet.style.cssText = "position: fixed; inset: 0 auto auto 0; z-index: 999; width: 1280px; display: grid; grid-template-columns: repeat(32, 40px); grid-auto-rows: 40px; background: white; color: black";
    sheet.innerHTML = Object.values(window.designIcons).flat().map((name) => `<svg class="glyph" aria-hidden="true" style="width: 32px; height: 32px; margin: 4px; stroke-width: 1.25"><use href="#icon-${name}"/></svg>`).join("");
    document.body.append(sheet);
    await new Promise((done) => setTimeout(done, 300));
  });
  const picture = async () => (await page.locator("#sheet").screenshot()).toString("base64"), pictures = [await picture()];
  await page.evaluate(() => {
    window.movements = [...document.querySelectorAll("#sheet svg")].map((svg) => {
      window.playIcon(svg);
      const moves = svg.getAnimations({ subtree: true });
      for (const move of moves) move.pause();
      return { moves, end: Math.max(...moves.map((move) => move.effect.getComputedTiming().endTime)) };
    });
  });
  for (let i = 0; i < 8; i++) {
    await page.evaluate((part) => { for (const { moves, end } of window.movements) for (const move of moves) move.currentTime = end * part; }, (i + 0.5) / 8);
    pictures.push(await picture());
  }
  const still = await page.evaluate(async (pictures) => {
    const names = Object.values(window.designIcons).flat(), [rest, ...moments] = await Promise.all(pictures.map(async (picture) => {
      const image = new Image(), paper = document.createElement("canvas");
      image.src = `data:image/png;base64,${picture}`;
      await image.decode();
      Object.assign(paper, { width: 1280, height: image.naturalHeight * 1280 / image.naturalWidth });
      const pen = paper.getContext("2d", { willReadFrequently: true });
      pen.drawImage(image, 0, 0, paper.width, paper.height);
      return pen.getImageData(0, 0, paper.width, paper.height).data;
    }));
    return names.flatMap((name, n) => {
      const left = n % 32 * 40, top = Math.floor(n / 32) * 40;
      const most = Math.max(...moments.map((moment) => { let sum = 0; for (let y = top; y < top + 40; y++) for (let x = left; x < left + 40; x++) { const at = (y * 1280 + x) * 4; sum += Math.abs(moment[at] - rest[at]); } return sum / 255; }));
      return most < 25 ? [`${name}: ${Math.round(most)}`] : [];
    });
  }, pictures);
  same(still, [], "icons that hardly move, in pixels of ink at 32px");
}, { page: "icons", size: { width: 1280, height: 1040 } });

test("icons: at 16px the lines do not run together", async (page) => {
  const found = await page.evaluate(async () => {
    const names = Object.values(window.designIcons).flat(), paper = document.createElement("canvas"), pen = paper.getContext("2d", { willReadFrequently: true }), sheet = document.createElement("div"), bad = [];
    sheet.innerHTML = names.map((name) => `<svg class="glyph" aria-hidden="true"><use href="#icon-${name}"/></svg>`).join("");
    document.body.append(sheet);
    await new Promise((done) => setTimeout(done, 300));
    // Drawn 8 times as large, with the line of a 16px icon. Paper that a dot of one pixel does not fit in is grey, not white
    const fine = 8, wide = 16 * fine, dot = [];
    for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) if (Math.hypot(x, y) <= 0.475 * fine) dot.push(y * wide + x);
    paper.width = paper.height = wide;
    for (const [n, svg] of [...sheet.children].entries()) {
      const [right, down] = svg.getAttribute("viewBox").split(" ").map(Number);
      pen.setTransform(1, 0, 0, 1, 0, 0);
      pen.clearRect(0, 0, wide, wide);
      pen.setTransform(wide / 20, 0, 0, wide / 20, -right * wide / 20, -down * wide / 20);
      Object.assign(pen, { lineWidth: 1.75, lineCap: "round", lineJoin: "round" });
      for (const part of svg.querySelectorAll(":not(.i-unseen)")) pen.stroke(new Path2D(part.getAttribute("d")));
      const { data } = pen.getImageData(0, 0, wide, wide), white = (at) => !(data[at * 4 + 3] > 127), open = new Uint8Array(wide * wide);
      for (let at = 0; at < open.length; at++) if (white(at) && dot.every((step) => white(at + step))) for (const step of dot) if (at + step >= 0 && at + step < open.length) open[at + step] = 1;
      const grey = open.reduce((sum, one, at) => sum + (!one && white(at) ? 1 : 0), 0) / fine / fine;
      if (grey > 4) bad.push(`${names[n]}: ${grey.toFixed(1)}`);
    }
    sheet.remove();
    return bad;
  });
  same(found, [], "icons with too much paper that is too narrow, in pixels");
}, { page: "icons" });
test("icons: searching every group, choosing one, and drawing only what is near", async (page) => {
  const drawn = () => page.evaluate(() => document.querySelectorAll(".icon-list svg").length), all = await page.locator(".icon-list li").count();
  await until(page, "the first ones", () => document.querySelectorAll(".icon-list svg").length > 0);
  if (await drawn() > all) throw new Error(`${await drawn()} drawings at the start`);
  // Down to the end: what was left behind is wiped, and nothing that is seen is empty
  await see(page, ".icon-group:last-child li:last-child");
  await until(page, "the last one, and the first one gone", () => document.querySelector(".icon-group:last-child li:last-child svg") && !document.querySelector(".icon-list svg:not(.icon-group:nth-last-child(-n + 4) svg)"));
  if (await drawn() > all) throw new Error(`${await drawn()} drawings at the end`);
  // One group, and then a word: the word is looked for in all of them
  await page.locator("#icon-group").evaluate((one) => { one.value = "Charts"; one.dispatchEvent(new Event("change", { bubbles: true })); });
  await until(page, "one group", () => [...document.querySelectorAll(".icon-group")].filter((one) => !one.hidden).length === 1);
  await page.locator("#find-icon").fill("trash");
  await until(page, "only a few are left, drawn", () => { const left = [...document.querySelectorAll("#icon-groups li")].filter((one) => one.offsetWidth); return left.length > 0 && left.length < 12 && left.every((one) => one.querySelector("svg path")); });
  if (!await page.evaluate(() => { const { top, bottom } = [...document.querySelectorAll("#icon-groups li")].find((one) => one.offsetWidth).getBoundingClientRect(); return top >= 0 && bottom <= innerHeight; })) throw new Error("what was found is out of sight");
  same(await page.locator("#icon-group").inputValue(), "", "every group");
  await page.locator("#find-icon").fill("");
  await until(page, "all of them", (many) => [...document.querySelectorAll("#icon-groups li")].filter((one) => !one.hidden).length === many, all);
}, { page: "icons" });
test("icons: only what is in sight moves", async (page) => {
  await see(page, ".icon-list");
  await until(page, "drawn", () => document.querySelector(".icon-list svg path"));
  await page.locator("#play-seen").evaluate((one) => one.click());
  await until(page, "they move", () => document.querySelector(".icon-list .play"));
  const hidden = () => [...document.querySelectorAll(".icon-list .play")].filter((one) => { const { top, bottom } = one.closest("li").getBoundingClientRect(); return bottom < -40 || top > innerHeight + 40; }).length;
  same(await page.evaluate(hidden), 0, "moving below the window");
  await page.evaluate(() => scrollTo({ top: 1600, behavior: "instant" }));
  await page.waitForTimeout(150);
  same(await page.evaluate(hidden), 0, "still moving after they left");
}, { page: "icons" });
test("icons by themselves: only those on the page are fetched, and one that comes later", async (page) => {
  const asked = [];
  page.on("request", (one) => { const name = /icons\/one\/([\w-]+)\.js/.exec(one.url())?.[1]; if (name) asked.push(name); });
  await page.route("**/alone.html", (route) => route.fulfill({ contentType: "text/html", body: `<!DOCTYPE html><title>Alone</title><button><svg class="glyph" aria-hidden="true"><use href="#icon-bell"/></svg> Alerts</button><p></p><script type="module" src="/icons/lazy.js"></script>` }));
  await page.goto(address.replace("examples", "alone.html"));
  await until(page, "the bell", () => document.querySelectorAll("button svg path").length === 2);
  same(await page.evaluate(() => { const svg = document.querySelector("svg"), look = getComputedStyle(svg); return [svg.clientWidth, look.fill, look.strokeWidth]; }), [20, "none", "1.5px"], "its look");
  await page.locator("button").hover();
  await until(page, "it rings", () => document.querySelector("svg.play")?.getAnimations({ subtree: true }).length > 0);
  await page.evaluate(() => { document.querySelector("p").innerHTML = '<svg class="glyph"><use href="#icon-kettle"/></svg>'; });
  await until(page, "the kettle", () => document.querySelector("p svg path"));
  await page.evaluate(async () => { const { morph } = await import(`${location.origin}/icons/lazy.js`); await morph(document.querySelector("button"), "check"); });
  same(await page.evaluate(() => document.querySelector("button svg").dataset.icon), "check", "bent into one that had to be fetched");
  same([...new Set(asked)].sort(), ["bell", "check", "kettle"], "fetched");
});
test("icons by themselves: one plain script, and markup made on a server", async (page) => {
  const { bundle, find } = await import("../scripts/icons.mjs"), { svg } = await import("../icons/core.js");
  await import("../icons/one/bell.js");
  same([find("cash").includes("money"), find("nothing like this")], [true, []], "looking for a name");
  await page.route("**/alone.html", (route) => route.fulfill({ contentType: "text/html", body: `<!DOCTYPE html><title>Alone</title><button><svg class="glyph" aria-hidden="true"><use href="#icon-check"/></svg></button><a href="#">${svg("bell", { size: 16, label: 'A "bell"' })}</a><script>${bundle(["bell", "check"])}</script>` }));
  await page.goto(address.replace("examples", "alone.html"));
  await until(page, "the tick", () => document.querySelector("button svg path"));
  same(await page.evaluate(() => { const one = document.querySelector("a svg"); return [one.clientWidth, getComputedStyle(one).strokeWidth, one.getAttribute("aria-label"), one.querySelectorAll("path").length]; }), [16, "1.75px", 'A "bell"', 2], "from the server");
  await page.locator("a").hover();
  await until(page, "the server's bell rings", () => document.querySelector("a svg.play")?.getAnimations({ subtree: true }).length === 2);
});

/* ---------- Layout ---------- */

test("avatar: a pen writes the initials, follows a change, and leaves other letters typed", async (page) => {
  const seen = (part) => page.locator(part).first().evaluate((one) => { const ink = one.querySelector(".avatar-ink")?.getBoundingClientRect(), box = one.getBoundingClientRect(); return [one.innerText.trim(), Boolean(ink), !ink || Math.abs(ink.x + ink.width / 2 - box.x - box.width / 2) < 1.5 && Math.abs(ink.y + ink.height / 2 - box.y - box.height / 2) < 1.5]; });
  same(await seen("#avatar .avatar"), ["MT", true, true], "in the middle");
  same(await seen("#avatar .button.avatar"), ["MT", true, true], "in the middle of a button");
  await page.locator("#avatar .avatar").first().evaluate((one) => { one.firstChild.nextSibling.data = "陈"; });
  await until(page, "typed again", () => { const one = document.querySelector("#avatar .avatar"); return !one.querySelector(".avatar-ink") && !one.hasAttribute("data-written"); });
  await page.locator("#avatar .avatar").first().evaluate((one) => { one.textContent = "ZÉ"; });
  await until(page, "written again", () => document.querySelector("#avatar .avatar").dataset.written === "ZE" && document.querySelectorAll("#avatar .avatar:first-child > .avatar-ink").length > 0);
}, { page: "people" });
test("board: only the card that moved last has a dab of ink, and a move that fails gives it back", async (page) => {
  const last = () => page.locator(".board-card[data-last]").evaluateAll((all) => all.map((one) => one.querySelector("strong").innerText));
  const move = async (name) => { const card = page.locator(".board-card", { hasText: name }).first(); await card.locator(".board-move").click(); await page.locator('.menu:popover-open [role^="menuitem"][aria-checked="false"]').last().click(); await until(page, "it is saved", () => !document.querySelector(".board-card[data-wet]")); };
  same(await last(), []);
  await move("Belt sander");
  same(await last(), ["Belt sander"]);
  await move("Jigsaw"); // the sample fails this one the first time
  same(await last(), ["Belt sander"], "it went back");
  await move("Workbench");
  same(await last(), ["Workbench"]);
}, { page: "planning" });
test("board: dragging a card to another stage", async (page) => {
  await see(page, ".board");
  const from = await rest(page, '.board-card[data-id="1"] strong'), to = await rest(page, '.board-card[data-id="6"] strong');
  const was = await page.evaluate(() => document.querySelector('.board-card[data-id="1"]').closest(".board-column").dataset.id);
  await drag(page, from.x + 10, from.y + 8, to.x + 20, to.y + 10);
  await until(page, "the card is in the other stage", (old) => { const card = document.querySelector('.board-card[data-id="1"]'); return card.closest(".board-column").dataset.id !== old && !document.querySelector(".board-gap, .board-damp, [data-lifted]"); }, was);
}, { page: "planning" });
test("board: it notices cards that are added, renamed, hidden and removed", async (page) => {
  const state = () => page.evaluate(() => { const list = document.querySelector("#board .board-cards"), menus = document.querySelectorAll("[id^=board-menu]").length; return { buttons: list.querySelectorAll(".board-move").length, menus, count: list.parentElement.querySelector(".board-count > [aria-hidden]").textContent }; });
  const before = await state(), many = before.buttons;
  await page.evaluate(() => { const card = document.createElement("li"); card.className = "board-card"; card.dataset.id = "new"; card.innerHTML = "<strong>Hand saw</strong>"; document.querySelector("#board .board-cards").append(card); });
  await until(page, "it has its button", () => document.querySelector('[data-id="new"] .board-move'));
  same([before.menus, (await state()).menus], [1, 1], "one menu for all cards");
  await page.evaluate(() => { document.querySelector('[data-id="new"] strong').textContent = "Bow saw"; });
  await until(page, "the button has the new name", () => document.querySelector('[data-id="new"] .board-move').getAttribute("aria-label") === "Move Bow saw");
  await page.evaluate(() => { for (const card of document.querySelector("#board .board-cards").children) if (card.dataset.id !== "new") card.hidden = true; });
  await until(page, "it counts what is seen", (all) => document.querySelector("#board .board-count > [aria-hidden]").textContent === `1 of ${all}`, many + 1);
  await page.evaluate(() => document.querySelector('[data-id="new"]').remove());
  await until(page, "nothing matches", () => getComputedStyle(document.querySelector("#board .board-cards"), "::after").content.includes("Nothing here matches."));
}, { page: "planning" });
const project = { page: "screen-project" }, started = (page) => until(page, "the board is ready", () => document.querySelector("#board").hidden === false && document.querySelectorAll(".board-move").length === 16);
const stops = (page) => page.evaluate(() => [...document.querySelectorAll(".board *")].filter((one) => one.tabIndex >= 0 && one.offsetWidth).map((one) => one.closest(".board-card").dataset.id));
const at = (page) => page.evaluate(() => { const one = document.activeElement, card = one.closest(".board-card"); return card && `${card.dataset.id} ${one.matches(".board-move") ? "move" : "open"}`; });
test("board: Tab stops at one card, and the arrow keys go to the others", async (page) => {
  await started(page);
  same(await stops(page), ["5", "5"], "the first card and its button");
  await page.locator('.board-card[data-id="5"] .open-row').focus();
  const go = async (...keys) => { const all = []; for (const key of keys) { await page.keyboard.press(key); all.push(await at(page)); } return all; };
  same(await go("ArrowUp", "ArrowDown", "ArrowRight", "ArrowRight", "ArrowRight", "ArrowRight", "End", "Home"), ["5 open", "6 open", "2 open", "12 open", "14 open", "14 open", "16 open", "13 open"], "from name to name");
  same(await stops(page), ["13", "13"], "Tab comes back to where people were");
  await page.locator('.board-card[data-id="13"] .board-move').focus();
  same(await go("ArrowLeft", "ArrowDown"), ["11 move", "12 move"], "from button to button, without opening the menu");
  await page.locator("[data-search]").fill("tool");
  await until(page, "filtered", () => document.querySelectorAll(".board-card:not([hidden])").length === 4);
  same(await stops(page), ["6", "6"], "a hidden card gives its place to the first one in sight");
  await page.locator('.board-card[data-id="6"] .open-row').focus();
  same(await go("ArrowRight", "ArrowRight"), ["3 open", "16 open"], "past the stage without results");
}, { page: "screen-project" });
test("board: all cards share one menu, and it knows which card it is for", async (page) => {
  await started(page);
  const press = (id) => page.locator(`.board-card[data-id="${id}"] .board-move`).click(), open = () => page.evaluate(() => { const menu = document.querySelector(".menu[id^=board-menu]:popover-open"); return menu && [menu.getAttribute("aria-label"), menu.querySelector('[aria-checked="true"]').textContent, document.querySelectorAll('.board-move[aria-expanded="true"]').length]; });
  await press(5);
  same(await open(), ["Move Order shelves for the back room to", "To do", 1]);
  await press(12);
  same(await open(), ["Move Insure the new branch to", "To check", 1], "straight from one card to another");
  await press(12);
  same(await open(), null, "the same button closes it");
  await page.locator('.board-card[data-id="12"] .board-move').focus();
  await page.keyboard.press("Enter");
  await until(page, "open", () => document.activeElement.matches(".menu:popover-open [role]"));
  await page.keyboard.press("Escape");
  same([await open(), await at(page)], [null, "12 move"], "Escape gives the keyboard back");
  await page.keyboard.press("Enter");
  await until(page, "open again", () => document.activeElement.matches(".menu:popover-open [role]"));
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await until(page, "moved", () => document.querySelector('[data-id="done"] .board-card[data-id="12"]:not([data-wet])'));
  same(await at(page), "12 move", "the keyboard goes with the card");
}, { page: "screen-project" });
const inSight = (page, what, id) => until(page, what, (id) => { const board = document.querySelector("#board").getBoundingClientRect(), card = document.querySelector(`.board-card[data-id="${id}"]`).getBoundingClientRect(); return card.left >= board.left - 1 && card.right <= board.right + 1; }, id);
test("project: on a phone a filter brings its first result into sight, and nothing else moves the board", async (page) => {
  await page.goto(page.url() + "?due=Late");
  await started(page);
  await inSight(page, "from the address", 1);
  same(await page.locator(".board-found").innerText().then((text) => text.replace(/\s+/g, " ")), "Found in Doing 1", "it says where");
  await page.locator(".filters-used .chip").click();
  await until(page, "back where it was", () => document.querySelector("#board").scrollLeft === 0 && document.querySelector(".board-found").hidden);
  const find = page.locator("[data-search]");
  await find.click();
  await page.keyboard.type("lease");
  await inSight(page, "the only result", 13);
  same(await page.evaluate(() => document.activeElement.matches("[data-search]")), true, "the keyboard stays in the search");
  await find.fill("nothing like this");
  await until(page, "nothing", () => !document.querySelector("#project .empty").hidden && !document.querySelector(".board-found").offsetHeight);
  await find.fill("tool");
  await until(page, "the stages with results", () => document.querySelector(".board-found").innerText.replace(/\s+/g, " ") === "Found in To do 1 Doing 2 Done 1");
  await page.locator(".board-found button:visible").nth(1).click();
  await inSight(page, "a press goes there", 3);
  await until(page, "and it is marked", () => document.querySelector(".board-found [aria-current]").textContent.includes("Doing"));
  // People go to a stage without results themselves. A task that changes must not take them away
  await find.fill("lease");
  await inSight(page, "the result again", 13);
  await page.waitForTimeout(1000);
  await page.evaluate(() => { const board = document.querySelector("#board"); board.dispatchEvent(new WheelEvent("wheel")); board.scrollTo({ left: 0, behavior: "instant" }); document.querySelector('#tasks tr[data-id="13"] td').dataset.group = "x"; document.querySelector('#tasks tr[data-id="13"] th button').textContent = "Sign the new lease"; });
  await page.waitForTimeout(500);
  same(await page.evaluate(() => document.querySelector("#board").scrollLeft), 0, "it stays");
}, { ...project, ...phone });
test("project: a task from quick search is brought into sight behind its panel", async (page) => {
  await started(page);
  await page.keyboard.press("ControlOrMeta+k");
  await page.keyboard.type("poster");
  await until(page, "found", () => document.querySelector(".quick [role=option]")?.textContent.includes("poster"));
  await page.keyboard.press("Enter");
  await until(page, "its card is in the window", () => { const { top, bottom } = document.querySelector('.board-card[data-id="10"]').getBoundingClientRect(); return document.querySelector(".beside-panel[open]") && top >= 0 && bottom <= innerHeight + 1; });
}, project);
test("project: a panel that opens does not push the results out of sight", async (page) => {
  await page.goto(page.url() + "?task=1&find=lease");
  await started(page);
  await until(page, "the panel is open", () => document.querySelector(".beside-panel[open]"));
  await inSight(page, "the result", 13);
}, { ...project, size: { width: 900, height: 800 } });
test("project: on a phone a card that moves or opens stays in sight", async (page) => {
  await started(page);
  await page.locator('.board-card[data-id="5"] .board-move').click();
  await page.locator(".menu:popover-open [role]").last().click();
  await until(page, "saved", () => document.querySelector('[data-id="done"] .board-card[data-id="5"]:not([data-wet])'));
  await inSight(page, "the board went along", 5);
  await page.locator("#add-task").click();
  await page.locator("#task-name").fill("Buy a kettle");
  await page.locator("#task [value=save]").click();
  await page.getByRole("button", { name: "Open it" }).click();
  await until(page, "the new task is open", () => document.querySelector(".beside-panel[open] h2").textContent === "Buy a kettle");
  await inSight(page, "and behind it the board is there", 17);
}, { ...project, ...phone });
test("table: search that is added to the page later works", async (page) => {
  await page.evaluate(() => document.querySelector("main").insertAdjacentHTML("afterbegin", '<div class="table-block"><div class="table-tools" data-for="late" role="search"><input class="input" data-search aria-label="Find"><p data-results data-one="row" data-many="rows"></p></div><div class="table-wrap"><table class="table" id="late"><thead><tr><th scope="col">Name</th></tr></thead><tbody><tr data-words="garden"><th scope="row">Rake</th></tr><tr><th scope="row">Drill</th></tr></tbody></table></div></div>'));
  await until(page, "it counts", () => document.querySelector('[data-for="late"] [data-results]').textContent === "2 rows");
  await page.evaluate(() => document.querySelector("#late").addEventListener("rowsfilter", ({ detail }) => { window.left = detail.rows.map((row) => row.innerText.trim()); }));
  await page.locator('[data-for="late"] [data-search]').fill("garden");
  same(await page.evaluate(() => window.left), ["Rake"]);
}, { page: "data" });

/* ---------- The project board: parts that have to work together ---------- */

const counts = (page) => page.locator(".board-count > [aria-hidden]").allInnerTexts();
test("project: one search for the board and the list", async (page) => {
  await started(page);
  same(await counts(page), ["6", "4/5", "2", "4"]);
  await page.locator("[data-search]").fill("inspector"); // only in the note
  await until(page, "the board follows", () => document.querySelectorAll(".board-card:not([hidden])").length === 1);
  same(await counts(page), ["0 of 6", "1 of 4", "0 of 2", "0 of 4"]);
  await until(page, "the address has it", () => location.search === "?find=inspector");
  await page.locator("#view [value=list]").click();
  same(await page.locator("#tasks tbody tr:visible").count(), 1, "rows");
  await page.reload();
  await until(page, "the address brings it back", () => !document.querySelector("#list").hidden && document.querySelectorAll("#tasks tbody tr:not([hidden])").length === 1);
  await page.locator("#view [value=board]").click();
  await page.locator("[data-search]").fill("nothing like this");
  await page.locator("[data-clear-filters]:visible").click();
  await until(page, "all of them again", () => document.querySelectorAll(".board-card:not([hidden])").length === 16);
  same((await focused(page)).startsWith("All"), true, "the keyboard is still at the filters");
}, project);
test("project: a search typed while the page is still loading is in the address too", async (page) => {
  await page.addInitScript(() => addEventListener("DOMContentLoaded", () => setTimeout(() => { const field = document.querySelector("[data-search]"); field.value = "inspector"; field.dispatchEvent(new Event("input", { bubbles: true })); }, 20)));
  await page.reload();
  await until(page, "the address has it", () => location.search === "?find=inspector" && document.querySelectorAll(".board-card:not([hidden])").length === 1);
}, project);
test("project: the keyboard moves a card past the ones a filter hides", async (page) => {
  await started(page);
  await page.locator("[data-search]").fill("tool");
  await until(page, "filtered", () => document.querySelectorAll(".board-card:not([hidden])").length === 4);
  await page.locator('.board-card[data-id="6"] .open-row').focus();
  await page.keyboard.press("Shift+ArrowRight");
  await until(page, "it is saved", () => document.querySelector('[data-id="doing"] .board-card[data-id="6"]:not([data-wet])'));
  await page.keyboard.press("Shift+ArrowUp");
  const order = () => page.locator('[data-id="doing"] .board-card:not([hidden])').evaluateAll((all) => all.map((one) => one.dataset.id));
  await until(page, "one place up", () => { const all = [...document.querySelectorAll('[data-id="doing"] .board-card:not([hidden])')]; return all.findIndex((one) => one.dataset.id === "6") < all.length - 1; });
  same((await order()).includes("6"), true);
  same(await focused(page), "Label every tool wit", "the keyboard stays on the card, and on the same part of it");
}, project);
test("project: changing a task shows everywhere, and a wrong press loses nothing", async (page) => {
  await started(page);
  await page.locator('.board-card[data-id="1"] .open-row').click();
  await page.locator('[data-do="edit"]').click();
  await page.locator("#task-name").fill("Renew both certificates");
  await page.locator("#task .actions [data-dismiss]").click();
  same(await page.locator('.board-card[data-id="1"] strong').innerText(), "Renew the fire certificate", "not saved");
  await page.getByRole("button", { name: "Keep editing" }).click();
  same(await page.locator("#task-name").inputValue(), "Renew both certificates", "what was typed");
  await page.locator("#task [value=save]").click();
  await until(page, "card, panel and summary", () => [".board-card[data-id='1'] strong", ".beside-panel h2", "#summary mark"].every((one) => document.querySelector(one).textContent.includes("Renew both certificates")));
  await page.locator("#view [value=list]").click();
  await until(page, "the open row is marked", () => { const row = document.querySelector('#tasks tr[data-id="1"][data-open]'); return row && getComputedStyle(row).backgroundColor !== getComputedStyle(row.nextElementSibling).backgroundColor; });
  same([await page.locator("[data-open]").count(), await page.locator(".beside-panel [data-next]").isEnabled()], [1, true]);
}, project);
// The browser closes a dialog first and tells the page a moment later, so what follows from it is waited for
const onEdit = (page, what) => until(page, what, () => document.activeElement.textContent.trim() === "Edit");
const asking = (page, yes, what) => until(page, what, (yes) => Boolean(document.querySelector(".dialog-ask")) === yes && document.querySelector("#task").open === yes, yes);
test("whole form: every kind of field is filled, read and emptied", async (page) => {
  await page.evaluate(() => {
    const form = document.createElement("form");
    form.id = "whole";
    form.innerHTML = '<input type="hidden" name="id"><div class="field"><label for="w1">Name</label><input class="input" id="w1" name="name" required data-error="Give it a name."></div><div class="field"><label for="w2">Days</label><input class="input" id="w2" name="days" value="7" data-number data-min="1" data-max="14"></div><div class="field"><label for="w3">Kinds</label><input class="input" id="w3" name="kinds" value="Wood" data-tags></div><div class="field"><label for="w4">Branch</label><select class="input" id="w4" name="branch" data-control><option>Bangsar</option><option>Ampang</option></select></div><div class="field"><label for="w5">Back</label><input class="input" id="w5" type="date" name="back" data-control></div><div class="field"><label for="w6">Note</label><textarea class="input" id="w6" name="note" data-limit="20"></textarea><span class="hint" data-count></span></div><fieldset class="field"><legend>Pay</legend><label class="check"><input type="radio" name="pay" value="cash" checked><span>Cash</span></label><label class="check"><input type="radio" name="pay" value="card"><span>Card</span></label></fieldset><fieldset class="field"><legend>On</legend><label class="check"><input type="checkbox" name="on" value="sat"><span>Sat</span></label><label class="check"><input type="checkbox" name="on" value="sun" checked><span>Sun</span></label></fieldset><label class="check"><input type="checkbox" name="remind"><span>Remind</span></label>';
    document.querySelector("main").prepend(form);
    window.enhanceControls(form);
  });
  await until(page, "ready", () => document.querySelector("#whole .tag-chip") && document.querySelector("#whole .number") && document.querySelector("#whole [data-count]").textContent);
  const start = { name: "", days: "7", kinds: "Wood", branch: "Bangsar", back: "", note: "", pay: "cash", on: ["sun"], remind: false }, record = { name: "Belt sander", days: "3", kinds: "Metal, Garden", branch: "Ampang", back: "2026-12-29", note: "Dusty", pay: "card", on: ["sat"], remind: true };
  const read = () => page.evaluate(() => window.readForm(document.querySelector("#whole"))), changes = () => page.evaluate(() => window.formChanges(document.querySelector("#whole")).map((one) => one.label)), fill = (values, how) => page.evaluate(([values, how]) => window.fillForm(document.querySelector("#whole"), values, how), [values, how]);
  const seen = () => page.evaluate(() => { const form = document.querySelector("#whole"); return [[...form.querySelectorAll(".tag-chip")].map((one) => one.textContent).join(), form.querySelector(".dropdown .value").textContent, form.querySelector(".picker-field .input").value, form.querySelector("[data-count]").textContent, form.querySelector("[role=spinbutton]").getAttribute("aria-valuenow")]; });
  same([await read(), await changes()], [start, []], "as the page wrote it");
  await page.locator("#w1").focus();
  await page.locator("#w1").fill("x");
  await page.locator("#w1").fill("");
  await page.locator("#w5 + .picker .input").fill("32 Foo");
  await page.locator("#w6").focus();
  same(await page.locator("#whole .error:visible").count(), 2, "two messages");
  await fill({ ...record, id: 118, days: 3, kinds: ["Metal", "Garden"], steps: [1] });
  same([await read(), await changes(), await page.locator("#whole .error:visible").count(), await page.inputValue("#whole [name=id]")], [record, [], 0, "118"], "a record");
  same(await seen(), ["Metal,Garden", "Ampang", "29 Dec 2026", "15 characters left.", "3"], "what people see");
  await fill({ note: "Clean", on: ["sat", "sun"], days: 3 }, { keep: true });
  same([await changes(), (await read()).name], [["Note", "On"], "Belt sander"], "some of it, as if typed");
  await fill();
  same([await read(), await changes(), await page.locator("#whole .error:visible").count()], [start, [], 0], "empty again");
  same(await seen(), ["Wood", "Bangsar", "", "20 characters left.", "7"], "and it looks empty");
}, { page: "inputs" });
test("save bar: a record from your own code counts as saved", async (page) => {
  await see(page, "#shop-name");
  await page.evaluate(() => window.fillForm(document.querySelector("#shop-form"), { ...window.readForm(document.querySelector("#shop-form")), name: "Ipoh Tools", kinds: "Garden" }));
  await saveWords(page, "Nothing to save");
  same(await blocked(page), false, "leaving");
  await page.fill("#shop-name", "Ipoh");
  await saveWords(page, "1 change not saved");
  await page.locator(`${saveBar} button`, { hasText: "Discard" }).click();
  same(await page.evaluate(() => { const now = window.readForm(document.querySelector("#shop-form")); return [now.name, now.kinds]; }), ["Ipoh Tools", "Garden"], "back to the record");
}, { page: "inputs" });
test("long table: its filters fold on a phone too", async (page) => {
  await see(page, "#every-loan");
  await page.evaluate(() => { const filter = document.querySelector('[data-for="every-loan"] .filter'), box = document.createElement("div"); box.className = "table-filters"; filter.before(box); box.append(filter); document.querySelector("main").append(document.createElement("table")); });
  await page.locator('[data-for="every-loan"] .filters-button').click();
  await page.locator('[data-for="every-loan"] [data-value="Returned"]').click();
  await until(page, "filtered", () => document.querySelector('[data-for="every-loan"] [data-results]').textContent.includes(" of "));
  await page.locator('[data-for="every-loan"] .filters-button').click();
  await page.locator('[data-for="every-loan"] .chip').click();
  await until(page, "all again", () => !document.querySelector('[data-for="every-loan"] [data-results]').textContent.includes(" of "));
}, { page: "data", ...phone });
test("dialog guard: every way out asks, and nothing is lost by a wrong press", async (page) => {
  await started(page);
  await page.locator('.board-card[data-id="1"] .open-row').click();
  const edit = async () => { await page.locator('[data-do="edit"]').click(); await until(page, "open", () => document.querySelector("#task").open); }, keep = () => page.getByRole("button", { name: "Keep editing" }).click();
  await edit();
  await page.keyboard.press("Escape");
  await asking(page, false, "nothing changed, so it just closes");
  await onEdit(page, "the keyboard is back");
  await edit();
  await page.evaluate(() => document.querySelector("#task").setAttribute("data-light", ""));
  await page.fill("#task-note", "Two exits");
  for (const [way, go] of [["Escape", () => page.keyboard.press("Escape")], ["the cross", () => page.locator("#task .dialog-head button").click()], ["Cancel", () => page.locator("#task .actions [data-dismiss]").click()], ["a click outside", () => page.mouse.click(8, 400)]]) {
    await go();
    await asking(page, true, way);
    same([await focused(page), await page.locator(".dialog-ask p").innerText()].join("|").replace(/\s+/g, " "), "Keep editing|1 change not saved Note", way);
    await keep();
    same(await page.evaluate(() => [document.activeElement.id, document.activeElement.value, document.querySelectorAll("#task [inert], #task [data-changed]").length]), ["task-note", "Two exits", 0], `back after ${way}`);
  }
  for (let i = 0; i < 5; i++) await page.keyboard.press("Escape"); // browsers let the second one through
  await asking(page, true, "still asking");
  await page.keyboard.press("Escape");
  await page.locator("#task .picker-field .input").fill("32 Foo");
  await page.keyboard.press("Escape");
  await until(page, "a date that cannot be read counts", () => document.querySelector(".dialog-ask span").textContent === "Note, Due");
  await page.getByRole("button", { name: "Discard" }).click();
  await asking(page, false, "closed");
  await onEdit(page, "the keyboard after Discard");
  await edit();
  same([await page.inputValue("#task-note"), await page.locator("#task .picker-field .input").inputValue(), await page.locator("#task .error:visible").count()], ["The inspector found one blocked exit.", "21 Dec 2026", 0], "as it was");
  await page.fill("#task-note", "Two exits");
  await page.locator("#task [value=save]").click();
  await asking(page, false, "saving does not ask");
  await until(page, "it is saved", () => document.querySelector('.board-card[data-id="1"] p').textContent === "Two exits");
}, project);
test("dialog guard: a layer inside takes Escape first, and leaving the page asks", async (page) => {
  await started(page);
  await page.locator("#add-task").click();
  await page.fill("#task-name", "Kettle");
  await page.locator("#task .dropdown > .input").first().click();
  await page.keyboard.press("Escape");
  await page.locator("#task .picker-field button").click();
  await until(page, "calendar", () => document.querySelector("#task .picker [aria-expanded=true], #task .picker :popover-open"));
  await page.keyboard.press("Escape");
  same(await page.evaluate(() => [document.querySelector("#task").open, document.querySelectorAll(".dialog-ask").length]), [true, 0], "the dialog stays");
  same(await blocked(page), true, "leaving the page");
}, project);
test("project: filters fold into one button on a phone", async (page) => {
  await started(page);
  same(await page.locator(".table-filters").isVisible(), false, "folded");
  const top = await page.evaluate(() => document.querySelector(".board-card").getBoundingClientRect().top);
  same(top < 500, true, `the first task starts at ${Math.round(top)}`);
  await page.locator(".filters-button").click();
  await page.locator('[data-value="This week"]').click();
  await page.locator(".table-filters .dropdown > .input").first().click();
  await page.locator("[role=option]:visible", { hasText: "Mei Tan" }).click();
  same(await page.locator(".filters-used").isVisible(), false, "no chips beside the filters themselves");
  await page.locator(".table-filters .dropdown > .input").first().press("Escape");
  await until(page, "Escape folds them, and the button has the keyboard", () => document.querySelector(".table-filters").dataset.folded === "true" && document.activeElement.matches('.filters-button[aria-expanded="false"]'));
  same(await page.locator(".filters-button").evaluate((one) => one.textContent), "Filters2, 2 in use", "the button counts them");
  same(await page.locator(".filters-used .chip").allInnerTexts(), ["Due: This week", "Person: Mei Tan"], "and chips name them");
  await page.locator("#view [value=list]").click();
  await page.reload();
  await until(page, "all of it comes back", () => !document.querySelector("#list").hidden && document.querySelectorAll(".filters-used .chip").length === 2 && document.querySelectorAll("#tasks tbody tr:not([hidden])").length === 1);
  await page.locator(".filters-used .chip").first().click();
  same([await focused(page), await page.evaluate(() => location.search)], ["Remove filter, Person: Mei Tan", "?view=list&who=Mei+Tan"], "one is left");
  await page.locator(".filters-button").click();
  await page.locator(".filters-clear").click();
  same([await page.locator("#tasks tbody tr:visible").count(), await page.locator(".filters-clear").isVisible(), await page.evaluate(() => document.activeElement.closest(".table-filters") !== null)], [16, false, true], "cleared, and the keyboard is still there");
  await page.setViewportSize({ width: 1280, height: 900 });
  same([await page.locator(".filters-button").isVisible(), await page.locator('[data-column="due"]').isVisible()], [false, true], "nothing folds on a wide screen");
  await page.locator('[data-value="Late"]').click();
  same(await page.locator(".filters-used").isVisible(), false, "and no chips");
}, { ...project, ...phone });
test("project: deleting and undoing", async (page) => {
  await started(page);
  await page.locator('.board-card[data-id="2"] .open-row').click();
  await page.locator('[data-do="delete"]').click();
  await until(page, "the next one has the keyboard", () => document.activeElement.dataset.key === "3");
  same(await counts(page), ["6", "3/5", "2", "4"]);
  await page.getByRole("button", { name: "Undo" }).click();
  await until(page, "back in its place", () => [...document.querySelectorAll('[data-id="doing"] .board-card')].map((one) => one.dataset.id).join() === "1,2,3,4");
}, project);
test("project: a new task that a filter hides, on a phone", async (page) => {
  await started(page);
  await page.locator(".filters-button").click();
  await page.locator('[data-value="Late"]').click();
  await page.locator("#add-task").click();
  await page.locator("#task [value=save]").click();
  same(await page.locator("#task .error:visible").innerText(), "Say what has to be done.");
  await page.locator("#task-name").fill("Buy a kettle");
  const wide = await page.locator("#task .pair .field").evaluateAll((all) => [...new Set(all.map((one) => Math.round(one.querySelector(".dropdown, .picker-field").offsetWidth)))].length);
  same(wide, 1, "fields side by side are equally wide");
  await page.locator("#task [value=save]").click();
  await page.getByRole("button", { name: "Show all" }).click();
  await until(page, "it is there", () => document.querySelector(".board-card:not([hidden]) [data-key='17']")?.textContent === "Buy a kettle");
}, { ...project, ...phone });
test("project: a move that cannot be saved goes back", async (page) => {
  await started(page);
  await page.context().setOffline(true);
  await page.locator('.board-card[data-id="11"] .open-row').focus();
  await page.keyboard.press("Shift+ArrowRight");
  await until(page, "it went back", () => document.querySelector('[data-id="check"] .board-card[data-id="11"]:not([data-wet])') && document.querySelector(".toast.danger"));
  await page.context().setOffline(false);
}, project);
/* ---------- Rating, copying, contents, sortable list, rules and week ---------- */

test("rating: mouse, taking it back, keys, a form", async (page) => {
  await see(page, "#rating .rating-stars");
  const at = await page.locator("#rating .rating-stars").first().boundingBox(), value = () => page.locator("#rate-tool").inputValue(), star = (n) => [at.x + (at.width / 5) * (n - 0.5), at.y + at.height / 2];
  await page.mouse.move(...star(2));
  same(await page.locator("#rating .rating-words").first().textContent(), "Poor", "pointed at");
  same(await value(), "4", "nothing is chosen yet");
  await page.mouse.click(...star(2));
  same(await value(), "2", "chosen");
  await page.mouse.click(...star(2));
  same(await value(), "0", "taken back");
  await page.keyboard.press("ArrowRight");
  same([await value(), await page.locator("#rate-tool").getAttribute("aria-valuetext")], ["1", "1 of 5, Broken"], "with the keyboard");
  // A part of the page that comes later, in a form that asks for an answer
  await page.evaluate(() => { document.querySelector("#rating").insertAdjacentHTML("beforeend", '<form id="late"><input type="range" class="rating" name="late" required aria-label="Late"><button>Send</button></form>'); });
  await until(page, "it is set up", () => document.querySelector("#late .rating-stars"));
  same(await page.evaluate(() => { const form = document.querySelector("#late"), was = form.checkValidity(); fillForm(form, { late: 3 }); return [was, form.checkValidity(), readForm(form).late]; }), [false, true, "3"], "in a form");
  same(await page.evaluate(() => document.querySelector("#rate-off").value), "3");
}, { page: "selection" });
test("rating: a finger", async (page) => {
  await see(page, "#rating .rating-stars");
  const at = await rest(page, "#rating .rating-stars");
  await page.touchscreen.tap(at.x + at.width * 0.9, at.y + at.height / 2);
  same(await page.locator("#rate-tool").inputValue(), "5");
  if (at.height < 34) throw new Error("the stars are too small for a finger");
}, { ...phone, page: "selection", touch: true });
test("copy field: a value, a secret, a button, and when it is not allowed", async (page) => {
  await page.evaluate(() => { window.clip = []; window.told = 0; addEventListener("copied", () => window.told++); Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: async (text) => { if (window.shut) throw new Error("no"); window.clip.push(text); } } }); });
  await see(page, "#copy-link");
  await page.getByRole("button", { name: "Copy Link to this list" }).click();
  await until(page, "it says so", () => [...document.querySelectorAll("[role=status]")].some((one) => one.textContent === "Link to this list copied."));
  await page.getByRole("button", { name: "Copy Secret key" }).click();
  same(await page.locator("#copy-key").getAttribute("type"), "password", "a secret stays hidden");
  await page.getByRole("button", { name: "Show Secret key" }).click();
  same(await page.locator("#copy-key").getAttribute("type"), "text", "shown");
  await page.getByRole("button", { name: "Hide Secret key" }).click();
  await page.getByRole("button", { name: "Copy loan number" }).click();
  await until(page, "the button says so", () => document.querySelector("[data-copy='LOAN-1042']").textContent.includes("Copied"));
  await page.getByRole("button", { name: "Copy address" }).click();
  same(await page.evaluate(() => [window.clip, window.told]), [["tools.example/lists/ipoh-opening?view=board", "sample-key-4f1c-88d2-0000", "LOAN-1042", "Tool library, 12 Jalan Sultan, 30000 Ipoh"], 4]);
  await until(page, "the words come back", () => document.querySelector("[data-copy='LOAN-1042']").textContent.trim() === "Copy loan number" && !document.querySelector(".copy-blot"));
  await page.evaluate(() => { window.shut = true; document.execCommand = () => false; });
  await page.getByRole("button", { name: "Copy Link to this list" }).click();
  await until(page, "it says that it is blocked, and selects the words", () => document.activeElement.id === "copy-link" && document.activeElement.selectionEnd > 10 && document.querySelector(".toast")?.textContent.includes("Copying is blocked"));
}, { page: "inputs" });
test("on this page: it follows, a choice stays, and new headings", async (page) => {
  const now = (words) => until(page, `reading ${words}`, (one) => document.querySelector("#on-this-page [aria-current]")?.textContent === one, words);
  await see(page, "#on-this-page .sample-scroll");
  await now("Before you borrow");
  await page.locator("#on-this-page .contents a", { hasText: "When you are late" }).click();
  await now("When you are late");
  await until(page, "the page went there", () => document.querySelector("#on-this-page .sample-scroll").scrollTop > 300);
  await page.locator("#borrowing-guide").hover();
  await page.mouse.wheel(0, -3000);
  await now("Before you borrow");
  await page.mouse.wheel(0, 3000);
  await now("Questions");
  await page.evaluate(() => { const guide = document.querySelector("#borrowing-guide"); guide.querySelector("h4").textContent = "First"; guide.insertAdjacentHTML("beforeend", "<h4>Questions</h4><p>More of them.</p>"); });
  await until(page, "the list follows the page", () => { const links = [...document.querySelectorAll("#on-this-page .contents a")]; return links.length === 9 && links[0].textContent === "First" && new Set(links.map((one) => one.hash)).size === 9; });
  await atRest(page);
}, { page: "navigation" });
test("on this page: one button on a phone", async (page) => {
  const button = page.locator("#on-this-page .contents-now");
  await see(page, "#on-this-page .contents");
  await button.click();
  await page.keyboard.press("Escape");
  same([await button.getAttribute("aria-expanded"), await page.evaluate(() => document.activeElement.className)], ["false", "contents-now"], "Escape folds it");
  await button.click();
  await page.locator("#on-this-page .contents a", { hasText: "Bringing it back" }).click();
  await until(page, "it folds, and the heading is under the button", () => { const nav = document.querySelector("#on-this-page .contents-now"), head = document.querySelector("#bringing-it-back").getBoundingClientRect(), low = nav.getBoundingClientRect().bottom; return nav.getAttribute("aria-expanded") === "false" && nav.textContent.includes("Bringing it back") && head.top >= low && head.top < low + 60; });
}, { ...phone, page: "navigation" });
const orderOf = (page) => page.locator("#sortable .order").first().locator("strong").allTextContents();
test("sortable list: dragging, a save that fails, trying again", async (page) => {
  await page.evaluate(() => { window.moves = []; document.querySelector("#sortable .order").addEventListener("move", ({ detail: { id, from, to, ids } }) => window.moves.push([id, from, to, ids.join("")])); });
  await see(page, "#sortable .order");
  const was = await orderOf(page), row = (words) => `#sortable .order > li:has(strong:text-is("${words}"))`;
  let at = await rest(page, row("Heat gun"));
  const first = await page.locator(row("Belt sander")).boundingBox();
  await drag(page, at.x + 120, at.y + 20, at.x + 140, first.y + 5);
  await until(page, "it is told", () => window.moves.length === 1);
  same(await page.evaluate(() => window.moves[0]), ["3", 2, 0, "31245"]);
  same((await orderOf(page))[0], "Heat gun");
  await page.getByRole("button", { name: "Try again" }).waitFor();
  same(await orderOf(page), was, "the old order came back");
  await page.getByRole("button", { name: "Try again" }).click();
  await until(page, "it moved again, and dried", () => window.moves.length === 2 && document.querySelector("#sortable .order > li:nth-child(2) strong").textContent === "Heat gun" && !document.querySelector("#sortable [data-wet]"));
  // Escape puts it down where it was
  at = await rest(page, row("Jigsaw"));
  await page.mouse.move(at.x + 120, at.y + 20);
  await page.mouse.down();
  await page.mouse.move(at.x + 120, at.y + 150, { steps: 6 });
  await page.keyboard.press("Escape");
  await page.mouse.up();
  same(await page.evaluate(() => [window.moves.length, document.querySelectorAll("#sortable [data-lifted]").length]), [2, 0], "Escape");
  await atRest(page);
}, { page: "data" });
test("sortable list: keys, the menu, and rows from your own code", async (page) => {
  await page.evaluate(() => { window.moves = []; document.querySelector("#sortable .order").addEventListener("move", ({ detail }) => window.moves.push(detail.ids.join(""))); });
  await see(page, "#sortable .order");
  same(await page.locator('#sortable .order-grip[tabindex="0"]').count(), 1, "one stop for Tab");
  await page.locator("#sortable .order-grip").first().focus();
  await page.keyboard.press("ArrowDown");
  same(await focused(page), "Move Jigsaw");
  await page.keyboard.press("Shift+ArrowDown");
  await page.keyboard.press("Shift+ArrowDown");
  same(await focused(page), "Move Jigsaw", "it keeps the keyboard");
  await until(page, "two presses are one change", () => window.moves.join() === "13425");
  await until(page, "saved", () => !document.querySelector("#sortable [data-wet]"));
  await page.keyboard.press("Enter");
  await page.getByRole("menuitem", { name: "To the top" }).click();
  await until(page, "to the top", () => window.moves.at(-1) === "21345");
  same(await focused(page), "Move Jigsaw", "after the menu");
  await page.evaluate(() => { const list = document.querySelector("#sortable .order"); list.insertAdjacentHTML("beforeend", '<li data-id="6"><strong>Tile cutter</strong></li>'); list.querySelector('[data-id="1"]').remove(); });
  await until(page, "a new row has a number and a button", () => { const row = document.querySelector('#sortable [data-id="6"]'); return row.querySelector(".order-bead")?.textContent === "5" && row.querySelector(".order-grip"); });
  same(await page.locator("#sortable .order[data-read] button").count(), 0, "only to read");
}, { page: "data" });
test("rules: adding, changing, removing, and the answer", async (page) => {
  const box = page.locator("#loan-rules"), said = () => page.locator("#loan-rules .rules-said").textContent(), value = () => page.evaluate(() => document.querySelector("#loan-rules").value), choose = async (which, words) => { await which.click(); await page.getByRole("option", { name: words, exact: true }).click(); };
  await see(page, "#loan-rules");
  same(await said(), "Loans where status is Late and (fee is more than RM 10 or branch is one of Cheras or Ipoh).");
  await box.getByRole("button", { name: "Remove this group" }).click();
  same(await said(), "Loans where status is Late.");
  await box.getByRole("button", { name: "Add a rule" }).click();
  same(await page.evaluate(() => document.activeElement.closest(".rule").getAttribute("aria-label")), "Rule 2", "the keyboard is in the new row");
  same((await value()).rules.length, 1, "a row that is not finished does not count");
  const row = box.locator(".rule").nth(1);
  await choose(row.getByRole("combobox", { name: "What" }), "Fee");
  await choose(row.getByRole("combobox", { name: "How" }), "is between");
  await row.getByLabel("Fee from").fill("5");
  await row.getByLabel("Fee to").fill("12");
  await box.getByRole("button", { name: "Any", exact: true }).click();
  same(await value(), { match: "any", rules: [{ field: "status", is: "is", value: "Late" }, { field: "fee", is: "between", value: [5, 12] }] });
  same(await said(), "Loans where status is Late or fee is between RM 5 and RM 12.");
  await box.getByRole("button", { name: "Remove rule 2" }).click();
  same(await focused(page), "Remove rule 1", "after removing");
  await page.keyboard.press("Enter");
  same([await said(), await focused(page)], ["All loans. No rule is finished yet.", "Add a rule"]);
  await page.evaluate(() => { document.querySelector("#loan-rules").value = { match: "all", rules: [{ field: "due", is: "before", value: "2026-12-10" }] }; });
  same(await said(), "Loans where due date is before 10 Dec 2026.", "set from code");
  await atRest(page);
}, { page: "data" });
test("rules: on a phone, and the dots stand beside their rows", async (page) => {
  await see(page, "#loan-rules");
  const off = await page.evaluate(() => { const middle = (one) => { const { top, height } = one.getBoundingClientRect(); return top + height / 2; }, dots = [...document.querySelectorAll("#loan-rules .rules-group .rules-group circle")], rows = [...document.querySelectorAll("#loan-rules .rules-group .rules-group .rule")]; return rows.map((row, i) => { const name = row.querySelector(".dropdown"), out = row.querySelector(".button.icon"); return [Math.abs(middle(dots[i]) - middle(name)) < 2, Math.abs(middle(out) - middle(name)) < 2, out.getBoundingClientRect().left > name.getBoundingClientRect().right]; }); });
  same(off, [[true, true, true], [true, true, true]]);
}, { ...phone, page: "data" });
test("rules: which records fit", async (page) => {
  same(await page.evaluate(() => {
    const loan = { status: "Late", fee: 12, due: "2026-12-10", tool: "Belt sander", note: "" }, fits = (field, is, value) => matchRules({ field, is, value }, loan, "2026-12-14");
    return [fits("status", "is", "Late"), fits("status", "isnt", "Late"), fits("status", "in", ["Home", "Late"]), fits("fee", "is", 12), fits("fee", "more", 12), fits("fee", "between", [20, 10]), fits("due", "before", "2026-12-10"), fits("due", "is", "2026-12-10"), fits("due", "last", 4), fits("due", "last", 3), fits("tool", "has", "SAND"), fits("tool", "hasnt", "saw"), fits("note", "empty"), fits("tool", "filled"),
      matchRules({ match: "all", rules: [] }, loan), matchRules({ match: "any", rules: [{ field: "fee", is: "less", value: 5 }, { match: "all", rules: [{ field: "fee", is: "more", value: 5 }, { field: "status", is: "is", value: "Late" }] }] }, loan)].map(Number).join("");
  }), "1011010110111111");
}, { page: "data" });
test("week: painting, a save that fails, moving and stretching", async (page) => {
  await page.evaluate(() => { window.moves = []; const week = document.querySelector(".week"); for (const type of ["book", "move"]) week.addEventListener(type, ({ detail: { title, date, start, end } }) => window.moves.push(`${title} ${date} ${start} ${end}`)); });
  await see(page, ".week-sheet");
  await rest(page, '.week-stroke[data-id="9"]');
  const cell = async (date, slot) => { const { x, y, width, height } = await page.locator(`.week-cell[data-date="${date}"][data-slot="${slot}"]`).boundingBox(); return [x + width / 2, y + height / 2]; };
  await drag(page, ...await cell("2026-12-24", 2), ...await cell("2026-12-24", 5));
  await page.locator(".week-card input").waitFor();
  await page.keyboard.type("Offline fair");
  await page.keyboard.press("Enter");
  await until(page, "it says so, and keeps the words", () => document.querySelector(".week-card input")?.value === "Offline fair" && document.querySelector(".week-card .error:not([hidden])"));
  await page.locator(".week-card").getByRole("button", { name: "Add" }).click();
  await until(page, "it is there, and dry", () => { const one = document.querySelector('.week-stroke[data-id="301"]'); return one && !one.hasAttribute("data-wet"); });
  same(await page.evaluate(() => window.moves.at(-1)), "Offline fair 2026-12-24 09:00 11:00");
  // Two days back and an hour later, past the closed Friday
  let at = await rest(page, '.week-stroke[data-id="9"]');
  const [fromX, fromY] = await cell("2026-12-26", 5), [toX, toY] = await cell("2026-12-24", 7);
  await drag(page, fromX, fromY, toX, toY);
  await until(page, "moved", () => window.moves.at(-1) === "Open workshop 2026-12-24 11:00 13:30");
  await until(page, "saved", () => !document.querySelector(".week [data-wet]"));
  at = await rest(page, '.week-stroke[data-id="2"]');
  await drag(page, at.x + 40, at.y + at.height - 3, at.x + 40, at.y + at.height + 45);
  await until(page, "stretched", () => window.moves.at(-1) === "Stock count 2026-12-21 14:00 16:30");
  await atRest(page);
}, { page: "planning" });
test("week: keys, a move that goes back, deleting and undoing", async (page) => {
  await page.evaluate(() => { window.moves = []; const week = document.querySelector(".week"); for (const type of ["move", "remove", "restore"]) week.addEventListener(type, ({ detail: { id, date = "", start = "", end = "" } }) => window.moves.push(`${type} ${id} ${date} ${start} ${end}`.trim())); });
  await see(page, ".week-sheet");
  const label = () => page.evaluate(() => document.activeElement.getAttribute("aria-label"));
  same(await page.locator('.week-cell[tabindex="0"]').count(), 1, "one stop for Tab");
  await page.locator('.week-cell[tabindex="0"]').focus();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowDown");
  same(await label(), "Wednesday 23 December, 09:30, New borrowers");
  await page.locator('.week-stroke[data-id="5"]').focus();
  await page.keyboard.press("Shift+ArrowDown");
  await page.keyboard.press("Shift+ArrowDown");
  same(await label(), "Call with Ampang, Tuesday 22 December, 17:30 to 18:00, Mei Tan");
  await until(page, "two presses are one change", () => window.moves.join() === "move 5 2026-12-22 17:30 18:00");
  await page.getByRole("button", { name: "Try again" }).waitFor();
  same(await label(), "Call with Ampang, Tuesday 22 December, 16:30 to 17:00, Mei Tan", "it went back, with the keyboard");
  await page.locator('.week-stroke[data-id="9"]').focus();
  await page.keyboard.press("Shift+ArrowLeft");
  await page.keyboard.press("Control+Shift+ArrowDown");
  await until(page, "past the closed day, and longer", () => window.moves.at(-1) === "move 9 2026-12-24 10:00 13:00");
  await until(page, "saved", () => !document.querySelector(".week [data-wet]"));
  await page.keyboard.press("Enter");
  await page.locator(".week-card").getByRole("button", { name: "Delete" }).click();
  await until(page, "gone", () => !document.querySelector('.week-stroke[data-id="9"]') && window.moves.at(-1) === "remove 9");
  await page.getByRole("button", { name: "Undo" }).click();
  await until(page, "back", () => document.querySelector('.week-stroke[data-id="9"]') && window.moves.at(-1) === "restore 9");
}, { page: "planning" });
test("week: one day on a phone", async (page) => {
  await page.evaluate(() => { window.booked = []; document.querySelector(".week").addEventListener("book", ({ detail: { title, date, start, end } }) => window.booked.push(`${title} ${date} ${start} ${end}`)); });
  await see(page, ".week");
  await until(page, "one day", () => document.querySelectorAll(".week-names > span").length === 1);
  await page.locator('.week-strip [data-date="2026-12-26"]').click();
  await until(page, "the other day", () => document.querySelector('.week-stroke[data-id="9"]'));
  await see(page, '.week-cell[data-slot="12"]');
  const at = await rest(page, '.week-cell[data-slot="12"]');
  await page.touchscreen.tap(at.x + 60, at.y + 10);
  await page.locator(".week-card input").fill("Clean up");
  await page.locator(".week-card").getByRole("button", { name: "Add" }).click();
  await until(page, "added for an hour", () => window.booked[0] === "Clean up 2026-12-26 14:00 15:00");
}, { ...phone, page: "planning", touch: true });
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
}, { page: "overlays" });

/* ---------- Sources, composer, two answers ---------- */

test("sources: opening, the next one, a missing one, and back to the number", async (page) => {
  await see(page, "#sources .cited");
  await page.locator("#sources").getByRole("button", { name: /^Source 1:/ }).first().focus();
  await page.keyboard.press("Enter");
  const card = page.getByRole("dialog", { name: "Loans due and overdue" });
  await card.waitFor();
  same(await card.getByRole("link", { name: "Open the source" }).getAttribute("href").then((to) => to.split("/").pop()), "data.html", "it leads to the source");
  if (!(await card.innerText()).includes("Due 17 December. Not returned.")) throw new Error("the words it rests on are missing");
  await page.keyboard.press("ArrowRight");
  await page.getByRole("dialog", { name: "Bookings for this week" }).waitFor();
  await page.keyboard.press("Escape");
  await until(page, "closed, and the keyboard is on a number", () => !document.querySelector(".source-card:popover-open") && document.activeElement.classList.contains("cite"));
  same(await page.locator("#sources .cite[data-missing]").textContent(), "?", "no source is made up");
  // From code: names, other lists, an address that could run something, and a page that opens its own panel
  const got = await page.evaluate(async () => {
    const box = document.createElement("div");
    box.innerHTML = '<p>One <span data-cite="a"></span> two <span data-cite="b"></span></p>';
    document.querySelector("#sources").append(box);
    window.cites = inkSources(box, [{ id: "a", title: "First", href: "javascript:alert(1)" }]);
    const before = [...box.querySelectorAll("p .cite")].map((one) => one.textContent);
    cites.set([{ id: "b", title: "Second" }, { id: "a", title: "First" }]);
    const after = [...box.querySelectorAll("p .cite")].map((one) => one.textContent), runs = box.querySelectorAll('a[href^="javascript"]').length;
    let asked = "";
    box.addEventListener("source", (event) => { event.preventDefault(); asked = event.detail.id; });
    box.querySelector("p button.cite").click();
    return { before, after, runs, asked, open: !!document.querySelector(".source-card:popover-open") };
  });
  same(got, { before: ["1", "?"], after: ["2", "1"], runs: 0, asked: "a", open: false });
}, { page: "ai" });
test("sources: a sheet on a phone, with a long title inside it", async (page) => {
  await see(page, "#sources .cited");
  await page.locator("#sources").getByRole("button", { name: /^Source 3:/ }).first().tap();
  await until(page, "it is at the bottom and fits", () => { const card = document.querySelector(".source-card:popover-open"); if (!card) return false; const { left, right, bottom } = card.getBoundingClientRect(); return left >= 0 && right <= innerWidth && Math.abs(bottom - innerHeight) < 2 && card.scrollWidth <= card.clientWidth; });
  await page.keyboard.press("Escape");
  await until(page, "closed", () => !document.querySelector(".source-card:popover-open"));
}, { ...phone, page: "ai", touch: true });

test("composer: records, choices, stop, and nothing lost when it fails", async (page) => {
  await see(page, "#composer-sample");
  await page.evaluate(() => { window.sent = []; document.querySelector("#composer-sample").addEventListener("send", ({ detail }) => window.sent.push({ text: detail.text, ids: detail.context.map((one) => one.id), files: detail.files.length, options: detail.options })); });
  const form = page.locator("#composer-sample"), box = form.locator("textarea");
  await form.getByRole("button", { name: "Send", exact: true }).click();
  same(await page.evaluate(() => window.sent.length), 0, "nothing to send yet");
  await form.getByRole("button", { name: "Add a loan" }).click();
  await box.fill("We are offline");
  await box.press("Shift+Enter");
  await box.pressSequentially("today");
  await box.press("Enter");
  await form.getByRole("button", { name: "Stop", exact: true }).waitFor();
  same(await box.inputValue(), "", "the box is free for the next one");
  await until(page, "all of it is back", () => { const one = document.querySelector("#composer-sample"); return one.text === "We are offline\ntoday" && one.context.length === 1 && one.querySelector(".composer-problem").textContent.includes("not sent"); });
  same(await page.evaluate(() => window.sent), [{ text: "We are offline\ntoday", ids: [418], files: 0, options: { model: "quick", rules: true } }]);
  // Something new was written in the meantime: it stays, and a button brings the other one back
  await box.press("Enter");
  await box.fill("Another one");
  await form.getByRole("button", { name: "Bring back what you sent" }).click();
  if (!(await box.inputValue()).includes("We are offline")) throw new Error("it did not come back");
  await box.fill("Fine");
  await box.press("Enter");
  await form.getByRole("button", { name: "Stop", exact: true }).click();
  await until(page, "stopped", () => document.querySelector("#composer-said").textContent.startsWith("Stopped") && !document.querySelector("#composer-sample").busy);
}, { page: "ai" });
test("composer: Enter that chooses a word does not send, and Enter as a new line", async (page) => {
  await see(page, "#composer-sample");
  same(await page.evaluate(() => {
    const form = document.querySelector("#composer-sample"), input = form.querySelector("textarea");
    let sent = 0;
    form.addEventListener("send", (event) => { event.preventDefault(); sent++; });
    input.value = "你好"; input.dispatchEvent(new Event("input", { bubbles: true }));
    const press = (more) => input.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true, ...more }));
    const seen = [];
    press({ isComposing: true }); seen.push(sent);
    press({ keyCode: 229 }); seen.push(sent);
    form.dataset.enter = "line"; press(); seen.push(sent);
    press({ ctrlKey: true }); seen.push(sent);
    return seen;
  }), [0, 0, 0, 1]);
}, { page: "ai" });

test("suggested changes: one by one, the rest, undo, and only what was accepted is used", async (page) => {
  await see(page, "#revise-text");
  await page.evaluate(() => { window.used = []; window.answers = []; const box = document.querySelector("#revise-text"); box.addEventListener("use", ({ detail }) => window.used.push([detail.taken, detail.left, detail.open, detail.text])); box.addEventListener("decide", ({ detail }) => window.answers.push([detail.ids.length, detail.state, Boolean(detail.undone)])); });
  const box = page.locator("#revise-text"), press = (name) => box.getByRole("button", { name, exact: true }).click(), states = () => box.locator(".revise-mark").evaluateAll((all) => all.map((one) => one.dataset.state));
  same(await box.getByRole("button", { name: "Keep it as it is" }).isDisabled(), true, "nothing is decided for people");
  await press("Accept");
  same(await states(), ["taken", "open", "open", "open", "open"]);
  await press("Reject");
  await press("Accept the rest");
  same(await states(), ["taken", "left", "taken", "taken", "taken"], "the rest, but not what was rejected");
  await press("Undo");
  same(await states(), ["taken", "left", "open", "open", "open"], "all of it in one step");
  same(await page.evaluate(() => window.answers), [[1, "taken", false], [1, "left", false], [3, "taken", false], [3, "open", true]]);
  same(await page.evaluate(() => window.used), [], "nothing is used before somebody says so");
  await page.locator('[data-revise="fails"]').click();
  await press("Use 1 change");
  await until(page, "it says that it was not saved", () => document.querySelector("#revise-text .error").textContent.includes("not saved"));
  same(await states(), ["taken", "left", "open", "open", "open"], "the answers are still there");
  await press("Use 1 change");
  await until(page, "used", () => document.querySelector("#revise-text").dataset.state === "done");
  const [taken, left, open, text] = (await page.evaluate(() => window.used))[1];
  same([taken, left, open], [["late"], ["tone"], ["when", "short", "thanks"]]);
  same([text.includes("due back on 17 December. You must return it immediately"), text.includes("soon."), text.includes("Thank you")], [true, true, false]);
  same(await box.getByRole("button").count(), 0, "it is finished");
}, { page: "ai" });
test("suggested changes: with the keyboard", async (page) => {
  await see(page, "#revise-text");
  const now = () => page.evaluate(() => document.activeElement.dataset.id), states = (part) => page.locator(part).evaluateAll((all) => all.map((one) => one.dataset.state).join());
  same(await page.locator('#revise-text .revise-mark[tabindex="0"]').count(), 1, "one stop for Tab");
  await page.locator('#revise-text .revise-mark[tabindex="0"]').focus();
  await page.keyboard.press("ArrowRight");
  same(await now(), "tone");
  await page.keyboard.press("Enter");
  same(await now(), "when", "on to the next one");
  await page.keyboard.press("Delete");
  await page.keyboard.press("End");
  same(await now(), "thanks");
  await page.keyboard.press("Home");
  same([await now(), await states("#revise-text .revise-mark")], ["late", "open,taken,left,open,open"]);
  const mod = await page.evaluate(() => /Mac/.test(navigator.platform)) ? "Meta" : "Control";
  await page.keyboard.press(`${mod}+z`);
  same(await states("#revise-text .revise-mark"), "open,taken,open,open,open", "the last answer is taken back");
  // In a record the arrow keys go from row to row, and the buttons say what they are about
  const first = page.locator("#revise-record").getByRole("group", { name: "Due back" }).getByRole("button", { name: "Accept" });
  same(await page.locator('#revise-record .revise-acts [tabindex="0"]').count(), 1);
  await first.focus();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Space");
  await page.keyboard.press("ArrowLeft");
  same(await focused(page), "Reject");
  same(await states("#revise-record .revise-row"), "open,open,taken,open");
}, { page: "ai" });
test("suggested changes: what somebody else edited is asked again, never replaced in silence", async (page) => {
  await see(page, "#revise-text");
  const got = await page.evaluate(async () => {
    const box = document.querySelector("#revise-text"), out = {}, wait = () => new Promise((done) => setTimeout(done, 60)), named = (words) => [...box.querySelectorAll("button")].find((one) => !one.hidden && one.textContent.startsWith(words));
    const changes = [{ id: "a", from: "red", to: "blue" }, { id: "b", from: "old hat", to: "new cap" }, { id: "c", from: "twice", to: "x" }, { id: "d", from: "nowhere", to: "x" }];
    let now = "A red box. An old hat. twice twice.", used = null;
    const review = inkRevise(box, { text: now, changes, current: async () => now });
    box.addEventListener("use", (event) => { used = event.detail; }, { once: true });
    out.lost = review.states;
    named("Accept all").click();
    now = "Look: A red box. An old grey hat. twice twice."; // the words around it moved, and one of the two was edited
    named("Use").click(); await wait();
    out.first = [used, review.states.a, review.states.b, box.querySelector(".error").textContent.includes("Nothing was saved"), document.activeElement.dataset.id];
    out.none = !named("Accept the other") && !named("Accept the rest") && !named("Accept all"); // what clashes is only answered by itself
    named("Replace anyway").click();
    named("Use").click(); await wait();
    out.text = used.text;
    used.clash("A red box. No clothes."); // the server knows it better
    out.after = [review.states.a, review.states.b];
    // Done already by somebody else, and a record
    const same_ = inkRevise(box, { text: "one two", changes: [{ id: "a", from: "one", to: "1" }] });
    out.already = [same_.now("1 two"), same_.states];
    const record = inkRevise(box, { record: { fee: 4, name: "A" }, changes: [{ field: "fee", from: 4, to: 0 }, { field: "name", from: "A", to: "B" }] });
    out.record = [record.now({ fee: 9, name: "A" }), record.states, record.result];
    return out;
  });
  same(got, {
    lost: { a: "open", b: "open", c: "lost", d: "lost" },
    first: [null, "taken", "open", true, "b"], none: true,
    text: "Look: A blue box. An new cap. twice twice.", after: ["taken", "open"],
    already: [[], {}], record: [["1"], { 1: "open", 2: "open" }, { fee: 9, name: "A" }],
  });
}, { page: "ai" });
test("suggested changes: words stay words, a whole new text, and long ones", async (page) => {
  await see(page, "#revise-text");
  same(await page.evaluate(() => {
    const box = document.querySelector("#revise-text"), html = '<img src=x onerror="window.ran = 1">';
    inkRevise(box, { text: "Say hello.", changes: [{ from: "hello", to: html }] });
    const plain = [box.querySelectorAll("img").length, box.querySelector("ins").textContent === html];
    const before = "The cat sat on the mat.\n\nIt rained all day.", after = "The dog sat on the mat.\n\nIt rained all night.\nThe end.";
    const review = inkRevise(box, { text: before, becomes: after });
    [...box.querySelectorAll("button")].find((one) => one.textContent === "Accept all").click();
    const long = Array.from({ length: 4000 }, (_, i) => `Line ${i} says something.`).join("\n");
    return [plain, review.result === after, inkRevise.changes("猫が好き", "犬が好き"), inkRevise.changes(long, long.replace("Line 7 says", "Line 7 said").replace("Line 3900 ", "Row 3900 ")).length, inkRevise.changes("a", "a")];
  }), [[0, true], true, [{ id: "1", at: 0, from: "猫", to: "犬" }], 2, []]);
}, { page: "ai" });
test("suggested changes: on a phone the first press counts, and the bar stays in sight", async (page) => {
  const row = page.locator("#revise-record").getByRole("group", { name: "Due back" });
  await row.getByRole("button", { name: "Accept" }).click();
  same(await row.getAttribute("data-state"), "taken", "the first press");
  await page.locator("#revise-text .revise-mark").first().evaluate((one) => one.scrollIntoView({ block: "center", behavior: "instant" }));
  same(await page.evaluate(() => { const bar = document.querySelector("#revise-text .revise-bar").getBoundingClientRect(); return [bar.bottom <= innerHeight, bar.left >= 0 && bar.right <= innerWidth, document.documentElement.scrollWidth <= innerWidth]; }), [true, true, true]);
}, { page: "ai", ...phone });

test("prompt template: filling in, what is missing, and into the box without sending", async (page) => {
  await see(page, "#prompt-sample");
  await page.evaluate(() => { window.used = []; window.sent = 0; document.querySelector("#prompt-sample").addEventListener("use", ({ detail }) => window.used.push([detail.id, detail.values.name])); document.querySelector("#prompt-box").addEventListener("send", () => window.sent++); });
  const box = page.locator("#prompt-sample"), name = box.getByLabel("Who is it for?"), page_ = box.locator(".prompt-text"), use = box.getByRole("button", { name: "Put it in the box" });
  same(await page_.locator(".prompt-gap").innerText().then((words) => words.includes("Who is it for?")), true, "the gap says what is missing");
  await use.click();
  same([await name.evaluate((one) => one === document.activeElement), await name.getAttribute("aria-invalid"), await page.evaluate(() => window.used.length)], [true, "true", 0], "to the first gap");
  await name.fill('Farah <b>x</b> {{tool}} $&');
  same([await page_.locator("b").count(), await page_.locator('[data-name="name"]').textContent()], [0, 'Farah <b>x</b> {{tool}} $&'], "words stay words");
  same((await page_.textContent()).includes("because"), false, "a passage without its words is left out");
  await box.getByLabel("Why is it needed?").fill("somebody booked it");
  same((await page_.textContent()).includes("Say that we need it because somebody booked it."), true);
  await page.evaluate(() => { document.querySelector("#prompt-box").text = "My own draft"; });
  const seen = await page_.textContent();
  await use.click();
  same(await page.evaluate(() => [document.querySelector("#prompt-box").text, window.used, window.sent]), [seen, [["late", 'Farah <b>x</b> {{tool}} $&']], 0], "exactly what was shown, and not sent");
  await page.getByRole("button", { name: "Bring it back" }).click();
  same(await page.evaluate(() => document.querySelector("#prompt-box").text), "My own draft");
}, { page: "ai" });
test("prompt template: other templates, private words, starting again and the original words", async (page) => {
  await see(page, "#prompt-sample");
  const box = page.locator("#prompt-sample"), choose = async (words) => { await box.locator(".prompt-pick .dropdown > button").click(); await page.getByRole("option", { name: words }).click(); };
  await box.getByLabel("Tool", { exact: true }).fill("tile cutter");
  await choose("Explain a tool");
  same(await box.getByLabel("Tool", { exact: true }).inputValue(), "tile cutter", "the same gap keeps its words");
  await choose("Ask about an account");
  const number = box.getByLabel("Customer number", { exact: true });
  await number.fill("C-4471-99");
  same([await number.getAttribute("type"), (await box.locator(".prompt-text").textContent()).includes("4471")], ["password", false], "hidden");
  await box.getByRole("button", { name: "Put it in the box" }).click();
  same([await page.evaluate(() => document.querySelector("#prompt-box").text), await number.inputValue()], ["What is still open for customer C-4471-99?", ""], "emptied after use");
  same(await page.evaluate(() => JSON.stringify([{ ...localStorage }, { ...sessionStorage }, location.href]).includes("4471")), false, "kept nowhere");
  await choose("Remind someone");
  await box.getByRole("button", { name: "Start again" }).click();
  same(await box.getByLabel("Tool", { exact: true }).inputValue(), "belt sander");
  // People may change the words of the template, and the fields follow
  await box.getByRole("button", { name: "Change the words" }).click();
  await box.getByLabel("The words of this template").fill("Call {{name}} on {{phone_number?}}.");
  same(await box.locator(".prompt-asks label").allTextContents(), ["Who is it for?", "Phone number (optional)"]);
  await box.getByRole("button", { name: "Done" }).click();
  await box.getByLabel("Who is it for?").fill("Mei");
  same(await box.locator(".prompt-text").textContent(), "Call Mei on.");
  await box.getByRole("button", { name: "Back to the original" }).click();
  same([await box.locator(".prompt-asks > .field").count(), await box.getByLabel("Who is it for?").inputValue()], [5, "Mei"]);
}, { page: "ai" });
test("prompt template: the words without a page", async (page) => {
  same(await page.evaluate(() => [
    promptText("Hi {{a}}, {{b?}} ok {{b?}}.", { a: "$& {{b}} <i>" }),
    promptText("A\n{{x?}}\nB {{#y}}y={{y}}{{#z}} z={{z}}{{/z}}{{/y}}!", { y: "1" }).text,
    promptText("{{名字}} {{a}}", { 名字: "小美" }),
    promptGaps("{{a}} {{b?}} {{#y}}{{y}}{{/y}} {{b}} {{1x}} { {c} }").map((one) => one.name + (one.required ? "" : "?")),
    promptText("{{a}}", {}, { a: { required: false } }),
  ]), [{ text: "Hi $& {{b}} <i>, ok.", missing: [] }, "A\nB y=1!", { text: "小美 ", missing: ["a"] }, ["a", "b", "y?"], { text: "", missing: [] }]);
}, { page: "ai" });
test("prompt template: on a phone", async (page) => {
  await see(page, "#prompt-sample");
  await page.evaluate(() => { document.querySelector("#prompt-sample input").focus(); });
  await page.getByLabel("Who is it for?").fill("A very long name without any space ".repeat(3) + "x".repeat(120));
  same(await page.evaluate(() => { const asks = document.querySelector("#prompt-sample .prompt-asks").getBoundingClientRect(), sheet = document.querySelector("#prompt-sample .prompt-sheet").getBoundingClientRect(); return [document.documentElement.scrollWidth <= innerWidth, sheet.top >= asks.bottom, sheet.right <= innerWidth]; }), [true, true, true], "one after the other, and nothing is cut off");
}, { page: "ai", ...phone });

test("two answers: taking one, taking it back, what differs, one that fails or is empty", async (page) => {
  await see(page, "#versus-sample");
  await page.evaluate(() => { window.took = []; document.querySelector("#versus-sample").addEventListener("choose", ({ detail }) => window.took.push(detail.id)); });
  const side = (name) => page.locator("#versus-sample").getByRole("article", { name }), take = (name) => side(name).locator(".versus-choose");
  await take("Version 2").click();
  same(await take("Version 2").getAttribute("aria-pressed"), "true");
  await take("Version 1").click();
  await take("Version 1").click();
  same(await page.evaluate(() => [window.took, document.querySelector("#versus-sample").chosen]), [["full", "short", null], null]);
  await page.getByRole("button", { name: "Show what differs" }).click();
  same(await page.locator("#versus-sample [data-only]").evaluateAll((all) => all.length > 2 && all.every((one) => one.closest("article").textContent.includes("Version 2"))), true, "only the longer one has more");
  await page.getByRole("button", { name: "One that fails" }).click();
  const again = side("Version 2").getByRole("button", { name: "Try again" });
  await again.waitFor({ timeout: 9000 });
  same(await take("Version 2").isVisible() && await take("Version 2").isEnabled(), false, "a failed one cannot be taken");
  await until(page, "the other one is finished", () => document.querySelector("#versus-sample article .versus-choose:not([disabled])")?.checkVisibility());
  await again.click();
  await until(page, "written again", () => document.querySelectorAll("#versus-sample article")[1].textContent.includes("you will not pay"));
  await page.getByRole("button", { name: "One that is empty" }).click();
  await until(page, "it says that it is empty", () => document.querySelectorAll("#versus-sample article")[1].textContent.includes("came back empty"));
}, { page: "ai" });
test("two answers: long ones fold, and follow each other on a phone", async (page) => {
  await see(page, "#versus-sample");
  await page.evaluate(() => { const [one, two] = inkVersus(document.querySelector("#versus-sample"), [{ id: "a", name: "First" }, { id: "b", name: "Second" }]); one.show(Array.from({ length: 30 }, (_, i) => `Point ${i + 1} of a long answer.`).join("\n\n")); two.show("Short."); });
  const [one, two] = await page.locator("#versus-sample article").evaluateAll((all) => all.map((side) => side.getBoundingClientRect().toJSON()));
  if (two.top < one.bottom - 1 || one.width < 250) throw new Error("they are not under each other");
  await page.getByRole("button", { name: "Show the whole answer" }).tap();
  await until(page, "all of it is there", () => { const fold = document.querySelector("#versus-sample .versus-fold"); return fold.scrollHeight <= fold.clientHeight + 2 && fold.clientHeight > 600; });
}, { ...phone, page: "ai", touch: true });
test("an answer by itself: a mark that never closed, signs from a stranger", async (page) => {
  const got = await page.evaluate(async () => {
    const box = document.createElement("div");
    document.querySelector("main").append(box);
    const answer = inkAnswer(box);
    answer.write("A **bold** word [1] and <img src=x onerror=alert(1)> then ==half");
    await answer.done({ cut: true, sources: [{ title: "Loan list, sample" }] });
    return { strong: box.querySelector("strong")?.textContent, images: box.querySelectorAll("img").length, signs: box.textContent.includes("=="), cites: box.querySelectorAll("p button.cite").length };
  });
  same(got, { strong: "bold", images: 0, signs: false, cites: 1 });
}, { page: "ai" });

/* ---------- Duration, shortcut, weekly hours, before and after ---------- */

test("duration: typing, keys, limits, and a whole form", async (page) => {
  await see(page, "#worked + .duration");
  const value = (id = "worked") => page.locator(`#${id}`).inputValue(), box = page.locator("#worked + .duration"), hours = box.locator("input").nth(0), minutes = box.locator("input").nth(1);
  await hours.focus();
  await page.keyboard.type("2:45");
  same(await value(), "165", "2:45");
  await page.keyboard.press("ArrowUp");
  same(await value(), "180", "the next step");
  await minutes.fill("20"); await minutes.blur();
  await hours.fill("1.5"); await hours.blur();
  same([await hours.inputValue(), await minutes.inputValue(), await value()], ["1", "30", "90"], "1.5 hours");
  await minutes.fill("7"); await minutes.blur();
  await until(page, "a length between two steps is refused", () => !document.querySelector("#worked").checkValidity() && document.querySelector("#duration .error")?.textContent);
  await box.getByRole("button", { name: "15 min more" }).click();
  await until(page, "and right again", () => document.querySelector("#worked").checkValidity());
  await box.getByRole("button", { name: "Clear" }).click();
  same(await value(), "", "empty is not nought");
  same(await page.evaluate(() => {
    const form = document.createElement("form");
    form.innerHTML = '<div class="field"><label for="d1">How long</label><input class="input" id="d1" name="long" data-duration></div>';
    document.querySelector("#duration").append(form);
    return new Promise((done) => setTimeout(() => { fillForm(form, { long: 75 }); done([readForm(form).long, [...form.querySelectorAll(".duration input")].map((one) => one.value).join(" "), durationText(75), durationMinutes("1h 15m"), durationMinutes("soon")]); }, 200));
  }), ["75", "1 15", "1 h 15 min", 75, null]);
}, { page: "inputs" });

test("shortcut: pressing, taken, kept by the browser, Escape and Tab", async (page) => {
  await see(page, "#keys-loan + .shortcut");
  const value = () => page.locator("#keys-loan").inputValue(), keys = page.locator("#keys-loan + .shortcut input"), says = (words) => until(page, words, (one) => document.querySelector("#keys-loan").closest(".field").textContent.includes(one), words);
  const mod = await page.evaluate(() => /Mac|iP(hone|ad)/.test(navigator.platform)) ? "Meta" : "Control";
  await keys.focus();
  await page.keyboard.press(`${mod}+Shift+L`);
  await until(page, "it is set", () => document.querySelector("#keys-loan").value === "mod+shift+l");
  await page.keyboard.press(`${mod}+K`);
  await says("Quick search");
  same(await value(), "mod+shift+l", "taken keys are not used");
  await page.evaluate((mac) => document.activeElement.dispatchEvent(new KeyboardEvent("keydown", { key: "t", code: "KeyT", ctrlKey: !mac, metaKey: mac, bubbles: true, cancelable: true })), mod === "Meta");
  await page.keyboard.press("b");
  same(await value(), "mod+shift+l", "neither a kept one nor a letter alone");
  await page.keyboard.press("Escape");
  await until(page, "Escape takes it back", () => document.querySelector("#keys-loan").value === "");
  await page.keyboard.press(`${mod}+Alt+ArrowUp`);
  await until(page, "arrows", () => document.querySelector("#keys-loan").value === "mod+alt+up");
  await page.keyboard.press("Backspace");
  await until(page, "Backspace empties it", () => document.querySelector("#keys-loan").value === "");
  await page.keyboard.press("Tab");
  same(await page.evaluate(() => !!document.activeElement.closest("#keys-loan + .shortcut")), false, "Tab goes on");
  same(await page.evaluate(() => { const press = (more) => new KeyboardEvent("keydown", { key: "K", code: "KeyK", shiftKey: true, ...more }), mac = /Mac|iP(hone|ad)/.test(navigator.platform); return [matchShortcut(press({ ctrlKey: !mac, metaKey: mac }), "mod+shift+k"), matchShortcut(press({}), "mod+shift+k")]; }), [true, false]);
}, { page: "inputs" });

/* ---------- Booking a time ---------- */

test("booking a time: what is free, worked out without a page", async (page) => {
  same(await page.evaluate(() => {
    const clock = (list) => list.filter((one) => !one.taken).map((one) => `${one.start.slice(5, 16)}-${one.end.slice(11, 16)}`), base = { from: "2026-12-28", to: "2026-12-28", length: 60, step: 60, offset: "+08:00" };
    const mon = { mon: [{ from: "09:00", to: "12:00" }] }, fails = (how) => { try { openSlots(how); return "no error"; } catch (error) { return error.constructor.name; } };
    return {
      touching: clock(openSlots({ ...base, hours: mon, busy: [{ from: "2026-12-28T10:00+08:00", to: "2026-12-28T11:00+08:00" }] })),
      zulu: clock(openSlots({ ...base, hours: mon, busy: [{ from: "2026-12-28T02:00Z", to: "2026-12-28T03:00Z" }] })),
      pause: clock(openSlots({ ...base, hours: mon, pause: 10, busy: [{ from: "2026-12-28T10:00+08:00", to: "2026-12-28T11:00+08:00" }] })),
      night: clock(openSlots({ ...base, to: "2026-12-29", hours: { mon: [{ from: "22:00", to: "01:00" }] } })),
      closed: clock(openSlots({ ...base, hours: mon, except: { "2026-12-28": [] } })),
      other: clock(openSlots({ ...base, hours: mon, except: { "2026-12-28": [{ from: "15:00", to: "16:00" }] } })),
      skipped: clock(openSlots({ ...base, hours: mon, offset: (day, time) => (time === "10:00" ? null : "+01:00") })),
      zone: fails({ ...base, hours: mon, offset: undefined }),
    };
  }), {
    touching: ["12-28T09:00-10:00", "12-28T11:00-12:00"], zulu: ["12-28T09:00-10:00", "12-28T11:00-12:00"], pause: [], night: ["12-28T22:00-23:00", "12-28T23:00-00:00", "12-29T00:00-01:00"],
    closed: [], other: ["12-28T15:00-16:00"], skipped: ["12-28T09:00-10:00", "12-28T11:00-12:00"], zone: "TypeError",
  });
}, { page: "planning" });
test("booking a time: taken by somebody, a failure, booked, moved and cancelled", async (page) => {
  await see(page, "#slots-visit");
  const box = page.locator("#slots-visit"), time = (text) => box.getByRole("radio", { name: new RegExp(`^${text} to`) }), press = (name) => box.getByRole("button", { name, exact: true }).click();
  await page.evaluate(() => { window.sent = []; document.querySelector("#slots-visit").addEventListener("book", ({ detail }) => sent.push([detail.slot.start.slice(11, 16), detail.key, detail.again, detail.instead?.id ?? null])); });
  await time("11:00").click();
  await press("Book this time");
  same(await box.getAttribute("data-state"), "sending", "nothing is booked yet");
  await box.locator(".slots-near button").first().waitFor();
  same(await box.locator(".slots-wrong .error").textContent(), "Somebody else has just booked 11:00. Nothing was booked for you.");
  same(await box.locator(".slots-near button").allTextContents(), ["10:00", "13:30", "14:00"], "the nearest that are free");
  same(await time("11:00").getAttribute("aria-disabled"), "true");
  await box.locator(".slots-near button", { hasText: "14:00" }).click();
  await press("Book this time");
  await box.getByText("It was not booked.").waitFor();
  same(await time("14:00").getAttribute("aria-checked"), "true", "still chosen");
  await box.getByRole("button", { name: "Try again" }).click();
  await box.getByText("Booked.").waitFor();
  same(await page.evaluate(() => [sent.map((one) => one[0]), sent[1][1] === sent[2][1], sent[0][1] === sent[1][1], sent.map((one) => one[2])]), [["11:00", "14:00", "14:00"], true, false, [false, false, true]], "one key for one booking");
  await press("Choose another time");
  await box.getByText("stays until the new one is confirmed").waitFor();
  await until(page, "their own time is free for them", () => document.querySelectorAll("#slots-visit .slots-time:not([aria-disabled])").length > 3);
  await time("15:00").click();
  await box.locator(".slots-acts .button:not(.secondary, .light)").last().click();
  await box.getByText(/^Booked. Tuesday 29 December, 15:00/).waitFor();
  same(await page.evaluate(() => typeof sent.at(-1)[3]), "number", "says which one it takes the place of");
  await press("Cancel booking");
  await press("Keep it");
  same(await box.getAttribute("data-state"), "booked");
  await press("Cancel booking");
  await box.locator(".slots-acts button", { hasText: /cancel/i }).first().click();
  await until(page, "free again", () => document.querySelector("#slots-visit").dataset.state !== "booked");
}, { page: "planning" });
test("booking a time: with the keyboard, past midnight, and another length", async (page) => {
  await see(page, "#slots-visit");
  await page.locator("#slots-visit .slots-time").first().waitFor();
  await page.locator('#slots-visit .slots-day[aria-checked="true"]').focus();
  for (let i = 0; i < 4; i++) await page.keyboard.press("ArrowRight");
  const day = () => page.evaluate(() => document.activeElement.getAttribute("aria-label") ?? document.activeElement.textContent);
  if (!/2 January/.test(await day())) throw new Error(`arrows: ${await day()}`);
  await page.locator("#slots-visit").getByRole("radio", { name: /^23:30 to 00:30/ }).focus();
  await page.keyboard.press("Space");
  same(await page.locator("#slots-visit .slots-told strong").textContent(), "Saturday 2 January, 23:30 to 00:30 on Sunday");
  same(await page.locator('#slots-visit .slots-time[tabindex="0"]').count(), 1, "one stop for Tab");
  await page.locator("#slots-visit .filter button", { hasText: "2 h" }).click();
  await until(page, "the longer one is chosen, or is not free", () => /23:30 to 01:30/.test(document.querySelector("#slots-visit .slots-told").textContent) || /Choose a time/.test(document.querySelector("#slots-visit .slots-told").textContent));
}, { page: "planning" });
test("booking a time: loading fails, a full week, and what is over", async (page) => {
  await see(page, "#slots-visit");
  await page.locator('[data-slots="fails"]').click();
  await page.locator("#slots-visit").getByRole("button", { name: "Try again" }).click();
  await page.locator("#slots-visit .slots-time").first().waitFor();
  await page.locator('[data-slots="full"]').click();
  await until(page, "every day is full or closed", () => [...document.querySelectorAll("#slots-visit .slots-day")].filter((one) => /Full|Closed/.test(one.textContent)).length === 7);
  await page.locator("#slots-visit").getByRole("button", { name: "Find the next free time" }).click();
  await until(page, "goes to the next free day", () => document.querySelectorAll("#slots-visit .slots-time:not([aria-disabled])").length > 0);
  // Ten o'clock at the place. Nothing before noon can be booked any more
  same(await page.evaluate(async () => {
    const box = document.createElement("section");
    document.querySelector("main").prepend(box);
    inkSlots(box, { zone: "Lima time", from: "2026-12-28", length: 60, notice: 120, now: () => Date.parse("2026-12-28T09:59-05:00"), load: async ({ from }) => (from === "2026-12-28" ? ["11:00", "12:00", "13:00"].map((at) => ({ start: `2026-12-28T${at}-05:00`, end: `2026-12-28T${Number(at.slice(0, 2)) + 1}:00-05:00` })) : []) });
    await new Promise((done) => setTimeout(done, 200));
    return [...box.querySelectorAll(".slots-time:not([aria-disabled])")].map((one) => one.querySelector("span").textContent);
  }), ["12:00", "13:00"]);
}, { page: "planning" });
test("booking a time: on a phone", async (page) => {
  await page.locator("#slots-visit .slots-time:not([aria-disabled])").first().waitFor();
  await see(page, "#slots-visit .slots-time:not([aria-disabled])");
  const { height } = await page.locator("#slots-visit .slots-time:not([aria-disabled])").first().boundingBox();
  if (height < 44) throw new Error(`a time is only ${height}px high`);
  await page.locator("#slots-visit .slots-time:not([aria-disabled])").first().tap();
  const foot = await page.locator("#slots-visit .slots-foot").boundingBox();
  if (foot.y + foot.height > 812 || foot.y < 0) throw new Error("what is chosen is out of sight");
  same(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, "nothing is wider than the phone");
}, { page: "planning", ...phone, touch: true });

/* ---------- Permission table ---------- */

const access = (page, name) => page.locator("#access-form").getByRole("checkbox", { name });
const accessValue = (page) => page.evaluate(() => document.querySelector("#access-form .permissions").value);
test("checkbox and radio: one is square, one is round, and the permission table has the same box", async (page) => {
  const look = (part) => page.locator(part).first().evaluate((one) => { const css = getComputedStyle(one), mark = getComputedStyle(one, "::before"); return { corner: parseFloat(css.borderTopLeftRadius) / parseFloat(css.width), round: css.borderTopLeftRadius, wide: css.width === css.height, pen: mark.maskImage, fill: css.backgroundImage.startsWith("radial-gradient") }; });
  const box = await look("#checkbox .check input"), radio = await look("#radio .check input"), cell = await look("#access-form td > .check-box:checked");
  same([box.wide, box.corner < 0.35, box.fill], [true, true, true], "a square checkbox"); same([radio.wide, radio.round, radio.fill], [true, "50%", true], "a round radio");
  same([cell.wide, cell.corner < 0.35, cell.fill, cell.pen === box.pen], [true, true, true, true], "the table's box is the same one");
  const pens = await page.evaluate(() => { const pen = (one) => getComputedStyle(one, "::before").maskImage, find = (part) => document.querySelector(`#access-form ${part} > .check-box`); return [pen(find("[data-cut]")) !== pen(find("td:not([data-cut])")), getComputedStyle(find("[data-from]:not([data-locked])")).getPropertyValue("--fill") !== getComputedStyle(find("td:not([data-from], [data-locked])")).getPropertyValue("--fill")]; });
  same(pens, [true, true], "turned off here and followed look different");
}, { page: "selection" });
test("checkbox: words, keys, some of them, reset and a disabled one", async (page) => {
  await see(page, "#checkbox");
  const box = (name) => page.locator("#checkbox").getByRole("checkbox", { name, exact: true }), state = (name) => box(name).evaluate((one) => [one.checked, one.indeterminate]);
  same(await state("All tools"), [false, true], "some of them");
  await page.locator("#checkbox").getByText("Hand saw").click();
  same(await state("All tools"), [true, false], "the words tick it, and all are on");
  await box("All tools").focus(); await page.keyboard.press("Space");
  same([await state("Belt sander"), await state("Hand saw")], [[false, false], [false, false]], "Space clears all");
  await page.locator("#checkbox").getByText("Lend to visitors").click({ force: true });
  same(await state("Lend to visitors"), [false, false], "a disabled one stays off");
  same(await page.evaluate(() => { const form = document.createElement("form"); form.innerHTML = '<label class="check"><input type="checkbox" name="a" checked><span>A</span></label><input class="check-box" type="checkbox" name="b" aria-label="B">'; document.body.append(form); form.a.click(); form.b.click(); const now = readForm(form); form.reset(); const then = readForm(form); fillForm(form, { a: false, b: true }); const last = readForm(form); form.remove(); return [now, then, last]; }), [{ a: false, b: true }, { a: true, b: false }, { a: false, b: true }], "read, reset and fill");
}, { page: "selection" });
test("radio: the arrow keys and the words choose one", async (page) => {
  await see(page, "#radio");
  const on = () => page.locator('#radio input[name="length"]').evaluateAll((all) => all.map((one) => one.checked));
  await page.locator('#radio input[name="length"]').nth(1).focus();
  await page.keyboard.press("ArrowDown"); same(await on(), [false, false, true], "down");
  await page.keyboard.press("ArrowUp"); await page.keyboard.press("ArrowUp"); same(await on(), [true, false, false], "up"); // past the last, Safari stays and the others go round
  await page.locator("#radio").getByText("7 days").click(); same(await on(), [false, true, false], "its words");
}, { page: "selection" });
test("checkbox and radio: nothing moves for people who want less motion", async (page) => {
  await page.emulateMedia({ reducedMotion: "reduce" }); await see(page, "#checkbox");
  const moving = (part) => page.locator(part).evaluate((one) => { one.click(); getComputedStyle(one).scale; return [one.checked, document.getAnimations().filter((move) => move.effect.target === one).length]; });
  same([await moving("#checkbox .check-list label:nth-child(2) input >> nth=0"), await moving('#radio input[name="length"] >> nth=0'), await moving("#checkbox .check-box >> nth=1")], [[true, 0], [true, 0], [true, 0]]);
}, { page: "selection" });
test("permission table: follows another role, and is cut", async (page) => {
  await see(page, "#access-form");
  await page.evaluate(() => { window.told = []; document.querySelector("#access-form").addEventListener("permissions", ({ detail }) => told.push(detail.changes)); });
  await access(page, "Waive a late fee, Helper").click();
  same(await access(page, /^Waive a late fee, Lender/).isChecked(), true, "Lender follows");
  same(await page.evaluate(() => told), [[{ row: "money.waive", column: "helper", to: true }]], "only what was set is told");
  await access(page, /^Waive a late fee, Lender/).click();
  same((await accessValue(page))["money.waive"], { helper: true, lender: false, manager: true });
  same(await page.locator("#access-form .permissions-told").textContent(), "Waive a late fee, LenderOff, set here, not as Helper.");
  await page.locator("#access-form").getByRole("button", { name: /^Follow Helper again/ }).click();
  same((await accessValue(page))["money.waive"], { helper: true, manager: true }, "nothing is left behind");
  // Pressed twice: as it was
  await access(page, /^See loans, Lender/).click();
  await access(page, /^See loans, Lender/).click();
  same((await accessValue(page))["loans.see"], { helper: true });
  await access(page, /^Close the shop account, Manager/).click({ force: true });
  same([await access(page, /^Close the shop account, Manager/).isChecked(), (await accessValue(page))["money.close"] ?? null], [false, null], "locked");
  same(await page.evaluate(() => { const out = permissionsOf({ columns: [{ id: "a", from: "b" }, { id: "b", from: "a" }], rows: [{ id: "x" }] }, { x: { b: true } }).x; return [out.a.on, out.a.from, out.b.set]; }), [true, "b", true], "two that follow each other");
}, { page: "selection" });
test("permission table: a whole column leaves what is locked, and Undo what was changed since", async (page) => {
  await see(page, "#access-form");
  const before = await accessValue(page), all = access(page, "Helper, everything");
  same(await all.evaluate((one) => [one.checked, one.indeterminate]), [false, true], "some of them");
  await all.click();
  const after = await accessValue(page);
  same([after["people.export"] ?? null, after["money.close"] ?? null, after["money.waive"].helper], [null, null, true]);
  await page.getByText("Everything for Helper is on. 2 are locked and did not change.").waitFor();
  same(await all.evaluate((one) => one.indeterminate), true, "the locked ones are still off");
  await access(page, "See phone numbers, Helper").click();
  await access(page, /^See phone numbers, Helper/).click();
  await access(page, /^See loans, Helper/).click();
  await page.locator(".toast-action").click();
  same(await accessValue(page), Object.fromEntries(Object.entries(before).filter(([row]) => row !== "loans.see")), "only what the press changed");
  await access(page, "Owner, everything").evaluate((one) => { if (!one.disabled) throw new Error("a locked column can be pressed"); });
}, { page: "selection" });
test("permission table: is a field of its form", async (page) => {
  await see(page, "#access-form");
  const before = await accessValue(page);
  same(await page.evaluate(() => { const form = document.querySelector("#access-form"); return JSON.parse(readForm(form).access)["loans.lend"]; }), { helper: true });
  await access(page, /^Lend and take back, Helper/).click();
  await page.locator("#access-form .save-bar").getByText("1 change not saved").waitFor();
  await page.locator("#access-form").getByRole("button", { name: "Discard" }).click();
  await until(page, "nothing to save", () => !document.querySelector("#access-form").unsaved);
  same(await accessValue(page), before);
  await page.evaluate(() => fillForm(document.querySelector("#access-form"), { access: { "loans.see": { lender: true }, "from.tomorrow": { helper: true } } }));
  same(await accessValue(page), { "loans.see": { lender: true }, "from.tomorrow": { helper: true } }, "what it does not know stays");
  same(await page.evaluate(() => document.querySelector("#access-form").unsaved), false, "a filled form has nothing to save");
  await access(page, "See loans, Helper").click();
  await page.locator("#access-form").getByRole("button", { name: "Save changes" }).click();
  await until(page, "saved", () => !document.querySelector("#access-form").unsaved && document.querySelector("#access-form .save-bar").dataset.state === "saved");
  await page.evaluate(() => document.querySelector("#access-form .permissions").toggleAttribute("data-read", true));
  await access(page, /^See loans, Helper/).click({ force: true });
  same((await accessValue(page))["loans.see"].helper, true, "only to read");
}, { page: "selection" });
test("permission table: with the keyboard", async (page) => {
  await see(page, "#access-form");
  same(await page.locator('#access-form .permissions-table [tabindex="0"]').count(), 1, "one stop for Tab");
  await access(page, /^See loans, Helper/).focus();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowDown");
  same(await focused(page), "Lend and take back, Lender, from Helper");
  await page.keyboard.press("Space");
  same((await accessValue(page))["loans.lend"], { helper: true, lender: false });
  await page.keyboard.press("Enter");
  same((await accessValue(page))["loans.lend"], { helper: true });
  await page.keyboard.press("Home");
  same(await focused(page), "Lend and take back, all roles");
  await page.keyboard.press("Control+End");
  same(await focused(page), "Close the shop account, Owner, locked: Only an owner");
  await page.keyboard.press("Tab");
  same(await page.evaluate(() => Boolean(document.activeElement.closest("#access-form .permissions-table"))), false, "Tab leaves the table");
}, { page: "selection" });
test("permission table: one role at a time on a phone", async (page) => {
  await see(page, "#access-form");
  const shown = () => page.evaluate(() => [...document.querySelectorAll("#access-form tbody td")].filter((one) => one.checkVisibility()).length);
  same(await shown(), 7, "seven rows of one role");
  await page.locator("#access-form").getByRole("combobox").tap();
  await page.getByRole("option", { name: "Manager" }).tap();
  await access(page, /^Lend and take back, Manager/).tap();
  same((await accessValue(page))["loans.lend"], { helper: true, manager: false });
  same(await page.locator("#access-form tr", { hasText: "Lend and take back" }).locator(".permissions-now").textContent(), "Off, set here, not as Lender");
  await page.keyboard.press("ArrowLeft");
  same(await focused(page), "Lend and take back, Lender, from Helper", "the arrow goes to the next role");
  same(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, "nothing is wider than the phone");
}, { page: "selection", ...phone, touch: true });

/* ---------- Conversations ---------- */

// A list of its own, with everything it says written down
const talks = (page, options = {}) => page.evaluate((options) => {
  document.querySelector("#own-talks")?.remove();
  const box = document.createElement("div");
  box.id = "own-talks";
  box.style.maxWidth = "20rem";
  document.querySelector("main").prepend(box);
  window.heard = [];
  window.answers = {}; // name of an event: a function that gives the promise
  for (const type of ["open", "new", "rename", "pin", "remove"]) box.addEventListener(type, ({ detail }) => { const { until, item, ...rest } = detail; heard.push([type, rest]); if (answers[type]) until(answers[type](detail)); });
  window.own = inkConversations(box, { today: "2026-12-25", items: [
    { id: "a", title: "Sander", at: "2026-12-25T09:00+08:00" }, { id: "b", title: "Ladder", at: "2026-12-24T23:50+08:00" }, { id: "c", title: "Café opening", at: "2026-12-19T10:00+08:00" },
    { id: "d", title: "First of two", at: "2026-12-01T10:00+08:00" }, { id: "e", title: "Second of two", at: "2026-12-01T10:00+08:00" }, { id: "f", title: "Drill", at: "2026-03-02T10:00+08:00", pinned: true }, { id: "g", title: "Old fees", at: "2025-11-02T10:00+08:00" }, { id: "h" },
  ], current: "a", ...options });
}, options);
const talkList = (page) => page.evaluate(() => [...document.querySelectorAll("#own-talks .conversations-list > :is(h3, ul)")].flatMap((one) => (one.matches("h3") ? [`# ${one.textContent}`] : [...one.querySelectorAll("strong")].map((name) => name.textContent))));
test("conversations: days come from the product, and the order holds", async (page) => {
  await talks(page);
  same(await talkList(page), ["# Pinned", "Drill", "# Today", "Sander", "# Yesterday", "Ladder", "# Last 7 days", "Café opening", "# Last 30 days", "First of two", "Second of two", "# November 2025", "Old fees", "# No date", "Untitled"]);
  await page.evaluate(() => own.update({ id: "d", title: "First, renamed" }));
  same((await talkList(page)).slice(9, 11), ["First, renamed", "Second of two"], "the same moment keeps its order");
  await talks(page, { today: undefined });
  same((await talkList(page)).filter((one) => one.startsWith("#")), ["# Pinned", "# December 2026", "# November 2025", "# No date"], "no guess");
  await page.locator("#own-talks").getByRole("searchbox").fill("cafe");
  same(await talkList(page), ["# December 2026", "Café opening"]);
  await page.locator("#own-talks").getByRole("searchbox").fill("zebra");
  await page.locator("#own-talks").getByRole("button", { name: "Clear search" }).click();
  same([(await talkList(page)).length, await page.evaluate(() => document.activeElement.type)], [12, "search"]);
}, { page: "ai" });
test("conversations: what is half written stays with its own chat", async (page) => {
  await see(page, "#talks-list");
  await page.locator("#talks-list .conversations-row").first().waitFor();
  const box = page.locator("#talks-chat textarea"), open = (name) => page.locator("#talks-list").getByRole("button", { name }).first().click();
  await box.fill("Bring the lead");
  await open(/^Which ladder/);
  await page.locator("#talks-chat").getByText("The folding one.").waitFor();
  same(await box.inputValue(), "");
  same(await page.locator("#talks-list .conversations-row", { hasText: "Who is late" }).locator("b").textContent(), "Draft");
  await open(/^Who is late/);
  await page.locator("#talks-chat").getByText("Six tools are late.").waitFor();
  same(await box.inputValue(), "Bring the lead");
  // Opened quickly one after the other, and one that fails
  await talks(page);
  await page.evaluate(() => { answers.open = ({ id }) => new Promise((done, stop) => setTimeout(id === "b" ? () => stop(new Error("x")) : done, id === "b" ? 300 : 100)); });
  await page.locator("#own-talks").getByRole("button", { name: /^Ladder/ }).click();
  await page.locator("#own-talks").getByRole("button", { name: /^Drill/ }).click();
  await page.waitForTimeout(500);
  same(await page.evaluate(() => [own.current, heard.map(([, one]) => `${one.from}>${one.id}`), document.querySelectorAll(".toast").length]), ["f", ["a>b", "b>f"], 0], "a late failure does not take them back");
  await page.locator("#own-talks").getByRole("button", { name: /^Ladder/ }).click();
  await page.getByText("“Ladder” could not be opened.").waitFor();
  same(await page.evaluate(() => own.current), "f", "back where they were");
  await page.evaluate(() => document.querySelector("#own-talks").addEventListener("open", (event) => event.preventDefault(), { once: true }));
  await page.locator("#own-talks").getByRole("button", { name: /^Sander/ }).click();
  same(await page.evaluate(() => own.current), "f", "the product can say no");
}, { page: "ai" });
test("conversations: deleted only when nobody wants it back", async (page) => {
  await talks(page, { undo: 1500 });
  const has = (name) => talkList(page).then((all) => all.includes(name)), told = () => page.evaluate(() => heard.map(([type, one]) => `${type} ${one.id}`));
  await page.locator("#own-talks").getByRole("button", { name: /^Sander/ }).focus();
  await page.keyboard.press("Delete");
  same([await has("Sander"), await told(), await page.evaluate(() => [own.current, own.waiting, document.activeElement.querySelector("strong")?.textContent])], [false, ["open null"], [null, ["a"], "Ladder"]], "gone here, and the server knows nothing yet");
  await page.locator(".toast-action").click();
  await page.mouse.move(2, 2); // a pointer on a notice stops its clock
  await page.waitForTimeout(1900);
  same([await has("Sander"), await told(), await page.evaluate(() => own.current)], [true, ["open null", "open a"], "a"], "back, and open again");
  await page.evaluate(() => { heard.length = 0; answers.remove = () => Promise.reject(new Error("offline")); own.show("b"); });
  await page.locator("#own-talks").getByRole("button", { name: /^Sander/ }).focus();
  await page.keyboard.press("Delete");
  await page.getByText("“Sander” was not deleted, so it is back.").waitFor();
  same([await has("Sander"), await told()], [true, ["remove a"]]);
  // Leaving the page ends the wait
  await page.evaluate(() => { heard.length = 0; delete answers.remove; });
  await page.locator("#own-talks").getByRole("button", { name: /^Drill/ }).focus();
  await page.keyboard.press("Delete");
  await page.evaluate(() => dispatchEvent(new PageTransitionEvent("pagehide")));
  same(await page.evaluate(() => [heard, own.waiting]), [[["remove", { id: "f", leaving: true }]], []]);
  await page.evaluate(() => own.update({ id: "f", title: "Drill" }));
  same(await has("Drill"), false, "it does not come back by itself");
}, { page: "ai" });
test("conversations: names, pins and the keyboard", async (page) => {
  await talks(page);
  same(await page.locator('#own-talks .conversations-list [tabindex="0"]').count(), 1, "one stop for Tab");
  await page.locator("#own-talks").getByRole("searchbox").focus();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowDown");
  const on = () => page.evaluate(() => document.activeElement.querySelector("strong")?.textContent ?? document.activeElement.getAttribute("aria-label"));
  same(await on(), "Sander");
  await page.keyboard.press("ArrowRight");
  same(await on(), "More about Sander");
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("F2");
  await page.keyboard.type("Belt sander");
  await page.keyboard.press("Escape");
  same([await on(), await page.evaluate(() => heard.length)], ["Sander", 0], "Escape keeps the old name");
  await page.keyboard.press("F2");
  await page.keyboard.type("<b>Belt</b>");
  await page.keyboard.press("Enter");
  same([await on(), await page.evaluate(() => heard.at(-1))], ["<b>Belt</b>", ["rename", { id: "a", title: "<b>Belt</b>", was: "Sander" }]], "words stay words");
  await page.evaluate(() => { answers.rename = () => Promise.reject(new Error("offline")); });
  await page.keyboard.press("F2");
  await page.keyboard.type("Lost?");
  await page.keyboard.press("Enter");
  await page.locator(".toast-action", { hasText: "Try again" }).click();
  same(await page.evaluate(() => document.activeElement.value), "Lost?", "what they typed is still there");
  await page.keyboard.press("Escape");
  await page.locator("#own-talks .conversations-row", { hasText: "Ladder" }).hover();
  await page.getByRole("button", { name: "More about Ladder" }).click();
  await page.getByRole("menuitem", { name: "Pin", exact: true }).click();
  await until(page, "pinned", () => own.items.slice(0, 2).some((one) => one.id === "b"));
  same((await talkList(page)).slice(0, 3), ["# Pinned", "Ladder", "Drill"]);
  same(await page.evaluate(() => heard.at(-1)), ["pin", { id: "b", pinned: true }]);
}, { page: "ai" });
test("conversations: a page at a time, errors, and a server that searches", async (page) => {
  await talks(page, { items: undefined });
  await page.evaluate(() => {
    let broken = true;
    window.asked = [];
    const all = Array.from({ length: 200 }, (_, i) => ({ id: `n${i}`, title: `Number ${i}`, at: new Date(Date.UTC(2026, 11, 24) - i * 36e5).toISOString().replace(/:00\.000Z/, "Z") }));
    window.own = inkConversations(document.querySelector("#own-talks"), { today: "2026-12-25", searches: true, load: async ({ next = 0, words }) => { asked.push([next, words]); if (broken) { broken = false; throw new Error("x"); } const some = all.filter((one) => one.title.includes(words)); return { items: some.slice(next, next + 80), next: next + 80 < some.length ? next + 80 : undefined }; } });
  });
  const box = page.locator("#own-talks");
  await box.getByRole("button", { name: "Try again" }).click();
  await box.getByRole("button", { name: /^Number 0/ }).waitFor();
  const many = () => page.locator("#own-talks .conversations-row").count();
  if (await many() > 60) throw new Error(`${await many()} rows are drawn at once`);
  await page.locator("#own-talks .conversations-scroll").evaluate((one) => { one.scrollTop = one.scrollHeight; });
  await until(page, "the rest of what is here", () => document.querySelectorAll("#own-talks .conversations-row").length === 80);
  await box.getByRole("button", { name: "Show older ones" }).click();
  await until(page, "160", () => own.items.length === 160);
  await box.getByRole("searchbox").fill("Number 19");
  await until(page, "found on the server", () => document.querySelectorAll("#own-talks .conversations-row").length === 11);
  same(await page.evaluate(() => asked), [[0, ""], [0, ""], [80, ""], [0, "Number 19"]], "asked once for the words");
  await box.getByRole("searchbox").press("Escape");
  await until(page, "all of them again", () => document.querySelectorAll("#own-talks .conversations-row").length === 50);
  await see(page, "#talks-list");
  await page.locator('[data-talks="none"]').click();
  await page.locator("#talks-list").getByText("No conversations yet.").waitFor();
  same(await page.locator("#talks-list").getByRole("searchbox").count(), 0, "nothing to search");
}, { page: "ai" });
test("conversations: on a phone", async (page) => {
  await see(page, "#talks-list");
  await page.locator("#talks-list .conversations-row").first().waitFor();
  const { width, height } = await page.locator("#talks-list .conversations-more").first().boundingBox();
  if (width < 44 || height < 44) throw new Error(`the button is only ${width} by ${height}`);
  same(await page.locator("#talks-list .conversations-more").nth(1).evaluate((one) => getComputedStyle(one).opacity), "1", "no pointer to show it");
  await page.getByRole("button", { name: "More about Which ladder for a stairwell" }).tap();
  await page.getByRole("menuitem", { name: "Rename" }).tap();
  await until(page, "the name can be written", () => document.activeElement.matches("#talks-list .conversations-row .input"));
  same(await page.evaluate(() => [document.activeElement.value, parseFloat(getComputedStyle(document.activeElement).fontSize) >= 16]), ["Which ladder for a stairwell", true]);
  same(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, "nothing is wider than the phone");
}, { page: "ai", ...phone, touch: true });
test("pop-up notices: onClose comes once, and not after the action", async (page) => {
  same(await page.evaluate(async () => {
    const heard = [], wait = (ms) => new Promise((done) => setTimeout(done, ms));
    notify("One", { action: "Undo", onAction: () => heard.push("undo"), onClose: () => heard.push("closed") });
    document.querySelector(".toast-action").click();
    const close = notify("Two", { onClose: () => heard.push("two") });
    close(); close();
    notify("Three", { time: 100, onClose: () => heard.push("three") });
    await wait(1800);
    return heard;
  }), ["undo", "two", "three"]);
});

test("weekly hours: two times that overlap, past midnight, copying and undoing", async (page) => {
  await see(page, "#hours-form");
  const open = () => page.evaluate(() => document.querySelector("#opening").hours), day = (name) => page.locator("#hours-form").getByRole("group", { name, exact: true }), first = await open();
  await day("Saturday").getByLabel("Saturday, from").fill("1am");
  await page.keyboard.press("Tab");
  await until(page, "Friday runs into it", () => /Friday/.test(document.querySelector("#opening").validationMessage));
  await page.getByRole("button", { name: "Save the hours" }).click();
  await until(page, "the wrong time has the keyboard", () => document.activeElement.ariaLabel?.startsWith("Saturday"));
  await day("Saturday").getByLabel("Saturday, from").fill("9");
  await page.keyboard.press("Tab");
  await until(page, "right again", () => document.querySelector("#opening").checkValidity());
  same((await open()).sat, [{ from: "09:00", to: "16:00" }]);
  await day("Tuesday").getByRole("button", { name: "Add another time on Tuesday" }).click();
  same((await open()).tue.length, 2, "a second time");
  await page.getByRole("button", { name: "Copy Monday to other days" }).click();
  await page.getByText("Every other day").click();
  await page.getByRole("button", { name: "Copy to 6 days" }).click();
  await until(page, "all are the same", () => new Set(Object.values(document.querySelector("#opening").hours).map((one) => JSON.stringify(one))).size === 1);
  await page.getByRole("button", { name: "Undo" }).click();
  await until(page, "Friday is back", () => document.querySelector("#opening").hours.fri[0].to === "02:00");
  await day("Monday").getByRole("switch").click();
  same((await open()).mon, [], "closed is an empty list");
  await day("Monday").getByRole("switch").click();
  same((await open()).mon, first.mon, "its times were kept");
  // From Sunday night into Monday, from one end of the week to the other
  same(await page.evaluate(() => [hoursProblems({ sun: [{ from: "22:00", to: "03:00" }], mon: [{ from: "02:00", to: "10:00" }] }).length, hoursProblems({ sun: [{ from: "22:00", to: "02:00" }], mon: [{ from: "02:00", to: "10:00" }] }).length]), [1, 0]);
  await page.evaluate(() => fillForm(document.querySelector("#hours-form"), { opening: { wed: [{ from: "08:00", to: "12:00" }] } }));
  same([(await open()).wed, (await open()).mon], [[{ from: "08:00", to: "12:00" }], []], "fillForm");
}, { page: "planning" });

test("before and after: keys, dragging, back to the start, and a picture that is missing", async (page) => {
  await see(page, "#compare .compare");
  const at = () => page.evaluate(() => Math.round(document.querySelector("#compare .compare").at)), frame = await rest(page, "#compare .compare-frame");
  same(await at(), 50);
  await drag(page, frame.x + frame.width / 2, frame.y + frame.height / 2, frame.x + frame.width * 0.2);
  const now = await at();
  if (Math.abs(now - 20) > 3) throw new Error(`dragged to 20, it is at ${now}`);
  await page.locator("#compare .compare-range").first().focus();
  await page.keyboard.press("Home");
  same(await at(), 0, "Home");
  await page.keyboard.press("End");
  same(await at(), 100, "End");
  await page.locator("#compare .compare").first().getByRole("button", { name: "Back to the start" }).click();
  await until(page, "back", () => Math.round(document.querySelector("#compare .compare").at) === 50);
  await page.locator("#compare .compare").nth(1).getByRole("button", { name: "Try again" }).waitFor();
  same(await page.locator("#compare .compare").first().locator("img").evaluateAll((all) => all.every((one) => one.alt)), true, "both keep their alt");
}, { page: "overlays" });
test("before and after: a finger moves the line, and the page still scrolls", async (page) => {
  await see(page, "#compare .compare");
  const frame = await rest(page, "#compare .compare-frame");
  await page.touchscreen.tap(frame.x + frame.width * 0.8, frame.y + frame.height * 0.7);
  await until(page, "it went there", () => Math.abs(document.querySelector("#compare .compare").at - 80) < 4);
  same(await page.evaluate(() => getComputedStyle(document.querySelector("#compare .compare-frame")).touchAction), "pan-y");
  same(await page.getByRole("button", { name: "Try again: Old photo" }).isVisible(), true, "a small screen says it too");
}, { ...phone, page: "overlays", touch: true });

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
}, { page: "actions" });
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
test("error summary: lists problems, jumps to field and clears live", async (page) => {
  await see(page, "#error-summary");
  await page.locator("#summary-form button[type=submit]").click();
  await page.locator("#summary-form .form-errors li a").first().waitFor();
  same(await page.locator("#summary-form .form-errors li").count(), 3, "three problems");
  same(await page.locator("#summary-form .form-errors li .glyph").count(), 0, "no repeated icons");
  await page.locator("#summary-form .form-errors li a").first().click();
  same(await focused(page), "sum-tool", "jumped to first field");
  await page.fill("#sum-tool", "Belt sander");
  await until(page, "fixed problem leaves summary", () => document.querySelectorAll("#summary-form .form-errors li").length === 2);
}, { page: "inputs" });
test("upload: compact list and default progress wording", async (page) => {
  await see(page, "#upload");
  await page.locator("#sample-files").click();
  await until(page, "default progress wording", () => /, (\d+%|uploaded)/.test(document.querySelector("#upload .files .file-note")?.textContent || ""));
  await page.locator("#sample-compact").click();
  await page.locator(".drop[data-upload='compact'] + .files.compact .file-ink").first().waitFor();
}, { page: "inputs" });
test("autocomplete combobox: filters and picks", async (page) => {
  await see(page, "#maker");
  await page.click("#maker");
  await page.keyboard.type("Mak");
  await page.locator('.combo [role="option"]:visible').first().click();
  same(await page.inputValue("#maker"), "Makita");
}, { page: "selection" });
test("quick feedback: No opens follow-up and submits", async (page) => {
  await see(page, "#helpful");
  await page.locator('#helpful [data-vote="no"]').click();
  await page.locator("#helpful [data-followup]").waitFor({ state: "visible" });
  await page.fill("#helpful-why", "Add belt size");
  await page.locator('#helpful [data-followup] button[type=submit]').click();
  await page.locator("#helpful .helpful-thanks").waitFor({ state: "visible" });
  same(await page.evaluate(() => document.activeElement.matches(".helpful-thanks")), true, "the thanks has the focus, as the button is gone");
}, { page: "selection" });
test("table expandable sub-row toggles", async (page) => {
  await see(page, "#table tr[data-sub]");
  const btn = page.locator("#table .row-toggle").first();
  same(await btn.getAttribute("aria-expanded"), "true");
  await btn.click();
  same(await btn.getAttribute("aria-expanded"), "false");
  await btn.click();
  same(await btn.getAttribute("aria-expanded"), "true");
  // Dynamically appended tr[data-sub] + tr.sub-row pair gets initialized automatically
  await page.evaluate(() => {
    const tbody = document.querySelector("#table table:not([data-selectable]) tbody");
    const main = document.createElement("tr");
    main.setAttribute("data-sub", "");
    main.innerHTML = '<th scope="row">Heat gun</th><td>Bangsar</td><td class="num">RM 30.00</td>';
    const detail = document.createElement("tr");
    detail.className = "sub-row";
    detail.innerHTML = '<td colspan="3"><div class="sub-detail"><dl class="sub-facts"><div><dt>Borrower</dt><dd>Aina Yusof</dd></div></dl></div></td>';
    tbody.append(main, detail);
  });
  await until(page, "new sub-row toggle added", () => document.querySelectorAll("#table .row-toggle").length === 4);
  const added = page.locator("#table .row-toggle").nth(3);
  same(await added.getAttribute("aria-expanded"), "false");
  await added.click();
  same(await added.getAttribute("aria-expanded"), "true");
}, { page: "data" });
test("autocomplete: Enter selects and keeps the list closed", async (page) => {
  await see(page, "#maker");
  const input = page.locator("#maker");
  await input.click();
  await input.fill("Mak");
  await until(page, "options open", () => document.querySelector("#maker").getAttribute("aria-expanded") === "true");
  await input.press("Enter");
  same(await input.inputValue(), "Makita");
  same(await input.getAttribute("aria-expanded"), "false");
  same(await page.locator(".combo .option-list:popover-open").count(), 0);
}, { page: "selection" });
test("steps: marks a failed stage", async (page) => {
  await see(page, "#steps-failed");
  same(await page.locator("#steps-failed li[data-failed]").count(), 1);
  same(await page.locator("#steps-failed .steps-now").textContent(), "Step 3 of 4: Staging, failed");
}, { page: "inputs" });
test("bottom bar: links switch views and work with browser Back", async (page) => {
  await see(page, "#bottom-bar");
  await page.locator('#bottom-bar .bottom-bar a[href="#bar-loans"]').click();
  same(await page.locator("#bar-loans").isVisible(), true);
  same(await page.locator("#bar-home").isVisible(), false);
  same(await page.locator('#bottom-bar .bottom-bar a[href="#bar-loans"]').getAttribute("aria-current"), "page");
  await page.goBack();
  await until(page, "Back restores bar-home", () => !document.querySelector("#bar-home").hidden);
  same(await page.locator('#bottom-bar .bottom-bar a[href="#bar-home"]').getAttribute("aria-current"), "page");
  same(await page.evaluate(() => {
    const link = document.querySelector('#bottom-bar a[href="#bar-tools"]');
    link.addEventListener("click", (event) => event.preventDefault(), { once: true });
    link.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, ctrlKey: true }));
    return link.getAttribute("aria-current");
  }), null, "a link opened in another tab");
}, { page: "navigation" });
test("code block tabs, keyboard line pinning, and copy label sync", async (page) => {
  await see(page, ".listing-tabs");
  const copyBtn = page.locator(".listing-tabs .listing-tabs-bar > button.icon");
  const tabs = page.locator('.listing-tabs [role="tab"]');
  const firstLine = page.locator(".listing-tabs figure:not([hidden]) .line").first();
  await firstLine.focus();
  await firstLine.press("Enter");
  same(await page.locator(".listing-tabs figure:not([hidden]) .line[data-pinned]").count(), 1);
  same(await copyBtn.getAttribute("aria-label"), "Copy 1 line");
  await tabs.nth(1).click();
  same(await tabs.nth(1).getAttribute("aria-selected"), "true");
  same(await copyBtn.getAttribute("aria-label"), "Copy the code");
  await tabs.nth(0).click();
  same(await copyBtn.getAttribute("aria-label"), "Copy 1 line");
}, { page: "data" });
test("bubble chat: sends messages, escapes typing names safely, and receives a reply", async (page) => {
  await see(page, "#bubbles");
  const safe = await page.evaluate(() => {
    const box = document.querySelector("#desk-bubbles");
    box.typing(true, { initials: "SK", name: 'Sam "KL" <img src=x onerror=1>' });
    const row = box.querySelector(".bubble-row[data-typing]");
    const label = row?.querySelector(".bubble-writing")?.getAttribute("aria-label") || "";
    const injected = row?.querySelectorAll("img").length || 0;
    box.typing(false);
    return { label, injected };
  });
  same(safe.label, 'Sam "KL" <img src=x onerror=1> is writing');
  same(safe.injected, 0);
  await page.fill("#desk-bubbles .bubbles-form input", "Thanks!");
  await page.locator("#desk-bubbles .bubbles-form button[type=submit]").click();
  await until(page, "reply arrived", () => document.querySelectorAll("#desk-bubbles .bubble-row:not([data-typing])").length >= 4);
}, { page: "people" });
test("agent card: switches tools, pauses and advances via code", async (page) => {
  await see(page, "#agent-card");
  await page.locator("#coding-agent-card .filter button").nth(2).click();
  same(await page.locator("#coding-agent-card .filter button").nth(2).getAttribute("aria-pressed"), "true");
  await page.locator("#coding-agent-card .agent-card-foot button").click();
  same(await page.locator("#coding-agent-card").evaluate((el) => el.hasAttribute("data-paused")), true);
  await page.locator("#agent-card-next").click();
  same(await page.locator('#coding-agent-card .agent-step[data-state="done"]').count(), 3);
}, { page: "ai" });
test("agent card: what is open stays open while the run goes on, and a failed step says so", async (page) => {
  const got = await page.evaluate(() => {
    const card = document.createElement("section");
    card.className = "agent-card";
    document.querySelector("main").prepend(card);
    inkAgentCard(card, { task: "Count the shelf", step: 1, steps: [{ label: "One", detail: "inside" }, { label: "Two" }, { label: "Three" }], tools: [{ id: "a", name: "A" }, { id: "b", name: "B" }] });
    const states = () => [...card.querySelectorAll(".agent-step")].map((one) => one.dataset.state).join(" "), phase = () => card.querySelector(".agent-card-phase").textContent;
    const more = card.querySelector(".agent-more"), pause = card.querySelector(".agent-card-foot button"), seen = {};
    more.click();
    more.focus();
    card.setMeta("5k tokens");
    card.querySelectorAll(".filter button")[1].click();
    pause.click();
    seen.paused = [phase(), states(), card.querySelector(".agent-sum").hidden];
    card.fail("The scale did not answer");
    seen.failed = [phase(), states(), pause.disabled];
    card.advance();
    seen.kept = [more.isConnected, more.getAttribute("aria-expanded"), document.activeElement === more];
    card.advance();
    card.advance();
    seen.end = [phase(), states()];
    card.goTo(1);
    seen.again = [phase(), states()];
    return seen;
  });
  same(got, { paused: ["Paused", "done running queued", true], failed: ["Did not work", "done failed queued", true], kept: [true, "true", true], end: ["1 did not work", "done failed done"], again: ["1 of 3", "done running queued"] });
}, { page: "ai" });
test("upload: a compact list has room for what went wrong", async (page) => {
  await see(page, '.drop[data-upload="compact"]');
  await page.evaluate(() => {
    const input = document.querySelector("#docs-compact"), file = (name, size) => new File([new Uint8Array(size)], name, { type: "application/pdf" });
    input.send = async () => { throw new Error("The connection dropped. Check your network and try again."); };
    input.add([file("workshop-safety-guide.pdf", 22e6), file("belt-manual.pdf", 4e5)]);
  });
  await page.locator('.drop[data-upload="compact"] ~ .files [data-again]').waitFor();
  await page.waitForTimeout(400);
  same(await page.evaluate(() => [...document.querySelectorAll('.drop[data-upload="compact"] ~ .files li')].map((one) => {
    const right = one.closest(".panel").getBoundingClientRect().right, box = (part) => one.querySelector(part).getBoundingClientRect();
    return box(".file-name").width > 60 && box(".file-note").right < right && box(".file-tools").right < right;
  })), [true, true], "names, words and buttons in sight");
  same(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, "fits the phone");
}, { page: "inputs", ...phone });
test("autocomplete: nothing is chosen that people did not choose", async (page) => {
  await page.evaluate(() => {
    const form = document.createElement("form");
    form.id = "combo-form";
    form.innerHTML = '<div class="field"><label for="combo-one">Maker</label><input class="input" id="combo-one" name="maker" list="combo-list" data-control><datalist id="combo-list"><option value="Makita"></option><option value="Bosch"></option></datalist></div><button class="button">Save</button>';
    form.addEventListener("submit", (event) => { event.preventDefault(); form.dataset.sent = Number(form.dataset.sent ?? 0) + 1; });
    document.querySelector("main").prepend(form);
    enhanceControls(form);
  });
  const input = page.locator("#combo-one"), sent = () => page.locator("#combo-form").getAttribute("data-sent"), open = () => input.getAttribute("aria-expanded");
  await input.focus();
  same(await open(), "true");
  await input.press("Enter");
  same([await input.inputValue(), await sent()], ["", "1"], "Enter in an empty field sends the form");
  await page.keyboard.type("Bo");
  await input.evaluate((one) => one.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true, isComposing: true })));
  same(await input.inputValue(), "Bo", "Enter that chooses a Chinese word");
  await input.press("Escape");
  await input.press("ArrowDown");
  await input.press("Enter");
  same(await input.inputValue(), "Bosch");
  await page.locator("#combo-form button").focus();
  await page.evaluate(() => fillForm(document.querySelector("#combo-form"), { maker: "Makita" }));
  same([await input.inputValue(), await open()], ["Makita", "false"], "filled in by code");
}, { page: "selection" });
test("bubble chat: long links, older messages and somebody still writing", async (page) => {
  await see(page, "#desk-bubbles");
  same(await page.evaluate(() => {
    const box = document.querySelector("#desk-bubbles"), log = box.querySelector(".bubbles-log");
    box.typing(true, { name: "Farid", initials: "FH" });
    box.add({ text: `loans/${"a".repeat(110)}`, mine: true });
    const seen = { fits: log.scrollWidth <= log.clientWidth, writing: Boolean(log.lastElementChild.dataset.typing === "") };
    for (let i = 0; i < 20; i++) box.add({ text: `Message ${i}`, name: "Farid" });
    log.scrollTop = 0;
    box.add({ text: "One more", name: "Farid" });
    seen.place = log.scrollTop;
    box.add({ text: "Mine", mine: true });
    seen.mine = log.scrollTop > 0;
    return seen;
  }), { fits: true, writing: true, place: 0, mine: true });
}, { page: "people", ...phone });
test("code block: one stop for the Tab key, words can be selected, and a difference copies without its signs", async (page) => {
  await see(page, ".listing-tabs");
  const lines = page.locator(".listing-tabs figure:not([hidden]) .line");
  same(await lines.evaluateAll((all) => all.filter((one) => one.tabIndex === 0).length), 1);
  await lines.first().focus();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  same(await lines.nth(2).getAttribute("aria-pressed"), "true");
  const at = await lines.nth(3).boundingBox();
  await page.mouse.move(at.x + 40, at.y + at.height / 2);
  await page.mouse.down();
  await page.mouse.move(at.x + 160, at.y + at.height / 2, { steps: 6 });
  await page.mouse.up();
  same([await page.evaluate(() => getSelection().toString().length > 3), await lines.nth(3).getAttribute("aria-pressed")], [true, "false"], "dragging selects");
  same(await page.evaluate(() => {
    const box = document.createElement("figure");
    box.className = "listing";
    Object.assign(box.dataset, { lang: "diff", pin: "" });
    box.innerHTML = "<pre><code> same\n-old\n+new</code></pre>";
    document.querySelector("main").prepend(box);
    inkCode(box);
    getSelection().removeAllRanges();
    box.querySelectorAll(".line")[2].click();
    return box.getCode();
  }), "new");
}, { page: "data" });
test("table details: a second press half way does not jump, and the button suits a finger", async (page) => {
  await see(page, "#table tr[data-sub]");
  const got = await page.evaluate(async () => {
    const button = document.querySelectorAll("#table .row-toggle")[1], table = button.closest("table"), wait = (time) => new Promise((done) => setTimeout(done, time));
    const shut = table.offsetHeight;
    button.click();
    const first = table.offsetHeight - shut;
    await wait(500);
    const open = table.offsetHeight;
    button.click();
    const moves = document.getAnimations().filter((one) => one.effect.target.closest?.("#table"));
    for (const one of moves) { one.pause(); one.currentTime = 150; }
    const half = table.offsetHeight;
    button.click();
    const jump = Math.abs(table.offsetHeight - half);
    await wait(500);
    return { small: first < 8, half: half < open && half > shut, jump: jump < 4, open: table.offsetHeight === open };
  });
  same(got, { small: true, half: true, jump: true, open: true });
}, { page: "data" });
test("error summary: closes smoothly on reset, and jumps without moving when people ask for less motion", async (page) => {
  await see(page, "#error-summary");
  await page.locator("#summary-form button[type=submit]").click();
  await page.locator("#summary-form .form-errors a").first().waitFor();
  await page.locator("#summary-form button[type=reset]").click();
  await page.locator("#summary-form .form-errors[data-closing]").waitFor({ state: "attached" });
  await until(page, "the summary is gone", () => !document.querySelector("#summary-form .form-errors"));
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  await until(page, "the form is set up", () => window.formSummary && document.querySelector("#summary-form"));
  same(await page.evaluate(() => {
    const ways = [], real = Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView = function (how) { ways.push(how?.behavior); return real.call(this, how); };
    document.querySelector("#summary-form").requestSubmit();
    document.querySelector("#summary-form .form-errors a").click();
    Element.prototype.scrollIntoView = real;
    return ways;
  }), ["auto", "auto"]);
}, { page: "inputs" });
test("website pricing toggle and dismissible announcement", async (page) => {
  await see(page, "#pricing");
  await page.locator('#billing-toggle [data-period="year"]').click();
  same(await page.locator("#pricing .tier[data-featured] .tier-price strong").textContent(), "RM 20");
  await see(page, "#announcement");
  await page.locator("#announcement [data-close]").click();
  await until(page, "announcement removed", () => !document.querySelector("#announcement .announcement"));
}, { page: "website" });
const screens = ["screen-desk", "screen-project", "screen-record", "screen-home", "screen-borrow", "screen-account"];
const groups = ["foundations", "icons", "actions", "inputs", "selection", "navigation", "data", "planning", "people", "ai", "feedback", "overlays", "states", "website"];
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
const [part, parts] = (process.env.PART ?? "1/1").split("/").map(Number);
const chosen = tests.filter((one) => one.title.toLowerCase().includes(only)).filter((_, i) => i % parts === part - 1), wrong = [], shaky = [], began = Date.now();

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
// Shown on the page of the run, without opening the log. All in one, because GitHub keeps only the first ten
if (process.env.GITHUB_ACTIONS && wrong.length) console.log(`::error title=${name}, ${wrong.length} failed::${wrong.join("\n").replace(/%/g, "%25").replace(/\n/g, "%0A")}`);
if (wrong.length) console.error(`Failed:\n  ${wrong.join("\n  ")}`);
await Promise.all(browsers.map((one) => one.close()));
server.removeAllListeners("exit");
server.kill();
for (const close of closing) close();
process.exitCode = wrong.length || !chosen.length ? 1 : 0;
