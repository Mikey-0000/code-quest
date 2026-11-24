// db/index.js — the one way app code talks to the database.
//
// The same code runs in two places:
//   - Node (npm run dev, npm start, tests): a local SQLite file, see sqliteBackend.js
//   - Cloudflare Workers: a D1 database, see d1Backend.js
// D1 can only answer asynchronously, so every query here returns a Promise:
//
//   const db = require("../db");
//   const user = await db.get("SELECT * FROM users WHERE id = ?", id);   // one row, or null
//   const rows = await db.all("SELECT ...", a, b);                        // a list of rows
//   const { changes, lastInsertRowid } = await db.run("INSERT ...", x);
//   await db.batch([["UPDATE ...", [1]], ["INSERT ...", [2, 3]]]);        // all or nothing
//
// The entry point picks the backend first: db.use(...) in server.js or worker.js.

const { STATEMENTS } = require("./schema");

let backend = null;

function use(chosen) {
  backend = chosen;
  migrated = null;
}

function need() {
  if (!backend) throw new Error("No database chosen: call db.use(...) in the entry point first.");
  return backend;
}

const get = (sql, ...params) => need().get(sql, params);
const all = (sql, ...params) => need().all(sql, params);
const run = (sql, ...params) => need().run(sql, params);
const batch = (list) => need().batch(list);

// ---------- Create the tables and upgrade older databases ----------
// Runs once per server start (or once per Worker instance). Safe to repeat.
let migrated = null;
function migrate() {
  if (!migrated) {
    migrated = doMigrate().catch((err) => {
      migrated = null; // let the next request try again
      throw err;
    });
  }
  return migrated;
}

async function doMigrate() {
  await batch(STATEMENTS.map((sql) => [sql, []]));
  // "CREATE TABLE IF NOT EXISTS" won't add new columns to a table that already exists,
  // so newer columns are added here (without touching the data already in the table).
  await addColumnIfMissing("attempts", "tests_passed", "INTEGER NOT NULL DEFAULT 0");
  await addColumnIfMissing("attempts", "tests_total", "INTEGER NOT NULL DEFAULT 0");
  // At most one winning attempt per player per day, even if two Submits arrive at once.
  try {
    await run("CREATE UNIQUE INDEX IF NOT EXISTS idx_attempts_one_win ON attempts (user_id, challenge_date) WHERE passed = 1");
  } catch (err) {
    console.warn("Couldn't add the one-win-per-day index (old duplicate wins?):", err.message);
  }
}

async function addColumnIfMissing(table, column, definition) {
  const columns = (await all(`PRAGMA table_info(${table})`)).map((c) => c.name);
  if (!columns.includes(column)) {
    await run(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
    console.log(`Database upgraded: added ${table}.${column}`);
  }
}

module.exports = { use, get, all, run, batch, migrate, get backend() { return backend && backend.name; } };
