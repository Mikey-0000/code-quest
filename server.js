// server.js — the entry point of our app.
// Run it with:  npm run dev   then open http://localhost:3000

const express = require("express");
const session = require("express-session");
const crypto = require("crypto");
const path = require("path");
require("./db/database"); // opens the database and creates tables
const SQLiteStore = require("./db/sessionStore");
const auth = require("./routes/auth");
const quest = require("./routes/quest");
const history = require("./routes/history");
const challenges = require("./lib/challenges");
const progress = require("./lib/progress");
const { levelInfo } = require("./lib/levels");

// Copy challenges/bank.js into the database so edits to the bank take effect on restart.
const loaded = challenges.syncBank();
if (require.main === module) console.log(`Loaded ${loaded} challenges.`);

const app = express();
const PORT = process.env.PORT || 3000;
// On a hosting service, set NODE_ENV=production. That turns on HTTPS-only cookies and
// tells Express it's behind the host's proxy (so it sees each visitor's real address).
const IS_PRODUCTION = process.env.NODE_ENV === "production";
if (IS_PRODUCTION) app.set("trust proxy", 1);

// The secret that signs login cookies so they can't be faked. It comes from the .env file
// (or the host's environment variables).
let secret = process.env.SESSION_SECRET;
if (!secret) {
  if (IS_PRODUCTION) {
    console.error("SESSION_SECRET must be set in production. Refusing to start.");
    process.exit(1);
  }
  secret = crypto.randomBytes(32).toString("hex");
  console.warn("No SESSION_SECRET in .env - using a temporary one (you'll be logged out on restart).");
}

// Tell Express to build pages from .ejs templates in the "views" folder.
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.locals.sigilSvg = require("./lib/sigils").sigilSvg; // lets every page draw temple sigils
Object.assign(app.locals, require("./lib/gearArt")); // iconSvg and avatarSvg for gear and the adventurer
app.disable("x-powered-by"); // don't advertise which server software we use

// ---------- Security headers ----------
// The Content Security Policy tells the browser to only run scripts that come from this site,
// so even if some HTML were injected into a page, it couldn't run code.
const PAGE_POLICY = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'", // the SVG icons use small inline styles
  "img-src 'self' data:",
  "worker-src 'self'",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");
// The worker that runs your code needs 'unsafe-eval' (it turns your code text into a function).
// It only gets that permission inside the worker, never on the pages themselves.
const WORKER_POLICY = "default-src 'self'; script-src 'self' 'unsafe-eval'";

app.use((req, res, next) => {
  res.set({
    "Content-Security-Policy": req.path === "/js/runner-worker.js" ? WORKER_POLICY : PAGE_POLICY,
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "same-origin",
    "X-Frame-Options": "DENY",
  });
  next();
});

// A simple "are you alive?" page that hosting services can check.
app.get("/healthz", (req, res) => res.type("text").send("ok"));

// Serve files in "public" (CSS, images, browser JS) as-is.
app.use(express.static(path.join(__dirname, "public")));

// The code editor (CodeMirror), served from the installed npm package so it works offline.
app.use("/vendor/codemirror", express.static(path.join(__dirname, "node_modules", "codemirror")));

// Read form submissions (e.g. the login form) into req.body.
app.use(express.urlencoded({ extended: false }));

// Sessions: remember who is logged in using a cookie.
app.use(
  session({
    name: "quest.sid",
    store: new SQLiteStore(),
    secret,
    resave: false,
    saveUninitialized: false, // don't create a session until someone logs in
    rolling: true, // each visit pushes the expiry back
    cookie: {
      httpOnly: true, // page JavaScript can't read the cookie
      sameSite: "lax", // other websites can't submit forms as you
      secure: IS_PRODUCTION, // online: only send the cookie over HTTPS
      maxAge: 30 * 24 * 60 * 60 * 1000, // stay logged in for 30 days
    },
  })
);

// Login, register and logout pages (also works out who is logged in).
app.use(auth.router);

// The heads-up display in the top bar: today's hearts, your rupee total and your streak.
app.use((req, res, next) => {
  res.locals.hud = null;
  if (res.locals.user) {
    const today = challenges.getTodaysChallenge();
    const totalRupees = progress.totalRupees(res.locals.user.id);
    res.locals.hud = {
      ...progress.getDayState(res.locals.user.id, today.date),
      totalRupees,
      streak: progress.getStreaks(res.locals.user.id, today.date).current,
      level: levelInfo(progress.totalXp(res.locals.user.id)),
    };
  }
  next();
});

// Home page: today's quest and your progress dashboard (needs login).
app.get("/", auth.requireLogin, (req, res) => {
  const challenge = challenges.getTodaysChallenge();
  res.render("index", {
    title: "Hero's Camp",
    challenge,
    stats: progress.getStats(req.session.userId, challenge.date),
    inv: require("./lib/inventory").getInventory(req.session.userId),
    shrineSpun: Boolean(require("./lib/shrine").getToday(req.session.userId, challenge.date)),
    trophies: progress.getAchievements(req.session.userId),
    temple: progress.getTempleStatus(req.session.userId, challenge.date),
    relics: progress.getRelics(req.session.userId),
  });
});

// Today's challenge page, practice pages and saving Submits.
app.use(quest);

// The quest log (history).
app.use(history);

// The World Map: practice questions, separate from the daily quest.
app.use(require("./routes/map"));

// Hint scrolls, model solutions, the Solution Library and the Mistake Journal.
app.use(require("./routes/help"));

// The Handbook, the Treasure Map and the Bug Hunt minigame.
app.use(require("./routes/library"));

// The adventurer's inventory.
app.get("/inventory", auth.requireLogin, (req, res) => {
  res.render("inventory", {
    title: "Inventory",
    inv: require("./lib/inventory").getInventory(req.session.userId),
    relics: progress.getRelics(req.session.userId),
    trophies: progress.getAchievements(req.session.userId),
  });
});

// Anything else: a friendly "not found" page.
app.use((req, res) => {
  res.status(404).render("message", { title: "Lost in the Woods", message: "That page doesn't exist." });
});

// If something crashes, log it and show a friendly error instead of the details.
app.use((err, req, res, next) => {
  const status = err.status || 500;
  if (status >= 500) console.error(err); // 4xx errors (e.g. broken JSON) are the browser's mistake, not a crash
  if (req.path.startsWith("/api/")) {
    return res.status(status).json({ error: status < 500 ? "That request wasn't valid." : "Something went wrong." });
  }
  res.status(status).render("message", { title: "A Trap Was Sprung", message: "Something went wrong. Please try again." });
});

// Start the server when this file is run directly (npm run dev / npm start).
// Tests load the app without starting it, so they can pick their own port.
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Quest begins at http://localhost:${PORT}`);
  });
}

module.exports = app;
