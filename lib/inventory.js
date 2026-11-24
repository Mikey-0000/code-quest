// lib/inventory.js — the adventurer's gear and treasures.
//
// Gear unlocks by reaching hero levels, clearing temples and completing World Map locations.
// The best unlocked item in each slot is equipped automatically and shown on the avatar.
// Everything is worked out from your progress, so nothing extra is stored.

const db = require("../db");
const progress = require("./progress");
const { levelInfo } = require("./levels");
const { LOCATIONS } = require("../challenges/map");

// unlock: { level: n } | { location: id } (all 25 questions solved) | { temples: n } (temples cleared)
const GEAR = [
  // Weapons
  { id: "wooden-sword", slot: "weapon", tier: 1, name: "Wooden Sword", description: "Every legend starts with a stick.", unlock: { level: 1 } },
  { id: "iron-sword", slot: "weapon", tier: 2, name: "Iron Sword", description: "Honest steel for an honest coder.", unlock: { level: 3 } },
  { id: "runed-sword", slot: "weapon", tier: 3, name: "Runed Sword", description: "Its blade glows when a test passes.", unlock: { level: 6 } },
  { id: "champions-blade", slot: "weapon", tier: 4, name: "Champion's Blade", description: "Earned in the Proving Grounds.", unlock: { location: "grounds" } },
  { id: "sword-of-life", slot: "weapon", tier: 5, name: "Sword of Life", description: "A living blade that grew from all four treasures. The legend's final reward.", unlock: { allTreasures: true } },
  // Shields
  { id: "plank-shield", slot: "shield", tier: 1, name: "Plank Shield", description: "Nailed together from an old crate.", unlock: { level: 2 } },
  { id: "iron-shield", slot: "shield", tier: 2, name: "Iron Shield", description: "Blocks off-by-one errors.", unlock: { level: 5 } },
  { id: "gilded-shield", slot: "shield", tier: 3, name: "Gilded Kite Shield", description: "Polished to a mirror shine.", unlock: { level: 8 } },
  { id: "sigil-ward", slot: "shield", tier: 4, name: "Sigil-ward Shield", description: "Bears the mark of a cleared temple.", unlock: { temples: 1 } },
  // Armour
  { id: "travel-tunic", slot: "armour", tier: 1, name: "Elven Ranger Tunic", description: "Deep teal with gold leaf trim, made for long journeys.", unlock: { level: 1 } },
  { id: "leather-jerkin", slot: "armour", tier: 2, name: "Leather Jerkin", description: "Tough leather with brass buckles.", unlock: { level: 4 } },
  { id: "chainmail", slot: "armour", tier: 3, name: "Chainmail", description: "A thousand tiny loops, like a good algorithm.", unlock: { level: 7 } },
  { id: "gilded-plate", slot: "armour", tier: 4, name: "Gilded Plate", description: "Armour fit for a Legend.", unlock: { level: 10 } },
  // Location gear
  { id: "swiftstep-boots", slot: "boots", tier: 1, name: "Swiftstep Boots", description: "Winged boots from Syntax Village.", unlock: { location: "village" } },
  { id: "starlit-cloak", slot: "cloak", tier: 1, name: "Starlit Cloak", description: "Woven under the Numeral Peaks' night sky.", unlock: { location: "peaks" } },
  { id: "architects-helm", slot: "helm", tier: 1, name: "Architect's Helm", description: "Sees the structure behind everything.", unlock: { location: "citadel" } },
];

const SLOTS = [
  { id: "weapon", name: "Sword" },
  { id: "shield", name: "Shield" },
  { id: "armour", name: "Armour" },
  { id: "boots", name: "Boots" },
  { id: "cloak", name: "Cloak" },
  { id: "helm", name: "Helm" },
];

// One treasure per World Map location, for solving all 25 of its questions.
const TREASURES = [
  { id: "scribes-quill", location: "village", name: "Scribe's Quill", description: "Writes code that never needs a second draft." },
  { id: "astrolabe", location: "peaks", name: "Astrolabe", description: "Measures the stars and the primes between them." },
  { id: "blueprint-codex", location: "citadel", name: "Blueprint Codex", description: "Every pattern an architect could need." },
  { id: "proving-laurel", location: "grounds", name: "Proving Laurel", description: "Worn by those who conquered every trial." },
];

function unlockHint(unlock) {
  if (unlock.allTreasures) return "Collect all four treasures";
  if (unlock.level) return `Reach level ${unlock.level}`;
  if (unlock.temples) return "Clear a temple";
  const place = LOCATIONS.find((l) => l.id === unlock.location);
  return `Complete ${place ? place.name : unlock.location}`;
}

// The facts unlocks depend on.
async function getFacts(userId) {
  const [rows, xp, relics] = await Promise.all([
    db.all("SELECT question_id FROM map_progress WHERE user_id = ?", userId),
    progress.totalXp(userId),
    progress.getRelics(userId),
  ]);
  const solvedByLocation = {};
  for (const l of LOCATIONS) solvedByLocation[l.id] = 0;
  for (const row of rows) {
    const loc = row.question_id.split("-")[0];
    if (loc in solvedByLocation) solvedByLocation[loc]++;
  }
  const completeLocations = new Set(
    LOCATIONS.filter((l) => solvedByLocation[l.id] >= l.questions.length).map((l) => l.id)
  );
  return {
    xp,
    level: levelInfo(xp),
    temples: relics.heartCrystals, // one Heart Crystal per cleared temple
    completeLocations,
    solvedByLocation,
  };
}

function isUnlocked(unlock, facts) {
  if (unlock.allTreasures) return LOCATIONS.every((l) => facts.completeLocations.has(l.id));
  if (unlock.level) return facts.level.level >= unlock.level;
  if (unlock.temples) return facts.temples >= unlock.temples;
  return facts.completeLocations.has(unlock.location);
}

// Everything the inventory page and the avatar need.
async function getInventory(userId) {
  const facts = await getFacts(userId);
  const gear = GEAR.map((g) => ({ ...g, unlocked: isUnlocked(g.unlock, facts), hint: unlockHint(g.unlock) }));
  const equipped = {};
  for (const slot of SLOTS) {
    const best = gear.filter((g) => g.slot === slot.id && g.unlocked).sort((a, b) => b.tier - a.tier)[0];
    equipped[slot.id] = best ? best.id : null;
  }
  const treasures = TREASURES.map((t) => {
    const place = LOCATIONS.find((l) => l.id === t.location);
    return {
      ...t,
      unlocked: facts.completeLocations.has(t.location),
      locationName: place.name,
      solved: facts.solvedByLocation[t.location],
      total: place.questions.length,
    };
  });
  return { facts, level: facts.level, gear, equipped, treasures, slots: SLOTS };
}

// Ids of every unlocked piece of gear and treasure (to spot new unlocks).
async function unlockedIds(userId) {
  const inv = await getInventory(userId);
  return new Set([...inv.gear.filter((g) => g.unlocked), ...inv.treasures.filter((t) => t.unlocked)].map((x) => x.id));
}

// What's newly unlocked since `before` (a set from unlockedIds), with names for the announcement.
async function newUnlocks(before, userId) {
  const inv = await getInventory(userId);
  return [...inv.gear, ...inv.treasures]
    .filter((x) => x.unlocked && !before.has(x.id))
    .map((x) => ({ id: x.id, name: x.name, description: x.description, kind: x.slot ? "gear" : "treasure" }));
}

module.exports = { GEAR, SLOTS, TREASURES, getInventory, unlockedIds, newUnlocks };
