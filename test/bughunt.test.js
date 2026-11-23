// Every Bug Hunt puzzle must be fair: the code as shown fails its test, and fixing the
// marked line (and only that line) makes it pass.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { runTests } = require("../public/js/judge");
const puzzles = require("../content/bughunt");

test("there are at least 25 puzzles with unique function names", () => {
  assert.ok(puzzles.length >= 25);
  assert.equal(new Set(puzzles.map((p) => p.fn)).size, puzzles.length);
});

puzzles.forEach((p, i) => {
  test(`puzzle ${i + 1} (${p.fn}): buggy fails, fixed passes`, () => {
    assert.ok(p.goal && p.why, "needs a goal and an explanation");
    assert.ok(Number.isInteger(p.bug) && p.bug > 0 && p.bug < p.lines.length - 1, "bug must be an inner line");
    assert.notEqual(p.lines[p.bug], p.fix, "fix must differ from the bug");

    const buggy = runTests(p.lines.join("\n"), p.fn, [p.test]);
    const buggyPassed = !buggy.setupError && buggy.results[0].passed;
    assert.equal(buggyPassed, false, "the buggy code should fail the test");

    const fixedLines = [...p.lines];
    fixedLines[p.bug] = p.fix;
    const fixed = runTests(fixedLines.join("\n"), p.fn, [p.test]);
    assert.equal(fixed.setupError, undefined, fixed.setupError);
    assert.equal(fixed.results[0].passed, true, `fixed code returned ${fixed.results[0].actual}`);
  });
});
