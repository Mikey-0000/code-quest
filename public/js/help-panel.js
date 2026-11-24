// public/js/help-panel.js — hint scrolls, model solutions and Mistake Journal notes.
// Shared by the daily quest page and the World Map code questions.
//
//   const panel = QuestHelp.mount(element, { kind: "daily" | "practice" | "map", ref, onPenalty });
//   panel.refresh();                     // e.g. after solving, so the solution unseals
//   QuestHelp.failureOf(outcome)         // what went wrong in a test run, for the journal
//   QuestHelp.mistakesHtml(categories)   // "Likely mistake: ..." notes under a failed run

window.QuestHelp = (() => {
  const esc = (text) => QuestRunner.escapeHtml(text);

  // `like this` -> <code>like this</code> (after escaping).
  function inline(text) {
    return esc(text).replace(/`([^`]+)`/g, (_, code) => `<code>${code}</code>`);
  }

  // The first thing that went wrong in a run, sent to the server for the Mistake Journal.
  function failureOf(outcome) {
    if (outcome.timedOut) return { timedOut: true };
    if (outcome.setupError) return { error: outcome.setupError };
    const bad = (outcome.results || []).find((r) => !r.passed);
    if (!bad) return {};
    return bad.error ? { error: bad.error } : { actual: bad.actual, expected: bad.expected };
  }

  function mistakesHtml(categories) {
    if (!categories || !categories.length) return "";
    const items = categories
      .map((c) => `<li><strong>${esc(c.name)}:</strong> ${inline(c.tip)}</li>`)
      .join("");
    return `<div class="mistake-note"><p class="mistake-kicker">📓 Likely mistake${categories.length > 1 ? "s" : ""}</p><ul>${items}</ul>
      <p class="small"><a href="/journal">Open the Mistake Journal</a></p></div>`;
  }

  async function call(url, body) {
    try {
      const response = body
        ? await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) })
        : await fetch(url);
      const reply = await response.json();
      return response.ok ? reply : { error: reply.error || "Something went wrong." };
    } catch {
      return { error: "Couldn't reach the server. Is it still running?" };
    }
  }

  function mount(root, { kind, ref, onPenalty }) {
    let state = null; // { hints, used, cost, canSee, canReveal }
    let solution = null;
    let message = "";
    const params = `kind=${encodeURIComponent(kind)}&ref=${encodeURIComponent(ref)}`;

    async function refresh() {
      const reply = await call(`/api/help/state?${params}`);
      if (reply.error) {
        root.hidden = true; // no hints for this question
        return;
      }
      // Practice hints aren't stored on the server, so keep any already unrolled here.
      if (state && kind === "practice") {
        reply.used = state.used;
        reply.hints = state.hints;
      }
      state = reply;
      root.hidden = false;
      render();
    }

    async function unroll() {
      const n = state.used + 1;
      if (state.cost && !confirm(`Unroll hint ${n}? It costs ${state.cost} rupees from today's reward.`)) return;
      const reply = await call("/api/help/hint", { kind, ref, n });
      if (reply.error) {
        message = reply.error;
      } else {
        Object.assign(state, { hints: reply.hints, used: reply.used });
        message = "";
        if (window.sfx) sfx.play("pass");
        if (onPenalty) onPenalty(reply.penalty);
      }
      render();
    }

    async function showSolution(reveal) {
      if (reveal && !confirm("Reveal the model solution? Try the hints first: you learn more by solving it yourself.")) return;
      const reply = await call("/api/help/solution", { kind, ref, reveal });
      if (reply.error) message = reply.error;
      else {
        solution = reply;
        state.canSee = true;
        state.canReveal = false;
        message = "";
      }
      render();
    }

    function render() {
      const { hints, used, cost, canSee, canReveal } = state;
      const maxHints = 3;
      const hintItems = hints
        .map((h, i) => `<li class="hint-scroll"><span class="hint-number">${i + 1}</span> ${inline(h)}</li>`)
        .join("");
      const costNote = cost
        ? `Each hint costs <strong>${cost}</strong> rupees from today's reward${used ? ` (${used * cost} so far)` : ""}.`
        : "Hints are free here.";
      const unrollButton =
        used < maxHints
          ? `<button type="button" class="stone-button small-button" data-act="hint">📜 Unroll hint ${used + 1} of ${maxHints}</button>`
          : "";

      // A button sits beside the hint button; a block (the solution itself, or a note) goes below.
      let solutionButton = "";
      let solutionBlock = "";
      if (solution) {
        solutionBlock = `
          <div class="model-solution">
            <p class="mistake-kicker">✦ Model solution</p>
            <pre class="code-view">${esc(solution.solution)}</pre>
            <p class="small">${inline(solution.explanation)}</p>
            <p class="small"><strong>Complexity:</strong> ${esc(solution.complexity)}</p>
            ${solution.yourCode ? `<details class="small"><summary>Compare with your solution</summary><pre class="code-view">${esc(solution.yourCode)}</pre></details>` : ""}
          </div>`;
      } else if (canSee) {
        solutionButton = `<button type="button" class="gold-button small-button" data-act="solution">✦ Read the model solution</button>`;
      } else if (canReveal) {
        solutionButton = `<button type="button" class="link-button dark" data-act="reveal">Stuck for good? Reveal the model solution</button>`;
      } else {
        solutionBlock = `<p class="small muted">🔒 The model solution unseals once you've solved this quest.</p>`;
      }

      root.innerHTML = `
        <h2 class="section-title">Hint scrolls</h2>
        <p class="small">${costNote}</p>
        ${hintItems ? `<ol class="hint-list">${hintItems}</ol>` : ""}
        ${unrollButton || solutionButton ? `<div class="help-buttons">${unrollButton}${solutionButton}</div>` : ""}
        ${solutionBlock}
        ${message ? `<div class="banner banner-fail">${esc(message)}</div>` : ""}`;

      root.querySelectorAll("[data-act]").forEach((button) => {
        button.addEventListener("click", () => {
          button.disabled = true;
          const act = button.dataset.act;
          if (act === "hint") unroll().finally(() => (button.disabled = false));
          else showSolution(act === "reveal").finally(() => (button.disabled = false));
        });
      });
    }

    refresh();
    return { refresh };
  }

  return { mount, failureOf, mistakesHtml };
})();
