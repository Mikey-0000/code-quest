// lib/clock.js — dates and times in the quest's time zone.
//
// The daily quest changes at midnight in QUEST_TIMEZONE (e.g. "Europe/London"). If it isn't set,
// the computer's own time zone is used. Cloudflare's servers run on UTC, so wrangler.jsonc sets it.

const pad = (n) => String(n).padStart(2, "0");

function zone() {
  return process.env.QUEST_TIMEZONE || undefined;
}

// "YYYY-MM-DD" for a moment in time.
function dateString(moment = new Date()) {
  const timeZone = zone();
  if (timeZone) {
    // The en-CA format is already YYYY-MM-DD.
    return new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(moment);
  }
  return `${moment.getFullYear()}-${pad(moment.getMonth() + 1)}-${pad(moment.getDate())}`;
}

// "19:35" for a moment in time.
function timeString(moment) {
  return moment.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: zone() });
}

// A UTC database timestamp like "2026-11-23 19:35:37" as a Date.
function fromDatabase(utcTimestamp) {
  return new Date(utcTimestamp.replace(" ", "T") + "Z");
}

module.exports = { dateString, timeString, fromDatabase };
