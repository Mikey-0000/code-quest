// Tests for the Handbook, the Treasure Map and Bug Hunt rewards.
require("./helpers"); // must come first: uses a temporary database
const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");

process.env.SESSION_SECRET = "test-secret";
const app = require("../server");
const db = require("../db/database");
const handbook = require("../content/handbook");
const roadmap = require("../content/roadmap");
const P = require("../lib/progress");
const { LOCATIONS } = require("../challenges/map");

const questionIds = new Set(LOCATIONS.flatMap((l) => l.questions.map((q) => q.id)));
const sectionIds = new Set(handbook.flatMap((c) => c.sections.map((s) => `${c.id}-${s.id}`)));

test("handbook: three chapters, every practice link is a real question", () => {
  assert.deepEqual(handbook.map((c) => c.id), ["coding", "maths", "leetcode"]);
  for (const c of handbook) {
    assert.ok(c.sections.length >= 8, `${c.id} needs plenty of sections`);
    for (const s of c.sections) {
      assert.ok(s.title && s.body.length, `${c.id}-${s.id}`);
      for (const id of s.practice || []) assert.ok(questionIds.has(id), `${c.id}-${s.id} links to missing ${id}`);
    }
  }
});

test("treasure map: every X links to real questions and handbook sections", () => {
  const ids = new Set();
  for (const m of roadmap) {
    assert.ok(!ids.has(m.id), `duplicate ${m.id}`);
    ids.add(m.id);
    assert.ok(m.x > 0 && m.x < 1000 && m.y > 0 && m.y < 640, `${m.id} is on the map`);
    assert.ok(m.practice.length >= 2, `${m.id} needs practice`);
    for (const id of m.practice) assert.ok(questionIds.has(id), `${m.id} links to missing ${id}`);
    if (m.handbook) assert.ok(sectionIds.has(m.handbook), `${m.id} links to missing handbook section ${m.handbook}`);
  }
});

// ---------- Through the website ----------
let server, base, cookie;
before(async () => {
  server = app.listen(0);
  await new Promise((r) => server.once("listening", r));
  base = `http://localhost:${server.address().port}`;
  const r = await fetch(base + "/register", { method: "POST", redirect: "manual",
    headers: { "content-type": "application/x-www-form-urlencoded" }, body: "username=Librarian&password=password1&confirm=password1" });
  cookie = r.headers.get("set-cookie").split(";")[0];
});
after(() => server.close());

const page = async (path) => {
  const r = await fetch(base + path, { headers: { cookie } });
  return { status: r.status, html: await r.text() };
};
const finish = (body) =>
  fetch(base + "/api/bughunt/finish", { method: "POST", headers: { cookie, "content-type": "application/json" }, body: JSON.stringify(body) })
    .then(async (r) => ({ status: r.status, json: await r.json() }));

test("the three pages load", async () => {
  const hb = await page("/handbook");
  assert.equal(hb.status, 200);
  assert.match(hb.html, /class="bottle"/);
  assert.match(hb.html, /<code>===<\/code>/, "backticks become code");
  assert.ok(!hb.html.includes("`"), "no raw backticks left in the page text");

  const tm = await page("/treasure-map");
  assert.equal(tm.status, 200);
  assert.equal((tm.html.match(/class="x-mark/g) || []).length, roadmap.length);
  assert.match(tm.html, /Here be bugs/);

  const bh = await page("/bug-hunt");
  assert.equal(bh.status, 200);
  assert.match(bh.html, /Start the hunt/);
});

test("solving practice questions claims treasures on the map", async () => {
  const u = db.prepare("SELECT id FROM users WHERE username = 'Librarian'").get().id;
  for (const id of roadmap[0].practice) db.prepare("INSERT INTO map_progress (user_id, question_id) VALUES (?, ?)").run(u, id);
  const tm = await page("/treasure-map");
  assert.match(tm.html, new RegExp(`class="x-mark found"`));
  assert.match(tm.html, /Treasures claimed<\/span><strong>1 \//);
});

test("Bug Hunt: XP per bug, daily cap, trophies, and impossible scores refused", async () => {
  const u = db.prepare("SELECT id FROM users WHERE username = 'Librarian'").get().id;
  const xpBefore = await P.totalXp(u);

  let r = await finish({ score: 200, squashed: 10 });
  assert.equal(r.status, 200);
  assert.equal(r.json.xpAwarded, 20);
  assert.ok(r.json.newAchievements.some((a) => a.id === "bug-slayer"));
  assert.equal(await P.totalXp(u), xpBefore + 20);

  r = await finish({ score: 100, squashed: 10 });
  assert.equal(r.json.xpAwarded, 10, "only 10 XP left under the 30 XP daily cap");
  assert.equal(r.json.capped, true);

  r = await finish({ score: 50, squashed: 5 });
  assert.equal(r.json.xpAwarded, 0, "cap reached for today");

  for (const bad of [{ score: 9999, squashed: 1 }, { score: 10, squashed: 99 }, { score: -1, squashed: 0 }, { score: "a", squashed: 1 }]) {
    assert.equal((await finish(bad)).status, 400, JSON.stringify(bad));
  }
});
