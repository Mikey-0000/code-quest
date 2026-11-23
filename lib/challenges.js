// lib/challenges.js — loading the challenge bank and choosing the challenge of the day.

const db = require("../db/database");
const bank = require("../challenges/bank");

// Which difficulty each day of the week gets. getDay(): 0 = Sunday ... 6 = Saturday.
const DIFFICULTY_BY_WEEKDAY = ["hard", "easy", "easy", "easy", "medium", "medium", "hard"];

// ---------- Copy challenges/bank.js into the database (runs at server start) ----------
function syncBank() {
  const upsert = db.prepare(`
    INSERT INTO challenges (slug, title, difficulty, description, function_name, starter_code, tests, active)
    VALUES (?, ?, ?, ?, ?, ?, ?, 1)
    ON CONFLICT(slug) DO UPDATE SET
      title = excluded.title, difficulty = excluded.difficulty, description = excluded.description,
      function_name = excluded.function_name, starter_code = excluded.starter_code,
      tests = excluded.tests, active = 1
  `);

  db.exec("BEGIN");
  try {
    // Mark everything inactive, then re-activate whatever is still in bank.js.
    db.exec("UPDATE challenges SET active = 0");
    for (const ch of bank) {
      const starter = `function ${ch.fn}(${ch.params.join(", ")}) {\n  // Your code here\n}\n`;
      upsert.run(ch.slug, ch.title, ch.difficulty, ch.description, ch.fn, starter, JSON.stringify(ch.tests));
    }
    db.exec("COMMIT");
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }
  return bank.length;
}

// ---------- Dates ----------
// Today's date as "YYYY-MM-DD" in this computer's local time zone (a new quest at local midnight).
function todayString(now = new Date()) {
  // For testing only: QUEST_FAKE_TODAY=2026-11-29 pretends it's that day (ignored in production).
  const fake = process.env.QUEST_FAKE_TODAY;
  if (fake && process.env.NODE_ENV !== "production" && arguments.length === 0 && /^\d{4}-\d{2}-\d{2}$/.test(fake)) {
    return fake;
  }
  const pad = (n) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

function weekdayOf(dateString) {
  const [y, m, d] = dateString.split("-").map(Number);
  return new Date(y, m - 1, d).getDay();
}

// Turn a database row into a friendly object (tests go from JSON text back to a real array).
function toChallenge(row) {
  if (!row) return null;
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    difficulty: row.difficulty,
    description: row.description,
    functionName: row.function_name,
    starterCode: row.starter_code,
    tests: JSON.parse(row.tests),
    date: row.challenge_date,
  };
}

// ---------- Look up the challenge already assigned to a date (null if none) ----------
function getChallengeForDate(dateString) {
  const row = db
    .prepare(
      `SELECT c.*, d.challenge_date FROM daily_challenges d
       JOIN challenges c ON c.id = d.challenge_id
       WHERE d.challenge_date = ?`
    )
    .get(dateString);
  return toChallenge(row);
}

// ---------- Today's challenge: pick one the first time it's asked for, then keep it ----------
function getTodaysChallenge(now) {
  const today = now ? todayString(now) : todayString();
  const existing = getChallengeForDate(today);
  if (existing) return existing;

  // Prefer challenges of today's difficulty that have been used the fewest times,
  // so you see every challenge once before any repeats. Ties are broken at random.
  const pick = db.prepare(`
    SELECT c.id FROM challenges c
    WHERE c.active = 1 AND (? IS NULL OR c.difficulty = ?)
    ORDER BY (SELECT COUNT(*) FROM daily_challenges d WHERE d.challenge_id = c.id), random()
    LIMIT 1
  `);
  const difficulty = DIFFICULTY_BY_WEEKDAY[weekdayOf(today)];
  const chosen = pick.get(difficulty, difficulty) || pick.get(null, null); // fall back to any difficulty
  if (!chosen) throw new Error("The challenge bank is empty - add challenges to challenges/bank.js");

  db.prepare("INSERT OR IGNORE INTO daily_challenges (challenge_date, challenge_id) VALUES (?, ?)").run(today, chosen.id);
  return getChallengeForDate(today);
}

module.exports = { syncBank, todayString, getChallengeForDate, getTodaysChallenge, DIFFICULTY_BY_WEEKDAY };
