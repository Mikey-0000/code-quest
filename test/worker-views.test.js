// The Cloudflare build precompiles the .ejs templates (scripts/build-worker.js), because Workers
// can't compile templates at runtime. These tests check every page comes out exactly the same
// whether rendered by EJS normally or from the precompiled templates.
require("./helpers"); // must come first: uses a temporary database
const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { createApp } = require("../app");

let normal, precompiled, views;

function listen(app) {
  const server = app.listen(0);
  return new Promise((resolve) => server.once("listening", () => resolve({ server, base: `http://localhost:${server.address().port}` })));
}

before(async () => {
  execFileSync(process.execPath, [path.join(__dirname, "..", "scripts", "build-worker.js")], { stdio: "ignore" });
  views = (await import(pathToFileURL(path.join(__dirname, "..", "dist", "views.mjs")).href)).default;
  process.env.SESSION_SECRET = "same-secret-for-both";
  normal = await listen(createApp());
  precompiled = await listen(createApp({ views }));
});
after(() => {
  normal.server.close();
  precompiled.server.close();
});

// Logged-out pages
test("logged-out pages match", async () => {
  for (const page of ["/login", "/register", "/no-such-page"]) {
    const [a, b] = await Promise.all([fetch(normal.base + page), fetch(precompiled.base + page)]);
    assert.equal(b.status, a.status, page);
    assert.equal(await b.text(), await a.text(), page);
  }
});

// Every logged-in page, with the same session cookie on both apps
test("logged-in pages match", async () => {
  const signup = await fetch(normal.base + "/register", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: "username=viewcheck&password=password123&confirm=password123",
    redirect: "manual",
  });
  const cookie = signup.headers.get("set-cookie").split(";")[0];
  const pages = [
    "/", "/challenge", "/history", "/map", "/map/village", "/map/village/1", "/map/citadel/1", "/inventory",
    "/handbook", "/treasure-map", "/bug-hunt", "/spellbook", "/observatory", "/shrine", "/solutions",
    "/journal", "/solutions/map/village-1", "/sage",
  ];
  for (const page of pages) {
    const [a, b] = await Promise.all([
      fetch(normal.base + page, { headers: { cookie } }),
      fetch(precompiled.base + page, { headers: { cookie } }),
    ]);
    assert.equal(b.status, a.status, page);
    assert.equal(await b.text(), await a.text(), page);
  }
});

test("every template is precompiled", () => {
  for (const name of ["index", "challenge", "partials/top", "partials/bottom", "journal", "solutions", "solution"]) {
    assert.ok(views.has(name), name);
  }
});
