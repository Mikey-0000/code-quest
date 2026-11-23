// lib/levels.js — hero levels, from experience (XP): every rupee you've earned, plus
// 10 XP per World Map question solved (see totalXp in progress.js).
//
// Each level needs 25 more XP than the last one did:
//   Lv 1 at 0, Lv 2 at 25, Lv 3 at 75, Lv 4 at 150, Lv 5 at 250 ... Lv 10 at 1125.

const TITLES = [
  "Wanderer", // 1
  "Apprentice", // 2
  "Squire", // 3
  "Adventurer", // 4
  "Knight", // 5
  "Dungeon Delver", // 6
  "Rune Scholar", // 7
  "Champion", // 8
  "Hero of Code", // 9
  "Legend", // 10
];
const STEP = 25;

// Rupees needed to reach a level.
function rupeesForLevel(level) {
  return (STEP * level * (level - 1)) / 2;
}

function titleFor(level) {
  if (level <= TITLES.length) return TITLES[level - 1];
  return `Legend ${"★".repeat(Math.min(level - TITLES.length, 5))}`; // beyond Lv 10
}

// Everything the pages need to show your level and progress bar.
function levelInfo(xp) {
  let level = 1;
  while (rupeesForLevel(level + 1) <= xp) level++;
  const start = rupeesForLevel(level);
  const next = rupeesForLevel(level + 1);
  return {
    level,
    title: titleFor(level),
    nextTitle: titleFor(level + 1),
    xp,
    levelStart: start,
    nextLevelAt: next,
    toNext: next - xp,
    progress: (xp - start) / (next - start), // 0 to 1
  };
}

module.exports = { levelInfo, rupeesForLevel, titleFor };
