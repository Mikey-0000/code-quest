// routes/quest.js — today's challenge page and saving Submits.

const express = require("express");
const challenges = require("../lib/challenges");
const progress = require("../lib/progress");
const { requireLogin } = require("./auth");

const router = express.Router();
const EXAMPLE_COUNT = 2; // how many tests are shown to the player as examples
const MAX_CODE_LENGTH = 50000; // characters; far more than any answer needs

// ---------- The challenge page ----------
router.get("/challenge", requireLogin, (req, res) => {
  const challenge = challenges.getTodaysChallenge();
  const day = progress.getDayState(req.session.userId, challenge.date);
  const { priorStreak } = progress.getStreaks(req.session.userId, challenge.date);
  const rules = {
    baseReward: progress.BASE_REWARD[challenge.difficulty],
    heartBonus: progress.HEART_BONUS,
    priorStreak,
    streakBonus: progress.streakBonusFor(priorStreak), // what today's streak bonus would be
    streakPerDay: progress.STREAK_BONUS_PER_DAY,
    streakCap: progress.STREAK_BONUS_CAP,
  };

  // Everything the browser needs. "<" is escaped so nothing inside the data
  // can ever close the <script> tag it's placed in.
  const pageData = JSON.stringify({
    date: challenge.date,
    functionName: challenge.functionName,
    starterCode: challenge.starterCode,
    tests: challenge.tests,
    exampleCount: EXAMPLE_COUNT,
    difficulty: challenge.difficulty,
    rules,
    day,
  }).replace(/</g, "\\u003c");

  res.render("challenge", {
    title: challenge.title,
    challenge,
    examples: challenge.tests.slice(0, EXAMPLE_COUNT),
    rules,
    pageData,
  });
});

// ---------- Saving a Submit ----------
// The browser runs the tests and sends the result here as JSON.
router.post("/api/attempts", express.json({ limit: "200kb" }), (req, res) => {
  if (!req.session.userId) return res.status(401).json({ error: "You've been logged out. Log in again to save." });

  const { date, code, passed, testsPassed } = req.body || {};
  const challenge = challenges.getTodaysChallenge();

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

  const result = progress.recordAttempt({
    userId: req.session.userId,
    challenge,
    code,
    passed,
    testsPassed,
    testsTotal,
  });
  res.json(result);
});

module.exports = router;
