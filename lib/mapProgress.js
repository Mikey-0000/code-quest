// lib/mapProgress.js — which World Map questions a player has solved.
// This is practice only: it never touches hearts, rupees, streaks or the daily quest.

const db = require("../db/database");
const { LOCATIONS, getLocation } = require("../challenges/map");

function solvedIds(userId) {
  return new Set(db.prepare("SELECT question_id FROM map_progress WHERE user_id = ?").all(userId).map((r) => r.question_id));
}

// { solved, total, percent } for one location, given the set of solved ids.
function progressFor(location, solved) {
  const done = location.questions.filter((q) => solved.has(q.id)).length;
  const total = location.questions.length;
  return { solved: done, total, percent: Math.round((done / total) * 100) };
}

// Progress for every location plus the whole map.
function getMapProgress(userId) {
  const solved = solvedIds(userId);
  const locations = LOCATIONS.map((l) => ({ id: l.id, ...progressFor(l, solved) }));
  const done = locations.reduce((n, l) => n + l.solved, 0);
  const total = locations.reduce((n, l) => n + l.total, 0);
  return { locations, overall: { solved: done, total, percent: Math.round((done / total) * 100) }, solved };
}

function getSavedCode(userId, questionId) {
  const row = db.prepare("SELECT code FROM map_progress WHERE user_id = ? AND question_id = ?").get(userId, questionId);
  return row ? row.code : null;
}

// Record a solved question (solving it again just updates the saved code).
// Returns whether it was new, plus fresh progress for its location and the whole map.
function markSolved(userId, location, question, code = null) {
  const already = Boolean(db.prepare("SELECT 1 FROM map_progress WHERE user_id = ? AND question_id = ?").get(userId, question.id));
  db.prepare(
    `INSERT INTO map_progress (user_id, question_id, code) VALUES (?, ?, ?)
     ON CONFLICT(user_id, question_id) DO UPDATE SET code = COALESCE(excluded.code, map_progress.code)`
  ).run(userId, question.id, code);
  const progress = getMapProgress(userId);
  return {
    newlySolved: !already,
    location: progress.locations.find((l) => l.id === location.id),
    overall: progress.overall,
    locationComplete: progress.locations.find((l) => l.id === location.id).solved === location.questions.length,
  };
}

module.exports = { getMapProgress, getSavedCode, markSolved, progressFor, getLocation };
