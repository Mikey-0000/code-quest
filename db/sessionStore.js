// db/sessionStore.js — saves login sessions in SQLite.
// express-session keeps sessions in memory by default, which means every server
// restart would log you out. This small class stores them in the "sessions" table instead.

const session = require("express-session");
const db = require("./database");

const ONE_DAY = 24 * 60 * 60 * 1000;

class SQLiteStore extends session.Store {
  // Look up a session by id. Calls back with null if it's missing or expired.
  get(sid, callback) {
    try {
      const row = db.prepare("SELECT data, expires FROM sessions WHERE sid = ?").get(sid);
      if (!row || row.expires < Date.now()) return callback(null, null);
      callback(null, JSON.parse(row.data));
    } catch (err) {
      callback(err);
    }
  }

  // Save (or update) a session.
  set(sid, sess, callback) {
    try {
      const expires = sess.cookie?.expires ? new Date(sess.cookie.expires).getTime() : Date.now() + ONE_DAY;
      db.prepare(
        `INSERT INTO sessions (sid, data, expires) VALUES (?, ?, ?)
         ON CONFLICT(sid) DO UPDATE SET data = excluded.data, expires = excluded.expires`
      ).run(sid, JSON.stringify(sess), expires);
      callback?.(null);
    } catch (err) {
      callback?.(err);
    }
  }

  // Delete a session (used when logging out).
  destroy(sid, callback) {
    try {
      db.prepare("DELETE FROM sessions WHERE sid = ?").run(sid);
      callback?.(null);
    } catch (err) {
      callback?.(err);
    }
  }

  // Push back the expiry date when the user is active.
  touch(sid, sess, callback) {
    this.set(sid, sess, callback);
  }
}

// Clear out expired sessions once an hour so the table doesn't grow forever.
setInterval(() => {
  db.prepare("DELETE FROM sessions WHERE expires < ?").run(Date.now());
}, 60 * 60 * 1000).unref();

module.exports = SQLiteStore;
