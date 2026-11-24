// lib/challenges.js — loading the challenge bank and choosing the challenge of the day.

const crypto = require("crypto");
const db = require("../db");
const bank = require("../challenges/bank");
const clock = require("./clock");

// Which difficulty each day of the week gets. getDay(): 0 = Sunday ... 6 = Saturday.
const DIFFICULTY_BY_WEEKDAY = ["hard", "easy", "easy", "easy", "medium", "medium", "hard"];

// ---------- Copy challenges/bank.js into the database ----------
function bankRows() {
  return bank.map((ch) => {
    const starter = `function ${ch.fn}(${ch.params.join(", ")}) {\n  // Your code here\n}\n`;
    return [ch.slug, ch.title, ch.difficulty, ch.description, ch.fn, starter, JSON.stringify(ch.tests)];
  });
}

async function syncBank() {
  const upsert = `
    INSERT INTO challenges (slug, title, difficulty, description, function_name, starter_code, tests, active)
    VALUES (?, ?, ?, ?, ?, ?, ?, 1)
    ON CONFLICT(slug) DO UPDATE SET
      title = excluded.title, difficulty = excluded.difficulty, description = excluded.description,
      function_name = excluded.function_name, starter_code = excluded.starter_code,
      tests = excluded.tests, active = 1`;
  // Mark everything inactive, then re-activate whatever is still in bank.js (all in one go).
  await db.batch([["UPDATE challenges SET active = 0", []], ...bankRows().map((row) => [upsert, row])]);
  return bank.length;
}

// Sync only if bank.js has changed since the last sync (saves work on every Worker start).
async function syncBankIfChanged() {
  const hash = crypto.createHash("sha256").update(JSON.stringify(bankRows())).digest("hex");
  const row = await db.get("SELECT value FROM meta WHERE key = 'bank_hash'");
  if (row && row.value === hash) return { count: bank.length, changed: false };
  const count = await syncBank();
  await db.run("INSERT INTO meta (key, value) VALUES ('bank_hash', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value", hash);
  return { count, changed: true };
}

// ---------- Dates ----------
// Today's date as "YYYY-MM-DD" in the quest's time zone (a new quest at midnight, see clock.js).
function todayString(now = new Date()) {
  // For testing only: QUEST_FAKE_TODAY=2026-11-29 pretends it's that day (ignored in production).
  const fake = process.env.QUEST_FAKE_TODAY;
  if (fake && process.env.NODE_ENV !== "production" && arguments.length === 0 && /^\d{4}-\d{2}-\d{2}$/.test(fake)) {
    return fake;
  }
  return clock.dateString(now);
}

function weekdayOf(dateString) {
  const [y, m, d] = dateString.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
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
async function getChallengeForDate(dateString) {
  const row = await db.get(
    `SELECT c.*, d.challenge_date FROM daily_challenges d
     JOIN challenges c ON c.id = d.challenge_id
     WHERE d.challenge_date = ?`,
    dateString
  );
  return toChallenge(row);
}

// ---------- Today's challenge: pick one the first time it's asked for, then keep it ----------
async function getTodaysChallenge(now) {
  const today = now ? todayString(now) : todayString();
  const existing = await getChallengeForDate(today);
  if (existing) return existing;

  // Prefer challenges of today's difficulty that have been used the fewest times,
  // so you see every challenge once before any repeats. Ties are broken at random.
  const pick = `
    SELECT c.id FROM challenges c
    WHERE c.active = 1 AND (? IS NULL OR c.difficulty = ?)
    ORDER BY (SELECT COUNT(*) FROM daily_challenges d WHERE d.challenge_id = c.id), random()
    LIMIT 1`;
  const difficulty = DIFFICULTY_BY_WEEKDAY[weekdayOf(today)];
  const chosen = (await db.get(pick, difficulty, difficulty)) || (await db.get(pick, null, null)); // fall back to any difficulty
  if (!chosen) throw new Error("The challenge bank is empty - add challenges to challenges/bank.js");

  // If two requests race here, the first one's pick wins and both read it back.
  await db.run("INSERT OR IGNORE INTO daily_challenges (challenge_date, challenge_id) VALUES (?, ?)", today, chosen.id);
  return getChallengeForDate(today);
}

module.exports = { syncBank, syncBankIfChanged, todayString, getChallengeForDate, getTodaysChallenge, DIFFICULTY_BY_WEEKDAY };
