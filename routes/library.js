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
router.get("/treasure-map", requireLogin, (req, res) => {
  const { solved } = mapProgress.getMapProgress(req.session.userId);
  const marks = roadmap.map((m) => {
    const questions = m.practice.map((id) => ({ id, ...questionLookup[id], solved: solved.has(id) }));
    const done = questions.filter((q) => q.solved).length;
    return { ...m, questions, solved: done, total: questions.length, found: done === questions.length };
  });
  res.render("treasure-map", { title: "Treasure Map", marks, inlineCode });
});

// ---------- Bug Hunt ----------
router.get("/bug-hunt", requireLogin, (req, res) => {
  const stats = bughunt.getStats(req.session.userId, challenges.todayString());
  const pageData = JSON.stringify({
    puzzles: bughunt.puzzles.map(({ goal, lines, bug, fix, why }) => ({ goal, lines, bug, fix, why })),
    stats,
    maxPointsPerBug: bughunt.MAX_POINTS_PER_BUG,
  }).replace(/</g, "\\u003c");
  res.render("bug-hunt", { title: "Bug Hunt", stats, pageData });
});

router.post("/api/bughunt/finish", express.json({ limit: "10kb" }), (req, res) => {
  if (!req.session.userId) return res.status(401).json({ error: "You've been logged out." });
  const userId = req.session.userId;
  const { score, squashed } = req.body || {};

  const levelBefore = levelInfo(progress.totalXp(userId)).level;
  const gearBefore = inventory.unlockedIds(userId);
  const factsBefore = progress.getAchievementFacts(userId);

  const result = bughunt.recordRun(userId, challenges.todayString(), { score, squashed });
  if (!result) return res.status(400).json({ error: "That score doesn't add up." });

  const level = levelInfo(progress.totalXp(userId));
  res.json({
    ...result,
    level,
    leveledUp: level.level > levelBefore,
    newGear: inventory.newUnlocks(gearBefore, userId).map((g) => ({ ...g, svg: iconSvg(g.id) })),
    newAchievements: achievements.newlyUnlocked(factsBefore, progress.getAchievementFacts(userId)),
  });
});

module.exports = router;
