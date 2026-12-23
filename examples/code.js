// The code of a part, beside the part. It comes from code/<id>.html, which coding agents read too, and the browser tests run each one by itself.
(() => {
  const base = "/ink/"; // where README says to put the files
  const make = (tag, className = "", text = "") => { const one = document.createElement(tag); if (className) one.className = className; one.textContent = text; return one; };
  let list = null;
  // The same tags, in the same order, as: npx living-ink tags <part...>
  function tags(names) {
    const wanted = new Set(list.filter((part) => part.always).map(({ name }) => name));
    const add = (name) => { if (wanted.has(name)) return; wanted.add(name); list.find((part) => part.name === name).needs?.forEach(add); };
    names.forEach(add);
    const some = list.filter(({ name }) => wanted.has(name)), src = ({ in: folder, name }) => `<script src="${base}${folder}/${name}.js"`;
    return [
      ["<!-- In <head> -->", ...["tokens", "components", "icons"].map((file) => `<link rel="stylesheet" href="${base}${file}.css">`), ...some.filter(({ head }) => head).map((part) => `${src(part)}></script>`)],
      ["<!-- At the end of <body> -->", ...some.filter(({ head }) => !head).map((part) => `${src(part)} defer></script>`)],
    ].map((lines) => lines.join("\n"));
  }
  // The same parts for a project with a bundler. What the script calls is imported by its name
  function imports(names, script) {
    const lines = names.map((name) => {
      const used = (list.find((part) => part.name === name).gives ?? []).filter((one) => new RegExp(`\\b${one}\\b`).test(script));
      return `import ${used.length ? `{ ${used.join(", ")} } from ` : ""}"living-ink/${name}";`;
    });
    return ['import "living-ink/css";', ...(lines.length ? lines : ['import "living-ink";'])].join("\n");
  }
  const get = async (path) => { const answer = await fetch(path); if (!answer.ok) throw new Error(path); return answer; };

  async function fill(panel, id, name) {
    list ??= await (await get("../assets/parts.json")).json();
    const text = (await (await get(`code/${id}.html`)).text()).replace(/\r/g, ""), [, first, rest] = /^<!-- parts: ([\w ]*?) ?-->\n([^]*)$/.exec(text), names = first.split(" ").filter(Boolean);
    const [, markup, more = ""] = /^([^]*?)(?:\n<script>\n([^]*)<\/script>\n?)?$/.exec(rest.trimEnd()), html = markup.trim(), script = more.trim(), [head, end] = tags(names);
    const whole = `<script type="module">\n${imports(names, script)}${script ? `\n\n${script}` : ""}\n</script>\n\n${html}`;
    const plain = [head, html, ...(script ? [`<script>\n${script}\n</script>`] : []), end].join("\n\n");
    const views = [["Import", whole, "npm install living-ink", "Works with Vite and any other bundler."], ["Without npm", plain, "npx living-ink@latest copy public/ink", "Plain files, for any page."]];
    const bar = make("div", "tabs");
    bar.setAttribute("role", "tablist");
    bar.setAttribute("aria-label", `Code of ${name}`);
    const holders = views.map(([label, code, command, why], i) => {
      const tab = make("button", "", label), view = make("div", "tab-panel"), key = `${id}-code-${label.toLowerCase().replace(/ /g, "-")}`;
      Object.assign(tab, { type: "button", id: `${key}-tab` });
      tab.setAttribute("role", "tab");
      tab.setAttribute("aria-selected", String(!i));
      tab.setAttribute("aria-controls", key);
      view.id = key;
      view.setAttribute("role", "tabpanel");
      view.setAttribute("aria-labelledby", tab.id);
      view.hidden = i > 0;
      const words = make("p", "quiet");
      words.append("Once for the project: ", make("code", "", command), `. ${why}`);
      view.append(words);
      view.append(inkCode.make(code, { lang: "html" }));
      bar.append(tab);
      return view;
    });
    panel.replaceChildren(bar, ...holders);
  }

  for (const part of document.querySelectorAll(".sample[data-code]")) {
    const title = part.querySelector("h3"), head = make("div", "sample-head"), button = make("button", "button light"), panel = make("div", "code-panel");
    title.before(head);
    button.type = "button";
    button.innerHTML = '<svg class="glyph" aria-hidden="true"><use href="#icon-code"/></svg>Code';
    button.setAttribute("aria-expanded", "false");
    button.setAttribute("aria-label", `Code of ${title.textContent}`);
    panel.id = `${part.id}-code`;
    panel.hidden = true;
    button.setAttribute("aria-controls", panel.id);
    head.append(title, button);
    let after = head;
    while (after.nextElementSibling?.matches("p")) after = after.nextElementSibling;
    after.after(panel);
    button.addEventListener("click", async () => {
      panel.hidden = !panel.hidden;
      button.setAttribute("aria-expanded", String(!panel.hidden));
      if (panel.hidden || panel.querySelector(".listing")) return;
      try { await fill(panel, part.id, title.textContent); } catch { panel.replaceChildren(make("p", "quiet", location.protocol === "file:" ? "Open the display with “npx living-ink show” to see the code." : "The code did not arrive. Close this and try again.")); }
    });
  }
})();
