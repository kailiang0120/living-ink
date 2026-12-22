// Pretends to be the server for the sign-in samples, and works the buttons on the error samples
for (const box of document.querySelectorAll(".sign-in[data-sample]")) {
  box.addEventListener("signin", (event) => {
    const input = box.querySelector("[data-signs]"), wrong = box.querySelector(".input-wrap input").value === "wrong";
    setTimeout(() => {
      if (wrong) return box.refuse("That password does not match. Check it and try again.");
      // Letters only, since this goes into the page
      const name = input.value.split("@")[0].split(/[.\d_-]/)[0].replace(/[^\p{L}]/gu, "").slice(0, 16), level = box.querySelector("h1") ? "h1" : "h4";
      box.accept(`<${level}>Welcome back${name ? `, ${name[0].toUpperCase()}${name.slice(1)}` : ""}</${level}><p class="quiet">Two tools are due back today.</p><p><a class="button" href="screen.html">Go to loans</a></p>`);
    }, 1100);
  });
}
document.querySelector("[data-mend]")?.addEventListener("click", (event) => { const box = event.target.closest(".lost"); box.mend(); setTimeout(() => box.again(), 3200); });
document.querySelector("[data-pull]")?.addEventListener("click", (event) => {
  const button = event.target.closest("button"), out = button.textContent !== "Pull the plug";
  button.closest(".lost").show(!out);
  button.textContent = out ? "Pull the plug" : "Plug it back in";
});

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
