// Tests for weekly temples: guardians, Heart Crystals, sigils and the clear bonus.
require("./helpers"); // must come first: uses a temporary database
const { test } = require("node:test");
const assert = require("node:assert/strict");
const temples = require("../lib/temples");
const db = require("../db/database");
const challenges = require("../lib/challenges");
const P = require("../lib/progress");
const { sigilSvg } = require("../lib/sigils");

challenges.syncBank();
const easy = db.prepare("SELECT id FROM challenges WHERE difficulty = 'easy' LIMIT 1").get().id;
const hard = db.prepare("SELECT id FROM challenges WHERE difficulty = 'hard' LIMIT 1").get().id;

// The week of Monday 16 to Sunday 22 November 2026
const WEEK = ["2026-11-16", "2026-11-17", "2026-11-18", "2026-11-19", "2026-11-20", "2026-11-21", "2026-11-22"];
const SUNDAY = WEEK[6];

let n = 0;
function newUser() {
  return Number(
    db.prepare("INSERT INTO users (username, password_hash, created_at) VALUES (?, 'x', '2026-01-01 00:00:00')").run(`t${++n}`).lastInsertRowid
  );
}
function solve(userId, date) {
  db.prepare(
    "INSERT INTO attempts (user_id, challenge_id, challenge_date, code, passed, hearts_left, rupees_earned) VALUES (?, ?, ?, '', 1, 3, 25)"
  ).run(userId, easy, date);
}
function fightGuardian(userId, passed = true, date = SUNDAY) {
  return P.recordAttempt({ userId, challenge: { id: hard, difficulty: "hard", date }, code: "", passed, testsPassed: passed ? 6 : 0, testsTotal: 6 });
}

test("weeks start on Monday and end on Sunday", () => {
  for (const d of WEEK) {
    assert.equal(temples.weekStartOf(d), "2026-11-16");
    assert.equal(temples.weekEndOf(d), SUNDAY);
  }
  assert.equal(temples.weekStartOf("2026-11-23"), "2026-11-23");
  assert.ok(temples.isGuardianDay(SUNDAY));
  assert.ok(!temples.isGuardianDay("2026-11-21"));
});

test("the seven temples take turns, one per week", () => {
  const seen = [];
  for (let w = 0; w < 7; w++) seen.push(temples.templeForDate(`2026-${w < 2 ? "11" : "12"}-${String([16, 23, 1, 8, 15, 22, 29][w]).padStart(2, "0")}`).id);
  assert.equal(new Set(seen).size, 7, "7 different temples in 7 weeks");
  assert.equal(temples.templeForDate("2026-11-16").id, temples.templeForDate("2026-11-22").id, "same temple all week");
  assert.equal(temples.templeForDate("2026-11-16").id, temples.templeForDate("2027-01-04").id, "repeats after 7 weeks");
});

test("defeating the guardian with 5 trials clears the temple", async () => {
  const u = newUser();
  for (const d of WEEK.slice(0, 4)) solve(u, d); // Mon-Thu
  const rupeesBefore = await P.totalRupees(u);
  const r = await fightGuardian(u);
  const t = r.temple;
  assert.equal(t.cleared, true);
  assert.equal(t.templeId, temples.templeForDate(SUNDAY).id);
  assert.equal(t.heartCrystal, true);
  assert.equal(t.maxHearts, 4);
  assert.equal(t.rupees, 50);
  assert.equal(await P.totalRupees(u), rupeesBefore + r.rupeesGained + 50, "clear bonus counts in the total");
  assert.ok(r.newAchievements.some((a) => a.id === "temple-1"));
  assert.equal((await P.getDayState(u, "2026-11-23")).maxHearts, 4, "the next day starts with 4 hearts");
  assert.equal((await P.getRelics(u)).sigils.find((s) => s.id === t.templeId).count, 1);

  // Can't clear the same temple twice in one week
  assert.equal(await P.checkTempleClear(u, SUNDAY), null);
  assert.equal((await P.getRelics(u)).heartCrystals, 1);
});

test("too few trials: the guardian falls but the temple stays uncleared", async () => {
  const u = newUser();
  for (const d of WEEK.slice(0, 3)) solve(u, d); // only 3 + Sunday = 4
  const t = (await fightGuardian(u)).temple;
  assert.equal(t.cleared, false);
  assert.equal(t.trials, 4);
  assert.equal(t.needed, 5);
  assert.equal((await P.getRelics(u)).heartCrystals, 0);
});

test("the guardian must be defeated: 6 trials without Sunday don't clear it", async () => {
  const u = newUser();
  for (const d of WEEK.slice(0, 6)) solve(u, d);
  const status = await P.getTempleStatus(u, "2026-11-21");
  assert.equal(status.trials, 6);
  assert.equal(status.cleared, false);
  assert.equal((await fightGuardian(u, false)).temple, null, "losing to the guardian clears nothing");
});

test("a failed Submit before winning costs a heart from the bigger pool", async () => {
  const u = newUser();
  for (const d of WEEK.slice(0, 4)) solve(u, d);
  await fightGuardian(u); // now 4 max hearts
  const monday = "2026-11-23";
  const r = await P.recordAttempt({ userId: u, challenge: { id: easy, difficulty: "easy", date: monday }, code: "", passed: false, testsPassed: 0, testsTotal: 6 });
  assert.equal(r.maxHearts, 4);
  assert.equal(r.heartsLeft, 3);
});

test("Heart Crystals stop at 8 hearts", async () => {
  const u = newUser();
  const insert = db.prepare("INSERT INTO temple_clears (user_id, week_start, temple, rupees) VALUES (?, ?, 'ember', 50)");
  for (let w = 0; w < 7; w++) insert.run(u, `2026-0${1 + w}-05`);
  assert.equal(await P.maxHeartsFor(u), 8);
  assert.equal((await P.getRelics(u)).heartCrystals, 7);
});

test("flawless means no failed Submits that day", async () => {
  const u = newUser();
  solve(u, "2026-11-10"); // hearts_left 3 with no failures: flawless
  db.prepare(
    "INSERT INTO attempts (user_id, challenge_id, challenge_date, code, passed, hearts_left, rupees_earned) VALUES (?, ?, '2026-11-11', '', 0, 3, 0)"
  ).run(u, easy);
  solve(u, "2026-11-11"); // solved after a failure: not flawless
  assert.equal((await P.getAchievementFacts(u)).flawless, 1);
});

test("every temple has sigil artwork", () => {
  for (const t of temples.TEMPLES) {
    assert.match(sigilSvg(t.id), /^<svg class="sigil"[\s\S]*<\/svg>$/);
    assert.match(sigilSvg(t.id, { dim: true }), /#2c2a33/);
  }
  assert.equal(sigilSvg("nope"), "");
});
