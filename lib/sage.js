// lib/sage.js — the Sage's Abacus: maths questions answered by Claude.
//
// Simple sums are worked out in the browser by math.js (public/js/sage.js) and never reach here.
// Everything else — word problems, equations, "explain this" — comes here and goes to Claude.
// Each player can ask SAGE_DAILY_LIMIT questions a day (25 unless set), because each one costs a
// little on the Anthropic bill.
//
// Needs ANTHROPIC_API_KEY: in .env locally, or `npx wrangler secret put ANTHROPIC_API_KEY` on Cloudflare.

const Anthropic = require("@anthropic-ai/sdk");
const db = require("../db");

const MODEL = "claude-opus-5-5";
const MAX_TURNS = 12; // how much of the conversation is sent with each question
const MAX_CHARS = 2000; // per message

const SYSTEM_PROMPT = `You are the Sage, a friendly maths tutor in Code Quest, a fantasy-themed coding practice game. Players ask you calculations of every kind: arithmetic, percentages, fractions, algebra and equations, unit conversions, geometry, statistics, finance, calculus and word problems.

How to answer:
- Work the problem out carefully and get the number right. Check your arithmetic before answering.
- Show the key steps briefly, one per line, so the player can follow and learn. Skip steps for trivial sums.
- End with a line starting "Answer:" that gives the final result, with units when there are any. Round sensibly and say when you have rounded.
- If the question is ambiguous, pick the most likely reading, say which one you used, and answer it.
- Write plain text: no LaTeX and no tables. Use symbols like ×, ÷, ², √, π and ≈. You may use **bold** for the answer.
- Earlier answers in the conversation may come from the game's built-in calculator (marked "Abacus"); treat them as correct results the player can build on.
- If someone asks for something that isn't maths, kindly say you only help with calculations.`;

const dailyLimit = () => Number(process.env.SAGE_DAILY_LIMIT) || 25;

let client = null;
function getClient() {
  if (!client) client = new Anthropic(); // reads ANTHROPIC_API_KEY from the environment
  return client;
}

// For tests: swap in a fake client.
function setClient(fake) {
  client = fake;
}

function isConfigured() {
  return Boolean(process.env.ANTHROPIC_API_KEY) || Boolean(client);
}

async function usedToday(userId, day) {
  const row = await db.get("SELECT asked FROM sage_usage WHERE user_id = ? AND day = ?", userId, day);
  return row ? row.asked : 0;
}

async function remainingToday(userId, day) {
  return Math.max(0, dailyLimit() - (await usedToday(userId, day)));
}

// Check the conversation sent by the browser: alternating user/assistant text, ending with
// the new question. Returns the cleaned list, or null if it doesn't make sense.
function cleanConversation(messages) {
  if (!Array.isArray(messages) || messages.length === 0) return null;
  const recent = messages.slice(-MAX_TURNS);
  while (recent.length && recent[0].role !== "user") recent.shift(); // must start with the player
  const clean = [];
  for (const m of recent) {
    if (!m || (m.role !== "user" && m.role !== "assistant") || typeof m.content !== "string") return null;
    const content = m.content.trim().slice(0, MAX_CHARS);
    if (!content) return null;
    const last = clean[clean.length - 1];
    if (last && last.role === m.role) last.content += "\n\n" + content; // merge two in a row
    else clean.push({ role: m.role, content });
  }
  if (!clean.length || clean[clean.length - 1].role !== "user") return null;
  return clean;
}

// Ask Claude. Returns { answer } or { refused: true }. Throws the SDK's errors.
async function ask(userId, day, conversation) {
  const response = await getClient().beta.messages.create({
    model: MODEL,
    max_tokens: 16000,
    // Opus 5.5 always thinks before answering; medium effort is plenty for most maths.
    output_config: { effort: "medium" },
    // If Claude declines on a safety false positive, let the API retry on a fallback model.
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    system: SYSTEM_PROMPT,
    messages: conversation,
  });

  // Count the question once Claude has answered (failed calls don't use up the allowance).
  await db.run(
    `INSERT INTO sage_usage (user_id, day, asked) VALUES (?, ?, 1)
     ON CONFLICT(user_id, day) DO UPDATE SET asked = asked + 1`,
    userId,
    day
  );

  if (response.stop_reason === "refusal") return { refused: true };
  const answer = response.content
    .filter((block) => block.type === "text")
    .map((block) => block.text)
    .join("")
    .trim();
  return { answer: answer || "The Sage is lost in thought. Try asking another way." };
}

module.exports = { MODEL, dailyLimit, isConfigured, remainingToday, cleanConversation, ask, setClient, Anthropic };
