// public/js/runner.js — shared by the daily quest page and the World Map question pages:
// runs the player's code in a Web Worker with a time limit, and builds the results HTML.

window.QuestRunner = (() => {
  // Each run gets a brand-new worker. If it doesn't answer in time, we stop it.
  function runInWorker(code, functionName, tests, timeLimitMs = 3000) {
    return new Promise((resolve) => {
      const worker = new Worker("/js/runner-worker.js");
      const timer = setTimeout(() => {
        worker.terminate();
        resolve({ timedOut: true });
      }, timeLimitMs);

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
      worker.postMessage({ code, functionName, tests });
    });
  }

  // Build HTML safely: anything that came from the player's code goes through escapeHtml.
  function escapeHtml(text) {
    return String(text).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  }

  function logsHtml(logs) {
    if (!logs || !logs.length) return "";
    return `<pre class="logs">${logs.map(escapeHtml).join("\n")}</pre>`;
  }

  // The message for code that timed out or didn't load, or null if it ran.
  function problemHtml(outcome, timeLimitMs = 3000) {
    if (outcome.timedOut) {
      return `
        <div class="verdict verdict-fail">
          <strong>Time's up!</strong> Your code ran for more than ${timeLimitMs / 1000} seconds.
          Is there a loop that never ends?
        </div>`;
    }
    if (outcome.setupError) {
      return `
        <div class="verdict verdict-fail"><strong>Your code didn't load.</strong></div>
        <pre class="error-text">${escapeHtml(outcome.setupError)}</pre>
        ${logsHtml(outcome.setupLogs)}`;
    }
    return null;
  }

  // One list item per test. Examples show full details; hidden tests only show pass/fail,
  // so you can't simply read off the answers.
  function testListHtml(results, exampleCount, functionName) {
    const rows = results.map((r) => {
      const isHidden = r.index >= exampleCount;
      const name = isHidden ? `Hidden test ${r.index - exampleCount + 1}` : `Example ${r.index + 1}`;
      const icon = r.passed ? "✔" : "✘";
      if (isHidden) return `<li class="${r.passed ? "pass" : "fail"}"><span class="icon">${icon}</span> ${name}</li>`;

      const got = r.error
        ? `<div><span class="label">Error:</span> <span class="error-text">${escapeHtml(r.error)}</span></div>`
        : `<div><span class="label">Got:</span> <code>${escapeHtml(r.actual)}</code></div>`;
      return `
        <li class="${r.passed ? "pass" : "fail"}">
          <span class="icon">${icon}</span> ${name}
          <div class="detail">
            <div><span class="label">Input:</span> <code>${escapeHtml(functionName)}(${escapeHtml(r.args.join(", "))})</code></div>
            <div><span class="label">Expected:</span> <code>${escapeHtml(r.expected)}</code></div>
            ${got}
            ${logsHtml(r.logs)}
          </div>
        </li>`;
    });
    return `<ul class="test-list">${rows.join("")}</ul>`;
  }

  // Creates the CodeMirror editor with this site's settings.
  function createEditor(textarea, onRun) {
    return CodeMirror.fromTextArea(textarea, {
      mode: "javascript",
      lineNumbers: true,
      indentUnit: 2,
      tabSize: 2,
      matchBrackets: true,
      autoCloseBrackets: true,
      extraKeys: {
        "Ctrl-Enter": onRun,
        "Cmd-Enter": onRun,
        Tab: (cm) => cm.execCommand("insertSoftTab"), // Tab inserts spaces
      },
    });
  }

  // Run a whole script in a worker (used by the Spellbook). Resolves to { logs, error, result } or { timedOut }.
  function runScriptInWorker(code, timeLimitMs = 3000) {
    return new Promise((resolve) => {
      const worker = new Worker("/js/runner-worker.js");
      const timer = setTimeout(() => {
        worker.terminate();
        resolve({ timedOut: true, logs: [] });
      }, timeLimitMs);
      worker.onmessage = (event) => {
        clearTimeout(timer);
        worker.terminate();
        resolve(event.data);
      };
      worker.onerror = (event) => {
        event.preventDefault();
        clearTimeout(timer);
        worker.terminate();
        resolve({ logs: [], error: event.message || "Your spell fizzled." });
      };
      worker.postMessage({ mode: "script", code });
    });
  }

  return { runInWorker, runScriptInWorker, escapeHtml, logsHtml, problemHtml, testListHtml, createEditor };
})();
