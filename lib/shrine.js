// lib/shrine.js — the Daily Shrine: spin a fortune wheel once a day for bonus XP and a coding fortune.
// The server decides where the wheel lands (the browser only animates it).

const crypto = require("crypto");
const db = require("../db");

// The wheel's slices, clockwise from the top. `weight` makes the big prizes rarer.
const SEGMENTS = [
  { xp: 3, weight: 6, colour: "#3f9a4a" },
  { xp: 5, weight: 5, colour: "#2f7fd1" },
  { xp: 4, weight: 6, colour: "#c0452f" },
  { xp: 8, weight: 3, colour: "#7d4fd0" },
  { xp: 3, weight: 6, colour: "#2f9e8a" },
  { xp: 10, weight: 2, colour: "#c99a1e" },
  { xp: 5, weight: 5, colour: "#a8312a" },
  { xp: 15, weight: 1, colour: "#d4a937", jackpot: true },
];

const FORTUNES = [
  "A bug you fear today will be a lesson you teach tomorrow.",
  "Name your variables as if the next reader is a sleepy dragon.",
  "Read the error message. It is trying to help you.",
  "Small functions, like small keys, open big doors.",
  "When stuck, try the smallest example: an empty array is a friend.",
  "Your future self will thank you for that comment.",
  "Off by one? Check your < and <= before you check your sanity.",
  "Brute force first, clever second. Slow and correct beats fast and wrong.",
  "Every expert was once a beginner who didn't give up.",
  "A Map lookup is O(1). Your patience is not. Use the Map.",
  "Take a break. Many bugs are solved on the walk to the kitchen.",
  "Explain your code to a rubber duck. It's surprisingly wise.",
  "=== is the honest comparison. == tells white lies.",
  "Today's streak is tomorrow's legend.",
  "Recursion is trusting the smaller version of yourself.",
  "Write the test first, and the bug will have nowhere to hide.",
  "The best code is code you can delete without fear.",
  "Fortune favours the hero who commits often.",
  "If it works, understand why. If it doesn't, understand why too.",
  "Practice is the only sword that never dulls.",
];

function pickSegment() {
  const total = SEGMENTS.reduce((n, s) => n + s.weight, 0);
  let roll = crypto.randomInt(total);
  for (let i = 0; i < SEGMENTS.length; i++) {
    roll -= SEGMENTS[i].weight;
    if (roll < 0) return i;
  }
  return 0;
}

function describe(row) {
  return row ? { segment: row.segment, xp: row.xp, fortune: FORTUNES[row.fortune], jackpot: Boolean(SEGMENTS[row.segment].jackpot) } : null;
}

async function getToday(userId, today) {
  return describe(await db.get("SELECT segment, xp, fortune FROM daily_bonus WHERE user_id = ? AND day = ?", userId, today));
}

// Spin once. Returns { spin, alreadySpun }.
async function spin(userId, today) {
  const existing = await getToday(userId, today);
  if (existing) return { spin: existing, alreadySpun: true };
  const segment = pickSegment();
  const fortune = crypto.randomInt(FORTUNES.length);
  const { changes } = await db.run(
    "INSERT OR IGNORE INTO daily_bonus (user_id, day, segment, xp, fortune) VALUES (?, ?, ?, ?, ?)",
    userId,
    today,
    segment,
    SEGMENTS[segment].xp,
    fortune
  );
  // changes is 0 if another spin was saved a moment earlier: then that one counts.
  return { spin: await getToday(userId, today), alreadySpun: changes === 0 };
}

// The wheel as SVG: equal slices labelled with their XP, starting at the top and going clockwise.
function wheelSvg() {
  const n = SEGMENTS.length;
  const r = 140;
  const point = (angleDeg, radius) => {
    const a = ((angleDeg - 90) * Math.PI) / 180;
    return [150 + radius * Math.cos(a), 150 + radius * Math.sin(a)];
  };
  const slices = SEGMENTS.map((s, i) => {
    const a0 = (i * 360) / n;
    const a1 = ((i + 1) * 360) / n;
    const [x0, y0] = point(a0, r);
    const [x1, y1] = point(a1, r);
    const [tx, ty] = point((a0 + a1) / 2, r * 0.66);
    return `<path d="M150 150 L${x0.toFixed(1)} ${y0.toFixed(1)} A${r} ${r} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)} Z" fill="${s.colour}" stroke="#3b2a17" stroke-width="2"/>
      <text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" text-anchor="middle" dominant-baseline="middle" font-size="${s.jackpot ? 22 : 18}" font-weight="bold" fill="#fff8e0" transform="rotate(${(a0 + a1) / 2} ${tx.toFixed(1)} ${ty.toFixed(1)})">${s.jackpot ? "★15" : s.xp}</text>`;
  }).join("");
  return `<svg class="wheel" viewBox="0 0 300 300" aria-hidden="true">
    <circle cx="150" cy="150" r="146" fill="#3b2a17"/>
    <g class="wheel-spinner" id="wheel-spinner">${slices}
      <circle cx="150" cy="150" r="26" fill="#f0cf6a" stroke="#5c4510" stroke-width="3"/>
      <text x="150" y="156" text-anchor="middle" font-size="16" font-weight="bold" fill="#5c4510">XP</text>
    </g>
    <circle cx="150" cy="150" r="146" fill="none" stroke="#d4a937" stroke-width="5"/>
  </svg>`;
}

module.exports = { SEGMENTS, FORTUNES, spin, getToday, wheelSvg };
