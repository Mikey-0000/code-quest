// World Map tests: question content, progress, and that it never touches the daily quest.
require("./helpers"); // must come first: uses a temporary database
const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");

process.env.SESSION_SECRET = "test-secret";
const app = require("../server");
const db = require("../db/database");
const { LOCATIONS } = require("../challenges/map");

// ---------- Content ----------
test("four locations with 25 questions each", () => {
  assert.equal(LOCATIONS.length, 4);
  for (const l of LOCATIONS) assert.equal(l.questions.length, 25, l.id);
});

for (const l of LOCATIONS) {
  test(`${l.name}: questions are well formed`, () => {
    const fns = new Set();
    for (const q of l.questions) {
      assert.ok(q.title && q.id === `${l.id}-${q.number}`);
      if (l.kind === "quiz") {
        assert.ok(q.question, `${q.id} question`);
        assert.equal(q.options.length, 4, `${q.id} needs 4 options`);
        assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < 4, `${q.id} answer`);
        assert.ok(q.explanation, `${q.id} explanation`);
      } else {
        assert.match(q.fn, /^[A-Za-z_$][\w$]*$/);
        assert.ok(!fns.has(q.fn), `${q.fn} used twice`);
        fns.add(q.fn);
        assert.ok(q.description);
        assert.ok(q.tests.length >= 4, `${q.id} needs 4+ tests`);
        for (const t of q.tests) {
          assert.equal(t.args.length, q.params.length, `${q.id} arg count`);
          assert.deepEqual(JSON.parse(JSON.stringify(t)), t, `${q.id} JSON-safe`);
        }
      }
    }
  });
}

// ---------- Server ----------
let server, base, cookie;
before(async () => {
  server = app.listen(0);
  await new Promise((r) => server.once("listening", r));
  base = `http://localhost:${server.address().port}`;
  const r = await fetch(base + "/register", {
    method: "POST", redirect: "manual",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: "username=Explorer&password=password1&confirm=password1",
  });
  cookie = r.headers.get("set-cookie").split(";")[0];
});
after(() => server.close());

const get = async (path, c = cookie) => {
  const r = await fetch(base + path, { headers: { cookie: c }, redirect: "manual" });
  return { status: r.status, text: await r.text(), location: r.headers.get("location") };
};
const post = async (path, json, c = cookie) => {
  const r = await fetch(base + path, { method: "POST", headers: { cookie: c, "content-type": "application/json" }, body: JSON.stringify(json) });
  return { status: r.status, json: await r.json() };
};

test("map pages load and need a login", async () => {
  assert.equal((await get("/map", "")).location, "/login");
  const map = await get("/map");
  assert.equal(map.status, 200);
  for (const l of LOCATIONS) assert.ok(map.text.includes(`href="/map/${l.id}"`));
  assert.equal((await get("/map/village")).status, 200);
  assert.equal((await get("/map/village/1")).status, 200);
  assert.equal((await get("/map/citadel/25")).status, 200);
  for (const bad of ["/map/nowhere", "/map/village/0", "/map/village/26", "/map/village/abc"]) {
    assert.equal((await get(bad)).status, 404, bad);
  }
});

test("quiz answers are never sent to the browser", async () => {
  const page = await get("/map/citadel/1");
  assert.ok(!page.text.includes('"answer"'));
  assert.ok(!page.text.includes(LOCATIONS[2].questions[0].explanation));
});

test("a wrong quiz answer saves nothing; a right one moves the progress bar", async () => {
  const q = LOCATIONS.find((l) => l.id === "citadel").questions[0];
  const wrong = await post("/api/map/answer", { questionId: q.id, choice: (q.answer + 1) % 4 });
  assert.equal(wrong.json.correct, false);
  assert.equal(wrong.json.explanation, undefined);

  const right = await post("/api/map/answer", { questionId: q.id, choice: q.answer });
  assert.equal(right.json.correct, true);
  assert.equal(right.json.newlySolved, true);
  assert.deepEqual(right.json.location, { id: "citadel", solved: 1, total: 25, percent: 4 });
  assert.equal(right.json.overall.solved, 1);

  const again = await post("/api/map/answer", { questionId: q.id, choice: q.answer });
  assert.equal(again.json.newlySolved, false, "answering again doesn't count twice");
  assert.equal(again.json.location.solved, 1);
});

test("code questions need every test to pass", async () => {
  const q = LOCATIONS[0].questions[0];
  assert.equal((await post("/api/map/solve", { questionId: q.id, code: "x", testsPassed: 1 })).status, 400);
  const ok = await post("/api/map/solve", { questionId: q.id, code: "function greet(n) { return `Hello, ${n}!`; }", testsPassed: q.tests.length });
  assert.equal(ok.json.newlySolved, true);
  assert.equal(ok.json.location.solved, 1);
  // The saved solution comes back when you revisit
  assert.ok((await get(`/map/village/1`)).text.includes("Hello, ${n}!"));
});

test("bad requests are refused", async () => {
  assert.equal((await post("/api/map/solve", { questionId: "village-99", code: "", testsPassed: 4 })).status, 404);
  assert.equal((await post("/api/map/solve", { questionId: "citadel-1", code: "", testsPassed: 4 })).status, 404, "quiz via solve");
  assert.equal((await post("/api/map/answer", { questionId: "village-1", choice: 0 })).status, 404, "code via answer");
  assert.equal((await post("/api/map/answer", { questionId: "citadel-2", choice: 7 })).status, 400);
  assert.equal((await post("/api/map/answer", { questionId: "citadel-2", choice: 0 }, "")).status, 401);
});

test("the map never touches the daily quest", () => {
  const u = db.prepare("SELECT id FROM users WHERE username = 'Explorer'").get().id;
  assert.equal(db.prepare("SELECT COUNT(*) AS n FROM attempts WHERE user_id = ?").get(u).n, 0);
  assert.equal(db.prepare("SELECT COUNT(*) AS n FROM map_progress WHERE user_id = ?").get(u).n, 2);
});
