// Tests for lib/progress.js: hearts, rupees, streaks and stats.
const { today, daysAgo } = require("./helpers"); // must come first: uses a temporary database
const { test } = require("node:test");
const assert = require("node:assert/strict");
const db = require("../db/database");
const challenges = require("../lib/challenges");
const P = require("../lib/progress");

challenges.syncBank();
const easy = db.prepare("SELECT id FROM challenges WHERE difficulty = 'easy' LIMIT 1").get();
const hard = db.prepare("SELECT id FROM challenges WHERE difficulty = 'hard' LIMIT 1").get();
const TODAY = today();

let userCount = 0;
function newUser(joinedDaysAgo = 60) {
  return Number(
    db
      .prepare("INSERT INTO users (username, password_hash, created_at) VALUES (?, 'x', datetime('now', ?))")
      .run(`player${++userCount}`, `-${joinedDaysAgo} days`).lastInsertRowid
  );
}
function solvedOn(userId, date) {
  db.prepare(
    "INSERT INTO attempts (user_id, challenge_id, challenge_date, code, passed, hearts_left, rupees_earned) VALUES (?, ?, ?, '', 1, 3, 25)"
  ).run(userId, easy.id, date);
}
function failedOn(userId, date) {
  db.prepare(
    "INSERT INTO attempts (user_id, challenge_id, challenge_date, code, passed, hearts_left, rupees_earned) VALUES (?, ?, ?, '', 0, 2, 0)"
  ).run(userId, easy.id, date);
}
const todaysEasy = { id: easy.id, difficulty: "easy", date: TODAY };
const submit = (userId, passed, challenge = todaysEasy) =>
  P.recordAttempt({ userId, challenge, code: "", passed, testsPassed: passed ? 6 : 0, testsTotal: 6 });

test("date maths handles month ends, leap years and clock changes", () => {
  assert.equal(P.addDays("2026-12-31", 1), "2027-01-01");
  assert.equal(P.addDays("2028-02-28", 1), "2028-02-29");
  assert.equal(P.addDays("2026-03-08", 1), "2026-03-09"); // US clocks change
  assert.equal(P.addDays("2026-10-25", -1), "2026-10-24"); // UK clocks change
});

test("hearts: each failed Submit costs one, never below zero", async () => {
  const u = newUser();
  assert.equal((await submit(u, false)).heartsLeft, 2);
  assert.equal((await submit(u, false)).heartsLeft, 1);
  assert.equal((await submit(u, false)).heartsLeft, 0);
  const r = await submit(u, false);
  assert.equal(r.heartsLeft, 0);
  assert.equal(r.heartLost, false);
});

test("rupees: base + 5 per heart left", async () => {
  assert.equal((await submit(newUser(), true)).rupeesGained, 10 + 15); // flawless easy
  const u = newUser();
  await submit(u, false);
  assert.equal((await submit(u, true)).rupeesGained, 10 + 10);
  const h = newUser();
  assert.equal((await submit(h, true, { id: hard.id, difficulty: "hard", date: TODAY })).rupeesGained, 40 + 15);
});

test("solving at 0 hearts still earns the base reward", async () => {
  const u = newUser();
  for (let i = 0; i < 3; i++) await submit(u, false);
  assert.equal((await submit(u, true)).rupeesGained, 10);
});

test("after solving, more Submits are practice and aren't saved", async () => {
  const u = newUser();
  await submit(u, true);
  const again = await submit(u, false);
  assert.equal(again.alreadySolved, true);
  assert.equal(again.saved, false);
  assert.equal(again.heartsLeft, 3);
  assert.equal((await P.getDayState(u, TODAY)).attempts, 1);
});

test("streak stays alive until midnight, then grows when you solve", async () => {
  const u = newUser();
  solvedOn(u, daysAgo(2));
  solvedOn(u, daysAgo(1));
  assert.equal((await P.getStreaks(u, TODAY)).current, 2);
  const r = await submit(u, true);
  assert.equal(r.reward.streakBonus, 4); // 2 days x 2
  assert.equal(r.streak, 3);
});

test("a failed or missed day breaks the streak", async () => {
  const a = newUser();
  solvedOn(a, daysAgo(3));
  failedOn(a, daysAgo(2));
  solvedOn(a, daysAgo(1));
  assert.equal((await P.getStreaks(a, TODAY)).current, 1);

  const b = newUser();
  solvedOn(b, daysAgo(3));
  solvedOn(b, daysAgo(2));
  assert.equal((await P.getStreaks(b, TODAY)).current, 0); // missed yesterday
  assert.equal((await P.getStreaks(b, TODAY)).longest, 2);
});

test("streak bonus is capped at +20", async () => {
  const u = newUser();
  for (let i = 15; i >= 1; i--) solvedOn(u, daysAgo(i));
  assert.equal((await submit(u, true)).reward.streakBonus, 20);
});

test("longest streak remembers an older, longer run", async () => {
  const u = newUser();
  for (let i = 20; i >= 15; i--) solvedOn(u, daysAgo(i)); // 6 in a row
  solvedOn(u, daysAgo(1));
  const s = await P.getStreaks(u, TODAY);
  assert.equal(s.longest, 6);
  assert.equal(s.current, 1);
});

test("dashboard stats and the 7-day strip", async () => {
  const u = newUser(3); // joined 3 days ago
  solvedOn(u, daysAgo(3));
  failedOn(u, daysAgo(2));
  const s = await P.getStats(u, TODAY);
  assert.deepEqual(
    s.week.map((d) => d.status),
    ["before", "before", "before", "solved", "failed", "missed", "today"]
  );
  assert.equal(s.solved, 1);
  assert.equal(s.daysPlayed, 2);
  assert.equal(s.flawless, 1);
  assert.equal(s.rupees, 25);
});

test("history lists attempted days newest first", async () => {
  const u = newUser();
  solvedOn(u, daysAgo(5));
  failedOn(u, daysAgo(2));
  failedOn(u, daysAgo(2));
  const h = await P.getHistory(u);
  assert.deepEqual(h.map((d) => d.date), [daysAgo(2), daysAgo(5)]);
  assert.equal(h[0].attempts, 2);
  assert.equal(h[0].solved, false);
  assert.equal(h[1].solved, true);
});
