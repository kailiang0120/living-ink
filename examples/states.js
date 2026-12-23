// Loading placeholder: pretends to load for four seconds, first when it is seen and then on request
if (document.querySelector("#loading")) {
  const row = (tool, name, due) => `<tr><th scope="row">${tool}</th><td>${name}</td><td>${due}</td></tr>`;
  const person = (initials, name, what) => `<li><span class="avatar" aria-hidden="true">${initials}</span><p><strong>${name}</strong><br><span class="quiet">${what}</span></p></li>`;
  const real = {
    "wait-people": person("MT", "Mei Ling Tan", "Two tools out, one due today") + person("AN", "Arjun Nair", "Extension ladder, 6 m") + person("FH", "Farid Hassan", "Belt sander, 6 days late"),
    "wait-story": '<div class="picture"><svg viewBox="0 0 320 96" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="320" height="96" fill="var(--sunken)"/><circle cx="246" cy="34" r="15" fill="var(--line-strong)"/><path d="M0 96L74 40l46 34 38-26 60 48z" fill="var(--ink)"/><path d="M150 96l72-40 98 40z" fill="var(--ink-2)"/></svg></div><p>The Ampang branch opened its third tool wall this month. Members built it in two weekends, from shelves other branches no longer needed.</p>',
    "wait-table": () => { document.querySelector("#wait-table tbody").innerHTML = row("Belt sander", "Farid Hassan", "16 Dec 2026") + row("Extension ladder", "Arjun Nair", "22 Dec 2026") + row("Heat gun", "Siti Aminah", "25 Dec 2026") + row("Circular saw", "Grace Lim", "31 Dec 2026"); },
  };
  const section = document.querySelector("#loading"), again = section.querySelector("[data-load-again]");
  let timer;
  const load = () => { clearTimeout(timer); timer = setTimeout(() => { for (const [id, content] of Object.entries(real)) pen.write(document.getElementById(id), content); }, 4000); };
  again.addEventListener("click", () => { for (const id in real) pen.wait(document.getElementById(id)); load(); });
  new IntersectionObserver((news, watch) => { const seen = news.at(-1); if (seen.isIntersecting) { watch.disconnect(); load(); } }, { threshold: 0.3 }).observe(section);
}

document.querySelector("[data-mend]")?.addEventListener("click", (event) => { const box = event.target.closest(".lost"); box.mend(); setTimeout(() => box.again(), 3200); });
document.querySelector("[data-pull]")?.addEventListener("click", (event) => {
  const button = event.target.closest("button"), out = button.textContent !== "Pull the plug";
  button.closest(".lost").show(!out);
  button.textContent = out ? "Pull the plug" : "Plug it back in";
});

// No access: the request is sent after a moment, and in this sample the answer comes a few seconds later
for (const box of document.querySelectorAll('.lost[data-lost="locked"][data-sample]')) {
  box.addEventListener("ask", ({ detail }) => setTimeout(() => { detail.saved(); setTimeout(() => box.open(), 4000); }, 900));
}

// Progress bar: a job that comes in uneven lumps, and can be stopped
for (const button of document.querySelectorAll("[data-job]")) {
  const box = document.querySelector(`#job-${button.dataset.job}`), bar = box.querySelector("progress");
  let timer = 0;
  const step = () => {
    const value = bar.value + 20 + Math.round(Math.random() * 90);
    if (value >= bar.max) { timer = 0; button.textContent = "Start again"; return box.done("Every row is in."); }
    box.to(value);
    timer = setTimeout(step, 350 + Math.random() * 650);
  };
  button.addEventListener("click", () => {
    if (timer) { clearTimeout(timer); timer = 0; button.textContent = "Carry on"; return box.to(bar.value, "Paused. Nothing is lost."); }
    button.textContent = "Pause";
    box.to(bar.value >= bar.max ? 0 : bar.value, "You can leave this page. We will tell you when it is ready.");
    timer = setTimeout(step, 300);
  });
}
