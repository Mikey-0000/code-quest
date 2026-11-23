// public/js/judge.js — runs the player's code against the tests and reports what happened.
// It's loaded inside a Web Worker (see runner-worker.js), so it runs separately from the page.

// Are two values the same? Arrays must match in order; object keys can be in any order.
function sameValue(a, b) {
  if (a === b) return true;
  if (Number.isNaN(a) && Number.isNaN(b)) return true;
  if (typeof a !== "object" || typeof b !== "object" || a === null || b === null) return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  const keysA = Object.keys(a);
  const keysB = Object.keys(b);
  if (keysA.length !== keysB.length) return false;
  return keysA.every((k) => Object.prototype.hasOwnProperty.call(b, k) && sameValue(a[k], b[k]));
}

// Turn any value into readable text, e.g. ["a", 1] or { go: 3 } or undefined.
function showValue(value) {
  if (value === undefined) return "undefined";
  if (typeof value === "function") return "[a function]";
  if (typeof value === "number" && !Number.isFinite(value)) return String(value); // NaN, Infinity
  if (typeof value === "bigint") return value + "n";
  try {
    return JSON.stringify(value, (key, v) => (v === undefined ? "__undefined__" : v)).replace(
      /"__undefined__"/g,
      "undefined"
    );
  } catch {
    return String(value); // e.g. an object that contains itself
  }
}

// Run the player's code against each test. Returns { setupError } or { results: [...] }.
function runTests(code, functionName, tests) {
  // Capture console.log so the player can see their debug output for each test.
  let logs = [];
  const realConsole = globalThis.console;
  const fakeConsole = {};
  for (const method of ["log", "info", "warn", "error", "debug"]) {
    fakeConsole[method] = (...args) => {
      if (logs.length < 50) logs.push(args.map((a) => (typeof a === "string" ? a : showValue(a))).join(" "));
    };
  }

  globalThis.console = fakeConsole;
  try {
    // Step 1: load the player's code and find their function.
    let playerFunction;
    try {
      const factory = new Function(
        `"use strict";\n${code}\n;return typeof ${functionName} === "function" ? ${functionName} : undefined;`
      );
      playerFunction = factory();
    } catch (err) {
      const hint =
        err.name === "SyntaxError"
          ? "\n\nHint: JavaScript couldn't read your code. Look for a missing or extra ( ) { } [ ] or quote mark."
          : "";
      return { setupError: `${err.name}: ${err.message}${hint}`, setupLogs: logs };
    }
    if (typeof playerFunction !== "function") {
      return { setupError: `Couldn't find a function called ${functionName}. Did you rename it?`, setupLogs: logs };
    }
    const setupLogs = logs;

    // Step 2: run each test.
    const results = tests.map((test, index) => {
      logs = [];
      // Give each test its own copy of the inputs, so changing them can't affect other tests.
      const args = structuredClone(test.args);
      const result = { index, args: test.args.map(showValue), expected: showValue(test.expected) };
      try {
        const actual = playerFunction(...args);
        result.actual = showValue(actual);
        result.passed = sameValue(actual, test.expected);
      } catch (err) {
        result.error = `${err && err.name ? err.name : "Error"}: ${err && err.message ? err.message : err}`;
        result.passed = false;
      }
      result.logs = logs;
      return result;
    });
    return { results, setupLogs };
  } finally {
    globalThis.console = realConsole;
  }
}

// Let Node.js load this file too (used for testing outside the browser).
if (typeof module !== "undefined") module.exports = { runTests, sameValue, showValue };
