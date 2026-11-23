// Checks every challenge in challenges/bank.js is well formed.
// (It doesn't contain solutions, so it can't spoil any puzzles!)
const { test } = require("node:test");
const assert = require("node:assert/strict");
const bank = require("../challenges/bank");

test("there are challenges of every difficulty", () => {
  for (const level of ["easy", "medium", "hard"]) {
    assert.ok(bank.some((c) => c.difficulty === level), `no ${level} challenges`);
  }
});

test("slugs are unique", () => {
  const slugs = bank.map((c) => c.slug);
  assert.equal(new Set(slugs).size, slugs.length);
});

for (const c of bank) {
  test(`challenge "${c.slug}" is well formed`, () => {
    for (const field of ["slug", "title", "difficulty", "fn", "params", "description", "tests"]) {
      assert.ok(c[field] !== undefined && c[field] !== "", `missing ${field}`);
    }
    assert.match(c.slug, /^[a-z0-9-]+$/, "slug should be lower-case words joined by dashes");
    assert.match(c.fn, /^[A-Za-z_$][\w$]*$/, "fn must be a valid function name");
    assert.ok(["easy", "medium", "hard"].includes(c.difficulty));
    assert.ok(c.tests.length >= 4, "needs at least 4 tests (2 examples + hidden ones)");
    for (const [i, t] of c.tests.entries()) {
      assert.ok(Array.isArray(t.args), `test ${i}: args must be an array`);
      assert.equal(t.args.length, c.params.length, `test ${i}: wrong number of args`);
      assert.ok("expected" in t, `test ${i}: missing expected`);
      // Values must survive the trip through JSON (the database stores them as JSON).
      assert.deepEqual(JSON.parse(JSON.stringify(t)), t, `test ${i}: not JSON-safe`);
    }
  });
}
