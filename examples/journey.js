// One visit to the tool library: getting a card, borrowing a tool and looking after the account. A real product talks to its server
// here. This one waits a moment and says yes. The name and email go along from page to page in this tab, and a password never does.
{
  const NS = "http://www.w3.org/2000/svg";
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const you = { get() { try { return JSON.parse(sessionStorage.getItem("tool-library")) ?? {}; } catch { return {}; } }, set(more) { try { sessionStorage.setItem("tool-library", JSON.stringify({ ...you.get(), ...more })); } catch { /* private window */ } } };
  const make = (tag, className = "", text = "") => { const one = document.createElement(tag); if (className) one.className = className; one.textContent = text; return one; };
  const money = (n) => `RM ${n.toFixed(2)}`;
  const day = (date) => new Date(`${date}T00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  const nameFrom = (email) => { const word = email.split("@")[0].split(/[.\d_-]/)[0].replace(/[^\p{L}]/gu, "").slice(0, 16); return word ? word[0].toUpperCase() + word.slice(1) : ""; };

  const { name = "Mei Tan", email = "mei@example.com" } = you.get();
  for (const one of document.querySelectorAll("[data-name]")) one.textContent = name;
  for (const one of document.querySelectorAll("[data-email]")) one.textContent = email;
  for (const one of document.querySelectorAll("[data-initials]")) { one.textContent = name.split(/\s+/).slice(0, 2).map((word) => word[0]).join("").toUpperCase(); one.setAttribute("aria-label", `Your account, ${name}`); }

  /* ---------- Sign in, get a card, or set a new password ---------- */

  const visit = document.querySelector("#visit");
  if (visit) {
    let after = "join"; // what the code is for
    const welcome = (title, words, href, button, more = "") => {
      visit.accept(`<h1></h1><p class="quiet"></p><p class="actions"><a class="button"></a>${more}</p>`);
      setTimeout(function fill() {
        const done = visit.querySelector(".sign-done");
        if (!done) return void setTimeout(fill, 30);
        done.querySelector("h1").textContent = title; // names go in as words, never as HTML
        done.querySelector("p").textContent = words;
        Object.assign(done.querySelector("a"), { href, textContent: button });
      });
    };
    visit.addEventListener("signin", ({ detail: { form, view } }) => setTimeout(() => {
      const mail = form.get("email");
      if (view === "in") {
        if (form.get("password") === "wrong") return visit.refuse("That password does not match. Check it, or set a new one.");
        you.set({ email: mail, name: you.get().email === mail ? you.get().name : nameFrom(mail) });
        return welcome(`Welcome back${nameFrom(mail) ? `, ${nameFrom(mail)}` : ""}`, "Nothing is due this week.", "screen-borrow.html", "Borrow a tool", '<a class="button secondary" href="screen-account.html">Your account</a>');
      }
      if (view === "new") return welcome("Your password is changed", "You are signed in here, and signed out everywhere else.", "screen-account.html", "Go to your account");
      after = view;
      you.set(view === "join" ? { email: mail, name: form.get("name").trim() } : { email: mail });
      visit.querySelector("[data-to]").textContent = mail;
      visit.querySelector("[data-change]").dataset.go = view;
      visit.go("code");
    }, 900));
    visit.querySelector("#visit-code").addEventListener("code", ({ detail }) => setTimeout(() => {
      if (detail.code === "000000") return detail.failed("That code is not right. Check the newest email.");
      detail.saved();
      setTimeout(() => {
        if (after === "forgot") return visit.go("new");
        const first = you.get().name?.split(/\s+/)[0];
        welcome(`Welcome${first ? `, ${first}` : ""}`, "Your card is number 2041. Bring your ID the first time you collect a tool.", "screen-borrow.html", "Borrow your first tool", '<a class="button secondary" href="screen-account.html">Your account</a>');
      }, 700);
    }, 700));
    visit.querySelector("#again").addEventListener("click", () => notify("A new code is on its way.", { tone: "ok" }));
  }

  /* ---------- Borrow a tool ---------- */

  const borrow = document.querySelector("#borrow");
  if (borrow) {
    const DEPOSIT = 50, field = (id) => borrow.querySelector(`#${id}`), bill = document.querySelector("#bill"), total = document.querySelector("#total");
    const extras = () => [...borrow.querySelectorAll("[name=extra]:checked")], choice = (key) => borrow.querySelector(`[name=${key}]:checked`).value;
    const days = () => Math.max(1, Math.round((new Date(field("to").value) - new Date(field("from").value)) / 864e5));
    const sum = () => DEPOSIT + extras().reduce((all, one) => all + Number(one.dataset.price), 0);
    const line = (term, words) => { const row = make("div"); row.append(make("dt", "", term), make("dd", "", words)); return row; };
    function add() {
      const has = field("from").value && field("to").value;
      bill.replaceChildren(line(has ? `${days()} ${days() === 1 ? "day" : "days"}` : "Loan", "Free"), ...extras().map((one) => line(one.dataset.label, Number(one.dataset.price) ? money(Number(one.dataset.price)) : "Free")), line("Deposit", money(DEPOSIT)));
      const now = money(sum());
      if (total.textContent !== now) { total.textContent = now; if (!calm.matches) total.animate([{ opacity: 0.3 }, { opacity: 1 }], { duration: 260 }); }
      const desk = choice("pay") === "desk";
      document.querySelector(".bill-total span").textContent = desk ? "To pay at the desk" : "To pay now";
      field("card-fields").hidden = desk;
      for (const input of field("card-fields").querySelectorAll("input")) input.disabled = desk; // not asked for, so not checked
    }
    borrow.addEventListener("change", add);
    add();

    // The digits group themselves while people type, and the cursor stays where it was
    const groups = (input, shape) => input.addEventListener("input", () => {
      const before = input.value.slice(0, input.selectionStart).replace(/\D/g, "").length;
      input.value = shape(input.value.replace(/\D/g, ""));
      let at = 0;
      for (let seen = 0; seen < before && at < input.value.length; at++) if (/\d/.test(input.value[at])) seen++;
      input.setSelectionRange(at, at);
      const { id, value } = input, month = Number(value.slice(0, 2));
      input.setCustomValidity(!value || (id === "card-number" ? value.length === 19 : id === "card-end" ? value.length === 7 && month > 0 && month < 13 : value.length === 3) ? "" : input.dataset.error);
    });
    groups(field("card-number"), (digits) => digits.slice(0, 16).replace(/(\d{4})(?=\d)/g, "$1 "));
    groups(field("card-end"), (digits) => digits.slice(0, 4).replace(/^(\d\d)(?=\d)/, "$1 / "));
    groups(field("card-safe"), (digits) => digits.slice(0, 3));

    // The last step says everything once more. Of a card, only its last four digits
    function answers() {
      const rows = [["Collect", `${day(field("from").value)}, ${choice("branch")}`, 1, "from"], ["Bring back", `${day(field("to").value)}, any branch`, 1, "to"], ["Extras", extras().map((one) => one.dataset.label).join(", ") || "None", 2], ["Pay with", choice("pay") === "desk" ? "At the desk" : `Card ending ${field("card-number").value.slice(-4)}`, 3]];
      field("answers").replaceChildren(...rows.map(([term, words, step, id]) => {
        const row = line(term, words), last = make("dd"), button = make("button", "button secondary", "Change");
        button.type = "button";
        button.setAttribute("aria-label", `Change: ${term}`);
        button.addEventListener("click", () => borrow.go(step, id ? field(id).closest(".field") : undefined));
        last.append(button);
        row.append(last);
        return row;
      }));
      field("refused").hidden = true;
    }
    new MutationObserver(() => { if (borrow.querySelector(".steps").dataset.now === "4") answers(); }).observe(borrow.querySelector(".steps"), { attributes: true, attributeFilter: ["data-now"] });

    borrow.addEventListener("submit", (event) => {
      if (event.defaultPrevented) return;
      event.preventDefault();
      const button = borrow.querySelector('[type="submit"]');
      if (button.getAttribute("aria-busy") === "true") return;
      button.setAttribute("aria-busy", "true");
      field("refused").hidden = true;
      setTimeout(() => {
        button.removeAttribute("aria-busy");
        if (choice("pay") === "card" && field("card-number").value.startsWith("4000")) {
          field("refused").querySelector("p").textContent = "Your bank refused this card, and nothing was charged. Try another card, or pay at the desk.";
          field("refused").hidden = false;
          return;
        }
        borrow.finish();
        setTimeout(receipt, calm.matches ? 0 : 900); // the line of the steps ends in its tick first
      }, 1100);
    });

    // The receipt comes out of the edge above it, and is torn off when it is done
    function receipt() {
      const place = document.querySelector("#done"), paper = make("div", "receipt"), head = make("h2", "", "It is yours to collect"), list = make("dl", "record"), desk = choice("pay") === "desk";
      head.id = "done-title";
      head.tabIndex = -1;
      list.append(line("Belt sander", `${days()} ${days() === 1 ? "day" : "days"}, free`), ...extras().map((one) => line(one.dataset.label, Number(one.dataset.price) ? money(Number(one.dataset.price)) : "Free")), line("Deposit", money(DEPOSIT)), line(desk ? "To pay at the desk" : `Paid, card ending ${field("card-number").value.slice(-4)}`, money(sum())));
      list.lastChild.className = "sum";
      paper.append(head, make("p", "quiet", `Collect it from ${choice("branch")} on ${day(field("from").value)}, and bring it back by ${day(field("to").value)}.`), list, make("p", "quiet receipt-no", "Loan 442. Show this at the desk with your ID."));
      const under = make("div", "actions");
      under.innerHTML = '<button class="button" type="button" data-print-it>Print the receipt</button><a class="button secondary" href="screen-account.html">Your account</a>';
      under.querySelector("[data-print-it]").addEventListener("click", () => print());
      const slot = make("div", "receipt-slot");
      slot.append(paper);
      place.append(slot, under);
      const swap = () => { document.querySelector("#checkout").hidden = true; document.querySelector(".page-header").hidden = true; place.hidden = false; head.focus({ preventScroll: true }); scrollTo({ top: 0 }); };
      if (calm.matches) return swap();
      document.querySelector("#checkout").animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: "forwards" }).finished.then(() => {
        swap();
        paper.animate([{ translate: "0 -101%" }, { translate: "0 -62%", offset: 0.3 }, { translate: "0 -58%", offset: 0.42 }, { translate: "0 -14%", offset: 0.8 }, { translate: "0 0" }], { duration: 1300, easing: "cubic-bezier(0.3, 0.6, 0.3, 1)" });
        under.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, delay: 1200, fill: "backwards" });
      });
    }
  }

  /* ---------- The account ---------- */

  const settings = document.querySelector("#settings");
  if (settings) {
    settings.addEventListener("savechanges", ({ detail }) => setTimeout(() => { you.set({ name: detail.values.name, email: detail.values.email }); detail.saved(); }, 800));
    for (const button of settings.querySelectorAll("[data-out]")) button.addEventListener("click", () => {
      const row = button.closest("li"), next = row.nextElementSibling, list = row.parentElement;
      row.remove();
      notify(`${button.dataset.out} is signed out.`, { tone: "ok", action: "Undo", onAction: () => list.insertBefore(row, next) });
    });
    document.querySelector("#close-account").addEventListener("close", ({ target }) => {
      if (target.returnValue === "close") notify("This is a sample, so your account is still here.", { tone: "info" });
      target.returnValue = "";
    });
  }
}
