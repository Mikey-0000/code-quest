// db/database.js — opens the SQLite database and creates the tables.
// The whole database lives in one file: db/quest.sqlite
// Other files use it with:  const db = require("./db/database");

const { DatabaseSync } = require("node:sqlite"); // built into Node 22+
const path = require("path");
const fs = require("fs");

// QUEST_DB chooses where the database file lives: tests use a throwaway file, and on a
// hosting service it points at the persistent disk (e.g. /data/quest.sqlite).
const dbFile = process.env.QUEST_DB || path.join(__dirname, "quest.sqlite");
fs.mkdirSync(path.dirname(dbFile), { recursive: true }); // create the folder if it's missing
const db = new DatabaseSync(dbFile);

// Make SQLite enforce links between tables (e.g. an attempt must belong to a real user).
db.exec("PRAGMA foreign_keys = ON;");

// "CREATE TABLE IF NOT EXISTS" means this is safe to run every time the server starts.
db.exec(`
  -- One row per player.
  CREATE TABLE IF NOT EXISTS users (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    username      TEXT    NOT NULL UNIQUE COLLATE NOCASE, -- "Link" and "link" count as the same
    password_hash TEXT    NOT NULL,          -- scrambled password, never the real one
    created_at    TEXT    NOT NULL DEFAULT (datetime('now'))
  );

  -- One row per puzzle in the challenge bank.
  CREATE TABLE IF NOT EXISTS challenges (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    slug          TEXT    NOT NULL UNIQUE,   -- short id, e.g. "reverse-string"
    title         TEXT    NOT NULL,
    difficulty    TEXT    NOT NULL CHECK (difficulty IN ('easy', 'medium', 'hard')),
    description   TEXT    NOT NULL,
    function_name TEXT    NOT NULL,          -- the function the player must write
    starter_code  TEXT    NOT NULL,
    tests         TEXT    NOT NULL,          -- JSON list of { args, expected }
    active        INTEGER NOT NULL DEFAULT 1 -- 0 = removed from bank.js (kept so history still works)
  );

  -- Which challenge was picked for each day. Once a day is picked it never changes.
  CREATE TABLE IF NOT EXISTS daily_challenges (
    challenge_date TEXT    PRIMARY KEY,      -- e.g. "2026-11-23"
    challenge_id   INTEGER NOT NULL REFERENCES challenges(id)
  );

  -- One row per Submit click.
  CREATE TABLE IF NOT EXISTS attempts (
    id             INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id        INTEGER NOT NULL REFERENCES users(id),
    challenge_id   INTEGER NOT NULL REFERENCES challenges(id),
    challenge_date TEXT    NOT NULL,         -- the quest day, e.g. "2026-11-23"
    code           TEXT    NOT NULL,         -- what the player submitted
    passed         INTEGER NOT NULL,         -- 1 = all tests passed, 0 = failed
    hearts_left    INTEGER NOT NULL,         -- hearts remaining after this attempt (0-3)
    rupees_earned  INTEGER NOT NULL DEFAULT 0,
    tests_passed   INTEGER NOT NULL DEFAULT 0, -- how many tests passed, e.g. 4 ...
    tests_total    INTEGER NOT NULL DEFAULT 0, -- ... out of 6
    created_at     TEXT    NOT NULL DEFAULT (datetime('now'))
  );

  -- Speeds up "show me this user's attempts by day" (used by streaks and history).
  CREATE INDEX IF NOT EXISTS idx_attempts_user_date
    ON attempts (user_id, challenge_date);

  -- One row per temple a player has cleared (one per week at most).
  -- Each row is a Heart Crystal, a sigil, and a rupee bonus.
  CREATE TABLE IF NOT EXISTS temple_clears (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id     INTEGER NOT NULL REFERENCES users(id),
    week_start  TEXT    NOT NULL,            -- the Monday of the temple's week, e.g. "2026-11-23"
    temple      TEXT    NOT NULL,            -- temple id, e.g. "ember"
    rupees      INTEGER NOT NULL,            -- the clear bonus
    created_at  TEXT    NOT NULL DEFAULT (datetime('now')),
    UNIQUE (user_id, week_start)
  );

  -- World Map practice: one row per question a player has solved. Separate from the daily quest.
  CREATE TABLE IF NOT EXISTS map_progress (
    user_id     INTEGER NOT NULL REFERENCES users(id),
    question_id TEXT    NOT NULL,            -- e.g. "village-3"
    code        TEXT,                        -- the solution that passed (code questions only)
    solved_at   TEXT    NOT NULL DEFAULT (datetime('now')),
    PRIMARY KEY (user_id, question_id)
  );

  -- Bug Hunt minigame: one row per finished run.
  CREATE TABLE IF NOT EXISTS minigame_runs (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id     INTEGER NOT NULL REFERENCES users(id),
    played_on   TEXT    NOT NULL,            -- the day, e.g. "2026-11-23" (for the daily XP cap)
    score       INTEGER NOT NULL,
    squashed    INTEGER NOT NULL,            -- bugs fixed in the run
    xp_awarded  INTEGER NOT NULL,
    created_at  TEXT    NOT NULL DEFAULT (datetime('now'))
  );

  -- Daily Shrine: one fortune-wheel spin per player per day.
  CREATE TABLE IF NOT EXISTS daily_bonus (
    user_id    INTEGER NOT NULL REFERENCES users(id),
    day        TEXT    NOT NULL,             -- e.g. "2026-11-23"
    segment    INTEGER NOT NULL,             -- which slice of the wheel it landed on
    xp         INTEGER NOT NULL,
    fortune    INTEGER NOT NULL,             -- which fortune was drawn
    created_at TEXT    NOT NULL DEFAULT (datetime('now')),
    PRIMARY KEY (user_id, day)
  );

  -- Hint scrolls used, and model solutions revealed early, per question.
  CREATE TABLE IF NOT EXISTS help_usage (
    user_id    INTEGER NOT NULL REFERENCES users(id),
    scope      TEXT    NOT NULL,             -- "daily:2026-11-23" or "map:village-3"
    hints_used INTEGER NOT NULL DEFAULT 0,   -- 0 to 3
    revealed   INTEGER NOT NULL DEFAULT 0,   -- 1 = model solution revealed before solving
    PRIMARY KEY (user_id, scope)
  );

  -- The Mistake Journal: failed Submits / answer checks, with what went wrong.
  CREATE TABLE IF NOT EXISTS mistake_log (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id     INTEGER NOT NULL REFERENCES users(id),
    source      TEXT    NOT NULL,            -- "daily" or "map"
    ref         TEXT    NOT NULL,            -- the date (daily) or question id (map)
    title       TEXT    NOT NULL,
    code        TEXT    NOT NULL,
    detail      TEXT,                        -- the error message, or "got X, expected Y"
    categories  TEXT    NOT NULL,            -- JSON list of mistake types, e.g. ["off-by-one"]
    created_at  TEXT    NOT NULL DEFAULT (datetime('now'))
  );

  -- Logged-in sessions, so you stay logged in even when the server restarts.
  CREATE TABLE IF NOT EXISTS sessions (
    sid     TEXT    PRIMARY KEY,             -- random session id stored in your browser cookie
    data    TEXT    NOT NULL,                -- JSON, e.g. { "userId": 1 }
    expires INTEGER NOT NULL                 -- when it stops being valid (milliseconds)
  );
`);

// ---------- Migrations: upgrade databases created by older versions of the app ----------
// "CREATE TABLE IF NOT EXISTS" won't add new columns to a table that already exists,
// so new columns are added here (without touching the data already in the table).
function addColumnIfMissing(table, column, definition) {
  const columns = db.prepare(`PRAGMA table_info(${table})`).all().map((c) => c.name);
  if (!columns.includes(column)) {
    db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
    console.log(`Database upgraded: added ${table}.${column}`);
  }
}

addColumnIfMissing("attempts", "tests_passed", "INTEGER NOT NULL DEFAULT 0");
addColumnIfMissing("attempts", "tests_total", "INTEGER NOT NULL DEFAULT 0");

module.exports = db;
