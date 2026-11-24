// Tests for XP, gear unlocks, location rewards and the avatar art.
require("./helpers"); // must come first: uses a temporary database
const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");

process.env.SESSION_SECRET = "test-secret";
const app = require("../server");
const db = require("../db/database");
const P = require("../lib/progress");
const inventory = require("../lib/inventory");
const { iconSvg, avatarSvg } = require("../lib/gearArt");
const { LOCATIONS } = require("../challenges/map");

let n = 0;
function newUser() {
  return Number(db.prepare("INSERT INTO users (username, password_hash) VALUES (?, 'x')").run(`inv${++n}`).lastInsertRowid);
}
function solveMap(userId, locationId, count) {
  const loc = LOCATIONS.find((l) => l.id === locationId);
  for (const q of loc.questions.slice(0, count)) {
    db.prepare("INSERT OR IGNORE INTO map_progress (user_id, question_id) VALUES (?, ?)").run(userId, q.id);
  }
}
function giveRupees(userId, amount) {
  db.prepare("INSERT INTO temple_clears (user_id, week_start, temple, rupees) VALUES (?, ?, 'ember', ?)").run(userId, `2020-01-${String(++n).padStart(2, "0")}`, amount);
}

test("XP = rupees + 10 per map question", async () => {
  const u = newUser();
  assert.equal(await P.totalXp(u), 0);
  solveMap(u, "village", 3);
  assert.equal(await P.totalXp(u), 30);
  assert.equal(await P.totalRupees(u), 0, "map practice gives no rupees");
});

test("a new adventurer has a wooden sword and a tunic, nothing else", async () => {
  const inv = await inventory.getInventory(newUser());
  assert.deepEqual(inv.equipped, { weapon: "wooden-sword", shield: null, armour: "travel-tunic", boots: null, cloak: null, helm: null });
  assert.ok(inv.treasures.every((t) => !t.unlocked));
});

test("levels unlock better gear and the best is equipped", async () => {
  const u = newUser();
  solveMap(u, "grounds", 15); // 150 XP = Lv 4
  const inv = await inventory.getInventory(u);
  assert.equal(inv.level.level, 4);
  assert.equal(inv.equipped.weapon, "iron-sword"); // Lv 3
  assert.equal(inv.equipped.shield, "plank-shield"); // Lv 2
  assert.equal(inv.equipped.armour, "leather-jerkin"); // Lv 4
});

test("completing a location gives its gear and treasure", async () => {
  const u = newUser();
  solveMap(u, "peaks", 24);
  let inv = await inventory.getInventory(u);
  assert.equal(inv.equipped.cloak, null);
  const before = await inventory.unlockedIds(u);
  solveMap(u, "peaks", 25);
  inv = await inventory.getInventory(u);
  assert.equal(inv.equipped.cloak, "starlit-cloak");
  assert.ok(inv.treasures.find((t) => t.id === "astrolabe").unlocked);
  const fresh = (await inventory.newUnlocks(before, u)).map((x) => x.id);
  assert.ok(fresh.includes("starlit-cloak") && fresh.includes("astrolabe"), JSON.stringify(fresh));
});

test("clearing a temple unlocks the Sigil-ward Shield", async () => {
  const u = newUser();
  giveRupees(u, 50);
  assert.equal((await inventory.getInventory(u)).equipped.shield, "sigil-ward");
});

test("every item and treasure has artwork, and locked items are silhouettes", () => {
  for (const item of [...inventory.GEAR, ...inventory.TREASURES]) {
    assert.match(iconSvg(item.id), /^<svg[\s\S]+<\/svg>$/, item.id);
    assert.match(iconSvg(item.id, { locked: true }), /#4a4652/, item.id);
  }
  assert.equal(iconSvg("nothing"), "");
});

test("the avatar changes with gear", () => {
  const plain = avatarSvg({ weapon: "wooden-sword", armour: "travel-tunic" });
  const geared = avatarSvg({ weapon: "champions-blade", shield: "sigil-ward", armour: "gilded-plate", boots: "swiftstep-boots", cloak: "starlit-cloak", helm: "architects-helm" });
  assert.ok(!plain.includes("#24305e") && geared.includes("#24305e"), "cloak");
  assert.ok(!plain.includes("#2f9e8a") && geared.includes("#2f9e8a"), "boots");
  assert.ok(!plain.includes("#8f86b8") && geared.includes("#8f86b8"), "helm");
  assert.ok(geared.includes("#fff0b0"), "champion's blade");
});

// ---------- Through the website ----------
let server, base, cookie;
before(async () => {
  server = app.listen(0);
  await new Promise((r) => server.once("listening", r));
  base = `http://localhost:${server.address().port}`;
  const r = await fetch(base + "/register", { method: "POST", redirect: "manual",
    headers: { "content-type": "application/x-www-form-urlencoded" }, body: "username=Gearhead&password=password1&confirm=password1" });
  cookie = r.headers.get("set-cookie").split(";")[0];
});
after(() => server.close());

test("inventory page shows the avatar and gear", async () => {
  const r = await fetch(base + "/inventory", { headers: { cookie } });
  const html = await r.text();
  assert.equal(r.status, 200);
  assert.match(html, /class="avatar avatar-big"/);
  assert.match(html, /Wooden Sword/);
  assert.match(html, /Complete Syntax Village/);
});

test("solving the last question of a location reports XP, gear and treasure", async () => {
  const u = db.prepare("SELECT id FROM users WHERE username = 'Gearhead'").get().id;
  solveMap(u, "village", 24);
  const last = LOCATIONS[0].questions[24];
  const r = await fetch(base + "/api/map/solve", {
    method: "POST", headers: { cookie, "content-type": "application/json" },
    body: JSON.stringify({ questionId: last.id, code: "x", testsPassed: last.tests.length }),
  });
  const json = await r.json();
  assert.equal(json.xpGained, 10);
  assert.equal(json.locationComplete, true);
  const ids = json.newGear.map((g) => g.id);
  assert.ok(ids.includes("swiftstep-boots") && ids.includes("scribes-quill"), JSON.stringify(ids));
  assert.ok(json.newGear.every((g) => g.svg.startsWith("<svg")));
  assert.match(json.avatar, /#2f9e8a/, "avatar now wears the boots");
  assert.equal(json.level.level, 5, "25 questions x 10 XP = 250 XP = Lv 5");
  assert.equal(json.leveledUp, true, "240 XP (Lv 4) -> 250 XP (Lv 5)");
});
