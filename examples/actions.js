// Right-click menu: one menu for every row, which says what it is about
for (const menu of document.querySelectorAll("#menu-loan, #menu-file")) menu.addEventListener("click", (event) => {
  const item = event.target.closest("[data-does]");
  if (item) notify(`${item.dataset.does}${menu.about.dataset.name}.`, { tone: "ok" });
});
