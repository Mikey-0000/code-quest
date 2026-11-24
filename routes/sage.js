// routes/sage.js — the Sage's Abacus page and its question API.

const express = require("express");
const { requireLogin } = require("./auth");
const challenges = require("../lib/challenges");
const sage = require("../lib/sage");
const { Anthropic } = sage;

const router = express.Router();

router.get("/sage", requireLogin, async (req, res) => {
  const remaining = await sage.remainingToday(req.session.userId, challenges.todayString());
  const pageData = JSON.stringify({ configured: sage.isConfigured(), remaining, limit: sage.dailyLimit() });
  res.render("sage", { title: "The Sage's Abacus", pageData: pageData.replace(/</g, "\\u003c") });
});

router.post("/api/sage", express.json({ limit: "64kb" }), async (req, res) => {
  if (!req.session.userId) return res.status(401).json({ error: "You've been logged out." });
  if (!sage.isConfigured()) {
    return res.status(503).json({ error: "The Sage is away: no ANTHROPIC_API_KEY has been set up for this site." });
  }
  const conversation = sage.cleanConversation(req.body && req.body.messages);
  if (!conversation) return res.status(400).json({ error: "That question didn't come through properly." });

  const userId = req.session.userId;
  const today = challenges.todayString();
  if ((await sage.remainingToday(userId, today)) <= 0) {
    return res.status(429).json({ error: `The Sage has answered ${sage.dailyLimit()} questions for you today. Come back tomorrow!`, remaining: 0 });
  }

  try {
    const result = await sage.ask(userId, today, conversation);
    const remaining = await sage.remainingToday(userId, today);
    if (result.refused) return res.json({ answer: "The Sage won't answer that one. Try a different question.", remaining });
    res.json({ answer: result.answer, remaining });
  } catch (err) {
    // Most specific first: a bad key, Anthropic being busy, then anything else from the API.
    if (err instanceof Anthropic.AuthenticationError) {
      console.error("Sage: the ANTHROPIC_API_KEY was rejected.");
      return res.status(503).json({ error: "The Sage's key doesn't work. Check ANTHROPIC_API_KEY." });
    }
    if (err instanceof Anthropic.RateLimitError) {
      return res.status(503).json({ error: "The Sage is busy right now. Try again in a minute." });
    }
    if (err instanceof Anthropic.APIError) {
      console.error("Sage:", err.status, err.message);
      return res.status(502).json({ error: "The Sage couldn't answer just now. Try again." });
    }
    throw err;
  }
});

module.exports = router;
