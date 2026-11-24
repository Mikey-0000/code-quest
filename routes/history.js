// routes/history.js — the quest log: a calendar, a list of past days, and each day's details.

const express = require("express");
const challenges = require("../lib/challenges");
const progress = require("../lib/progress");
const { requireLogin } = require("./auth");

const router = express.Router();
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const MONTH_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/;
const EXAMPLE_COUNT = 2;

// "2026-11" -> "2026-10" (delta -1) or "2026-12" (delta +1)
function shiftMonth(month, delta) {
  const [y, m] = month.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1 + delta, 1));
  return d.toISOString().slice(0, 7);
}

// Build the calendar grid: weeks (Monday first), each a list of 7 cells (null = padding).
function buildCalendar(month, statusOf) {
  const [y, m] = month.split("-").map(Number);
  const daysInMonth = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const firstWeekday = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7; // 0 = Monday
  const cells = Array(firstWeekday).fill(null);
  for (let d = 1; d <= daysInMonth; d++) {
    const date = `${month}-${String(d).padStart(2, "0")}`;
    cells.push({ day: d, date, status: statusOf(date) });
  }
  while (cells.length % 7) cells.push(null);
  const weeks = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}

// ---------- The quest log ----------
router.get("/history", requireLogin, async (req, res) => {
  const today = challenges.todayString();
  const thisMonth = today.slice(0, 7);
  let month = typeof req.query.month === "string" && MONTH_PATTERN.test(req.query.month) ? req.query.month : thisMonth;
  if (month > thisMonth) month = thisMonth; // no peeking into the future

  const [{ statusOf, joined }, history] = await Promise.all([
    progress.getMonthStatuses(req.session.userId, month, today),
    progress.getHistory(req.session.userId),
  ]);
  const [y, m] = month.split("-").map(Number);

  res.render("history", {
    title: "Quest Log",
    today,
    month,
    monthName: new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" }),
    weeks: buildCalendar(month, statusOf),
    prevMonth: month > joined.slice(0, 7) ? shiftMonth(month, -1) : null,
    nextMonth: month < thisMonth ? shiftMonth(month, 1) : null,
    history,
  });
});

// ---------- One day's details ----------
router.get("/history/:date", requireLogin, async (req, res, next) => {
  const { date } = req.params;
  const today = challenges.todayString();
  const challenge = DATE_PATTERN.test(date) && date <= today ? await challenges.getChallengeForDate(date) : null;
  if (!challenge) return next(); // 404

  res.render("history-day", {
    title: challenge.title,
    challenge,
    date,
    isToday: date === today,
    examples: challenge.tests.slice(0, EXAMPLE_COUNT),
    attempts: await progress.getAttemptsForDay(req.session.userId, date),
  });
});

module.exports = router;
