# For coding agents

This folder is a design system written for agents. It works with any agent that can read files.

**Using it in a project:** read [`SKILL.md`](SKILL.md) first. It says which other file each task needs, so do not read everything. If your tool does not load skills by itself, add this line to the project's own `AGENTS.md`, with the real path:

> For any interface work, first read `path/to/living-ink/SKILL.md` and follow it.

**Changing the system itself:**

- No dependencies, ever: no library, framework, icon set, remote file or build step. Design it here instead.
- One home for each fact: values in `assets/tokens.css`, reasons in `references/`, markup in `examples/`, icons in `icons/set/`.
- An icon is one record in `icons/set/`: how it is drawn, how each part moves, and words to search for. `icons/README.md` says how to write one. `assets/icons.css`, `assets/foundations/icons.js`, `icons/one/` and the lists of names are made from the records, so never edit them.
- A new part needs its script in the folder of its group in `assets/`, a line in `assets/parts.json` and in the README's file list, a row in `references/components.md`, a sample on its group's page in `examples/`, and a line in `examples/shell.js`.
- Its smallest working code goes in `examples/code/<id>.html`, and its sample gets `data-code`. The first line names the scripts it needs. Write it to be read: whatever is inside something goes on its own line, two spaces in, and no line is longer than 96 characters. Words with one marked among them stay one line, and an icon does too.
- Set a part up with `inkReady(".name", set)`, never with `querySelectorAll` at the end of the script: its markup may come later. Name the functions it offers under `"gives"` in `parts.json`; `--stamp` then writes its file in `import/`.
- Record each design decision in the log in `references/decisions.md`.
- Write what people will notice under "Next" in `CHANGELOG.md`, in their words. If they have to change their code, say how. At a release, "Next" becomes the version.
- A part that people press, type in or drag needs a test in `tests/browsers.mjs`. GitHub runs them in Chromium, Firefox and WebKit on every push. The test tool stays outside this folder.
- After changing a stylesheet or script, run `node scripts/check.mjs --stamp`. It marks the sample pages, so browsers fetch the new file.
- `node scripts/site.mjs` puts the whole website in `dist`. It is meant as the build command of the host. A page of the display loads only from `examples/` and `assets/`. A new folder that the website needs goes in the list at the top of that script.
- Finish with `node scripts/check.mjs`. It must say "All good". Then look at the sample display in light, dark and at 375px.
