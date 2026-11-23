// server.js — the entry point of our app.
// Run it with:  npm run dev   then open http://localhost:3000

const express = require("express");
const session = require("express-session");
const crypto = require("crypto");
const path = require("path");
require("./db/database"); // opens the database and creates tables
const SQLiteStore = require("./db/sessionStore");
const auth = require("./routes/auth");
const challenges = require("./lib/challenges");

// Copy challenges/bank.js into the database so edits to the bank take effect on restart.
console.log(`Loaded ${challenges.syncBank()} challenges.`);

const app = express();
const PORT = 3000;
const EXAMPLE_COUNT = 2; // how many tests are shown to the player as examples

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

// Login, register and logout pages.
app.use(auth.router);

// Home page (needs login).
app.get("/", auth.requireLogin, (req, res) => {
  res.render("index", { title: "Hero's Camp", challenge: challenges.getTodaysChallenge() });
});

// Today's challenge: the coding page (needs login).
app.get("/challenge", auth.requireLogin, (req, res) => {
  const challenge = challenges.getTodaysChallenge();

  // Everything the browser needs to run the tests. "<" is escaped so nothing inside
  // the data can ever close the <script> tag it's placed in.
  const pageData = JSON.stringify({
    date: challenge.date,
    functionName: challenge.functionName,
    starterCode: challenge.starterCode,
    tests: challenge.tests,
    exampleCount: EXAMPLE_COUNT,
  }).replace(/</g, "\\u003c");

  res.render("challenge", {
    title: challenge.title,
    challenge,
    examples: challenge.tests.slice(0, EXAMPLE_COUNT),
    pageData,
  });
});

// Anything else: a friendly "not found" page.
app.use((req, res) => {
  res.status(404).render("message", { title: "Lost in the Woods", message: "That page doesn't exist." });
});

// If something crashes, log it and show a friendly error instead of the details.
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).render("message", { title: "A Trap Was Sprung", message: "Something went wrong. Please try again." });
});

app.listen(PORT, () => {
  console.log(`Quest begins at http://localhost:${PORT}`);
});
