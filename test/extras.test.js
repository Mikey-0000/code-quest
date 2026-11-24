// Tests for the Observatory algorithms, the Spellbook runner and the Daily Shrine.
require("./helpers"); // must come first: uses a temporary database
const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");

process.env.SESSION_SECRET = "test-secret";
const app = require("../server");
const Algorithms = require("../public/js/algorithms");
const { runScript } = require("../public/js/judge");
const shrine = require("../lib/shrine");
const spells = require("../content/spells");
const P = require("../lib/progress");
const db = require("../db/database");

const lastFrame = (gen) => { let last; for (const f of gen) last = f; return last; };

// ---------- Observatory ----------
test("bubble sort frames end sorted, and count comparisons and swaps", () => {
  const input = [5, 1, 4, 2, 8];
  const frames = [...Algorithms.bubbleSort(input)];
  const end = frames[frames.length - 1];
  assert.deepEqual(end.array, [1, 2, 4, 5, 8]);
  assert.equal(end.done, true);
  assert.equal(end.swaps, 4);
  assert.deepEqual(input, [5, 1, 4, 2, 8], "doesn't change the original");
  assert.equal(lastFrame(Algorithms.bubbleSort([1, 2, 3])).swaps, 0, "already sorted: no swaps");
});

test("binary search finds values in about log2(n) steps, and reports misses", () => {
  const sorted = Array.from({ length: 1024 }, (_, i) => i * 2);
  const hit = lastFrame(Algorithms.binarySearch(sorted, 1000));
  assert.equal(sorted[hit.found], 1000);
  assert.ok(hit.steps <= 11);
  const miss = lastFrame(Algorithms.binarySearch(sorted, 7));
  assert.equal(miss.found, -1);
});

test("BFS finds a shortest path around walls, or reports none", () => {
  const open = Array.from({ length: 5 }, () => Array(5).fill(false));
  const straight = lastFrame(Algorithms.bfs(open, [0, 0], [4, 4]));
  assert.equal(straight.path.length - 1, 8, "Manhattan distance on an open grid");

  const walled = open.map((row) => [...row]);
  for (let r = 0; r < 4; r++) walled[r][2] = true; // a wall with a gap at the bottom
  const around = lastFrame(Algorithms.bfs(walled, [0, 0], [0, 4]));
  assert.equal(around.path.length - 1, 12, "has to go down and round");

  const blocked = open.map((row) => [...row]);
  for (let r = 0; r < 5; r++) blocked[r][2] = true;
  assert.equal(lastFrame(Algorithms.bfs(blocked, [0, 0], [0, 4])).path, null);
});

// ---------- Spellbook ----------
test("runScript captures output, return values and errors", () => {
  const ok = runScript('console.log("hi", [1, 2]); return 6 * 7;');
  assert.deepEqual(ok.logs, ["hi [1,2]"]);
  assert.equal(ok.result, "42");
  const bad = runScript("const x = ;");
  assert.match(bad.error, /SyntaxError/);
  const thrown = runScript('console.log("before"); null.boom;');
  assert.deepEqual(thrown.logs, ["before"]);
  assert.match(thrown.error, /TypeError/);
});

test("every example spell runs without errors", () => {
  for (const spell of spells) {
    const out = runScript(spell.code);
    assert.equal(out.error, undefined, `${spell.name}: ${out.error}`);
    assert.ok(out.logs.length > 0, `${spell.name} prints something`);
  }
});

// ---------- Daily Shrine ----------
test("wheel has matching slices, and the SVG draws them all", () => {
  assert.equal(shrine.SEGMENTS.length, 8);
  assert.equal((shrine.wheelSvg().match(/<path d="M150 150/g) || []).length, 8);
  assert.ok(shrine.FORTUNES.length >= 15);
});

let server, base, cookie;
before(async () => {
  server = app.listen(0);
  await new Promise((r) => server.once("listening", r));
  base = `http://localhost:${server.address().port}`;
  const r = await fetch(base + "/register", { method: "POST", redirect: "manual",
    headers: { "content-type": "application/x-www-form-urlencoded" }, body: "username=Spinner&password=password1&confirm=password1" });
  cookie = r.headers.get("set-cookie").split(";")[0];
});
after(() => server.close());

test("the shrine spins once a day and adds XP", async () => {
  const u = db.prepare("SELECT id FROM users WHERE username = 'Spinner'").get().id;
  const before = await P.totalXp(u);
  const spin = (c = cookie) => fetch(base + "/api/shrine/spin", { method: "POST", headers: { cookie: c } }).then(async (r) => ({ status: r.status, json: await r.json() }));

  const first = await spin();
  assert.equal(first.status, 200);
  assert.equal(first.json.spin.xp, shrine.SEGMENTS[first.json.spin.segment].xp);
  assert.ok(shrine.FORTUNES.includes(first.json.spin.fortune));
  assert.equal(await P.totalXp(u), before + first.json.spin.xp);

  const second = await spin();
  assert.equal(second.status, 409, "only once a day");
  assert.equal(second.json.spin.segment, first.json.spin.segment);
  assert.equal(await P.totalXp(u), before + first.json.spin.xp, "no extra XP");
  assert.equal((await spin("")).status, 401);
});

test("the new pages load", async () => {
  for (const [path, text] of [["/spellbook", "Cast"], ["/observatory", "Bubble sort"], ["/shrine", "Come back tomorrow"]]) {
    const r = await fetch(base + path, { headers: { cookie } });
    assert.equal(r.status, 200, path);
    assert.ok((await r.text()).includes(text), `${path} shows "${text}"`);
  }
});
