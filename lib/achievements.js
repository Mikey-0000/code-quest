// lib/achievements.js — the trophies in the Trophy Hall.
//
// Each trophy has a test that looks at "facts" about your play (worked out in progress.js).
// Nothing extra is stored: trophies are recalculated from your attempts, so they can never
// get out of step with your history. To add one, add an entry here.

const ACHIEVEMENTS = [
  { id: "first-quest", name: "First Steps", icon: "★", description: "Complete your first quest.", test: (f) => f.solved >= 1 },
  { id: "ten-quests", name: "Seasoned", icon: "10", description: "Complete 10 quests.", test: (f) => f.solved >= 10 },
  { id: "fifty-quests", name: "Veteran", icon: "50", description: "Complete 50 quests.", test: (f) => f.solved >= 50 },
  { id: "flawless", name: "Untouchable", icon: "♥", description: "Complete a quest without losing a heart.", test: (f) => f.flawless >= 1 },
  { id: "flawless-10", name: "Iron Will", icon: "♥♥", description: "Complete 10 quests without losing a heart.", test: (f) => f.flawless >= 10 },
  { id: "last-stand", name: "Last Stand", icon: "!", description: "Complete a quest after losing all 3 hearts.", test: (f) => f.lastStand >= 1 },
  { id: "streak-3", name: "Kindled", icon: "3", description: "Reach a 3-day streak.", test: (f) => f.longest >= 3 },
  { id: "streak-7", name: "Torchbearer", icon: "7", description: "Reach a 7-day streak.", test: (f) => f.longest >= 7 },
  { id: "streak-30", name: "Eternal Flame", icon: "30", description: "Reach a 30-day streak.", test: (f) => f.longest >= 30 },
  { id: "medium", name: "Into the Depths", icon: "◆", description: "Complete a medium quest.", test: (f) => f.medium >= 1 },
  { id: "hard", name: "Dragon Slayer", icon: "⚔", description: "Complete a hard quest.", test: (f) => f.hard >= 1 },
  { id: "rupees-500", name: "Treasure Hoard", icon: "◈", description: "Earn 500 rupees in total.", test: (f) => f.rupees >= 500 },
  { id: "temple-1", name: "Temple Conqueror", icon: "♜", description: "Clear your first temple.", test: (f) => f.templesCleared >= 1 },
  { id: "sigils-7", name: "Keeper of Seven", icon: "✷", description: "Collect all seven sigils.", test: (f) => f.sigils >= 7 },
  { id: "bug-slayer", name: "Bug Slayer", icon: "✗", description: "Fix 10 bugs in one Bug Hunt.", test: (f) => f.bugsBest >= 10 },
  { id: "exterminator", name: "Exterminator", icon: "✶", description: "Fix every bug in a single Bug Hunt.", test: (f) => f.bugsBest >= 30 },
];

// Every trophy, marked unlocked or not.
function evaluate(facts) {
  return ACHIEVEMENTS.map(({ test, ...a }) => ({ ...a, unlocked: Boolean(test(facts)) }));
}

// Trophies unlocked in `after` that weren't unlocked in `before`.
function newlyUnlocked(beforeFacts, afterFacts) {
  return ACHIEVEMENTS.filter((a) => !a.test(beforeFacts) && a.test(afterFacts)).map(({ test, ...a }) => a);
}

module.exports = { ACHIEVEMENTS, evaluate, newlyUnlocked };
