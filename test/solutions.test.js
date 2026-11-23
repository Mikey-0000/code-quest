// Every model solution must pass ALL of its question's tests, and every question must have
// exactly 3 hints, an explanation and a Big-O.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { runTests } = require("../public/js/judge");
const bank = require("../challenges/bank");
const { LOCATIONS } = require("../challenges/map");
const solutions = require("../challenges/solutions");

function checkSolution(name, entry, fn, tests) {
  assert.ok(entry, `${name} has no solution entry`);
  assert.equal(entry.hints.length, 3, `${name} needs 3 hints`);
  assert.ok(entry.explanation && entry.complexity, `${name} needs an explanation and complexity`);
  const out = runTests(entry.solution, fn, tests);
  assert.equal(out.setupError, undefined, `${name}: ${out.setupError}`);
  const failed = out.results.filter((r) => !r.passed).map((r) => `#${r.index} got ${r.actual || r.error}, expected ${r.expected}`);
  assert.deepEqual(failed, [], `${name} fails: ${failed.join("; ")}`);
}

for (const c of bank) {
  test(`daily "${c.slug}": model solution passes every test`, () => checkSolution(c.slug, solutions.forDaily(c.slug), c.fn, c.tests));
}

for (const l of LOCATIONS.filter((l) => l.kind === "code")) {
  test(`${l.name}: all 25 model solutions pass every test`, () => {
    for (const q of l.questions) checkSolution(q.id, solutions.forMap(q.id), q.fn, q.tests);
  });
}

test("no stray entries for questions that don't exist", () => {
  const slugs = new Set(bank.map((c) => c.slug));
  for (const key of Object.keys(solutions.bank)) assert.ok(slugs.has(key), key);
  const ids = new Set(LOCATIONS.flatMap((l) => l.questions.map((q) => q.id)));
  for (const key of Object.keys(solutions.map)) assert.ok(ids.has(key), key);
});
