// lib/help.js — hint scrolls and model solutions.
//
// Rules:
//   - Hints unroll one at a time (1, then 2, then 3).
//   - On TODAY's daily quest each hint costs 3 rupees from the reward when you solve it.
//     Everywhere else (World Map, practising old quests) hints are free.
//   - Model solutions: daily quests once solved or once the day is over; World Map questions
//     once solved, or any time you choose to reveal one (practice is for learning!).

const db = require("../db");

const HINT_COST = 3; // rupees per hint on today's daily quest
const MAX_HINTS = 3;

async function getUsage(userId, scope) {
  return (await db.get("SELECT hints_used AS hintsUsed, revealed FROM help_usage WHERE user_id = ? AND scope = ?", userId, scope)) || { hintsUsed: 0, revealed: 0 };
}

function save(userId, scope, { hintsUsed, revealed }) {
  return db.run(
    `INSERT INTO help_usage (user_id, scope, hints_used, revealed) VALUES (?, ?, ?, ?)
     ON CONFLICT(user_id, scope) DO UPDATE SET hints_used = excluded.hints_used, revealed = excluded.revealed`,
    userId,
    scope,
    hintsUsed,
    revealed
  );
}

// Unroll hint number n (1-3). You must take them in order. Returns how many are now unrolled.
async function useHint(userId, scope, n) {
  const usage = await getUsage(userId, scope);
  if (!Number.isInteger(n) || n < 1 || n > MAX_HINTS || n > usage.hintsUsed + 1) return null;
  const hintsUsed = Math.max(usage.hintsUsed, n);
  await save(userId, scope, { ...usage, hintsUsed });
  return hintsUsed;
}

async function markRevealed(userId, scope) {
  await save(userId, scope, { ...(await getUsage(userId, scope)), revealed: 1 });
}

// The rupee penalty for hints on a daily quest.
async function dailyHintPenalty(userId, date) {
  return HINT_COST * (await getUsage(userId, `daily:${date}`)).hintsUsed;
}

module.exports = { HINT_COST, MAX_HINTS, getUsage, useHint, markRevealed, dailyHintPenalty };
