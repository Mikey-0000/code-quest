// public/js/sage.js — the Sage's Abacus: a calculator you can chat with.
//
// 1. The abacus: math.js tries the input first, right here in the browser (instant and free).
//    It handles arithmetic, fractions, powers, roots, trig, units ("5 km to miles"),
//    derivative(...), simplify(...) and variables ("x = 4", then "x^2").
// 2. The Sage: anything math.js can't read (word problems, equations, "explain…") is sent to
//    the server, which asks Claude. Ticking "Always ask the Sage" sends everything there.

(() => {
  const data = JSON.parse(document.getElementById("sage-data").textContent);
  const log = document.getElementById("sage-log");
  const form = document.getElementById("sage-form");
  const input = document.getElementById("sage-input");
  const sendButton = document.getElementById("sage-send");
  const explain = document.getElementById("sage-explain");
  const remainingText = document.getElementById("sage-remaining");
  const SAVE_KEY = "sage-chat";
  const EXPLAIN_KEY = "sage-explain";

  // The conversation, sent to the Sage as context: [{ role: "user"|"assistant", content }]
  let history = [];
  let remaining = data.remaining;
  const scope = {}; // variables you define with the abacus, e.g. x = 4

  // ---------- Showing messages ----------
  function escapeHtml(text) {
    return String(text).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  }

  // A little formatting for the Sage's replies: **bold**, `code`, and line breaks (escaped first).
  function format(text) {
    return escapeHtml(text)
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/`([^`]+)`/g, "<code>$1</code>")
      .replace(/^(Answer:.*)$/gm, '<span class="sage-answer">$1</span>')
      .replace(/\n/g, "<br>");
  }

  function addMessage(kind, text, who) {
    const msg = document.createElement("div");
    msg.className = `sage-msg from-${kind}`;
    const label = document.createElement("span");
    label.className = "sage-who";
    label.textContent = who;
    const body = document.createElement("div");
    body.className = "sage-text";
    body.innerHTML = kind === "you" ? escapeHtml(text).replace(/\n/g, "<br>") : format(text);
    msg.append(label, body);
    log.append(msg);
    log.scrollTop = log.scrollHeight;
    return msg;
  }

  function showRemaining() {
    if (!data.configured) remainingText.textContent = "The Sage is away (no API key): only the abacus works.";
    else remainingText.textContent = `${remaining} of ${data.limit} Sage questions left today`;
  }

  // ---------- 1. The abacus (math.js) ----------
  // Returns the answer as text, or null if math.js can't handle it.
  function abacus(question) {
    if (/[?]|\b(what|how|why|solve|explain|if|find|show)\b/i.test(question)) return null; // sounds like words
    // Algebra: derivative(x^3 + 2x, x) and simplify(2x + 3x), without needing quotes.
    const algebra = question.match(/^\s*(derivative|simplify)\s*\(\s*(.+?)\s*(?:,\s*([a-z]))?\s*\)\s*$/i);
    if (algebra) {
      try {
        const [, kind, expression, variable] = algebra;
        const node = kind.toLowerCase() === "derivative" ? math.derivative(expression, variable || "x") : math.simplify(expression);
        return node.toString();
      } catch {
        return null;
      }
    }
    let result;
    try {
      result = math.evaluate(question, scope);
    } catch {
      return null;
    }
    if (result === undefined || result === null || typeof result === "function") return null;
    if (math.isResultSet && math.isResultSet(result)) result = result.entries[result.entries.length - 1];
    if (typeof result === "boolean") return result ? "true" : "false";
    let text = math.format(result, { precision: 12 });
    // Show a tidy fraction too, e.g. 1.583333 (= 19/12)
    if (typeof result === "number" && Number.isFinite(result) && !Number.isInteger(result)) {
      try {
        const f = math.fraction(result);
        if (Number(f.d) <= 1000 && Math.abs(Number(f.n) / Number(f.d) - result) < 1e-12) text += `  (= ${f.s < 0 ? "-" : ""}${f.n}/${f.d})`;
      } catch {}
    }
    return text;
  }

  // ---------- 2. The Sage (Claude, via the server) ----------
  async function askSage() {
    const thinking = addMessage("sage", "Pondering…", "Sage");
    thinking.classList.add("pondering");
    try {
      const response = await fetch("/api/sage", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ messages: history }),
      });
      const reply = await response.json();
      thinking.remove();
      if (typeof reply.remaining === "number") remaining = reply.remaining;
      showRemaining();
      if (!response.ok) {
        history.pop(); // the question wasn't answered, so don't keep it as context
        addMessage("error", reply.error || "The Sage couldn't answer.", "Sage");
        return;
      }
      history.push({ role: "assistant", content: reply.answer });
      addMessage("sage", reply.answer, "Sage");
      save();
    } catch {
      thinking.remove();
      history.pop();
      addMessage("error", "Couldn't reach the server. Is it still running?", "Sage");
    }
  }

  // ---------- Sending ----------
  let busy = false;
  async function send(question) {
    question = question.trim();
    if (!question || busy) return;
    busy = true;
    sendButton.disabled = true;
    addMessage("you", question, "You");
    history.push({ role: "user", content: question });

    const quick = explain.checked ? null : abacus(question);
    if (quick !== null) {
      history.push({ role: "assistant", content: `Abacus: ${question} = ${quick}` });
      addMessage("abacus", `= ${quick}`, "Abacus");
      if (window.sfx) sfx.play("pass");
      save();
    } else if (!data.configured) {
      history.pop();
      addMessage("error", "The abacus can't read that, and the Sage is away (no API key has been set up).", "Sage");
    } else if (remaining <= 0) {
      history.pop();
      addMessage("error", `You've asked the Sage ${data.limit} questions today. The abacus still works!`, "Sage");
    } else {
      await askSage();
    }
    busy = false;
    sendButton.disabled = false;
    input.focus();
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const question = input.value;
    input.value = "";
    send(question);
  });
  // Enter sends; Shift+Enter makes a new line.
  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      form.requestSubmit();
    }
  });
  document.getElementById("sage-examples").addEventListener("click", (event) => {
    const chip = event.target.closest("[data-example]");
    if (chip) send(chip.dataset.example);
  });

  // ---------- Remembering the chat (this browser only) ----------
  function save() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(history.slice(-30)));
    } catch {}
  }
  function restore() {
    let saved = [];
    try {
      saved = JSON.parse(localStorage.getItem(SAVE_KEY) || "[]");
      explain.checked = localStorage.getItem(EXPLAIN_KEY) === "1";
    } catch {}
    if (!Array.isArray(saved)) return;
    history = saved.filter((m) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string");
    for (const m of history) {
      if (m.role === "user") addMessage("you", m.content, "You");
      else if (m.content.startsWith("Abacus: ")) addMessage("abacus", "= " + m.content.split(" = ").slice(1).join(" = "), "Abacus");
      else addMessage("sage", m.content, "Sage");
    }
  }
  explain.addEventListener("change", () => {
    try {
      localStorage.setItem(EXPLAIN_KEY, explain.checked ? "1" : "0");
    } catch {}
  });
  document.getElementById("sage-clear").addEventListener("click", () => {
    history = [];
    save();
    [...log.querySelectorAll(".sage-msg")].slice(1).forEach((m) => m.remove()); // keep the greeting
    input.focus();
  });

  restore();
  showRemaining();
})();
