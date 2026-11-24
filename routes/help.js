// routes/help.js — hint scrolls, model solutions, the Solution Library and the Mistake Journal.

const express = require("express");
const db = require("../db");
const { requireLogin } = require("./auth");
const challenges = require("../lib/challenges");
const solutions = require("../challenges/solutions");
const { LOCATIONS, getLocation, getQuestion } = require("../challenges/map");
const help = require("../lib/help");
const mistakes = require("../lib/mistakes");
const mapProgress = require("../lib/mapProgress");
const { inlineCode } = require("../lib/format");

const router = express.Router();
const DATE = /^\d{4}-\d{2}-\d{2}$/;

// Work out which question a request is about, and what the player is allowed to see.
//   kind "daily":    ref = a date. Today's quest costs rupees per hint.
//   kind "practice": ref = a past date (free hints).
//   kind "map":      ref = a World Map question id (free hints).
async function resolve(userId, kind, ref) {
  const today = challenges.todayString();
  if ((kind === "daily" || kind === "practice") && DATE.test(ref || "") && ref <= today) {
    const challenge = await challenges.getChallengeForDate(ref);
    if (!challenge) return null;
    const isToday = ref === today;
    const solvedRow = await db.get("SELECT code FROM attempts WHERE user_id = ? AND challenge_date = ? AND passed = 1", userId, ref);
    return {
      title: challenge.title,
      description: challenge.description,
      fn: challenge.functionName,
      entry: solutions.forDaily(challenge.slug),
      scope: isToday && kind === "daily" ? `daily:${ref}` : `practice:${ref}`,
      hintCost: isToday && kind === "daily" && !solvedRow ? help.HINT_COST : 0,
      solved: Boolean(solvedRow),
      yourCode: solvedRow ? solvedRow.code : null,
      // Solutions for today only once solved, so they can't spoil today's quest
      canSee: Boolean(solvedRow) || !isToday,
      canReveal: false,
      link: isToday ? "/challenge" : `/practice/${ref}`,
    };
  }
  if (kind === "map") {
    const match = typeof ref === "string" && ref.match(/^([a-z]+)-(\d+)$/);
    const location = match && getLocation(match[1]);
    const question = location && getQuestion(location.id, Number(match[2]));
    if (!question || question.kind !== "code") return null;
    const [{ solved: solvedIds }, usage] = await Promise.all([mapProgress.getMapProgress(userId), help.getUsage(userId, `map:${ref}`)]);
    const solved = solvedIds.has(question.id);
    return {
      title: question.title,
      description: question.description,
      fn: question.fn,
      entry: solutions.forMap(question.id),
      scope: `map:${ref}`,
      hintCost: 0,
      solved,
      yourCode: solved ? await mapProgress.getSavedCode(userId, question.id) : null,
      canSee: solved || Boolean(usage.revealed),
      canReveal: true,
      link: `/map/${location.id}/${question.number}`,
    };
  }
  return null;
}

// ---------- Hint scrolls ----------
router.post("/api/help/hint", express.json({ limit: "2kb" }), async (req, res) => {
  if (!req.session.userId) return res.status(401).json({ error: "You've been logged out." });
  const { kind, ref, n } = req.body || {};
  const q = await resolve(req.session.userId, kind, ref);
  if (!q || !q.entry) return res.status(404).json({ error: "No hints for this one." });
  // Practising past days is free and doesn't need recording.
  const used = kind === "practice" ? Math.min(Math.max(n, 1), help.MAX_HINTS) : await help.useHint(req.session.userId, q.scope, n);
  if (!used) return res.status(400).json({ error: "Unroll the hints in order." });
  res.json({ hints: q.entry.hints.slice(0, used), used, cost: q.hintCost, penalty: q.hintCost * used });
});

router.get("/api/help/state", async (req, res) => {
  if (!req.session.userId) return res.status(401).json({ error: "You've been logged out." });
  const { kind, ref } = req.query;
  const q = await resolve(req.session.userId, kind, ref);
  if (!q || !q.entry) return res.status(404).json({ error: "Nothing here." });
  const used = kind === "practice" ? 0 : (await help.getUsage(req.session.userId, q.scope)).hintsUsed;
  res.json({ hints: q.entry.hints.slice(0, used), used, cost: q.hintCost, canSee: q.canSee, canReveal: q.canReveal && !q.canSee });
});

// ---------- Model solutions ----------
router.post("/api/help/solution", express.json({ limit: "2kb" }), async (req, res) => {
  if (!req.session.userId) return res.status(401).json({ error: "You've been logged out." });
  const { kind, ref, reveal } = req.body || {};
  const q = await resolve(req.session.userId, kind, ref);
  if (!q || !q.entry) return res.status(404).json({ error: "No solution for this one." });
  if (!q.canSee) {
    if (!(reveal && q.canReveal)) return res.status(403).json({ error: "Solve it first! (Or wait until tomorrow.)" });
    await help.markRevealed(req.session.userId, q.scope);
  }
  const { solution, explanation, complexity } = q.entry;
  res.json({ title: q.title, solution, explanation, complexity, yourCode: q.yourCode });
});

// ---------- Mistake logging (World Map; daily Submits are logged in /api/attempts) ----------
router.post("/api/map/fail", express.json({ limit: "200kb" }), async (req, res) => {
  if (!req.session.userId) return res.status(401).json({ error: "You've been logged out." });
  const { questionId, code, failure } = req.body || {};
  const q = await resolve(req.session.userId, "map", questionId);
  if (!q || typeof code !== "string" || code.length > 50000) return res.status(400).json({ error: "Bad request." });
  const categories = await mistakes.log(req.session.userId, { source: "map", ref: questionId, title: q.title, code, failure: cleanFailure(failure) });
  res.json({ categories: categories.map((id) => ({ id, ...mistakes.CATEGORIES[id] })) });
});

function cleanFailure(failure) {
  const f = failure && typeof failure === "object" ? failure : {};
  const text = (v) => (v === undefined || v === null ? undefined : String(v).slice(0, 500));
  return { timedOut: Boolean(f.timedOut), error: text(f.error), actual: text(f.actual), expected: text(f.expected) };
}

// ---------- The Solution Library ----------
router.get("/solutions", requireLogin, async (req, res) => {
  const userId = req.session.userId;
  const today = challenges.todayString();
  const [dailyRows, { solved }, revealedRows] = await Promise.all([
    db.all(
      `SELECT d.challenge_date AS date, c.title, c.difficulty, c.slug,
              EXISTS (SELECT 1 FROM attempts a WHERE a.user_id = ? AND a.challenge_date = d.challenge_date AND a.passed = 1) AS solved
       FROM daily_challenges d JOIN challenges c ON c.id = d.challenge_id
       WHERE d.challenge_date <= ? ORDER BY d.challenge_date DESC`,
      userId,
      today
    ),
    mapProgress.getMapProgress(userId),
    db.all("SELECT scope FROM help_usage WHERE user_id = ? AND revealed = 1 AND scope LIKE 'map:%'", userId),
  ]);
  const daily = dailyRows
    .filter((d) => d.solved || d.date < today) // today's only once solved
    .filter((d) => solutions.forDaily(d.slug));
  const revealed = new Set(revealedRows.map((r) => r.scope.slice(4)));
  const map = LOCATIONS.filter((l) => l.kind === "code").map((l) => ({
    name: l.name,
    id: l.id,
    questions: l.questions.map((q) => ({ ...q, solved: solved.has(q.id), unlocked: solved.has(q.id) || revealed.has(q.id) })),
  }));
  res.render("solutions", { title: "Solution Library", daily, map });
});

router.get("/solutions/:kind/:ref", requireLogin, async (req, res, next) => {
  const { kind, ref } = req.params;
  if (kind !== "daily" && kind !== "map") return next();
  const q = await resolve(req.session.userId, kind, ref);
  if (!q || !q.entry) return next();
  if (!q.canSee) {
    return res.status(403).render("message", {
      title: "Sealed Scroll",
      message: kind === "daily" ? "Solve today's quest first, and then its model solution will unseal." : "Solve this question first, or reveal the solution from its page.",
    });
  }
  res.render("solution", { title: q.title, q, inlineCode });
});

// ---------- The Mistake Journal ----------
router.get("/journal", requireLogin, async (req, res) => {
  const questionTitles = {};
  for (const l of LOCATIONS) for (const q of l.questions) questionTitles[q.id] = { title: q.title, location: l.id, number: q.number };
  res.render("journal", { title: "Mistake Journal", journal: await mistakes.getJournal(req.session.userId), questionTitles, inlineCode });
});

module.exports = router;
