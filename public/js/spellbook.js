// public/js/spellbook.js — the coding playground: write any JavaScript and see what it prints.

(() => {
  const spells = JSON.parse(document.getElementById("spell-data").textContent);
  const DRAFT_KEY = "spellbook-draft";
  const output = document.getElementById("spell-output");
  const castButton = document.getElementById("cast-button");
  const editor = QuestRunner.createEditor(document.getElementById("editor"), cast);

  try {
    const saved = localStorage.getItem(DRAFT_KEY);
    if (saved) editor.setValue(saved);
  } catch {}
  editor.on("change", () => {
    try {
      localStorage.setItem(DRAFT_KEY, editor.getValue());
    } catch {}
  });

  document.getElementById("spell-select").addEventListener("change", (event) => {
    const spell = spells[Number(event.target.value)];
    if (!spell) return;
    editor.setValue(spell.code);
    event.target.value = "";
    editor.focus();
  });
  document.getElementById("spell-clear").addEventListener("click", () => {
    editor.setValue("");
    output.innerHTML = '<p class="spell-placeholder">Your spell\'s output will appear here…</p>';
    editor.focus();
  });
  castButton.addEventListener("click", cast);

  function line(text, className) {
    const p = document.createElement("pre");
    p.className = `spell-line ${className || ""}`;
    p.textContent = text;
    return p;
  }

  async function cast() {
    castButton.disabled = true;
    output.replaceChildren(line("✦ casting…", "muted"));
    output.classList.remove("cast");
    void output.offsetWidth;
    output.classList.add("cast");
    const started = performance.now();
    const result = await QuestRunner.runScriptInWorker(editor.getValue(), 3000);
    const ms = Math.round(performance.now() - started);
    castButton.disabled = false;

    output.replaceChildren();
    for (const text of result.logs || []) output.append(line(text));
    if (result.result !== undefined) output.append(line(`⟵ returned ${result.result}`, "returned"));
    if (result.timedOut) output.append(line("The spell ran for over 3 seconds and was stopped. Is there a loop that never ends?", "error"));
    if (result.error) output.append(line(result.error, "error"));
    if (!output.children.length) output.append(line("(the spell ran, but printed nothing; try console.log)", "muted"));
    if (result.logs && result.logs.length >= 500) output.append(line("…only the first 500 lines are shown", "muted"));
    document.getElementById("cast-time").textContent = result.timedOut ? "" : `cast in ${ms} ms`;
    if (window.sfx) sfx.play(result.error || result.timedOut ? "fail" : "pass");
  }
})();
