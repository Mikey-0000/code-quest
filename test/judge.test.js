// Tests for public/js/judge.js, the code that runs your answer against the tests.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { runTests, sameValue, showValue } = require("../public/js/judge");

const tests = [
  { args: [2, 3], expected: 5 },
  { args: [-1, 1], expected: 0 },
];

test("a correct answer passes every test", () => {
  const out = runTests("function add(a, b) { return a + b; }", "add", tests);
  assert.ok(out.results.every((r) => r.passed));
});

test("a wrong answer shows what it returned", () => {
  const out = runTests("function add(a, b) { return a * b; }", "add", tests);
  assert.equal(out.results[0].passed, false);
  assert.equal(out.results[0].actual, "6");
  assert.equal(out.results[0].expected, "5");
});

test("syntax errors are explained with a hint", () => {
  const out = runTests("function add(a, b) { return a + ; }", "add", tests);
  assert.match(out.setupError, /SyntaxError/);
  assert.match(out.setupError, /Hint/);
});

test("a renamed function is reported", () => {
  const out = runTests("function plus(a, b) { return a + b; }", "add", tests);
  assert.match(out.setupError, /Couldn't find a function called add/);
});

test("errors thrown by the code are caught per test", () => {
  const out = runTests("function add(a, b) { if (a < 0) throw new RangeError('no'); return a + b; }", "add", tests);
  assert.equal(out.results[0].passed, true);
  assert.equal(out.results[1].passed, false);
  assert.match(out.results[1].error, /RangeError: no/);
});

test("console.log output is captured per test", () => {
  const out = runTests("function add(a, b) { console.log('adding', a, [b]); return a + b; }", "add", tests);
  assert.deepEqual(out.results[0].logs, ["adding 2 [3]"]);
  assert.deepEqual(out.results[1].logs, ["adding -1 [1]"]);
});

test("changing the inputs can't affect other tests", () => {
  const shared = [{ args: [[1, 2]], expected: 2 }, { args: [[1, 2]], expected: 2 }];
  const out = runTests("function f(list) { const n = list.length; list.push(99); return n; }", "f", shared);
  assert.ok(out.results.every((r) => r.passed));
});

test("sameValue: arrays in order, object keys in any order", () => {
  assert.ok(sameValue([1, [2, 3]], [1, [2, 3]]));
  assert.ok(!sameValue([1, 2], [2, 1]));
  assert.ok(sameValue({ a: 1, b: 2 }, { b: 2, a: 1 }));
  assert.ok(!sameValue({ a: 1 }, { a: 1, b: undefined }));
  assert.ok(!sameValue([], {}));
  assert.ok(!sameValue(1, "1"));
  assert.ok(!sameValue(null, undefined));
  assert.ok(sameValue(NaN, NaN));
});

test("showValue makes readable text", () => {
  assert.equal(showValue("hi"), '"hi"');
  assert.equal(showValue(undefined), "undefined");
  assert.equal(showValue([1, undefined]), "[1,undefined]");
  assert.equal(showValue(NaN), "NaN");
  const loop = {};
  loop.self = loop;
  assert.equal(typeof showValue(loop), "string");
});
