// db/sessionStore.js — saves login sessions in the database (SQLite locally, D1 on Cloudflare).
// express-session keeps sessions in memory by default, which means every server
// restart would log you out. This small class stores them in the "sessions" table instead.

const session = require("express-session");
const db = require("./index");

const ONE_DAY = 24 * 60 * 60 * 1000;

// Calls back with the promise's result (express-session stores use callbacks).
function finish(promise, callback) {
  promise.then(
    (value) => callback && callback(null, value),
    (err) => callback && callback(err)
  );
}

class DatabaseStore extends session.Store {
  // Look up a session by id. Calls back with null if it's missing or expired.
  get(sid, callback) {
    finish(
      db.get("SELECT data, expires FROM sessions WHERE sid = ?", sid).then((row) =>
        !row || row.expires < Date.now() ? null : JSON.parse(row.data)
      ),
      callback
    );
  }

  // Save (or update) a session.
  set(sid, sess, callback) {
    const expires = sess.cookie?.expires ? new Date(sess.cookie.expires).getTime() : Date.now() + ONE_DAY;
    finish(
      (async () => {
        await db.run(
          `INSERT INTO sessions (sid, data, expires) VALUES (?, ?, ?)
           ON CONFLICT(sid) DO UPDATE SET data = excluded.data, expires = excluded.expires`,
          sid,
          JSON.stringify(sess),
          expires
        );
        // Now and then, clear out expired sessions so the table doesn't grow forever.
        // (Done here rather than on a timer, because Cloudflare Workers don't keep timers running.)
        if (Math.random() < 0.02) await db.run("DELETE FROM sessions WHERE expires < ?", Date.now());
      })(),
      callback
    );
  }

  // Delete a session (used when logging out).
  destroy(sid, callback) {
    finish(db.run("DELETE FROM sessions WHERE sid = ?", sid), callback);
  }

  // Push back the expiry date when the user is active.
  touch(sid, sess, callback) {
    this.set(sid, sess, callback);
  }
}

module.exports = DatabaseStore;
