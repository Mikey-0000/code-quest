// routes/auth.js — register, log in, log out, and the "must be logged in" guard.

const express = require("express");
const db = require("../db");
const passwords = require("../lib/passwords");

const router = express.Router();

// Usernames: 3-20 letters, numbers, _ or -
const USERNAME_RULE = /^[A-Za-z0-9_-]{3,20}$/;
const MIN_PASSWORD = 8;

// ---------- Guard: put this in front of any page that needs a logged-in user ----------
function requireLogin(req, res, next) {
  if (!req.session.userId) return res.redirect("/login");
  next();
}

// ---------- Make the logged-in user available to every page template ----------
router.use(async (req, res, next) => {
  res.locals.registrationOpen = registrationOpen();
  res.locals.user = null;
  if (req.session.userId) {
    res.locals.user = await db.get("SELECT id, username FROM users WHERE id = ?", req.session.userId);
    // The account was deleted but the browser still has its cookie: forget the session.
    if (!res.locals.user) delete req.session.userId;
  }
  next();
});

// Logs the user in by giving them a fresh session (a new id stops "session fixation" attacks).
function startSession(req, userId, done) {
  req.session.regenerate((err) => {
    if (err) return done(err);
    req.session.userId = userId;
    req.session.save(done);
  });
}

// ---------- Register ----------
// Set ALLOW_REGISTRATION=false (e.g. on a public host, once you've made your account)
// to stop anyone else from signing up.
function registrationOpen() {
  return process.env.ALLOW_REGISTRATION !== "false";
}
function registrationClosed(req, res) {
  res.status(403).render("message", {
    title: "The Gate Is Closed",
    message: "New heroes can't join right now. If you already have an account, please log in.",
  });
}

router.get("/register", (req, res) => {
  if (req.session.userId) return res.redirect("/");
  if (!registrationOpen()) return registrationClosed(req, res);
  res.render("register", { title: "New Hero", error: null, username: "" });
});

router.post("/register", async (req, res, next) => {
  if (!registrationOpen()) return registrationClosed(req, res);
  const username = (req.body.username || "").trim();
  const password = req.body.password || "";
  const confirm = req.body.confirm || "";

  const fail = (error) => res.status(400).render("register", { title: "New Hero", error, username });

  if (!USERNAME_RULE.test(username)) return fail("Usernames need 3-20 letters, numbers, _ or -.");
  if (password.length < MIN_PASSWORD) return fail(`Passwords need at least ${MIN_PASSWORD} characters.`);
  if (password !== confirm) return fail("The two passwords don't match.");

  const taken = await db.get("SELECT 1 AS yes FROM users WHERE username = ?", username);
  if (taken) return fail("That hero name is already taken.");

  const hash = await passwords.hash(password);
  let result;
  try {
    result = await db.run("INSERT INTO users (username, password_hash) VALUES (?, ?)", username, hash);
  } catch (err) {
    // Someone took the name in the moment since we checked.
    if (/UNIQUE/i.test(err.message)) return fail("That hero name is already taken.");
    throw err;
  }
  startSession(req, Number(result.lastInsertRowid), (err) => (err ? next(err) : res.redirect("/")));
});

// ---------- Slow down password guessing ----------
// After 10 wrong passwords from the same address, logins are paused for 15 minutes.
// (Kept in memory: a server restart clears it, which is fine for a small site.)
const MAX_FAILED_LOGINS = 10;
const LOCKOUT_MS = 15 * 60 * 1000;
const failedLogins = new Map(); // ip -> { count, firstAt }

function isLockedOut(ip) {
  const entry = failedLogins.get(ip);
  if (!entry) return false;
  if (Date.now() - entry.firstAt > LOCKOUT_MS) {
    failedLogins.delete(ip);
    return false;
  }
  return entry.count >= MAX_FAILED_LOGINS;
}
function recordFailedLogin(ip) {
  const entry = failedLogins.get(ip);
  if (!entry || Date.now() - entry.firstAt > LOCKOUT_MS) failedLogins.set(ip, { count: 1, firstAt: Date.now() });
  else entry.count++;
}

// ---------- Log in ----------
router.get("/login", (req, res) => {
  if (req.session.userId) return res.redirect("/");
  res.render("login", { title: "Enter the Dungeon", error: null, username: "" });
});

router.post("/login", async (req, res, next) => {
  const username = (req.body.username || "").trim();
  const password = req.body.password || "";

  if (isLockedOut(req.ip)) {
    return res.status(429).render("login", {
      title: "Enter the Dungeon",
      error: "Too many wrong passwords. The gate is sealed for 15 minutes - try again later.",
      username,
    });
  }

  const user = await db.get("SELECT id, password_hash FROM users WHERE username = ?", username);
  // Same message whether the name or the password is wrong, so attackers can't tell which.
  const check = user ? await passwords.verify(password, user.password_hash) : { ok: false };
  if (!check.ok) {
    recordFailedLogin(req.ip);
    return res.status(401).render("login", {
      title: "Enter the Dungeon",
      error: "Wrong hero name or password.",
      username,
    });
  }
  failedLogins.delete(req.ip); // a correct password resets the count
  // An account from before the switch to PBKDF2: re-save its password in the new format.
  if (check.upgrade) await db.run("UPDATE users SET password_hash = ? WHERE id = ?", await passwords.hash(password), user.id);
  startSession(req, user.id, (err) => (err ? next(err) : res.redirect("/")));
});

// ---------- Log out (a POST, so a link on another site can't log you out) ----------
router.post("/logout", (req, res, next) => {
  req.session.destroy((err) => {
    if (err) return next(err);
    res.clearCookie("quest.sid");
    res.redirect("/login");
  });
});

module.exports = { router, requireLogin };
