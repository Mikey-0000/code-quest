// public/js/map-question.js — a World Map question: code (with tests) or multiple choice.
// Practice only: answers update your map progress bar and nothing else.

const q = JSON.parse(document.getElementById("question-data").textContent);
const TIME_LIMIT_MS = 3000;

function playSound(name) {
  if (window.sfx) sfx.play(name);
}

// ---------- The progress bar at the top ----------
function updateProgress(result) {
  const bar = document.getElementById("location-progress");
  const fill = bar.querySelector(".map-progress-fill");
  fill.style.width = `${result.location.percent}%`;
  bar.setAttribute("aria-valuenow", result.location.solved);
  document.getElementById("progress-text").textContent = `${result.location.solved} / ${result.location.total} solved`;
  document.getElementById("solved-badge").hidden = false;
  if (result.newlySolved) {
    bar.classList.remove("gained");
    void bar.offsetWidth; // restart the glow animation
    bar.classList.add("gained");
  }
}

function celebrate(result, box) {
  const note = document.createElement("div");
  note.className = "banner banner-reward";
  if (result.locationComplete && result.newlySolved) {
    note.textContent = `★ Location complete! All ${result.location.total} questions solved. +${result.xpGained} XP`;
  } else if (result.newlySolved) {
    note.textContent = `+${result.xpGained} XP · ${result.location.solved} of ${result.location.total} solved here.`;
  } else {
    note.textContent = "Solved again. Your best solution has been saved.";
  }
  if (result.leveledUp) {
    const up = document.createElement("strong");
    up.className = "level-up-inline";
    up.textContent = ` LEVEL UP! Lv ${result.level.level} · ${result.level.title}`;
    note.append(up);
    setTimeout(() => playSound("levelup"), 300);
  }
  updateLevelChip(result.level);
  if (result.newGear && result.newGear.length) {
    setTimeout(() => openRewards(result), 900);
  }
  if (q.next) {
    const link = document.createElement("a");
    link.href = q.next;
    link.className = "banner-next";
    link.textContent = "Next question ▶";
    note.append(" ", link);
  }
  box.prepend(note);
  playSound("reward");
}

// The level number in the top bar.
function updateLevelChip(level) {
  const number = document.getElementById("hud-level");
  if (!number || !level) return;
  number.textContent = level.level;
  document.getElementById("hud-level-chip").title = `${level.title}: ${level.toNext} XP to level ${level.level + 1}`;
}

// The "new gear" screen: your adventurer wearing it, and each new item.
function openRewards(result) {
  const overlay = document.getElementById("reward-overlay");
  if (!overlay) return;
  const location = result.locationComplete && result.newlySolved;
  document.getElementById("reward-kicker").textContent = location ? "Location complete!" : "Your adventurer grows stronger";
  document.getElementById("reward-title").textContent =
    result.newGear.length > 1 ? "Rewards obtained!" : `${result.newGear[0].name}!`;
  document.getElementById("reward-avatar").innerHTML = result.avatar || ""; // artwork made by the server
  const list = document.getElementById("reward-items");
  list.replaceChildren();
  result.newGear.forEach((item, i) => {
    const li = document.createElement("li");
    li.className = "reward-item";
    li.style.animationDelay = `${0.6 + i * 0.5}s`;
    const icon = document.createElement("span");
    icon.className = "reward-icon";
    icon.innerHTML = item.svg; // artwork made by the server
    const text = document.createElement("span");
    const name = document.createElement("strong");
    name.textContent = item.name;
    const kind = document.createElement("span");
    kind.className = "small reward-kind";
    kind.textContent = item.kind === "treasure" ? "Treasure" : "Equipped";
    text.append(name, document.createElement("br"), kind, document.createTextNode(` · ${item.description}`));
    li.append(icon, text);
    list.append(li);
  });
  overlay.hidden = false;
  playSound("chest");
  const button = document.getElementById("reward-close");
  button.focus();
  const close = () => {
    overlay.hidden = true;
    document.removeEventListener("keydown", onKey);
  };
  function onKey(event) {
    if (event.key === "Escape") close();
    if (event.key === "Tab") { event.preventDefault(); button.focus(); }
  }
  button.onclick = close;
  document.addEventListener("keydown", onKey);
}

async function save(url, body) {
  try {
    const response = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
    const reply = await response.json();
    if (!response.ok) return { error: reply.error || "Couldn't save your progress." };
    return reply;
  } catch {
    return { error: "Couldn't reach the server, so this wasn't saved. Is it still running?" };
  }
}

// ======================================================================
// Code questions
// ======================================================================
if (q.kind === "code") {
  const DRAFT_KEY = `map-draft-${q.id}`;
  const runButton = document.getElementById("run-button");
  const submitButton = document.getElementById("submit-button");
  const resultsBox = document.getElementById("results");
  const editor = QuestRunner.createEditor(document.getElementById("editor"), () => runCode(false));

  // Start from: your unsaved draft, else your saved solution, else the starter code.
  let draft = null;
  try {
    draft = localStorage.getItem(DRAFT_KEY);
  } catch {}
  if (draft) editor.setValue(draft);
  else if (q.savedCode) editor.setValue(q.savedCode);

  editor.on("change", () => {
    try {
      localStorage.setItem(DRAFT_KEY, editor.getValue());
    } catch {}
  });

  document.getElementById("reset-button").addEventListener("click", () => {
    if (!confirm("Replace your code with the starter code?")) return;
    editor.setValue(q.starterCode);
    editor.focus();
  });
  runButton.addEventListener("click", () => runCode(false));
  submitButton.addEventListener("click", () => runCode(true));

  // Hint scrolls (free here) and the model solution (see help-panel.js).
  const helpPanel = QuestHelp.mount(document.getElementById("help-panel"), { kind: "map", ref: q.id });

  // A failed Check answer goes into the Mistake Journal, and we show what probably went wrong.
  async function logMistake(code, outcome) {
    const reply = await save("/api/map/fail", { questionId: q.id, code, failure: QuestHelp.failureOf(outcome) });
    if (reply.categories) resultsBox.insertAdjacentHTML("afterbegin", QuestHelp.mistakesHtml(reply.categories));
  }

  async function runCode(checkAll) {
    const code = editor.getValue();
    const tests = checkAll ? q.tests : q.tests.slice(0, q.exampleCount);
    runButton.disabled = submitButton.disabled = true;
    resultsBox.innerHTML = `<p class="small muted">${checkAll ? "Checking..." : "Running..."}</p>`;
    const outcome = await QuestRunner.runInWorker(code, q.functionName, tests, TIME_LIMIT_MS);
    runButton.disabled = submitButton.disabled = false;

    const problem = QuestRunner.problemHtml(outcome, TIME_LIMIT_MS);
    if (problem) {
      resultsBox.innerHTML = problem;
      playSound("fail");
      if (checkAll) logMistake(code, outcome);
      return;
    }
    const passed = outcome.results.filter((r) => r.passed).length;
    const allPassed = passed === outcome.results.length;
    let verdict;
    if (allPassed && checkAll) verdict = `<strong>Correct!</strong> All ${passed} tests passed.`;
    else if (allPassed) verdict = "<strong>Both examples pass.</strong> Now click Check answer for the hidden tests.";
    else verdict = `<strong>${passed} of ${outcome.results.length} tests passed.</strong> Keep going!`;
    resultsBox.innerHTML = `
      <div class="verdict ${allPassed ? "verdict-pass" : "verdict-fail"}">${verdict}</div>
      ${QuestRunner.logsHtml(outcome.setupLogs)}
      ${QuestRunner.testListHtml(outcome.results, q.exampleCount, q.functionName)}`;

    if (!(allPassed && checkAll)) {
      playSound(allPassed ? "pass" : "fail");
      if (checkAll) logMistake(code, outcome);
      return;
    }
    const result = await save("/api/map/solve", { questionId: q.id, code, testsPassed: passed });
    if (result.error) {
      resultsBox.insertAdjacentHTML("afterbegin", `<div class="banner banner-fail">${QuestRunner.escapeHtml(result.error)}</div>`);
      return;
    }
    updateProgress(result);
    celebrate(result, resultsBox);
    helpPanel.refresh(); // the model solution unseals
  }
}

// ======================================================================
// Multiple-choice questions
// ======================================================================
if (q.kind === "quiz") {
  const buttons = [...document.querySelectorAll(".quiz-option")];
  const feedback = document.getElementById("quiz-feedback");

  buttons.forEach((button) => {
    button.addEventListener("click", async () => {
      const choice = Number(button.dataset.choice);
      buttons.forEach((b) => (b.disabled = true));
      const result = await save("/api/map/answer", { questionId: q.id, choice });
      buttons.forEach((b) => (b.disabled = false));

      if (result.error) {
        const banner = document.createElement("div");
        banner.className = "banner banner-fail";
        banner.textContent = result.error;
        feedback.replaceChildren(banner);
        return;
      }
      if (!result.correct) {
        button.classList.add("wrong");
        button.disabled = true; // that one's ruled out
        feedback.innerHTML = '<div class="banner banner-fail">Not quite. Think it through and try another option.</div>';
        playSound("fail");
        return;
      }

      buttons.forEach((b) => (b.disabled = true));
      buttons[result.answer].classList.add("right");
      feedback.innerHTML = "";
      const explanation = document.createElement("div");
      explanation.className = "quiz-explanation";
      const heading = document.createElement("strong");
      heading.textContent = "Correct! ";
      explanation.append(heading, document.createTextNode(result.explanation));
      feedback.append(explanation);
      updateProgress(result);
      celebrate(result, feedback);
    });
  });
}
