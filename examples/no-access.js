// No access: the request is sent after a moment, and in this sample the answer comes a few seconds later
for (const box of document.querySelectorAll('.lost[data-lost="locked"][data-sample]')) {
  box.addEventListener("ask", ({ detail }) => setTimeout(() => { detail.saved(); setTimeout(() => box.open(), 4000); }, 900));
}
