// Bubble chat: direct messages between people, with a scribbling pen while someone is writing. Load after icons.js, fields.js and writing.js.
//   <section class="bubbles" aria-label="Messages with Farid">
//     <div class="bubbles-log" role="log" aria-live="polite">
//       <div class="bubble-row"><span class="avatar small" aria-hidden="true">FH</span><div class="bubble-body"><span class="bubble-meta">Farid · 09:12</span><div class="bubble-msg">…</div></div></div>
//       <div class="bubble-row" data-mine><div class="bubble-body"><span class="bubble-meta">You · 09:14</span><div class="bubble-msg">…</div></div></div>
//     </div>
//     <form class="bubbles-form"><input class="input" placeholder="Write a message" aria-label="Message"><button class="button" type="submit">Send</button></form>
//   </section>
// Helpers on the section: el.add({ text, mine, name, initials, time }), el.typing(on, { initials, name }).
// Submitting fires a "send" CustomEvent with detail: { text, reply(text, meta) }.
(() => {
  const now = () => new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit" }).format(new Date());

  function set(box) {
    const log = box.querySelector(".bubbles-log");
    const form = box.querySelector(".bubbles-form");
    if (!log) return;

    // Someone reading older messages keeps their place
    const atEnd = () => log.scrollHeight - log.scrollTop - log.clientHeight < 48;
    const scrollBottom = () => { log.scrollTop = log.scrollHeight; };

    box.typing = (on, { initials = "..", name = "" } = {}) => {
      log.querySelector(".bubble-row[data-typing]")?.remove();
      if (!on) return;
      const follow = atEnd();
      const label = name ? `${name} is writing` : "Writing";
      const row = document.createElement("div");
      row.className = "bubble-row";
      row.dataset.typing = "";
      const avatar = document.createElement("span");
      avatar.className = "avatar small";
      avatar.setAttribute("aria-hidden", "true");
      avatar.textContent = initials;
      const body = document.createElement("div");
      body.className = "bubble-body";
      const meta = document.createElement("span");
      meta.className = "bubble-meta";
      meta.textContent = label;
      const msg = document.createElement("div");
      msg.className = "bubble-msg bubble-writing";
      msg.setAttribute("aria-label", label);
      msg.setAttribute("data-wait", label);
      const line = document.createElement("span");
      line.setAttribute("data-scribble", "12");
      msg.append(line);
      body.append(meta, msg);
      row.append(avatar, body);
      log.append(row);
      window.pen?.wait(msg);
      if (follow) scrollBottom();
    };

    box.add = ({ text, mine = false, name = "", initials = "", time = now() }) => {
      const follow = mine || atEnd();
      if (!mine) box.typing(false); // your own message does not stop them writing
      const row = document.createElement("div");
      row.className = "bubble-row";
      if (mine) row.dataset.mine = "";
      const metaText = [name || (mine ? "You" : ""), time].filter(Boolean).join(" · ");
      if (!mine) {
        const avatar = document.createElement("span");
        avatar.className = "avatar small";
        avatar.setAttribute("aria-hidden", "true");
        avatar.textContent = initials || "TM";
        row.append(avatar);
      }
      const body = document.createElement("div");
      body.className = "bubble-body";
      const meta = document.createElement("span");
      meta.className = "bubble-meta";
      meta.textContent = metaText;
      const msg = document.createElement("div");
      msg.className = "bubble-msg";
      msg.textContent = text;
      body.append(meta, msg);
      row.append(body);
      const writing = log.querySelector(".bubble-row[data-typing]");
      if (writing) writing.before(row); else log.append(row);
      if (follow) scrollBottom();
      return row;
    };

    form?.addEventListener("submit", (event) => {
      event.preventDefault();
      const input = form.querySelector("input, textarea");
      const text = input?.value.trim() ?? "";
      if (!text) return;
      box.add({ text, mine: true });
      input.value = "";
      input.focus();
      box.dispatchEvent(new CustomEvent("send", {
        bubbles: true,
        detail: {
          text,
          reply: (replyText, meta = {}) => box.add({ text: replyText, mine: false, ...meta }),
        },
      }));
    });
  }

  window.inkBubbles = window.inkReady(".bubbles", set);
})();
