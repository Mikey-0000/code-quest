// test/helpers.js — shared setup for the tests.
// IMPORTANT: require this FIRST in every test file, before any app code,
// so the app opens a temporary database instead of your real one.

const fs = require("fs");
const os = require("os");
const path = require("path");

const file = path.join(os.tmpdir(), `code-quest-test-${process.pid}-${Date.now()}.sqlite`);
process.env.QUEST_DB = file;

// App code talks to the database through db/index.js: point it at the local SQLite file.
require("../db").use(require("../db/sqliteBackend"));

// Delete the temporary database when the test file finishes.
// (Close it first: Windows won't delete a file that's still open.)
process.on("exit", () => {
  const dbModule = require.cache[require.resolve("../db/database")];
  if (dbModule) {
    try {
      dbModule.exports.close();
    } catch {}
  }
  for (const f of [file, file + "-journal", file + "-wal", file + "-shm"]) {
    try {
      fs.unlinkSync(f);
    } catch {}
  }
});

// Today as "YYYY-MM-DD" in local time, and n days before it.
function today() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
function daysAgo(n, from = today()) {
  const [y, m, d] = from.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d - n)).toISOString().slice(0, 10);
}

module.exports = { today, daysAgo };
