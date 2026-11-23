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

// Copy challenges/bank.js into the database so edits to the bank take effect on restart.
console.log(`Loaded ${challenges.syncBank()} challenges.`);

const app = express();
const PORT = process.env.PORT || 3000;

// The secret that signs login cookies so they can't be faked. It comes from the .env file.
let secret = process.env.SESSION_SECRET;
if (!secret) {
  secret = crypto.randomBytes(32).toString("hex");
  console.warn("No SESSION_SECRET in .env - using a temporary one (you'll be logged out on restart).");
}

// Tell Express to build pages from .ejs templates in the "views" folder.
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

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
    res.locals.hud = {
      ...progress.getDayState(res.locals.user.id, today.date),
      totalRupees: progress.totalRupees(res.locals.user.id),
      streak: progress.getStreaks(res.locals.user.id, today.date).current,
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
  });
});

// Today's challenge page, practice pages and saving Submits.
app.use(quest);

// The quest log (history).
app.use(history);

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
  res.status(500).render("message", { title: "A Trap Was Sprung", message: "Something went wrong. Please try again." });
});

app.listen(PORT, () => {
  console.log(`Quest begins at http://localhost:${PORT}`);
});
