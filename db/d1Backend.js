// db/d1Backend.js — runs db/index.js queries on Cloudflare D1 (used by worker.js).
//   db.use(d1Backend(env.DB))

module.exports = function d1Backend(d1) {
  const statement = (sql, params = []) => d1.prepare(sql).bind(...params);
  return {
    name: "d1",
    async get(sql, params) {
      return statement(sql, params).first();
    },
    async all(sql, params) {
      return (await statement(sql, params).all()).results;
    },
    async run(sql, params) {
      const { meta } = await statement(sql, params).run();
      return { changes: meta.changes, lastInsertRowid: meta.last_row_id };
    },
    // D1 runs a batch as one transaction: all or nothing.
    async batch(list) {
      return d1.batch(list.map(([sql, params]) => statement(sql, params)));
    },
  };
};
