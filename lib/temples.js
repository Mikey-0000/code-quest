// lib/temples.js — weekly temples, their guardians and the sigils they reward.
//
// Every week (Monday to Sunday) is one temple. Sunday's quest is the temple's guardian.
// Clear the temple by defeating the guardian AND solving at least 5 of the week's 7 quests.
// Rewards: +1 Heart Crystal (one more heart every day, up to 8), the temple's sigil, +50 rupees.
// The 7 temples take turns, so each one comes round again every 7 weeks.

const TEMPLES = [
  { id: "ember", name: "Ember Forge", guardian: "The Cinder Wyrm", sigil: "Ember Sigil", color: "#e2572b", glow: "#ffb070" },
  { id: "tide", name: "Tidal Sanctum", guardian: "The Drowned King", sigil: "Tide Sigil", color: "#2f7fd1", glow: "#8cc8ff" },
  { id: "grove", name: "Verdant Hollow", guardian: "The Thornmother", sigil: "Grove Sigil", color: "#3f9a4a", glow: "#a6f0a0" },
  { id: "storm", name: "Storm Spire", guardian: "The Tempest Roc", sigil: "Storm Sigil", color: "#7d4fd0", glow: "#d0b4ff" },
  { id: "stone", name: "Stone Deep", guardian: "The Granite Colossus", sigil: "Stone Sigil", color: "#9a7a52", glow: "#e6cfa8" },
  { id: "moon", name: "Moonlit Crypt", guardian: "The Pale Warden", sigil: "Moon Sigil", color: "#5f6fa8", glow: "#d8e0ff" },
  { id: "star", name: "Star Observatory", guardian: "The Star Devourer", sigil: "Star Sigil", color: "#c99a1e", glow: "#fff0a8" },
];

const TRIALS_NEEDED = 5; // quests solved in the week, including the guardian
const TEMPLE_REWARD = 50; // rupees
const BASE_HEARTS = 3;
const MAX_HEARTS = 8; // so at most 5 Heart Crystals count

// The Monday that starts the week containing `date` ("YYYY-MM-DD").
function weekStartOf(date) {
  const [y, m, d] = date.split("-").map(Number);
  const t = new Date(Date.UTC(y, m - 1, d));
  const daysSinceMonday = (t.getUTCDay() + 6) % 7;
  t.setUTCDate(t.getUTCDate() - daysSinceMonday);
  return t.toISOString().slice(0, 10);
}

function weekEndOf(date) {
  const [y, m, d] = weekStartOf(date).split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + 6)).toISOString().slice(0, 10);
}

// Which temple a week belongs to. Weeks are counted from Monday 5 January 1970.
function templeForDate(date) {
  const start = Date.parse(weekStartOf(date) + "T00:00:00Z");
  const weekNumber = Math.round((start - Date.UTC(1970, 0, 5)) / (7 * 24 * 60 * 60 * 1000));
  return TEMPLES[((weekNumber % TEMPLES.length) + TEMPLES.length) % TEMPLES.length];
}

function isGuardianDay(date) {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay() === 0; // Sunday
}

function templeById(id) {
  return TEMPLES.find((t) => t.id === id);
}

module.exports = {
  TEMPLES,
  TRIALS_NEEDED,
  TEMPLE_REWARD,
  BASE_HEARTS,
  MAX_HEARTS,
  weekStartOf,
  weekEndOf,
  templeForDate,
  isGuardianDay,
  templeById,
};
