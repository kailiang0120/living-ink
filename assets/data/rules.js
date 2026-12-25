// Rules: people build a condition out of rows, such as "status is Late and fee is more than RM 10". Load after controls.js, fields.js and tabs.js.
//   <div class="rules" id="which" data-things="Loans">
//     <script type="application/json">{ "fields": [
//       { "name": "status", "label": "Status", "kind": "choice", "options": ["Late", "Due today"] },
//       { "name": "fee", "label": "Fee", "kind": "number", "unit": "RM" },
//       { "name": "due", "label": "Due date", "kind": "date" }, { "name": "borrower", "label": "Borrower" } ],
//       "value": { "match": "all", "rules": [{ "field": "fee", "is": "more", "value": 10 }] } }</script>
//   </div>
//   kind: text (when left out), number, date or choice. An option may be { "value", "label" }. "groups": false leaves out groups inside
//   box.value                        what is asked for now, without rows that are not finished. Set it to show another
//   "rules" is sent at each change, with detail.value
//   matchRules(value, record)        true when a record of yours fits, for data that is in the page already. A server does the rest
//   is    text: has, hasnt, is, empty, filled    number: is, more, less, between    date: is, before, after, last (days)    choice: is, isnt, in
// The line shows what the two words mean. "All": one line goes through every row. "Any": it splits, and each row has a way of its own.
(() => {
  const NS = "http://www.w3.org/2000/svg";
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const make = (tag, className = "", text = "") => { const one = document.createElement(tag); if (className) one.className = className; one.textContent = text; return one; };
  const press = (className, words, icon) => { const one = make("button", className); one.type = "button"; if (icon) one.innerHTML = `<svg class="glyph" aria-hidden="true"><use href="#icon-${icon}"/></svg>`; if (words) one.append(words); return one; };
  const say = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
  // What can be asked of each kind, in the words people read. The third says what is typed: nothing, two or several
  const ASKS = {
    text: [["has", "contains"], ["hasnt", "does not contain"], ["is", "is exactly"], ["empty", "is empty", "none"], ["filled", "is filled in", "none"]],
    number: [["is", "is"], ["more", "is more than"], ["less", "is less than"], ["between", "is between", "two"]],
    date: [["is", "is"], ["before", "is before"], ["after", "is after"], ["last", "is in the last", "days"]],
    choice: [["is", "is"], ["isnt", "is not"], ["in", "is one of", "several"]],
  };
  const isGroup = (one) => Array.isArray(one?.rules), blank = (value) => value === undefined || value === null || value === "" || (Array.isArray(value) && (!value.length || value.some((one) => one === "" || one === null)));

  window.matchRules = (value, record, today = new Intl.DateTimeFormat("en-CA").format(new Date())) => {
    if (!value) return true;
    if (isGroup(value)) return !value.rules.length || value.rules[value.match === "any" ? "some" : "every"]((one) => window.matchRules(one, record, today));
    const has = record[value.field], want = value.value, text = String(has ?? "").trim().toLowerCase(), words = String(want ?? "").trim().toLowerCase(), number = typeof has === "number" ? has : parseFloat(String(has ?? "").replace(/[^\d.-]/g, "")), isDate = /^\d{4}-\d\d-\d\d/.test(text);
    switch (value.is) {
      case "empty": return !text;
      case "filled": return Boolean(text);
      case "has": return text.includes(words);
      case "hasnt": return !text.includes(words);
      case "isnt": return text !== words;
      case "in": return want.some((one) => String(one).toLowerCase() === text);
      case "more": return number > Number(want);
      case "less": return number < Number(want);
      case "between": return number >= Math.min(...want.map(Number)) && number <= Math.max(...want.map(Number));
      case "before": return isDate && text.slice(0, 10) < words;
      case "after": return isDate && text.slice(0, 10) > words;
      case "last": { const far = (Date.parse(today) - Date.parse(text.slice(0, 10))) / 864e5; return far >= 0 && far <= Number(want); }
      default: return typeof want === "number" ? number === want : text.slice(0, isDate ? 10 : undefined) === words;
    }
  };

  let count = 0;
  function set(box) {
    const given = box.querySelector('script[type="application/json"]'), { fields, value, groups = true } = JSON.parse(given.textContent), things = box.dataset.things ?? "Everything", said = make("p", "rules-said");
    const fieldOf = (name) => fields.find((one) => one.name === name) ?? fields[0], asksOf = (field) => ASKS[field.kind ?? "text"], choicesOf = (field) => (field.options ?? []).map((one) => (typeof one === "object" ? one : { value: String(one), label: String(one) }));
    said.setAttribute("role", "status");
    box.setAttribute("role", "group");
    let root = null;

    /* ---------- One rule ---------- */

    const select = (label, options, chosen, several) => {
      const one = make("select", "input");
      one.multiple = Boolean(several);
      one.dataset.control = "";
      one.setAttribute("aria-label", label);
      for (const { value: is, label: words } of options) { const option = new Option(words, is); option.selected = several ? (chosen ?? []).map(String).includes(String(is)) : String(is) === String(chosen); one.append(option); }
      return one;
    };
    const line = (label, type, now) => { const one = make("input", "input"); one.type = type === "date" ? "date" : "text"; if (type === "date") one.dataset.control = ""; if (type === "number") one.inputMode = "decimal"; one.autocomplete = "off"; one.setAttribute("aria-label", label); one.value = now ?? ""; return one; };
    function rule(from, group) {
      const node = { group, field: fieldOf(from.field) }, row = make("div", "rule"), what = select("What", fields.map((one) => ({ value: one.name, label: one.label })), node.field.name), out = press("button light icon", "", "close");
      node.is = asksOf(node.field).some(([is]) => is === from.is) ? from.is : asksOf(node.field)[0][0];
      node.value = from.value;
      node.box = row;
      row.setAttribute("role", "group");
      row.append(what);
      what.addEventListener("change", () => { const next = rule({ field: what.value }, group); swap(node, next); focus(next.box); changed(); });
      const how = select("How", asksOf(node.field).map(([is, label]) => ({ value: is, label })), node.is), answer = make("div", "rule-answer");
      row.append(how, answer, out);
      function ask() {
        const [, , many] = asksOf(node.field).find(([is]) => is === node.is), { kind = "text", unit, label } = node.field, held = Array.isArray(node.value) ? node.value : [node.value];
        answer.replaceChildren();
        answer.hidden = many === "none";
        const on = (one, read) => { one.addEventListener("input", () => { node.value = read(); changed(); }); one.addEventListener("change", () => { node.value = read(); changed(); }); return one; };
        const number = (words) => { const raw = words.trim().replace(/,/g, ""); return raw === "" || Number.isNaN(Number(raw)) ? "" : Number(raw); };
        if (many === "none") node.value = undefined;
        else if (kind === "choice") {
          const first = many ? [] : [{ value: "", label: "Choose" }], one = select(label, [...first, ...choicesOf(node.field)], many ? held : held[0] ?? "", many);
          if (!many) one.options[0].hidden = true;
          answer.append(on(one, () => (many ? [...one.selectedOptions].map((option) => option.value) : one.value)));
          node.value = many ? held.filter((each) => !blank(each)) : held[0];
        } else if (many === "two") {
          const ends = [line(`${label} from`, kind, held[0]), line(`${label} to`, kind, held[1])];
          for (const one of ends) on(one, () => ends.map((each) => number(each.value)));
          node.value = ends.map((each) => number(each.value));
          answer.append(wrapped(ends[0], unit), make("span", "quiet", "and"), wrapped(ends[1], unit));
        } else {
          const typed = many === "days" ? "number" : kind, one = line(many === "days" ? "Days" : label, typed, held[0]);
          answer.append(wrapped(on(one, () => (typed === "number" ? number(one.value) : one.value.trim())), many === "days" ? "" : unit, many === "days" ? "days" : ""));
          node.value = typed === "number" ? number(String(held[0] ?? "")) : held[0];
        }
        window.enhanceControls?.(answer);
      }
      // What was typed stays when it still makes sense: from "more than 10" to "less than 10", not from a date to "the last 10 days"
      how.addEventListener("change", () => {
        const kept = (is) => asksOf(node.field).find(([one]) => one === is)?.[2] === "days";
        if (kept(node.is) !== kept(how.value)) node.value = undefined;
        node.is = how.value;
        ask();
        changed();
      });
      ask();
      out.addEventListener("click", () => remove(node));
      window.enhanceControls?.(row);
      return node;
    }
    function wrapped(input, before = "", after = "") {
      if (!before && !after) return input;
      const wrap = make("div", "input-wrap");
      wrap.append(...[before && make("span", "lead", before), input, after && make("span", "trail", after)].filter(Boolean));
      wrap.style.setProperty(before ? "--lead" : "--trail", `${(before || after).length * 0.55 + 1.25}rem`);
      return wrap;
    }

    /* ---------- A group, and its line ---------- */

    function group(from, parent) {
      const node = { group: parent, match: from.match === "any" ? "any" : "all", rules: [] }, one = make("div", "rules-group"), head = make("div", "rules-head"), choice = make("div", "filter"), body = make("div", "rules-body"), foot = make("div", "rules-foot"), name = `rules-${++count}`;
      const svg = document.createElementNS(NS, "svg");
      svg.setAttribute("aria-hidden", "true");
      choice.setAttribute("role", "group");
      choice.setAttribute("aria-labelledby", name);
      for (const [is, words] of [["all", "All"], ["any", "Any"]]) { const button = press("", words); button.setAttribute("aria-pressed", String(is === node.match)); button.addEventListener("click", () => { if (node.match === is) return; node.match = is; changed(); draw(node); }); choice.append(button); }
      const title = make("span", "", "Match");
      title.id = name;
      head.append(title, choice, make("span", "", "of these"));
      const more = press("button light", "Add a rule", "add");
      more.addEventListener("click", () => { const next = rule({}, node); insert(node, next); focus(next.box); changed(); });
      foot.append(more);
      if (!parent && groups) { const inner = press("button light", "Add a group", "layers"); inner.addEventListener("click", () => { const next = group({ match: node.match === "all" ? "any" : "all", rules: [{}, {}] }, node); insert(node, next); focus(next.body); changed(); }); foot.append(inner); }
      if (parent) { const out = press("button light icon", "", "close"); out.setAttribute("aria-label", "Remove this group"); out.addEventListener("click", () => remove(node)); head.append(out); one.setAttribute("role", "group"); }
      body.append(svg);
      one.append(head, body, foot);
      Object.assign(node, { box: one, body, svg, foot, title, at: node.match === "any" ? 1 : 0, speed: 0 });
      for (const each of from.rules ?? []) { const next = isGroup(each) ? group(each, node) : rule(each, node); node.rules.push(next); body.append(next.box); }
      new ResizeObserver(() => draw(node, true)).observe(body);
      return node;
    }
    // --at runs from 0, one line through all, to 1, a way for each
    function draw(node, still = false) {
      const to = node.match === "any" ? 1 : 0;
      if (still || calm.matches) { if (!node.frame) node.at = to; return lines(node); }
      let before = 0;
      const tick = (time) => {
        let left = Math.min(0.05, (time - (before || time)) / 1000);
        before = time;
        for (; left > 0; left -= 1 / 240) { node.speed += (((node.match === "any" ? 1 : 0) - node.at) * 260 - node.speed * 22) / 240; node.at += node.speed / 240; }
        const done = Math.abs((node.match === "any" ? 1 : 0) - node.at) < 0.002 && Math.abs(node.speed) < 0.02;
        if (done) { node.at = node.match === "any" ? 1 : 0; node.speed = 0; }
        lines(node);
        node.frame = done ? 0 : requestAnimationFrame(tick);
      };
      if (!node.frame) node.frame = requestAnimationFrame(tick);
    }
    function lines(node) {
      const { svg, body, at: t } = node, high = body.offsetHeight, mix = (a, b) => (a + (b - a) * t).toFixed(1);
      if (!high) return;
      const ends = node.rules.map((one) => one.box.offsetTop + (isGroup(one) ? one.box.firstElementChild : one.box.querySelector(".dropdown") ?? one.box).offsetHeight / 2 + (isGroup(one) ? parseFloat(getComputedStyle(one.box).paddingTop) + 1 : 0));
      let paths = "", dots = "", y0 = -6;
      ends.forEach((y, i) => {
        const full = Boolean(read(node.rules[i])), from = i ? ends[i - 1] : y0, sway = i % 2 ? 0.8 : -0.8;
        paths += `M${mix(10, 4)} ${mix(from, y0)}C${mix(10 + sway, 4 + sway)} ${mix(from + (y - from) / 3, y0 + (y - y0) * 0.5)} ${mix(10 - sway, 4)} ${mix(y - (y - from) / 3, y - 1)} ${mix(10, 17)} ${y.toFixed(1)}`;
        dots += `<circle cx="${mix(10, 17)}" cy="${y.toFixed(1)}" r="${full ? 4 : 3.5}"${full ? "" : ' class="open"'}/>`;
      });
      svg.innerHTML = `<path d="${paths}"/>${dots}`;
    }

    /* ---------- Changing them ---------- */

    const show = (box) => { if (!calm.matches) box.animate([{ opacity: 0, translate: "0 -6px" }, { opacity: 1, translate: "0 0" }], { duration: 200, easing: "ease-out" }); };
    const focus = (part) => part.querySelector("[role=combobox], select, .filter button")?.focus({ preventScroll: true });
    function insert(node, next) { node.rules.push(next); node.body.append(next.box); show(next.box); draw(node, true); }
    function swap(old, next) { const { rules } = old.group; rules[rules.indexOf(old)] = next; old.box.replaceWith(next.box); draw(old.group, true); }
    function remove(node) {
      const { group: parent } = node, at = parent.rules.indexOf(node);
      parent.rules.splice(at, 1);
      node.box.remove();
      // The keyboard goes to the next row, or to the button that adds one
      const next = parent.rules[at] ?? parent.rules[at - 1];
      (next ? [...next.box.querySelectorAll(".button.icon")].at(isGroup(next) ? 0 : -1) : parent.foot.firstChild).focus({ preventScroll: true });
      draw(parent, true);
      changed();
    }

    // Without rows that are not finished
    function read(node) {
      if (isGroup(node)) { const rules = node.rules.map(read).filter(Boolean); return rules.length || !node.group ? { match: node.match, rules } : null; }
      const none = asksOf(node.field).find(([is]) => is === node.is)[2] === "none";
      if (!none && blank(node.value)) return null;
      return { field: node.field.name, is: node.is, ...(none ? {} : { value: node.value }) };
    }
    const small = (label) => (/^\p{Lu}\p{Ll}/u.test(label) ? label[0].toLowerCase() + label.slice(1) : label);
    function words(one) {
      if (isGroup(one)) { const parts = one.rules.map((each) => (isGroup(each) && each.rules.length > 1 ? `(${words(each)})` : words(each))); return parts.join(one.match === "any" ? " or " : " and "); }
      const field = fieldOf(one.field), [, how, many] = asksOf(field).find(([is]) => is === one.is), named = (value) => (field.kind === "choice" ? choicesOf(field).find((each) => each.value === value)?.label ?? value : many === "days" ? `${value} ${value === 1 ? "day" : "days"}` : field.kind === "date" ? say.format(Date.parse(value)) : field.kind === "number" ? `${field.unit ? `${field.unit} ` : ""}${value.toLocaleString("en")}` : `\u201c${value}\u201d`);
      const all = one.value === undefined ? [] : [one.value].flat().map(named);
      return [small(field.label), how, many === "two" ? all.join(" and ") : all.length > 1 ? `${all.slice(0, -1).join(", ")} or ${all.at(-1)}` : all[0]].filter((part) => part !== undefined).join(" ");
    }
    let last = "";
    function sum(node = root) {
      node.rules.forEach((one, i) => {
        one.box.setAttribute("aria-label", `${isGroup(one) ? "Group" : "Rule"} ${i + 1}`);
        if (isGroup(one)) return sum(one);
        one.box.lastChild.setAttribute("aria-label", `Remove rule ${i + 1}`);
        one.box.toggleAttribute("data-open", !read(one));
      });
      lines(node);
      if (node !== root) return;
      const text = words(read(root));
      const next = text ? `${things} where ${text}.` : `${things === "Everything" ? things : `All ${small(things)}`}. No rule is finished yet.`;
      if (said.textContent !== next) said.textContent = next;
    }
    function changed() {
      sum();
      const now = JSON.stringify(read(root));
      if (now === last) return;
      last = now;
      box.dispatchEvent(new CustomEvent("rules", { bubbles: true, detail: { value: read(root) } }));
    }
    function start(value) {
      root = group(value ?? { match: "all", rules: [{}] }, null);
      box.replaceChildren(root.box, said);
      last = JSON.stringify(read(root));
      sum();
    }
    Object.defineProperty(box, "value", { get: () => read(root), set: start });
    start(value);
  }
  window.inkReady(".rules", set);
})();
