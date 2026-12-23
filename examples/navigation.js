// The top bar sample: links and search stay on this page
const sampleBar = document.querySelector("#top-bar .topbar");
sampleBar.querySelector("nav").addEventListener("click", (event) => {
  const link = event.target.closest("a");
  if (!link) return;
  event.preventDefault();
  for (const other of link.parentElement.children) other.removeAttribute("aria-current");
  link.setAttribute("aria-current", "page");
});
sampleBar.querySelector("form").addEventListener("submit", (event) => {
  event.preventDefault();
  const words = event.target.querySelector("input").value.trim();
  if (words) notify(`This is where the results for “${words}” would show.`);
});

/* Folder tree: the shared drive fails once, then opens */
{
  const files = document.querySelector("#tree-files"), go = document.querySelector("#tree-go");
  let tries = 0;
  files.addEventListener("pick", ({ detail }) => { document.querySelector("#tree-path").textContent = detail.path.join(", "); });
  files.addEventListener("open", ({ detail }) => setTimeout(() => {
    if (!tries++) detail.failed("The shared drive did not answer.");
    else detail.fill("<li><span>Loan rules.pdf</span><small>96 KB</small></li><li><span>Branch map.jpg</span><small>1.4 MB</small></li>");
  }, 900));
  document.querySelector("#tree-move").addEventListener("pick", ({ detail }) => { go.textContent = `Move to ${detail.name}`; });
}

// Folding section: the words on the right keep up with what is ticked
for (const count of document.querySelectorAll("[data-count-on]")) {
  const ticks = [...count.closest("details").querySelectorAll('input[type="checkbox"]')];
  count.closest("details").addEventListener("change", () => { count.textContent = `${ticks.filter((one) => one.checked).length} of ${ticks.length} on`; });
}
