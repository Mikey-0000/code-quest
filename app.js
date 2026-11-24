// app.js — builds the Express app. Shared by both ways of running it:
//   server.js  -> Node (npm run dev / npm start), with a local SQLite file
//   worker.js  -> Cloudflare Workers, with a D1 database
//
// createApp(options):
//   views         precompiled page templates (Workers can't compile templates at runtime)
//   behindProxy   trust X-Forwarded-* headers (on a hosting service)
//   secureCookies true | false | "auto" (auto = only over HTTPS)

const express = require("express");
const session = require("express-session");
const crypto = require("crypto");
const path = require("path");
const setup = require("./lib/setup");
const DatabaseStore = require("./db/sessionStore");
const auth = require("./routes/auth");
const quest = require("./routes/quest");
const history = require("./routes/history");
const challenges = require("./lib/challenges");
const progress = require("./lib/progress");
const inventory = require("./lib/inventory");
const shrine = require("./lib/shrine");
const { levelInfo } = require("./lib/levels");

// The secret that signs login cookies so they can't be faked. It comes from the .env file
// (or the host's environment variables / Cloudflare secrets).
function sessionSecret(isProduction) {
  if (process.env.SESSION_SECRET) return process.env.SESSION_SECRET;
  if (isProduction) {
    throw new Error("SESSION_SECRET must be set in production (on Cloudflare: npx wrangler secret put SESSION_SECRET).");
  }
  console.warn("No SESSION_SECRET in .env - using a temporary one (you'll be logged out on restart).");
  return crypto.randomBytes(32).toString("hex");
}

// Renders precompiled templates (see scripts/build-worker.js) instead of reading .ejs files.
function precompiledViewClass(views) {
  return class PrecompiledView {
    constructor(name) {
      this.name = name.replace(/\.ejs$/, "");
      this.path = views.has(this.name) ? this.name : undefined; // Express reports a missing view if this is empty
    }
    render(locals, callback) {
      try {
        callback(null, views.render(this.name, locals));
      } catch (err) {
        callback(err);
      }
    }
  };
}

function createApp({ views = null, behindProxy, secureCookies } = {}) {
  const app = express();
  // On a hosting service, set NODE_ENV=production. That turns on HTTPS-only cookies and
  // tells Express it's behind the host's proxy (so it sees each visitor's real address).
  const IS_PRODUCTION = process.env.NODE_ENV === "production";
  if (behindProxy ?? IS_PRODUCTION) app.set("trust proxy", 1);
  const secret = sessionSecret(IS_PRODUCTION);

  // Tell Express to build pages from .ejs templates in the "views" folder.
  // (On Cloudflare there are no files to read, so the precompiled templates are used instead.)
  app.set("view engine", "ejs");
  if (views) app.set("view", precompiledViewClass(views));
  else app.set("views", path.join(__dirname, "views"));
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
  // (On Cloudflare, static files get these headers from public/_headers instead.)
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

  // Static files. On Cloudflare they're served before the app even runs (see wrangler.jsonc).
  if (!views) {
    // Serve files in "public" (CSS, images, browser JS) as-is.
    app.use(express.static(path.join(__dirname, "public")));
    // The code editor (CodeMirror), served from the installed npm package so it works offline.
    app.use("/vendor/codemirror", express.static(path.join(__dirname, "node_modules", "codemirror")));
    // math.js, the calculator engine for the Sage's Abacus.
    app.use("/vendor/mathjs", express.static(path.join(__dirname, "node_modules", "mathjs", "lib", "browser")));
  }

  // Make sure the database tables exist (and the challenge bank is loaded) before going on.
  app.use(async (req, res, next) => {
    await setup.ensureReady();
    next();
  });

  // Read form submissions (e.g. the login form) into req.body.
  app.use(express.urlencoded({ extended: false }));

  // Sessions: remember who is logged in using a cookie.
  app.use(
    session({
      name: "quest.sid",
      store: new DatabaseStore(),
      secret,
      resave: false,
      saveUninitialized: false, // don't create a session until someone logs in
      rolling: true, // each visit pushes the expiry back
      cookie: {
        httpOnly: true, // page JavaScript can't read the cookie
        sameSite: "lax", // other websites can't submit forms as you
        secure: secureCookies ?? IS_PRODUCTION, // online: only send the cookie over HTTPS
        maxAge: 30 * 24 * 60 * 60 * 1000, // stay logged in for 30 days
      },
    })
  );

  // Login, register and logout pages (also works out who is logged in).
  app.use(auth.router);

  // The heads-up display in the top bar: today's hearts, your rupee total and your streak.
  app.use(async (req, res, next) => {
    res.locals.hud = null;
    if (res.locals.user) {
      const userId = res.locals.user.id;
      const today = await challenges.getTodaysChallenge();
      const [day, totalRupees, streaks, xp] = await Promise.all([
        progress.getDayState(userId, today.date),
        progress.totalRupees(userId),
        progress.getStreaks(userId, today.date),
        progress.totalXp(userId),
      ]);
      res.locals.hud = { ...day, totalRupees, streak: streaks.current, level: levelInfo(xp) };
    }
    next();
  });

  // Home page: today's quest and your progress dashboard (needs login).
  app.get("/", auth.requireLogin, async (req, res) => {
    const userId = req.session.userId;
    const challenge = await challenges.getTodaysChallenge();
    const [stats, inv, shrineToday, trophies, temple, relics] = await Promise.all([
      progress.getStats(userId, challenge.date),
      inventory.getInventory(userId),
      shrine.getToday(userId, challenge.date),
      progress.getAchievements(userId),
      progress.getTempleStatus(userId, challenge.date),
      progress.getRelics(userId),
    ]);
    res.render("index", {
      title: "Hero's Camp",
      challenge,
      stats,
      inv,
      shrineSpun: Boolean(shrineToday),
      trophies,
      temple,
      relics,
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

  // The Sage's Abacus: a calculator chat (math.js in the browser, Claude for the rest).
  app.use(require("./routes/sage"));

  // The adventurer's inventory.
  app.get("/inventory", auth.requireLogin, async (req, res) => {
    const userId = req.session.userId;
    const [inv, relics, trophies] = await Promise.all([
      inventory.getInventory(userId),
      progress.getRelics(userId),
      progress.getAchievements(userId),
    ]);
    res.render("inventory", { title: "Inventory", inv, relics, trophies });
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

  return app;
}

module.exports = { createApp };
