// lib/progress.js — hearts, rupees and saving attempts.
//
// The rules:
//   - You start each day's quest with 3 hearts.
//   - Every Submit that doesn't pass all the tests costs 1 heart (Run examples is always free).
//   - At 0 hearts you can still finish the quest, you just earn less.
//   - Solving earns rupees: a base amount for the difficulty, plus a bonus for every heart you have left.
//   - Once solved, the day is done: later Submits are practice and aren't saved.

const db = require("../db/database");

const MAX_HEARTS = 3;
const BASE_REWARD = { easy: 10, medium: 20, hard: 40 };
const HEART_BONUS = 5; // per heart left when you solve it

// How many rupees a win is worth.
function rewardFor(difficulty, heartsLeft) {
  const base = BASE_REWARD[difficulty] || 0;
  const bonus = HEART_BONUS * heartsLeft;
  return { base, bonus, total: base + bonus };
}

// Where a player stands on a given day: hearts left, whether they've solved it, rupees earned.
function getDayState(userId, date) {
  const rows = db
    .prepare("SELECT passed, rupees_earned FROM attempts WHERE user_id = ? AND challenge_date = ? ORDER BY id")
    .all(userId, date);
  const failures = rows.filter((r) => !r.passed).length;
  const win = rows.find((r) => r.passed);
  return {
    date,
    attempts: rows.length,
    heartsLeft: Math.max(0, MAX_HEARTS - failures),
    maxHearts: MAX_HEARTS,
    solved: Boolean(win),
    rupeesEarned: win ? win.rupees_earned : 0,
  };
}

// All the rupees a player has ever earned.
function totalRupees(userId) {
  return db.prepare("SELECT COALESCE(SUM(rupees_earned), 0) AS total FROM attempts WHERE user_id = ?").get(userId).total;
}

// Save one Submit and return the player's new state.
// (Everything here is synchronous, so two quick clicks can't both slip in at the same time.)
function recordAttempt({ userId, challenge, code, passed, testsPassed, testsTotal }) {
  const before = getDayState(userId, challenge.date);

  if (before.solved) {
    // Already won today: this is just practice, nothing is saved.
    return { ...before, saved: false, alreadySolved: true, passed, rupeesGained: 0, totalRupees: totalRupees(userId) };
  }

  const heartsLeft = passed ? before.heartsLeft : Math.max(0, before.heartsLeft - 1);
  const reward = passed ? rewardFor(challenge.difficulty, heartsLeft) : { base: 0, bonus: 0, total: 0 };

  db.prepare(
    `INSERT INTO attempts
       (user_id, challenge_id, challenge_date, code, passed, hearts_left, rupees_earned, tests_passed, tests_total)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(userId, challenge.id, challenge.date, code, passed ? 1 : 0, heartsLeft, reward.total, testsPassed, testsTotal);

  return {
    ...getDayState(userId, challenge.date),
    saved: true,
    alreadySolved: false,
    passed,
    heartLost: !passed && before.heartsLeft > 0,
    rupeesGained: reward.total,
    reward,
    totalRupees: totalRupees(userId),
  };
}

module.exports = { MAX_HEARTS, BASE_REWARD, HEART_BONUS, rewardFor, getDayState, totalRupees, recordAttempt };
