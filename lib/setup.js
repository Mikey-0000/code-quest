// lib/setup.js — get the database ready before the first request is handled:
// create/upgrade the tables, then copy challenges/bank.js in if it has changed.
// Runs once per server start (or once per Cloudflare Worker instance).

const db = require("../db");
const challenges = require("./challenges");

let ready = null;

function ensureReady() {
  if (!ready) {
    ready = (async () => {
      await db.migrate();
      return challenges.syncBankIfChanged();
    })().catch((err) => {
      ready = null; // try again on the next request
      throw err;
    });
  }
  return ready;
}

module.exports = { ensureReady };
