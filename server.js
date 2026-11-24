// server.js — run the app with Node, using a local SQLite file for the database.
// Run it with:  npm run dev   then open http://localhost:3000
// (On Cloudflare, worker.js is used instead: see wrangler.jsonc.)

const db = require("./db");
db.use(require("./db/sqliteBackend")); // the database is db/quest.sqlite (or QUEST_DB)

const { createApp } = require("./app");
const setup = require("./lib/setup");

const PORT = process.env.PORT || 3000;

let app;
try {
  app = createApp();
} catch (err) {
  console.error(err.message);
  process.exit(1);
}

// Start the server when this file is run directly (npm run dev / npm start).
// Tests load the app without starting it, so they can pick their own port.
if (require.main === module) {
  setup
    .ensureReady()
    .then(({ count }) => {
      console.log(`Loaded ${count} challenges.`);
      app.listen(PORT, () => {
        console.log(`Quest begins at http://localhost:${PORT}`);
      });
    })
    .catch((err) => {
      console.error("Couldn't open the database:", err);
      process.exit(1);
    });
}

module.exports = app;
