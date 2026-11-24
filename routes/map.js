// routes/map.js — the World Map: four locations of practice questions, separate from the daily quest.

const express = require("express");
const { LOCATIONS, getLocation, getQuestion } = require("../challenges/map");
const mapProgress = require("../lib/mapProgress");
const { requireLogin } = require("./auth");
const progress = require("../lib/progress");
const inventory = require("../lib/inventory");
const { levelInfo } = require("../lib/levels");
const { iconSvg, avatarSvg } = require("../lib/gearArt");

// Solve a question and work out the rewards: XP, level-ups, new gear and treasures.
async function solveWithRewards(userId, location, question, code) {
  const [xpBefore, gearBefore] = await Promise.all([progress.totalXp(userId), inventory.unlockedIds(userId)]);
  const levelBefore = levelInfo(xpBefore).level;
  const result = await mapProgress.markSolved(userId, location, question, code);
  const level = levelInfo(await progress.totalXp(userId));
  const newGear = (await inventory.newUnlocks(gearBefore, userId)).map((g) => ({ ...g, svg: iconSvg(g.id) }));
  return {
    ...result,
    xpGained: result.newlySolved ? progress.MAP_XP : 0,
    level,
    leveledUp: level.level > levelBefore,
    newGear,
    avatar: newGear.length ? avatarSvg((await inventory.getInventory(userId)).equipped) : null,
  };
}

const router = express.Router();
const EXAMPLE_COUNT = 2;
const MAX_CODE_LENGTH = 50000;

// ---------- The map ----------
router.get("/map", requireLogin, async (req, res) => {
  const progress = await mapProgress.getMapProgress(req.session.userId);
  res.render("map", {
    title: "World Map",
    locations: LOCATIONS.map((l) => ({ ...l, progress: progress.locations.find((p) => p.id === l.id) })),
    overall: progress.overall,
  });
});

// ---------- One location: its 25 questions ----------
router.get("/map/:location", requireLogin, async (req, res, next) => {
  const location = getLocation(req.params.location);
  if (!location) return next(); // 404
  const progress = await mapProgress.getMapProgress(req.session.userId);
  res.render("map-location", {
    title: location.name,
    location,
    // What you win for solving every question here
    rewards: [
      ...inventory.GEAR.filter((g) => g.unlock.location === location.id),
      ...inventory.TREASURES.filter((t) => t.location === location.id),
    ],
    progress: progress.locations.find((p) => p.id === location.id),
    solved: progress.solved,
  });
});

// ---------- One question ----------
router.get("/map/:location/:number", requireLogin, async (req, res, next) => {
  const location = getLocation(req.params.location);
  const number = Number(req.params.number);
  const question = location && Number.isInteger(number) ? getQuestion(location.id, number) : null;
  if (!question) return next(); // 404

  const progress = await mapProgress.getMapProgress(req.session.userId);
  const solved = progress.solved.has(question.id);
  const total = location.questions.length;
  const nav = {
    prev: number > 1 ? `/map/${location.id}/${number - 1}` : null,
    next: number < total ? `/map/${location.id}/${number + 1}` : null,
  };

  // What the browser needs. Quiz answers are NOT sent: the server checks them.
  const pageData = {
    id: question.id,
    kind: question.kind,
    locationId: location.id,
    solved,
    next: nav.next,
  };
  if (question.kind === "code") {
    Object.assign(pageData, {
      functionName: question.fn,
      starterCode: question.starterCode,
      savedCode: solved ? await mapProgress.getSavedCode(req.session.userId, question.id) : null,
      tests: question.tests,
      exampleCount: EXAMPLE_COUNT,
    });
  }

  res.render("map-question", {
    title: question.title,
    location,
    question,
    examples: question.kind === "code" ? question.tests.slice(0, EXAMPLE_COUNT) : [],
    progress: progress.locations.find((p) => p.id === location.id),
    solved,
    nav,
    pageData: JSON.stringify(pageData).replace(/</g, "\\u003c"),
  });
});

// ---------- Saving progress ----------
function findQuestion(questionId) {
  const match = typeof questionId === "string" && questionId.match(/^([a-z]+)-(\d+)$/);
  if (!match) return {};
  const location = getLocation(match[1]);
  const question = location ? getQuestion(location.id, Number(match[2])) : null;
  return question ? { location, question } : {};
}

// A code question: the browser ran every test and they all passed.
router.post("/api/map/solve", express.json({ limit: "200kb" }), async (req, res) => {
  if (!req.session.userId) return res.status(401).json({ error: "You've been logged out. Log in again to save." });
  const { questionId, code, testsPassed } = req.body || {};
  const { location, question } = findQuestion(questionId);
  if (!question || question.kind !== "code") return res.status(404).json({ error: "No such question." });
  if (typeof code !== "string" || code.length > MAX_CODE_LENGTH) return res.status(400).json({ error: "Your code is missing or too long." });
  if (testsPassed !== question.tests.length) return res.status(400).json({ error: "Every test has to pass first." });
  res.json(await solveWithRewards(req.session.userId, location, question, code));
});

// A quiz question: the server checks the chosen option.
router.post("/api/map/answer", express.json({ limit: "10kb" }), async (req, res) => {
  if (!req.session.userId) return res.status(401).json({ error: "You've been logged out. Log in again to save." });
  const { questionId, choice } = req.body || {};
  const { location, question } = findQuestion(questionId);
  if (!question || question.kind !== "quiz") return res.status(404).json({ error: "No such question." });
  if (!Number.isInteger(choice) || choice < 0 || choice >= question.options.length) {
    return res.status(400).json({ error: "Pick one of the options." });
  }
  if (choice !== question.answer) return res.json({ correct: false });
  res.json({
    correct: true,
    answer: question.answer,
    explanation: question.explanation,
    ...(await solveWithRewards(req.session.userId, location, question, null)),
  });
});

module.exports = router;
