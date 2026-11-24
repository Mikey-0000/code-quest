// routes/quest.js — today's challenge, practising past challenges, and saving Submits.

const express = require("express");
const challenges = require("../lib/challenges");
const progress = require("../lib/progress");
const { requireLogin } = require("./auth");
const { sigilSvg } = require("../lib/sigils");
const inventory = require("../lib/inventory");
const mistakes = require("../lib/mistakes");
const help = require("../lib/help");
const { iconSvg, avatarSvg } = require("../lib/gearArt");

const router = express.Router();
const EXAMPLE_COUNT = 2; // how many tests are shown to the player as examples
const MAX_CODE_LENGTH = 50000; // characters; far more than any answer needs
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

// Shared by today's page and practice pages.
function renderChallengePage(res, { challenge, day, rules, practice, temple = null }) {
  // Everything the browser needs. "<" is escaped so nothing inside the data
  // can ever close the <script> tag it's placed in.
  const pageData = JSON.stringify({
    date: challenge.date,
    functionName: challenge.functionName,
    starterCode: challenge.starterCode,
    tests: challenge.tests,
    exampleCount: EXAMPLE_COUNT,
    difficulty: challenge.difficulty,
    practice,
    rules,
    day,
  }).replace(/</g, "\\u003c");

  res.render("challenge", {
    title: challenge.title,
    challenge,
    examples: challenge.tests.slice(0, EXAMPLE_COUNT),
    rules,
    practice,
    temple,
    day,
    pageData,
  });
}

// ---------- Today's challenge ----------
router.get("/challenge", requireLogin, async (req, res) => {
  const userId = req.session.userId;
  const challenge = await challenges.getTodaysChallenge();
  const [day, { priorStreak }, hintPenalty, temple] = await Promise.all([
    progress.getDayState(userId, challenge.date),
    progress.getStreaks(userId, challenge.date),
    help.dailyHintPenalty(userId, challenge.date),
    progress.getTempleStatus(userId, challenge.date),
  ]);
  const rules = {
    baseReward: progress.BASE_REWARD[challenge.difficulty],
    heartBonus: progress.HEART_BONUS,
    priorStreak,
    streakBonus: progress.streakBonusFor(priorStreak), // what today's streak bonus would be
    streakPerDay: progress.STREAK_BONUS_PER_DAY,
    streakCap: progress.STREAK_BONUS_CAP,
    hintCost: help.HINT_COST,
    hintPenalty,
  };
  renderChallengePage(res, { challenge, day, rules, practice: false, temple });
});

// ---------- Practise a past day's challenge (never scored) ----------
router.get("/practice/:date", requireLogin, async (req, res, next) => {
  const { date } = req.params;
  const today = challenges.todayString();
  if (date === today) return res.redirect("/challenge");
  // Only past days that had a quest (so you can't peek at future ones).
  const challenge = DATE_PATTERN.test(date) && date < today ? await challenges.getChallengeForDate(date) : null;
  if (!challenge) return next(); // falls through to the 404 page
  renderChallengePage(res, { challenge, day: null, rules: null, practice: true });
});

// ---------- Saving a Submit ----------
// The browser runs the tests and sends the result here as JSON.
router.post("/api/attempts", express.json({ limit: "200kb" }), async (req, res) => {
  if (!req.session.userId) return res.status(401).json({ error: "You've been logged out. Log in again to save." });

  const { date, code, passed, testsPassed } = req.body || {};
  const challenge = await challenges.getTodaysChallenge();

  // Check the data looks right before saving anything.
  if (date !== challenge.date) {
    return res.status(409).json({ error: "A new day has begun! Reload the page for today's quest." });
  }
  if (typeof code !== "string" || code.length > MAX_CODE_LENGTH) {
    return res.status(400).json({ error: "Your code is missing or too long." });
  }
  const testsTotal = challenge.tests.length;
  if (typeof passed !== "boolean" || !Number.isInteger(testsPassed) || testsPassed < 0 || testsPassed > testsTotal) {
    return res.status(400).json({ error: "The test results didn't make sense." });
  }
  if (passed !== (testsPassed === testsTotal)) {
    return res.status(400).json({ error: "The test results didn't add up." });
  }

  const gearBefore = await inventory.unlockedIds(req.session.userId);
  const result = await progress.recordAttempt({
    userId: req.session.userId,
    challenge,
    code,
    passed,
    testsPassed,
    testsTotal,
  });
  // A failed Submit goes into the Mistake Journal, with a guess at what went wrong.
  if (!passed && !result.alreadySolved) {
    const f = req.body.failure && typeof req.body.failure === "object" ? req.body.failure : {};
    const text = (v) => (v === undefined || v === null ? undefined : String(v).slice(0, 500));
    const ids = await mistakes.log(req.session.userId, {
      source: "daily",
      ref: challenge.date,
      title: challenge.title,
      code,
      failure: { timedOut: Boolean(f.timedOut), error: text(f.error), actual: text(f.actual), expected: text(f.expected) },
    });
    result.mistakes = ids.map((id) => ({ id, name: mistakes.CATEGORIES[id].name, tip: mistakes.CATEGORIES[id].tip }));
  }
  // New gear from levelling up or clearing a temple, with its artwork for the announcement.
  result.newGear = (await inventory.newUnlocks(gearBefore, req.session.userId)).map((g) => ({ ...g, svg: iconSvg(g.id) }));
  if (result.newGear.length) result.avatar = avatarSvg((await inventory.getInventory(req.session.userId)).equipped);
  // The sigil artwork for the temple-cleared ceremony.
  if (result.temple && result.temple.cleared) {
    result.temple.svg = sigilSvg(result.temple.templeId, { className: "ceremony-sigil" });
  }
  res.json(result);
});

module.exports = router;
