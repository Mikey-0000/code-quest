// lib/mistakes.js — the Mistake Journal: spot common bug patterns in failed attempts.
//
// classify() looks at the code that failed and what happened when it ran, and returns
// the kinds of mistake it recognises. It's a set of simple pattern checks, not a full code
// analyser, so it explains *likely* causes rather than proving them.

const db = require("../db");

const CATEGORIES = {
  "missing-return": {
    name: "Missing return",
    tip: "A function without `return` gives back `undefined`. Make sure every path through your function returns a value.",
    handbook: "coding-functions",
    practice: ["village-1", "village-3", "village-6"],
  },
  "off-by-one": {
    name: "Off-by-one",
    tip: "Loops that start at 1 or use `<= length`, or reading `items[items.length]`, are off by one. Arrays go from 0 to length - 1.",
    handbook: "coding-loops",
    practice: ["village-4", "village-9", "village-19"],
  },
  "loose-equality": {
    name: "Loose equality (==)",
    tip: "`==` converts types before comparing (`\"1\" == 1` is true). Use `===` and `!==`.",
    handbook: "coding-operators",
    practice: ["village-10", "village-21"],
  },
  "assign-in-condition": {
    name: "= inside a condition",
    tip: "`if (x = 5)` ASSIGNS 5 to x and is always truthy. Compare with `===`.",
    handbook: "coding-conditions",
    practice: ["village-2", "village-3"],
  },
  syntax: {
    name: "Syntax errors",
    tip: "JavaScript couldn't read the code. Check that every ( { [ and quote mark is closed, in the right order.",
    handbook: "coding-debugging",
    practice: ["village-1", "village-6"],
  },
  "undefined-value": {
    name: "Using undefined values",
    tip: "Something you used doesn't exist yet: a misspelt name, an index past the end, or a missing property. console.log it to check.",
    handbook: "coding-debugging",
    practice: ["village-4", "village-22"],
  },
  "const-reassign": {
    name: "Changing a const",
    tip: "A `const` can't be reassigned. Use `let` for totals, counters and anything else that changes.",
    handbook: "coding-variables",
    practice: ["village-7", "village-11"],
  },
  nan: {
    name: "NaN results",
    tip: "NaN appears when maths meets `undefined` (like `undefined + 1`), often a counter that wasn't started at 0.",
    handbook: "coding-objects",
    practice: ["village-18", "village-11"],
  },
  "default-sort": {
    name: "sort() without a comparator",
    tip: "`sort()` compares as TEXT, so 10 comes before 9. For numbers use `sort((a, b) => a - b)`.",
    handbook: "coding-arrays",
    practice: ["peaks-17", "grounds-14"],
  },
  "infinite-loop": {
    name: "Infinite loops",
    tip: "The code ran forever. Check that your loop's condition eventually becomes false, and that the variable it depends on actually changes.",
    handbook: "coding-loops",
    practice: ["village-7", "peaks-14"],
  },
  logic: {
    name: "Logic slips",
    tip: "The code ran but gave the wrong answer. Re-read the goal, work through a failing example by hand, and check the edge cases.",
    handbook: "leetcode-edge-cases",
    practice: ["village-5", "village-23"],
  },
};

// Remove strings and comments so patterns don't match text inside them.
function stripStringsAndComments(code) {
  return code
    .replace(/\/\*[\s\S]*?\*\//g, " ")
    .replace(/\/\/.*$/gm, " ")
    .replace(/`(?:\\.|[^`\\])*`|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g, '""');
}

// failure: { timedOut, error, actual }
function classify(code, failure = {}) {
  const found = new Set();
  const src = stripStringsAndComments(code || "");
  const error = failure.error || "";
  const actual = failure.actual;

  if (failure.timedOut) found.add("infinite-loop");
  if (/SyntaxError/.test(error)) found.add("syntax");
  if (/Assignment to constant/.test(error)) found.add("const-reassign");
  if (/is not a function|Cannot read propert|is not defined|of undefined|of null/.test(error)) found.add("undefined-value");
  if (actual === "undefined") found.add(/\breturn\b/.test(src) || /=>\s*[^{\s]/.test(src) ? "undefined-value" : "missing-return");
  if (typeof actual === "string" && /\bNaN\b/.test(actual)) found.add("nan");
  if (/[^=!<>]==[^=]|!=[^=]/.test(src)) found.add("loose-equality");
  if (/\b(if|while)\s*\([^)]*[^=!<>]=[^=>][^)]*\)/.test(src)) found.add("assign-in-condition");
  if (/<=\s*[\w.]+\.length\b|\[\s*[\w.]+\.length\s*\]|for\s*\(\s*let\s+\w+\s*=\s*1\s*;/.test(src)) found.add("off-by-one");
  if (/\.sort\(\s*\)/.test(src)) found.add("default-sort");

  if (found.size === 0) found.add("logic");
  return [...found];
}

function describeFailure(failure = {}) {
  if (failure.timedOut) return "Ran for too long (stopped after 3 seconds)";
  if (failure.error) return String(failure.error).slice(0, 300);
  if (failure.actual !== undefined) {
    return `Got ${String(failure.actual).slice(0, 120)}${failure.expected !== undefined ? `, expected ${String(failure.expected).slice(0, 120)}` : ""}`;
  }
  return null;
}

// Save a failed attempt to the journal.
async function log(userId, { source, ref, title, code, failure }) {
  const categories = classify(code, failure);
  await db.run(
    "INSERT INTO mistake_log (user_id, source, ref, title, code, detail, categories) VALUES (?, ?, ?, ?, ?, ?, ?)",
    userId,
    source,
    ref,
    String(title).slice(0, 120),
    String(code).slice(0, 20000),
    describeFailure(failure),
    JSON.stringify(categories)
  );
  return categories;
}

// Everything the Journal page shows.
async function getJournal(userId) {
  const rows = await db.all("SELECT * FROM mistake_log WHERE user_id = ? ORDER BY id DESC", userId);
  const counts = {};
  for (const row of rows) for (const c of JSON.parse(row.categories)) counts[c] = (counts[c] || 0) + 1;
  const ranked = Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .map(([id, count]) => ({ id, count, ...CATEGORIES[id] }));
  const recent = rows.slice(0, 20).map((row) => ({
    ...row,
    categories: JSON.parse(row.categories).map((id) => ({ id, name: CATEGORIES[id].name })),
    excerpt: row.code.split("\n").slice(0, 8).join("\n"),
  }));
  return { total: rows.length, ranked, recent };
}

module.exports = { CATEGORIES, classify, log, getJournal };
