// public/js/challenge.js — the challenge page: editor, Run and Submit buttons, and results.

const data = JSON.parse(document.getElementById("challenge-data").textContent);
const TIME_LIMIT_MS = 3000; // stop code that runs longer than this (probably an infinite loop)
// Your unsaved code is remembered per day (practice drafts are kept separately).
const DRAFT_KEY = `quest-${data.practice ? "practice" : "draft"}-${data.date}`;

const runButton = document.getElementById("run-button");
const submitButton = document.getElementById("submit-button");
const resetButton = document.getElementById("reset-button");
const resultsBox = document.getElementById("results");

// ---------- The code editor ----------
const editor = CodeMirror.fromTextArea(document.getElementById("editor"), {
  mode: "javascript",
  lineNumbers: true,
  indentUnit: 2,
  tabSize: 2,
  matchBrackets: true,
  autoCloseBrackets: true,
  extraKeys: {
    "Ctrl-Enter": () => runCode(false),
    "Cmd-Enter": () => runCode(false),
    Tab: (cm) => cm.execCommand("insertSoftTab"), // Tab inserts spaces
  },
});

// Bring back the draft from earlier today, if there is one.
// (Browser storage can be unavailable, e.g. in private windows, so every use is wrapped in try/catch.)
try {
  const draft = localStorage.getItem(DRAFT_KEY);
  if (draft) editor.setValue(draft);
} catch {}

editor.on("change", () => {
  try {
    localStorage.setItem(DRAFT_KEY, editor.getValue());
  } catch {}
});

resetButton.addEventListener("click", () => {
  if (!confirm("Replace your code with the starter code?")) return;
  editor.setValue(data.starterCode);
  editor.focus();
});

runButton.addEventListener("click", () => runCode(false));
submitButton.addEventListener("click", () => runCode(true));

// ---------- Running the code in a Web Worker ----------
// Each run gets a brand-new worker. If it doesn't answer in time, we stop it.
function runInWorker(code, tests) {
  return new Promise((resolve) => {
    const worker = new Worker("/js/runner-worker.js");
    const timer = setTimeout(() => {
      worker.terminate();
      resolve({ timedOut: true });
    }, TIME_LIMIT_MS);

    worker.onmessage = (event) => {
      clearTimeout(timer);
      worker.terminate();
      resolve(event.data);
    };
    worker.onerror = (event) => {
      event.preventDefault();
      clearTimeout(timer);
      worker.terminate();
      resolve({ setupError: event.message || "Your code crashed the test runner." });
    };
    worker.postMessage({ code, functionName: data.functionName, tests });
  });
}

async function runCode(isSubmit) {
  const code = editor.getValue();
  const tests = isSubmit ? data.tests : data.tests.slice(0, data.exampleCount);
  setBusy(true, isSubmit ? "Submitting..." : "Running...");
  const outcome = await runInWorker(code, tests);
  showResults(outcome, isSubmit);
  if (isSubmit && !data.practice) await saveAttempt(code, outcome);
  else playSound(everyTestPassed(outcome, tests.length) ? "pass" : "fail");
  setBusy(false);
}

// ---------- Sounds and effects ----------
function playSound(name) {
  if (window.sfx) sfx.play(name);
}

function everyTestPassed(outcome, count) {
  return !outcome.timedOut && !outcome.setupError && outcome.results.length === count && outcome.results.every((r) => r.passed);
}

// Losing a heart: the panel shakes and the screen flashes red.
function hurtEffect() {
  const panel = document.querySelector("main.parchment");
  panel.classList.remove("hurt");
  void panel.offsetWidth; // restart the animation if it's already playing
  panel.classList.add("hurt");
  const flash = document.createElement("div");
  flash.className = "hurt-flash";
  document.body.append(flash);
  setTimeout(() => flash.remove(), 600);
}

// ---------- Saving a Submit: hearts and rupees ----------
let day = data.day; // { heartsLeft, maxHearts, solved, rupeesEarned, ... } from the server

async function saveAttempt(code, outcome) {
  const results = outcome.results || [];
  const testsPassed = results.filter((r) => r.passed).length;
  const passed = !outcome.timedOut && !outcome.setupError && testsPassed === data.tests.length;

  // Already solved today? Then this was practice: nothing to save.
  if (day.solved) {
    playSound(passed ? "pass" : "fail");
    addBanner("practice", "Practice run: today's quest is already complete, so this wasn't scored.");
    return;
  }

  let reply;
  try {
    const response = await fetch("/api/attempts", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ date: data.date, code, passed, testsPassed }),
    });
    reply = await response.json();
    if (!response.ok) {
      addBanner("fail", reply.error || "Couldn't save your attempt.");
      return;
    }
  } catch {
    addBanner("fail", "Couldn't reach the server, so this attempt wasn't saved. Is it still running?");
    return;
  }

  day = reply;
  updateHud(reply);
  renderStatus();

  if (reply.alreadySolved) {
    addBanner("practice", "Practice run: today's quest is already complete, so this wasn't scored.");
  } else if (reply.passed) {
    const { base, bonus, streakBonus } = reply.reward;
    const parts = [`${base} for the quest`];
    if (bonus) parts.push(`${bonus} heart bonus`);
    if (streakBonus) parts.push(`${streakBonus} streak bonus`);
    addBanner("reward", `+${reply.rupeesGained} rupees! (${parts.join(" + ")}) Streak: ${reply.streak} day${reply.streak === 1 ? "" : "s"}.`);
    if (reply.temple && !reply.temple.cleared) {
      const t = reply.temple;
      addBanner("practice", `${t.guardian} is defeated! But the ${t.temple} needed ${t.needed} quests this week and you solved ${t.trials}, so it stays uncleared. A new temple opens on Monday.`);
    }
    // After the chest closes, a cleared temple gets its own ceremony.
    openChest(reply, parts, () => {
      if (reply.temple && reply.temple.cleared) openTempleCeremony(reply.temple);
    });
  } else if (reply.heartLost) {
    playSound("hurt");
    hurtEffect();
    addBanner("fail", `You lost a heart. ${reply.heartsLeft} left.`);
  } else {
    playSound("fail");
    addBanner("fail", "Out of hearts, but you can still finish the quest for the base reward.");
  }
}

// ---------- The treasure chest that opens when you complete the quest ----------
function openChest(reply, parts, onClosed) {
  const overlay = document.getElementById("chest-overlay");
  if (!overlay) return;
  document.getElementById("chest-amount").textContent = `+${reply.rupeesGained}`;
  document.getElementById("chest-breakdown").textContent = parts.join(" + ");
  document.getElementById("chest-streak").textContent =
    reply.streak > 1 ? `${reply.streak}-day streak! Keep the torch burning.` : "Your streak begins! Come back tomorrow.";

  // Level up and new trophies appear under the reward, one after another.
  const extra = document.getElementById("chest-extra");
  extra.replaceChildren();
  let delay = 1.6; // seconds, after the lid has opened
  if (reply.leveledUp) {
    const level = document.createElement("p");
    level.className = "chest-levelup";
    level.style.animationDelay = `${delay}s`;
    level.textContent = `LEVEL UP! Lv ${reply.level.level} · ${reply.level.title}`;
    extra.append(level);
    setTimeout(() => playSound("levelup"), delay * 1000);
    delay += 0.8;
  }
  for (const trophy of reply.newAchievements || []) {
    const item = document.createElement("p");
    item.className = "chest-trophy";
    item.style.animationDelay = `${delay}s`;
    const badge = document.createElement("span");
    badge.className = "trophy-badge";
    const icon = document.createElement("span");
    icon.textContent = trophy.icon;
    badge.append(icon);
    const text = document.createElement("span");
    text.textContent = `Trophy unlocked: ${trophy.name}`;
    item.append(badge, text);
    extra.append(item);
    setTimeout(() => playSound("trophy"), delay * 1000);
    delay += 0.7;
  }
  playSound("chest");
  setTimeout(() => playSound("reward"), 1100);

  const previousFocus = document.activeElement;
  const closeButton = document.getElementById("chest-close");
  overlay.hidden = false;
  closeButton.focus();

  function close() {
    overlay.hidden = true;
    document.removeEventListener("keydown", onKey);
    if (previousFocus) previousFocus.focus();
    if (onClosed) onClosed();
  }
  function onKey(event) {
    if (event.key === "Escape") close();
    if (event.key === "Tab") { event.preventDefault(); closeButton.focus(); } // keep focus inside the dialog
  }
  closeButton.onclick = close;
  overlay.onclick = (event) => { if (event.target === overlay) close(); };
  document.addEventListener("keydown", onKey);
}

// Put a message at the top of the results box.
function addBanner(kind, text) {
  const banner = document.createElement("div");
  banner.className = `banner banner-${kind}`;
  banner.textContent = text;
  resultsBox.prepend(banner);
}

// The line above the editor that says where you stand today.
function renderStatus() {
  const status = document.getElementById("quest-status");
  if (data.practice) {
    status.className = "quest-status";
    status.textContent = "Practice mode: nothing here is scored.";
  } else if (day.solved) {
    status.className = "quest-status done";
    status.textContent = `Quest complete! You earned ${day.rupeesEarned} rupees today. Come back tomorrow for a new quest.`;
  } else if (day.heartsLeft === 0) {
    status.className = "quest-status empty";
    status.textContent = `Out of hearts. Solve it anyway for ${data.rules.baseReward + data.rules.streakBonus} rupees.`;
  } else {
    const worth = data.rules.baseReward + data.rules.heartBonus * day.heartsLeft + data.rules.streakBonus;
    status.className = "quest-status";
    status.textContent = `${day.heartsLeft} of ${day.maxHearts} hearts left. Solve it now for ${worth} rupees.`;
  }
}

// Update the hearts and rupee counter in the top bar.
// ---------- Temple cleared: the sigil rises, a Heart Crystal appears ----------
function openTempleCeremony(temple) {
  const overlay = document.getElementById("temple-overlay");
  if (!overlay) return;
  overlay.style.setProperty("--temple-color", temple.color);
  overlay.style.setProperty("--temple-glow", temple.glow);
  document.getElementById("temple-guardian").textContent = `${temple.guardian} has fallen`;
  document.getElementById("temple-title").textContent = `${temple.temple} cleared!`;
  document.getElementById("temple-sigil").innerHTML = temple.svg; // artwork made by the server, not user input
  document.getElementById("temple-sigil-name").textContent =
    temple.sigilCount > 1 ? `${temple.sigil} (×${temple.sigilCount})` : temple.sigil;
  document.getElementById("temple-rupees").textContent = `+${temple.rupees} rupees`;
  const crystal = document.getElementById("temple-crystal");
  crystal.hidden = !temple.heartCrystal;
  document.getElementById("temple-hearts").textContent = `You now start every day with ${temple.maxHearts} hearts.`;

  const previousFocus = document.activeElement;
  const button = document.getElementById("temple-close");
  overlay.hidden = false;
  button.focus();
  playSound("temple");

  function close() {
    overlay.hidden = true;
    document.removeEventListener("keydown", onKey);
    if (previousFocus) previousFocus.focus();
  }
  function onKey(event) {
    if (event.key === "Escape") close();
    if (event.key === "Tab") { event.preventDefault(); button.focus(); }
  }
  button.onclick = close;
  document.addEventListener("keydown", onKey);
}

function updateHud(state) {
  // A new Heart Crystal adds a heart to the top bar.
  const heartRow = document.getElementById("hud-hearts");
  if (heartRow && state.maxHearts) {
    while (heartRow.querySelectorAll(".heart").length < state.maxHearts) {
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("class", "heart empty new-heart");
      svg.setAttribute("viewBox", "0 0 32 30");
      const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
      use.setAttribute("href", "#icon-heart");
      svg.append(use);
      heartRow.append(svg);
    }
  }
  const hearts = document.querySelectorAll("#hud-hearts .heart");
  hearts.forEach((heart, i) => {
    const shouldBeFull = i < state.heartsLeft;
    if (heart.classList.contains("full") && !shouldBeFull) {
      heart.classList.add("losing"); // play the "heart lost" animation
      setTimeout(() => heart.classList.remove("losing"), 700);
    }
    heart.classList.toggle("full", shouldBeFull);
    heart.classList.toggle("empty", !shouldBeFull);
  });
  const container = document.getElementById("hud-hearts");
  if (container) container.setAttribute("aria-label", `${state.heartsLeft} of ${state.maxHearts} hearts left today`);

  const counter = document.getElementById("hud-rupees");
  if (counter) countUp(counter, Number(counter.textContent) || 0, state.totalRupees);

  const levelNumber = document.getElementById("hud-level");
  if (levelNumber && state.level) {
    levelNumber.textContent = state.level.level;
    document.getElementById("hud-level-chip").title =
      `${state.level.title}: ${state.level.toNext} rupees to level ${state.level.level + 1}`;
  }

  const streak = document.getElementById("hud-streak");
  if (streak && state.streak !== undefined) {
    streak.textContent = state.streak;
    streak.parentElement.title = `${state.streak}-day streak`;
    streak.parentElement.classList.toggle("lit", state.streak > 0);
  }
}

// Make the rupee counter tick up to its new value.
function countUp(element, from, to) {
  if (from === to) return;
  const start = performance.now();
  const duration = 800;
  element.parentElement.classList.add("gaining");
  function frame(now) {
    const progress = Math.min(1, (now - start) / duration);
    element.textContent = Math.round(from + (to - from) * progress);
    if (progress < 1) requestAnimationFrame(frame);
    else element.parentElement.classList.remove("gaining");
  }
  requestAnimationFrame(frame);
  // Make sure it ends on the right number even if the browser slows animations down.
  setTimeout(() => {
    element.textContent = to;
    element.parentElement.classList.remove("gaining");
  }, duration + 100);
}

renderStatus();

function setBusy(busy, message) {
  runButton.disabled = busy;
  submitButton.disabled = busy;
  if (busy) resultsBox.innerHTML = `<p class="small muted">${message}</p>`;
}

// ---------- Showing the results ----------
// Build HTML safely: anything that came from the player's code goes through escapeHtml.
function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}

function logsHtml(logs) {
  if (!logs || !logs.length) return "";
  return `<pre class="logs">${logs.map(escapeHtml).join("\n")}</pre>`;
}

function showResults(outcome, isSubmit) {
  if (outcome.timedOut) {
    resultsBox.innerHTML = `
      <div class="verdict verdict-fail">
        <strong>Time's up!</strong> Your code ran for more than ${TIME_LIMIT_MS / 1000} seconds.
        Is there a loop that never ends?
      </div>`;
    return;
  }

  if (outcome.setupError) {
    resultsBox.innerHTML = `
      <div class="verdict verdict-fail"><strong>Your code didn't load.</strong></div>
      <pre class="error-text">${escapeHtml(outcome.setupError)}</pre>
      ${logsHtml(outcome.setupLogs)}`;
    return;
  }

  const results = outcome.results;
  const passedCount = results.filter((r) => r.passed).length;
  const allPassed = passedCount === results.length;

  let verdict;
  if (allPassed && isSubmit && data.practice) verdict = `<strong>Well practised!</strong> All ${results.length} tests passed.`;
  else if (allPassed && isSubmit) verdict = `<strong>Quest complete!</strong> All ${results.length} tests passed.`;
  else if (allPassed) verdict = `<strong>Both examples pass.</strong> Now try Submit for the hidden tests.`;
  else verdict = `<strong>${passedCount} of ${results.length} tests passed.</strong> Keep going!`;

  const rows = results.map((r) => {
    const isHidden = r.index >= data.exampleCount;
    const name = isHidden ? `Hidden test ${r.index - data.exampleCount + 1}` : `Example ${r.index + 1}`;
    const icon = r.passed ? "✔" : "✘";

    // Hidden tests only show pass/fail, so you can't simply read off the answers.
    if (isHidden) {
      return `<li class="${r.passed ? "pass" : "fail"}"><span class="icon">${icon}</span> ${name}</li>`;
    }

    const got = r.error
      ? `<div><span class="label">Error:</span> <span class="error-text">${escapeHtml(r.error)}</span></div>`
      : `<div><span class="label">Got:</span> <code>${escapeHtml(r.actual)}</code></div>`;
    return `
      <li class="${r.passed ? "pass" : "fail"}">
        <span class="icon">${icon}</span> ${name}
        <div class="detail">
          <div><span class="label">Input:</span> <code>${escapeHtml(data.functionName)}(${escapeHtml(r.args.join(", "))})</code></div>
          <div><span class="label">Expected:</span> <code>${escapeHtml(r.expected)}</code></div>
          ${got}
          ${logsHtml(r.logs)}
        </div>
      </li>`;
  });

  resultsBox.innerHTML = `
    <div class="verdict ${allPassed ? "verdict-pass" : "verdict-fail"}">${verdict}</div>
    ${logsHtml(outcome.setupLogs)}
    <ul class="test-list">${rows.join("")}</ul>`;
}
