// routes/library.js — the Handbook (message in a bottle), the Treasure Map roadmap and Bug Hunt.

const express = require("express");
const { requireLogin } = require("./auth");
const handbook = require("../content/handbook");
const roadmap = require("../content/roadmap");
const { LOCATIONS } = require("../challenges/map");
const mapProgress = require("../lib/mapProgress");
const challenges = require("../lib/challenges");
const progress = require("../lib/progress");
const inventory = require("../lib/inventory");
const bughunt = require("../lib/bughunt");
const achievements = require("../lib/achievements");
const { levelInfo } = require("../lib/levels");
const { iconSvg } = require("../lib/gearArt");
const { inlineCode } = require("../lib/format");

const router = express.Router();

// Every World Map question by id, e.g. "village-3" -> { location, number, title }
const questionLookup = {};
for (const l of LOCATIONS) for (const q of l.questions) questionLookup[q.id] = { location: l.id, number: q.number, title: q.title };

// ---------- The Handbook ----------
router.get("/handbook", requireLogin, (req, res) => {
  res.render("handbook", { title: "The Handbook", chapters: handbook, questionLookup, inlineCode });
});

// ---------- The Treasure Map ----------
router.get("/treasure-map", requireLogin, async (req, res) => {
  const { solved } = await mapProgress.getMapProgress(req.session.userId);
  const marks = roadmap.map((m) => {
    const questions = m.practice.map((id) => ({ id, ...questionLookup[id], solved: solved.has(id) }));
    const done = questions.filter((q) => q.solved).length;
    return { ...m, questions, solved: done, total: questions.length, found: done === questions.length };
  });
  res.render("treasure-map", { title: "Treasure Map", marks, inlineCode });
});

// ---------- Bug Hunt ----------
router.get("/bug-hunt", requireLogin, async (req, res) => {
  const stats = await bughunt.getStats(req.session.userId, challenges.todayString());
  const pageData = JSON.stringify({
    puzzles: bughunt.puzzles.map(({ goal, lines, bug, fix, why }) => ({ goal, lines, bug, fix, why })),
    stats,
    maxPointsPerBug: bughunt.MAX_POINTS_PER_BUG,
  }).replace(/</g, "\\u003c");
  res.render("bug-hunt", { title: "Bug Hunt", stats, pageData });
});

router.post("/api/bughunt/finish", express.json({ limit: "10kb" }), async (req, res) => {
  if (!req.session.userId) return res.status(401).json({ error: "You've been logged out." });
  const userId = req.session.userId;
  const { score, squashed } = req.body || {};

  const [xpBefore, gearBefore, factsBefore] = await Promise.all([
    progress.totalXp(userId),
    inventory.unlockedIds(userId),
    progress.getAchievementFacts(userId),
  ]);
  const levelBefore = levelInfo(xpBefore).level;

  const result = await bughunt.recordRun(userId, challenges.todayString(), { score, squashed });
  if (!result) return res.status(400).json({ error: "That score doesn't add up." });

  const [xp, newGear, factsAfter] = await Promise.all([
    progress.totalXp(userId),
    inventory.newUnlocks(gearBefore, userId),
    progress.getAchievementFacts(userId),
  ]);
  const level = levelInfo(xp);
  res.json({
    ...result,
    level,
    leveledUp: level.level > levelBefore,
    newGear: newGear.map((g) => ({ ...g, svg: iconSvg(g.id) })),
    newAchievements: achievements.newlyUnlocked(factsBefore, factsAfter),
  });
});

// ---------- The Spellbook (free coding playground) ----------
const spells = require("../content/spells");
router.get("/spellbook", requireLogin, (req, res) => {
  res.render("spellbook", { title: "The Spellbook", spells, spellData: JSON.stringify(spells).replace(/</g, "\\u003c") });
});

// ---------- The Observatory (algorithm visualisations) ----------
router.get("/observatory", requireLogin, (req, res) => {
  res.render("observatory", { title: "The Observatory" });
});

// ---------- The Daily Shrine ----------
const shrine = require("../lib/shrine");
router.get("/shrine", requireLogin, async (req, res) => {
  const today = await shrine.getToday(req.session.userId, challenges.todayString());
  res.render("shrine", {
    title: "The Daily Shrine",
    today,
    wheel: shrine.wheelSvg(),
    shrineData: JSON.stringify({ today, segments: shrine.SEGMENTS.length }).replace(/</g, "\\u003c"),
  });
});

router.post("/api/shrine/spin", async (req, res) => {
  if (!req.session.userId) return res.status(401).json({ error: "You've been logged out." });
  const userId = req.session.userId;
  const levelBefore = levelInfo(await progress.totalXp(userId)).level;
  const result = await shrine.spin(userId, challenges.todayString());
  if (result.alreadySpun) return res.status(409).json({ error: "The wheel has already turned for you today.", ...result });
  const level = levelInfo(await progress.totalXp(userId));
  res.json({ ...result, level, leveledUp: level.level > levelBefore });
});

module.exports = router;
