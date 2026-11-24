// Settings for running on a hosting service: closed registration, health check, HTTPS cookies.
require("./helpers"); // must come first: uses a temporary database
const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");

process.env.SESSION_SECRET = "test-secret";
process.env.ALLOW_REGISTRATION = "false";
process.env.NODE_ENV = "production";
const app = require("../server");

let server;
let base;
before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  base = `http://localhost:${server.address().port}`;
});
after(() => server.close());

test("health check answers ok", async () => {
  const r = await fetch(base + "/healthz");
  assert.equal(r.status, 200);
  assert.equal(await r.text(), "ok");
});

test("registration can be closed", async () => {
  const page = await fetch(base + "/register");
  assert.equal(page.status, 403);
  assert.match(await page.text(), /The Gate Is Closed/);

  const post = await fetch(base + "/register", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: "username=intruder&password=password1&confirm=password1",
    redirect: "manual",
  });
  assert.equal(post.status, 403);

  const login = await (await fetch(base + "/login")).text();
  assert.ok(!login.includes('href="/register"'), "no Register links while closed");
});

test("production login cookies are HTTPS-only", async () => {
  // Make an account directly in the (temporary) database, then log in.
  // An old-style bcrypt hash, like accounts made before the switch to PBKDF2: it must still work.
  const bcrypt = require("bcryptjs");
  const db = require("../db/database");
  db.prepare("INSERT INTO users (username, password_hash) VALUES ('owner', ?)").run(bcrypt.hashSync("password1", 4));
  const r = await fetch(base + "/login", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded", "x-forwarded-proto": "https" },
    body: "username=owner&password=password1",
    redirect: "manual",
  });
  assert.equal(r.status, 302);
  assert.match(r.headers.get("set-cookie"), /;\s*Secure/i);
});
