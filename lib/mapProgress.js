// lib/mapProgress.js — which World Map questions a player has solved.
// This is practice only: it never touches hearts, rupees, streaks or the daily quest.

const db = require("../db");
const { LOCATIONS, getLocation } = require("../challenges/map");

async function solvedIds(userId) {
  return new Set((await db.all("SELECT question_id FROM map_progress WHERE user_id = ?", userId)).map((r) => r.question_id));
}

// { solved, total, percent } for one location, given the set of solved ids.
function progressFor(location, solved) {
  const done = location.questions.filter((q) => solved.has(q.id)).length;
  const total = location.questions.length;
  return { solved: done, total, percent: Math.round((done / total) * 100) };
}

// Progress for every location plus the whole map.
async function getMapProgress(userId) {
  const solved = await solvedIds(userId);
  const locations = LOCATIONS.map((l) => ({ id: l.id, ...progressFor(l, solved) }));
  const done = locations.reduce((n, l) => n + l.solved, 0);
  const total = locations.reduce((n, l) => n + l.total, 0);
  return { locations, overall: { solved: done, total, percent: Math.round((done / total) * 100) }, solved };
}

async function getSavedCode(userId, questionId) {
  const row = await db.get("SELECT code FROM map_progress WHERE user_id = ? AND question_id = ?", userId, questionId);
  return row ? row.code : null;
}

// Record a solved question (solving it again just updates the saved code).
// Returns whether it was new, plus fresh progress for its location and the whole map.
async function markSolved(userId, location, question, code = null) {
  const already = Boolean(await db.get("SELECT 1 AS yes FROM map_progress WHERE user_id = ? AND question_id = ?", userId, question.id));
  await db.run(
    `INSERT INTO map_progress (user_id, question_id, code) VALUES (?, ?, ?)
     ON CONFLICT(user_id, question_id) DO UPDATE SET code = COALESCE(excluded.code, map_progress.code)`,
    userId,
    question.id,
    code
  );
  const progress = await getMapProgress(userId);
  return {
    newlySolved: !already,
    location: progress.locations.find((l) => l.id === location.id),
    overall: progress.overall,
    locationComplete: progress.locations.find((l) => l.id === location.id).solved === location.questions.length,
  };
}

module.exports = { getMapProgress, getSavedCode, markSolved, progressFor, getLocation };
