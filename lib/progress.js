// lib/progress.js — hearts, rupees, streaks, stats and saving attempts.
//
// The rules:
//   - You start each day's quest with 3 hearts.
//   - Every Submit that doesn't pass all the tests costs 1 heart (Run examples is always free).
//   - At 0 hearts you can still finish the quest, you just earn less.
//   - Solving earns rupees: a base amount for the difficulty, plus a bonus for every heart you have left,
//     plus a streak bonus for every day in a row you solved before today.
//   - Once solved, the day is done: later Submits are practice and aren't saved.
//   - Your streak is the number of days in a row you've solved the quest. It stays alive until
//     the end of today, so not having solved today *yet* doesn't break it.
//   - Each week is a temple (see temples.js). Clearing one gives a Heart Crystal (+1 heart every
//     day, up to 8), the temple's sigil and a rupee bonus.

const db = require("../db/database");
const { levelInfo } = require("./levels");
const achievements = require("./achievements");
const temples = require("./temples");

const MAX_HEARTS = temples.BASE_HEARTS; // hearts before any Heart Crystals

// A day counts as "flawless" if it was solved with no failed Submits that day.
const FLAWLESS = `a.passed = 1 AND NOT EXISTS (
  SELECT 1 FROM attempts f WHERE f.user_id = a.user_id AND f.challenge_date = a.challenge_date AND f.passed = 0)`;
const BASE_REWARD = { easy: 10, medium: 20, hard: 40 };
const HEART_BONUS = 5; // per heart left when you solve it
const STREAK_BONUS_PER_DAY = 2; // per day of streak before today...
const STREAK_BONUS_CAP = 20; // ...up to this much

// ---------- Dates ("YYYY-MM-DD" strings) ----------
// UTC is used for the arithmetic only, so daylight-saving changes can't skip or repeat a day.
function addDays(dateString, days) {
  const [y, m, d] = dateString.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d + days));
  return date.toISOString().slice(0, 10);
}

// The local date a UTC database timestamp like "2026-11-23 19:35:37" falls on.
function localDateOf(utcTimestamp) {
  const t = new Date(utcTimestamp.replace(" ", "T") + "Z");
  const pad = (n) => String(n).padStart(2, "0");
  return `${t.getFullYear()}-${pad(t.getMonth() + 1)}-${pad(t.getDate())}`;
}

// ---------- Rewards ----------
function streakBonusFor(priorStreak) {
  return Math.min(STREAK_BONUS_PER_DAY * priorStreak, STREAK_BONUS_CAP);
}

// How many rupees a win is worth.
function rewardFor(difficulty, heartsLeft, priorStreak = 0) {
  const base = BASE_REWARD[difficulty] || 0;
  const bonus = HEART_BONUS * heartsLeft;
  const streakBonus = streakBonusFor(priorStreak);
  return { base, bonus, streakBonus, total: base + bonus + streakBonus };
}

// ---------- Streaks ----------
// Every date this player has solved, as a Set for quick lookups.
function solvedDates(userId) {
  const rows = db
    .prepare("SELECT DISTINCT challenge_date FROM attempts WHERE user_id = ? AND passed = 1 ORDER BY challenge_date")
    .all(userId);
  return new Set(rows.map((r) => r.challenge_date));
}

// How many days in a row were solved, counting back from `date` (0 if `date` wasn't solved).
function streakEndingOn(solved, date) {
  let count = 0;
  while (solved.has(date)) {
    count++;
    date = addDays(date, -1);
  }
  return count;
}

function getStreaks(userId, today) {
  const solved = solvedDates(userId);
  const yesterday = addDays(today, -1);
  const current = solved.has(today) ? streakEndingOn(solved, today) : streakEndingOn(solved, yesterday);

  // Longest: walk through the solved dates in order, counting runs of consecutive days.
  let longest = 0;
  let run = 0;
  let previous = null;
  for (const date of [...solved].sort()) {
    run = previous && addDays(previous, 1) === date ? run + 1 : 1;
    longest = Math.max(longest, run);
    previous = date;
  }

  return { current, longest, solvedToday: solved.has(today), priorStreak: streakEndingOn(solved, yesterday) };
}

// ---------- Today ----------
// Where a player stands on a given day: hearts left, whether they've solved it, rupees earned.
function getDayState(userId, date) {
  const rows = db
    .prepare("SELECT passed, rupees_earned FROM attempts WHERE user_id = ? AND challenge_date = ? ORDER BY id")
    .all(userId, date);
  const failures = rows.filter((r) => !r.passed).length;
  const win = rows.find((r) => r.passed);
  const maxHearts = maxHeartsFor(userId);
  return {
    date,
    attempts: rows.length,
    heartsLeft: Math.max(0, maxHearts - failures),
    maxHearts,
    solved: Boolean(win),
    rupeesEarned: win ? win.rupees_earned : 0,
  };
}

// All the rupees a player has ever earned: from quests, plus temple bonuses.
function totalRupees(userId) {
  const quests = db.prepare("SELECT COALESCE(SUM(rupees_earned), 0) AS n FROM attempts WHERE user_id = ?").get(userId).n;
  const bonuses = db.prepare("SELECT COALESCE(SUM(rupees), 0) AS n FROM temple_clears WHERE user_id = ?").get(userId).n;
  return quests + bonuses;
}

// ---------- Experience (XP) ----------
// Your hero level comes from XP: every rupee earned on daily quests and temples,
// plus MAP_XP for each World Map question solved. (Map practice gives XP but no rupees.)
const MAP_XP = 10;

function mapSolvedCount(userId) {
  return db.prepare("SELECT COUNT(*) AS n FROM map_progress WHERE user_id = ?").get(userId).n;
}

function minigameXp(userId) {
  return db.prepare("SELECT COALESCE(SUM(xp_awarded), 0) AS n FROM minigame_runs WHERE user_id = ?").get(userId).n;
}

function shrineXp(userId) {
  return db.prepare("SELECT COALESCE(SUM(xp), 0) AS n FROM daily_bonus WHERE user_id = ?").get(userId).n;
}

// XP from everything: daily quests and temples (rupees), World Map questions, Bug Hunt and the Shrine.
function totalXp(userId) {
  return totalRupees(userId) + MAP_XP * mapSolvedCount(userId) + minigameXp(userId) + shrineXp(userId);
}

// ---------- Temples, Heart Crystals and sigils ----------
function templesCleared(userId) {
  return db.prepare("SELECT COUNT(*) AS n FROM temple_clears WHERE user_id = ?").get(userId).n;
}

// Each cleared temple is a Heart Crystal: one more heart per day, up to the maximum.
function maxHeartsFor(userId) {
  return Math.min(temples.BASE_HEARTS + templesCleared(userId), temples.MAX_HEARTS);
}

// How this week's temple is going.
function getTempleStatus(userId, date) {
  const temple = temples.templeForDate(date);
  const weekStart = temples.weekStartOf(date);
  const weekEnd = temples.weekEndOf(date);
  const trials = db
    .prepare(
      `SELECT COUNT(DISTINCT challenge_date) AS n FROM attempts
       WHERE user_id = ? AND passed = 1 AND challenge_date BETWEEN ? AND ?`
    )
    .get(userId, weekStart, weekEnd).n;
  const guardianDefeated = Boolean(
    db.prepare("SELECT 1 FROM attempts WHERE user_id = ? AND passed = 1 AND challenge_date = ?").get(userId, weekEnd)
  );
  const cleared = Boolean(db.prepare("SELECT 1 FROM temple_clears WHERE user_id = ? AND week_start = ?").get(userId, weekStart));
  const solvedThisWeek = new Set(
    db
      .prepare("SELECT DISTINCT challenge_date AS d FROM attempts WHERE user_id = ? AND passed = 1 AND challenge_date BETWEEN ? AND ?")
      .all(userId, weekStart, weekEnd)
      .map((r) => r.d)
  );
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((name, i) => {
    const d = addDays(weekStart, i);
    return { date: d, name, solved: solvedThisWeek.has(d), isToday: d === date, future: d > date, guardian: i === 6 };
  });
  return {
    ...temple,
    days,
    weekStart,
    guardianDate: weekEnd,
    isGuardianDay: temples.isGuardianDay(date),
    trials,
    trialsNeeded: temples.TRIALS_NEEDED,
    guardianDefeated,
    cleared,
    reward: temples.TEMPLE_REWARD,
  };
}

// The Relic Altar: every temple with how many times you've cleared it.
function getRelics(userId) {
  const counts = new Map(
    db
      .prepare("SELECT temple, COUNT(*) AS n FROM temple_clears WHERE user_id = ? GROUP BY temple")
      .all(userId)
      .map((r) => [r.temple, r.n])
  );
  const crystals = templesCleared(userId);
  return {
    sigils: temples.TEMPLES.map((t) => ({ ...t, count: counts.get(t.id) || 0 })),
    heartCrystals: crystals,
    maxHearts: maxHeartsFor(userId),
    heartCap: temples.MAX_HEARTS,
  };
}

// Called after a winning Submit: if today is guardian day and enough trials were cleared
// this week, record the temple clear. Returns what happened, for the ceremony.
function checkTempleClear(userId, date) {
  if (!temples.isGuardianDay(date)) return null;
  const status = getTempleStatus(userId, date);
  if (status.cleared) return null;
  if (status.trials < temples.TRIALS_NEEDED) {
    return { cleared: false, temple: status.name, guardian: status.guardian, trials: status.trials, needed: temples.TRIALS_NEEDED };
  }
  const heartsBefore = maxHeartsFor(userId);
  db.prepare("INSERT OR IGNORE INTO temple_clears (user_id, week_start, temple, rupees) VALUES (?, ?, ?, ?)").run(
    userId,
    status.weekStart,
    status.id,
    temples.TEMPLE_REWARD
  );
  const heartsAfter = maxHeartsFor(userId);
  return {
    cleared: true,
    templeId: status.id,
    temple: status.name,
    guardian: status.guardian,
    sigil: status.sigil,
    color: status.color,
    glow: status.glow,
    sigilCount: getRelics(userId).sigils.find((s) => s.id === status.id).count,
    rupees: temples.TEMPLE_REWARD,
    heartCrystal: heartsAfter > heartsBefore,
    maxHearts: heartsAfter,
  };
}

// ---------- Dashboard stats ----------
function getStats(userId, today) {
  const totals = db
    .prepare(
      `SELECT
         COUNT(DISTINCT CASE WHEN a.passed = 1 THEN a.challenge_date END)      AS solved,
         COUNT(DISTINCT a.challenge_date)                                        AS daysPlayed,
         SUM(CASE WHEN ${FLAWLESS} THEN 1 ELSE 0 END)                            AS flawless
       FROM attempts a WHERE a.user_id = ?`
    )
    .get(userId);

  const byDifficulty = { easy: 0, medium: 0, hard: 0 };
  const rows = db
    .prepare(
      `SELECT c.difficulty, COUNT(*) AS n FROM attempts a
       JOIN challenges c ON c.id = a.challenge_id
       WHERE a.user_id = ? AND a.passed = 1 GROUP BY c.difficulty`
    )
    .all(userId);
  for (const r of rows) byDifficulty[r.difficulty] = r.n;

  // The last 7 days, oldest first: solved / failed / missed / today / before you joined.
  const joined = localDateOf(db.prepare("SELECT created_at FROM users WHERE id = ?").get(userId).created_at);
  const dayRows = db
    .prepare(
      `SELECT challenge_date, MAX(passed) AS solved FROM attempts
       WHERE user_id = ? AND challenge_date >= ? GROUP BY challenge_date`
    )
    .all(userId, addDays(today, -6));
  const played = new Map(dayRows.map((r) => [r.challenge_date, r.solved === 1]));
  const week = [];
  for (let i = 6; i >= 0; i--) {
    const date = addDays(today, -i);
    let status;
    if (played.get(date) === true) status = "solved";
    else if (date === today) status = "today";
    else if (played.has(date)) status = "failed";
    else if (date < joined) status = "before";
    else status = "missed";
    week.push({ date, status });
  }

  return {
    solved: totals.solved,
    daysPlayed: totals.daysPlayed,
    flawless: totals.flawless || 0,
    rupees: totalRupees(userId),
    byDifficulty,
    week,
    ...getStreaks(userId, today),
  };
}

// ---------- Trophies ----------
// The numbers the trophy tests look at.
function getAchievementFacts(userId) {
  const row = db
    .prepare(
      `SELECT
         COUNT(DISTINCT CASE WHEN a.passed = 1 THEN a.challenge_date END)                   AS solved,
         SUM(CASE WHEN ${FLAWLESS} THEN 1 ELSE 0 END)                                       AS flawless,
         SUM(CASE WHEN a.passed = 1 AND a.hearts_left = 0 THEN 1 ELSE 0 END)                AS lastStand,
         SUM(CASE WHEN a.passed = 1 AND c.difficulty = 'medium' THEN 1 ELSE 0 END)          AS medium,
         SUM(CASE WHEN a.passed = 1 AND c.difficulty = 'hard' THEN 1 ELSE 0 END)            AS hard
       FROM attempts a JOIN challenges c ON c.id = a.challenge_id
       WHERE a.user_id = ?`
    )
    .get(userId);
  const facts = {};
  for (const [key, value] of Object.entries(row)) facts[key] = value || 0;
  facts.rupees = totalRupees(userId);
  facts.longest = getStreaks(userId, "9999-12-31").longest; // the date only matters for "current"
  facts.templesCleared = templesCleared(userId);
  facts.sigils = db.prepare("SELECT COUNT(DISTINCT temple) AS n FROM temple_clears WHERE user_id = ?").get(userId).n;
  facts.bugsBest = db.prepare("SELECT COALESCE(MAX(squashed), 0) AS n FROM minigame_runs WHERE user_id = ?").get(userId).n;
  return facts;
}

function getAchievements(userId) {
  return achievements.evaluate(getAchievementFacts(userId));
}

// ---------- History ----------
// One row per day the player attempted, newest first.
function getHistory(userId) {
  return db
    .prepare(
      `SELECT a.challenge_date AS date, c.title, c.difficulty,
              MAX(a.passed)        AS solved,
              COUNT(*)             AS attempts,
              MIN(a.hearts_left)   AS heartsLeft,
              SUM(a.rupees_earned) AS rupees
       FROM attempts a JOIN challenges c ON c.id = a.challenge_id
       WHERE a.user_id = ?
       GROUP BY a.challenge_date
       ORDER BY a.challenge_date DESC`
    )
    .all(userId)
    .map((r) => ({ ...r, solved: r.solved === 1 }));
}

// Each day's status in one month ("YYYY-MM"), for the calendar.
function getMonthStatuses(userId, month, today) {
  const rows = db
    .prepare(
      `SELECT challenge_date AS date, MAX(passed) AS solved FROM attempts
       WHERE user_id = ? AND challenge_date LIKE ? GROUP BY challenge_date`
    )
    .all(userId, `${month}-%`);
  const played = new Map(rows.map((r) => [r.date, r.solved === 1]));
  const joined = localDateOf(db.prepare("SELECT created_at FROM users WHERE id = ?").get(userId).created_at);

  const statusOf = (date) => {
    if (played.get(date) === true) return "solved";
    if (date > today) return "future";
    if (date === today) return "today";
    if (played.has(date)) return "failed";
    if (date < joined) return "before";
    return "missed";
  };
  return { statusOf, joined };
}

// Every Submit the player made on one day, oldest first.
function getAttemptsForDay(userId, date) {
  return db
    .prepare(
      `SELECT id, code, passed, hearts_left AS heartsLeft, rupees_earned AS rupees,
              tests_passed AS testsPassed, tests_total AS testsTotal, created_at AS createdAt
       FROM attempts WHERE user_id = ? AND challenge_date = ? ORDER BY id`
    )
    .all(userId, date)
    .map((a) => ({ ...a, passed: a.passed === 1, time: localTimeOf(a.createdAt) }));
}

// "19:35" from a UTC database timestamp, in this computer's time zone.
function localTimeOf(utcTimestamp) {
  const t = new Date(utcTimestamp.replace(" ", "T") + "Z");
  return t.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
}

// ---------- Saving a Submit ----------
// Returns the player's new state.
// (Everything here is synchronous, so two quick clicks can't both slip in at the same time.)
function recordAttempt({ userId, challenge, code, passed, testsPassed, testsTotal }) {
  const before = getDayState(userId, challenge.date);

  if (before.solved) {
    // Already won today: this is just practice, nothing is saved.
    return {
      ...before,
      saved: false,
      alreadySolved: true,
      passed,
      rupeesGained: 0,
      totalRupees: totalRupees(userId),
      streak: getStreaks(userId, challenge.date).current,
    };
  }

  const heartsLeft = passed ? before.heartsLeft : Math.max(0, before.heartsLeft - 1);
  const priorStreak = getStreaks(userId, challenge.date).priorStreak;
  // Remember where things stood, to spot a level-up or new trophies afterwards.
  const levelBefore = levelInfo(totalXp(userId)).level;
  const factsBefore = passed ? getAchievementFacts(userId) : null;
  const reward = passed
    ? rewardFor(challenge.difficulty, heartsLeft, priorStreak)
    : { base: 0, bonus: 0, streakBonus: 0, total: 0 };
  // Hint scrolls used on today's quest cost a few rupees (never taking the reward below 0).
  reward.hintPenalty = passed ? Math.min(require("./help").dailyHintPenalty(userId, challenge.date), reward.total) : 0;
  reward.total -= reward.hintPenalty;

  db.prepare(
    `INSERT INTO attempts
       (user_id, challenge_id, challenge_date, code, passed, hearts_left, rupees_earned, tests_passed, tests_total)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(userId, challenge.id, challenge.date, code, passed ? 1 : 0, heartsLeft, reward.total, testsPassed, testsTotal);

  // Beating the guardian (Sunday's quest) may clear this week's temple.
  const temple = passed ? checkTempleClear(userId, challenge.date) : null;

  const total = totalRupees(userId);
  const level = levelInfo(totalXp(userId));
  return {
    ...getDayState(userId, challenge.date),
    saved: true,
    alreadySolved: false,
    passed,
    heartLost: !passed && before.heartsLeft > 0,
    rupeesGained: reward.total,
    reward,
    totalRupees: total,
    streak: getStreaks(userId, challenge.date).current,
    level,
    leveledUp: level.level > levelBefore,
    newAchievements: passed ? achievements.newlyUnlocked(factsBefore, getAchievementFacts(userId)) : [],
    temple, // null, or what happened at the temple (cleared or not enough trials)
  };
}

module.exports = {
  MAP_XP,
  totalXp,
  mapSolvedCount,
  maxHeartsFor,
  getTempleStatus,
  getRelics,
  checkTempleClear,
  MAX_HEARTS,
  BASE_REWARD,
  HEART_BONUS,
  STREAK_BONUS_PER_DAY,
  STREAK_BONUS_CAP,
  addDays,
  streakBonusFor,
  rewardFor,
  getStreaks,
  getDayState,
  getStats,
  getAchievementFacts,
  getAchievements,
  getHistory,
  getMonthStatuses,
  getAttemptsForDay,
  totalRupees,
  recordAttempt,
};
