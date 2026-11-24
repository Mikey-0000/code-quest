// db/sqliteBackend.js — runs db/index.js queries on the local SQLite file (db/database.js).

const db = require("./database");

const statement = (sql) => db.prepare(sql);

module.exports = {
  name: "sqlite",
  async get(sql, params) {
    return statement(sql).get(...params) ?? null;
  },
  async all(sql, params) {
    return statement(sql).all(...params);
  },
  async run(sql, params) {
    const r = statement(sql).run(...params);
    return { changes: Number(r.changes), lastInsertRowid: Number(r.lastInsertRowid) };
  },
  // All or nothing, like D1's batch().
  async batch(list) {
    db.exec("BEGIN");
    try {
      const results = list.map(([sql, params = []]) => statement(sql).run(...params));
      db.exec("COMMIT");
      return results;
    } catch (err) {
      db.exec("ROLLBACK");
      throw err;
    }
  },
};
