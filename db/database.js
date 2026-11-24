// db/database.js — the LOCAL database: one SQLite file on your computer (or a server's disk).
// Used by `npm run dev` / `npm start` and the tests. On Cloudflare the app uses D1 instead
// (see d1Backend.js). App code doesn't use this file directly: it goes through db/index.js.

const { DatabaseSync } = require("node:sqlite"); // built into Node 22+
const path = require("path");
const fs = require("fs");
const { SCHEMA } = require("./schema");

// QUEST_DB chooses where the database file lives: tests use a throwaway file, and on a
// hosting service it points at the persistent disk (e.g. /data/quest.sqlite).
const dbFile = process.env.QUEST_DB || path.join(__dirname, "quest.sqlite");
fs.mkdirSync(path.dirname(dbFile), { recursive: true }); // create the folder if it's missing
const db = new DatabaseSync(dbFile);

// Make SQLite enforce links between tables (e.g. an attempt must belong to a real user).
// (D1 always does this.)
db.exec("PRAGMA foreign_keys = ON;");

// Create the tables straight away, so tests can use them as soon as this file is loaded.
db.exec(SCHEMA);

module.exports = db;
