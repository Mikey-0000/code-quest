// End-to-end tests: starts the real app on a random port with a temporary database
// and talks to it over HTTP, like a browser would.
const { today, daysAgo } = require("./helpers"); // must come first: uses a temporary database
const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");

process.env.SESSION_SECRET = "test-secret";
const app = require("../server");
const db = require("../db/database");

let server;
let base;
before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  base = `http://localhost:${server.address().port}`;
});
after(() => server.close());

// ---------- helpers ----------
async function request(method, path, { cookie, form, json } = {}) {
  const headers = {};
  if (cookie) headers.cookie = cookie;
  let body;
  if (form) {
    headers["content-type"] = "application/x-www-form-urlencoded";
    body = new URLSearchParams(form).toString();
  }
  if (json) {
    headers["content-type"] = "application/json";
    body = JSON.stringify(json);
  }
  const res = await fetch(base + path, { method, headers, body, redirect: "manual" });
  const text = await res.text();
  return { status: res.status, headers: res.headers, location: res.headers.get("location"), text };
}
async function register(username) {
  const r = await request("POST", "/register", { form: { username, password: "password1", confirm: "password1" } });
  assert.equal(r.status, 302, "registration should redirect");
  return r.headers.get("set-cookie").split(";")[0];
}
function pageData(html) {
  return JSON.parse(html.match(/<script id="challenge-data" type="application\/json">(.*?)<\/script>/s)[1]);
}

// ---------- tests ----------
test("pages need a login", async () => {
  for (const path of ["/", "/challenge", "/history"]) {
    const r = await request("GET", path);
    assert.equal(r.status, 302);
    assert.equal(r.location, "/login");
  }
});

test("register, log out, log in", async () => {
  const cookie = await register("Tester");
  assert.equal((await request("GET", "/", { cookie })).status, 200);

  await request("POST", "/logout", { cookie });
  assert.equal((await request("GET", "/", { cookie })).status, 302);

  const wrong = await request("POST", "/login", { form: { username: "tester", password: "nope-nope" } });
  assert.equal(wrong.status, 401);
  const ok = await request("POST", "/login", { form: { username: "TESTER", password: "password1" } });
  assert.equal(ok.status, 302);
});

test("registration rules", async () => {
  const bad = [
    { username: "ab", password: "password1", confirm: "password1" },
    { username: "goodname", password: "short", confirm: "short" },
    { username: "goodname", password: "password1", confirm: "password2" },
    { username: "<b>x</b>", password: "password1", confirm: "password1" },
  ];
  for (const form of bad) assert.equal((await request("POST", "/register", { form })).status, 400);
  await register("Unique1");
  assert.equal((await request("POST", "/register", { form: { username: "unique1", password: "password1", confirm: "password1" } })).status, 400);
});

test("too many wrong passwords seal the gate", async () => {
  await register("Locksmith");
  let r;
  for (let i = 0; i < 10; i++) r = await request("POST", "/login", { form: { username: "Locksmith", password: "wrong-" + i } });
  assert.equal(r.status, 401);
  r = await request("POST", "/login", { form: { username: "Locksmith", password: "password1" } });
  assert.equal(r.status, 429, "even the right password waits during the lockout");
  assert.match(r.text, /sealed for 15 minutes/);
});

test("submitting: hearts, rupees and validation", async () => {
  const cookie = await register("Scorer");
  const data = pageData((await request("GET", "/challenge", { cookie })).text);
  const total = data.tests.length;
  const fail = { date: data.date, code: "x", passed: false, testsPassed: 1 };

  let r = await request("POST", "/api/attempts", { cookie, json: fail });
  assert.equal(JSON.parse(r.text).heartsLeft, 2);

  // Bad requests are refused and cost nothing
  assert.equal((await request("POST", "/api/attempts", { cookie, json: { ...fail, date: "2000-01-01" } })).status, 409);
  assert.equal((await request("POST", "/api/attempts", { cookie, json: { ...fail, passed: true } })).status, 400);
  assert.equal((await request("POST", "/api/attempts", { cookie, json: { ...fail, testsPassed: total + 1 } })).status, 400);
  assert.equal((await request("POST", "/api/attempts", { json: fail })).status, 401);

  r = await request("POST", "/api/attempts", { cookie, json: { date: data.date, code: "ok", passed: true, testsPassed: total } });
  const win = JSON.parse(r.text);
  assert.equal(win.solved, true);
  assert.equal(win.rupeesGained, data.rules.baseReward + 2 * data.rules.heartBonus);

  const home = (await request("GET", "/", { cookie })).text;
  assert.match(home, /Complete!/);
});

test("history pages", async () => {
  const cookie = await register("Historian");
  const data = pageData((await request("GET", "/challenge", { cookie })).text);
  await request("POST", "/api/attempts", { cookie, json: { date: data.date, code: "<script>x</script>", passed: false, testsPassed: 0 } });

  const log = await request("GET", "/history", { cookie });
  assert.equal(log.status, 200);
  assert.match(log.text, /class="history-row/);

  const day = await request("GET", "/history/" + today(), { cookie });
  assert.equal(day.status, 200);
  assert.ok(day.text.includes("&lt;script&gt;x&lt;/script&gt;"), "submitted code must be escaped");

  for (const bad of ["2099-01-01", "nonsense", daysAgo(400)]) {
    assert.equal((await request("GET", "/history/" + bad, { cookie })).status, 404);
  }
  assert.equal((await request("GET", "/practice/" + today(), { cookie })).location, "/challenge");
  assert.equal((await request("GET", "/practice/2099-01-01", { cookie })).status, 404);

  // Another player can't see these attempts
  const other = await register("Stranger");
  const theirs = await request("GET", "/history/" + today(), { cookie: other });
  assert.ok(!theirs.text.includes("&lt;script&gt;x"));
});

test("security headers are set", async () => {
  const page = await request("GET", "/login");
  assert.match(page.headers.get("content-security-policy"), /script-src 'self'(;|$)/);
  assert.equal(page.headers.get("x-content-type-options"), "nosniff");
  assert.equal(page.headers.get("x-frame-options"), "DENY");
  assert.equal(page.headers.get("x-powered-by"), null);

  const worker = await request("GET", "/js/runner-worker.js");
  assert.match(worker.headers.get("content-security-policy"), /'unsafe-eval'/, "only the worker may turn code into functions");
});

test("unknown pages get the 404 page", async () => {
  const r = await request("GET", "/no-such-place");
  assert.equal(r.status, 404);
  assert.match(r.text, /Lost in the Woods/);
});

test("the test database is not the real one", () => {
  assert.ok(!process.env.QUEST_DB.endsWith("quest.sqlite"));
  assert.ok(db.prepare("SELECT COUNT(*) AS n FROM users").get().n > 0);
});
