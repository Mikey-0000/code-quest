// public/js/challenge.js — the challenge page: editor, Run and Submit buttons, and results.

const data = JSON.parse(document.getElementById("challenge-data").textContent);
const TIME_LIMIT_MS = 3000; // stop code that runs longer than this (probably an infinite loop)
const DRAFT_KEY = `quest-draft-${data.date}`; // your unsaved code is remembered per day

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
  const tests = isSubmit ? data.tests : data.tests.slice(0, data.exampleCount);
  setBusy(true, isSubmit ? "Submitting..." : "Running...");
  const outcome = await runInWorker(editor.getValue(), tests);
  setBusy(false);
  showResults(outcome, isSubmit);
}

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
  if (allPassed && isSubmit) verdict = `<strong>Quest complete!</strong> All ${results.length} tests passed.`;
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
