// lib/bughunt.js — the Bug Hunt minigame: saving runs and handing out rewards.
//
// Each bug fixed is worth 2 XP, up to 30 XP per day, so it's a fun bonus rather than a grind.
// Scores and best runs are kept forever.

const db = require("../db/database");
const puzzles = require("../content/bughunt");

const XP_PER_BUG = 2;
const DAILY_XP_CAP = 30;
const MAX_POINTS_PER_BUG = 60; // the game can't award more than this per bug

function xpToday(userId, today) {
  return db.prepare("SELECT COALESCE(SUM(xp_awarded), 0) AS n FROM minigame_runs WHERE user_id = ? AND played_on = ?").get(userId, today).n;
}

function getStats(userId, today) {
  const best = db
    .prepare("SELECT COALESCE(MAX(score), 0) AS score, COALESCE(MAX(squashed), 0) AS squashed, COUNT(*) AS runs FROM minigame_runs WHERE user_id = ?")
    .get(userId);
  const earned = xpToday(userId, today);
  return {
    bestScore: best.score,
    bestSquashed: best.squashed,
    runs: best.runs,
    xpToday: earned,
    xpLeftToday: Math.max(0, DAILY_XP_CAP - earned),
    dailyCap: DAILY_XP_CAP,
    xpPerBug: XP_PER_BUG,
    totalBugs: puzzles.length,
  };
}

// Returns null if the numbers are impossible, otherwise what was awarded.
function recordRun(userId, today, { score, squashed }) {
  if (!Number.isInteger(squashed) || squashed < 0 || squashed > puzzles.length) return null;
  if (!Number.isInteger(score) || score < 0 || score > squashed * MAX_POINTS_PER_BUG) return null;
  const before = getStats(userId, today);
  const xpAwarded = Math.min(squashed * XP_PER_BUG, before.xpLeftToday);
  db.prepare("INSERT INTO minigame_runs (user_id, played_on, score, squashed, xp_awarded) VALUES (?, ?, ?, ?, ?)").run(
    userId,
    today,
    score,
    squashed,
    xpAwarded
  );
  return { xpAwarded, newBest: score > before.bestScore, capped: xpAwarded < squashed * XP_PER_BUG, stats: getStats(userId, today) };
}

module.exports = { XP_PER_BUG, DAILY_XP_CAP, MAX_POINTS_PER_BUG, getStats, recordRun, puzzles };
