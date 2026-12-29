// Compact agent card built on Agent steps (agent.js). Load after icons.js and agent.js.
//   <section class="agent-card" aria-label="Coding agent">
//     <script type="application/json">{ "name": "Coding agent", "task": "Ship dark mode toggle", "workspace": "Living Ink", "meta": "4.3k tokens · 0:06", "step": 2, "steps": [...], "tools": [...] }</script>
//   </section>
// Or call inkAgentCard(el, config) programmatically.
// "step" is the one it is on, counted from 0. Without it, the card goes on after the last step that has a "state", "done" or "failed".
//   card.advance()          ends this step and starts the next one
//   card.fail("Why")        this step did not work, and the run stands still there. advance() goes on without it
//   card.goTo(index)        starts again from a step, also one further back
//   card.selectTool(id)     card.setMeta("5.1k tokens · 0:09")
// Pause only tells you: the card fires "agentpause" with detail.paused, and your code holds the run.
(() => {
  const make = (tag, className = "", text = "") => {
    const one = document.createElement(tag);
    if (className) one.className = className;
    if (text) one.textContent = text;
    return one;
  };

  function build(card, config) {
    const known = (config.steps ?? []).findLastIndex((one) => one.state);
    const state = {
      name: config.name || "Coding agent",
      task: config.task || config.title || "Agent task",
      workspace: config.workspace || "",
      meta: config.meta || "",
      steps: (config.steps || []).map((s) => ({ ...s })),
      tools: (config.tools || []).map((t) => ({ ...t })),
      step: config.step ?? (config.steps?.[known]?.state === "failed" ? known : known + 1),
      overrideTool: null,
      paused: Boolean(config.paused),
    };

    card.replaceChildren();
    card.classList.add("panel");

    const head = make("div", "agent-card-head");
    const titleWrap = make("div", "agent-card-title");
    const taskEl = make("h4", "", state.task);
    const subEl = make("p", "quiet agent-card-sub");
    titleWrap.append(taskEl, subEl);
    const phaseEl = make("span", "agent-card-phase quiet");
    head.append(titleWrap, phaseEl);

    const stepsHost = make("div", "agent");
    stepsHost.setAttribute("role", "group");
    stepsHost.setAttribute("aria-label", state.task);

    const toolsWrap = make("div", "agent-card-tools");
    const filterEl = make("div", "filter");
    filterEl.setAttribute("role", "group");
    filterEl.setAttribute("aria-label", "Tools");
    const previewEl = make("div", "agent-card-preview");
    toolsWrap.append(filterEl, previewEl);

    const foot = make("div", "agent-card-foot");
    const metaEl = make("span", "quiet agent-card-meta");
    const pauseBtn = make("button", "button secondary", "Pause");
    pauseBtn.type = "button";
    foot.append(metaEl, pauseBtn);

    card.append(head, stepsHost, ...(state.tools.length ? [toolsWrap] : []), foot);

    function renderPreview(tool) {
      previewEl.replaceChildren();
      if (!tool) return;
      const top = make("div", "agent-card-preview-head");
      const primary = make("strong", "", tool.title || tool.query || tool.name || "");
      const secondary = make("span", "quiet", tool.note || tool.badge || "");
      top.append(primary, ...(secondary.textContent ? [secondary] : []));
      previewEl.append(top);
      if (tool.lines?.length) {
        const pre = make("pre", "agent-card-lines");
        pre.textContent = tool.lines.join("\n");
        previewEl.append(pre);
      } else if (tool.rows?.length) {
        const list = make("ul", "agent-card-rows");
        for (const [left, right] of tool.rows) {
          const li = make("li");
          li.append(make("span", "", left), make("span", "quiet", right));
          list.append(li);
        }
        previewEl.append(list);
      } else if (tool.output) {
        previewEl.append(make("p", "quiet", tool.output));
      }
    }

    // The steps stay on the page while the run goes on, so an open detail stays open and nobody loses their place. Only
    // going back draws them again
    let run = null, live = [];
    function queue() {
      const ol = stepsHost.querySelector("ol");
      ol.querySelectorAll(':scope > [data-state="queued"]').forEach((one) => one.remove());
      for (const { label } of state.steps.slice(live.length)) {
        const li = make("li", "agent-step");
        li.dataset.state = "queued";
        li.innerHTML = '<svg class="agent-line" viewBox="0 0 12 100" preserveAspectRatio="none" aria-hidden="true"><path d="M6 0L6 100"/></svg><i class="agent-dot" aria-hidden="true"></i>';
        const body = make("div", "agent-body"), rowHead = make("div", "agent-head");
        rowHead.append(make("span", "agent-name", label));
        body.append(rowHead);
        li.append(body);
        ol.append(li);
      }
    }
    function drawSteps() {
      if (!window.inkAgent) return;
      if (!run || live.length > state.step + 1) { run = window.inkAgent(stepsHost); live = []; }
      stepsHost.querySelectorAll('[data-state="queued"]').forEach((one) => one.remove());
      state.steps.slice(0, state.step + 1).forEach((one, i) => {
        if (!live[i]) {
          live[i] = run.step(one.label);
          if (one.detail) live[i].detail(one.detail);
        }
        if (one.state === "failed") live[i].failed(one.note || "");
        else if (i < state.step) live[i].done(one.note || "");
      });
      queue();
    }

    function drawTools() {
      if (!state.tools.length) return;
      const cur = state.steps[Math.min(state.step, state.steps.length - 1)];
      const tool = state.tools.find((t) => t.id === (state.overrideTool ?? cur?.tool)) ?? state.tools[0];
      if (!filterEl.children.length) {
        filterEl.append(...state.tools.map((t) => {
          const btn = make("button", "", t.name);
          btn.type = "button";
          btn.dataset.tool = t.id;
          btn.addEventListener("click", () => { state.overrideTool = t.id; drawTools(); });
          return btn;
        }));
      }
      for (const btn of filterEl.querySelectorAll(":scope > button")) btn.setAttribute("aria-pressed", String(btn.dataset.tool === tool.id));
      renderPreview(tool);
    }

    function drawHead() {
      const total = state.steps.length, over = total > 0 && state.step >= total;
      const stuck = state.steps[state.step]?.state === "failed", wrong = state.steps.filter((one) => one.state === "failed").length;
      card.toggleAttribute("data-paused", state.paused);
      card.toggleAttribute("data-done", over);
      card.toggleAttribute("data-failed", stuck || (over && wrong > 0));
      phaseEl.textContent = stuck ? "Did not work" : over ? (wrong ? `${wrong} did not work` : "Done") : state.paused ? "Paused" : `${state.step} of ${total}`;
      pauseBtn.textContent = state.paused ? "Resume" : "Pause";
      pauseBtn.disabled = over || stuck;
    }
    function draw() { drawSteps(); drawHead(); drawTools(); }

    pauseBtn.addEventListener("click", () => {
      state.paused = !state.paused;
      drawHead();
      card.dispatchEvent(new CustomEvent("agentpause", { bubbles: true, detail: { paused: state.paused } }));
    });

    card.advance = () => {
      if (state.step >= state.steps.length) return;
      state.overrideTool = null;
      state.paused = false;
      state.step += 1;
      draw();
    };
    card.fail = (note) => {
      const one = state.steps[state.step];
      if (!one) return;
      Object.assign(one, { state: "failed" }, note && { note });
      state.paused = false;
      draw();
    };
    card.goTo = (index) => {
      state.step = Math.max(0, Math.min(state.steps.length, index));
      for (const one of state.steps.slice(state.step)) delete one.state;
      state.overrideTool = null;
      state.paused = false;
      run = null;
      draw();
    };
    card.selectTool = (idOrIndex) => {
      const t = typeof idOrIndex === "number" ? state.tools[idOrIndex] : state.tools.find((x) => x.id === idOrIndex);
      if (t) { state.overrideTool = t.id; drawTools(); }
    };
    card.setMeta = (text) => { metaEl.textContent = text; };

    subEl.textContent = [state.name, state.workspace].filter(Boolean).join(" · ");
    metaEl.textContent = state.meta;
    draw();
    return card;
  }

  function set(card) {
    const json = card.querySelector(':scope > script[type="application/json"]');
    if (!json) return;
    let config = {};
    try { config = JSON.parse(json.textContent); } catch { return; }
    build(card, config);
  }

  window.inkReady(".agent-card", set);
  window.inkAgentCard = (card, config) => (config ? build(card, config) : card);
})();
