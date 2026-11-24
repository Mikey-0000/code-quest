// Tests for hero levels and trophies.
const { today, daysAgo } = require("./helpers"); // must come first: uses a temporary database
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { levelInfo, rupeesForLevel } = require("../lib/levels");
const { ACHIEVEMENTS, evaluate, newlyUnlocked } = require("../lib/achievements");

test("level thresholds grow by 25 each level", () => {
  assert.deepEqual([1, 2, 3, 4, 5, 10].map(rupeesForLevel), [0, 25, 75, 150, 250, 1125]);
});

test("levelInfo works out level, title and progress", () => {
  assert.equal(levelInfo(0).level, 1);
  assert.equal(levelInfo(0).title, "Wanderer");
  assert.equal(levelInfo(24).level, 1);
  assert.equal(levelInfo(25).level, 2);
  const mid = levelInfo(50); // Lv 2 runs from 25 to 75
  assert.equal(mid.level, 2);
  assert.equal(mid.title, "Apprentice");
  assert.equal(mid.progress, 0.5);
  assert.equal(mid.toNext, 25);
  assert.equal(mid.nextTitle, "Squire");
  assert.equal(levelInfo(1125).title, "Legend");
  assert.match(levelInfo(5000).title, /^Legend ★/);
});

test("trophy ids are unique and every trophy has the basics", () => {
  const ids = ACHIEVEMENTS.map((a) => a.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const a of ACHIEVEMENTS) assert.ok(a.name && a.icon && a.description && typeof a.test === "function");
});

test("evaluate and newlyUnlocked", () => {
  const none = { solved: 0, flawless: 0, lastStand: 0, longest: 0, medium: 0, hard: 0, rupees: 0 };
  assert.ok(evaluate(none).every((t) => !t.unlocked));
  const after = { ...none, solved: 1, flawless: 1, longest: 1, rupees: 25 };
  assert.deepEqual(newlyUnlocked(none, after).map((a) => a.id), ["first-quest", "flawless"]);
  assert.deepEqual(newlyUnlocked(after, after), []);
});

test("a Submit reports level-ups and new trophies", async () => {
  const db = require("../db/database");
  const challenges = require("../lib/challenges");
  const P = require("../lib/progress");
  challenges.syncBank();
  const hard = db.prepare("SELECT id FROM challenges WHERE difficulty = 'hard' LIMIT 1").get();
  const user = Number(db.prepare("INSERT INTO users (username, password_hash, created_at) VALUES ('lv', 'x', datetime('now', '-30 days'))").run().lastInsertRowid);
  // A 2-day streak already in place
  for (const n of [2, 1]) {
    db.prepare("INSERT INTO attempts (user_id, challenge_id, challenge_date, code, passed, hearts_left, rupees_earned) VALUES (?, ?, ?, '', 1, 1, 10)").run(user, hard.id, daysAgo(n));
  }
  const challenge = { id: hard.id, difficulty: "hard", date: today() };
  const submit = (passed) => P.recordAttempt({ userId: user, challenge, code: "", passed, testsPassed: passed ? 6 : 0, testsTotal: 6 });

  for (let i = 0; i < 3; i++) assert.deepEqual((await submit(false)).newAchievements, []); // failures unlock nothing
  const win = await submit(true); // 0 hearts left: 40 base + 4 streak = 44 -> total 64 (Lv 2)
  assert.equal(win.rupeesGained, 44);
  assert.equal(win.level.level, 2);
  assert.equal(win.leveledUp, true);
  const ids = win.newAchievements.map((a) => a.id);
  assert.ok(ids.includes("last-stand"), "won at 0 hearts");
  assert.ok(ids.includes("streak-3"), "3 days in a row");
  assert.ok(!ids.includes("first-quest"), "already had it before today");
  assert.ok(!ids.includes("hard"), "already had it before today");

  const trophies = await P.getAchievements(user);
  assert.equal(trophies.find((t) => t.id === "hard").unlocked, true);
  assert.equal(trophies.find((t) => t.id === "flawless-10").unlocked, false);
});
