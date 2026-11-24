# Code Quest

A daily coding challenge website with a fantasy dungeon-adventure theme. Log in, solve one JavaScript
puzzle a day, keep your hearts, gather rupees and keep your streak torch burning.

- **A new quest every day:** 30 JavaScript challenges (easy Mon–Wed, medium Thu–Fri, hard at weekends)
- **Code in the browser:** an editor with Run (try the examples) and Submit (all tests, including hidden ones)
- **Hearts and rupees:** 3 hearts a day, rupees for every quest you complete
- **Streaks:** a dashboard with your current and longest streak, stats and the last 7 days
- **Quest Log:** a calendar and list of every day you played, with the code you submitted, plus a
  practice mode for replaying any past quest

All artwork and icons (hearts, gem, torch, treasure chest, stone wall, gold frame) are original SVGs
made for this project. The look is inspired by classic fantasy adventure games; no third-party game
assets are used.

## Running it

You need [Node.js](https://nodejs.org/) **22.13 or newer** (it includes the built-in SQLite this project uses).

```sh
npm install
cp .env.example .env      # then put a long random string in .env (see below)
npm run dev
```

Open http://localhost:3000 and create an account.

To make a good random secret for `.env`:

```sh
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

| Command | What it does |
|---|---|
| `npm run dev` | Starts the site and restarts it automatically when server files change |
| `npm start` | Starts the site (no auto-restart) |
| `npm test` | Runs the automated tests (they use a temporary database, never your real one) |

## How scoring works

- You get **3 hearts** for each day's quest. **Run examples** is free; each **Submit** that fails costs a heart.
- Solving earns rupees: **10 / 20 / 40** for easy / medium / hard, plus **5 per heart** you still have.
- **Streak bonus:** +2 rupees for each day in a row you solved before today, up to +20.
  Your streak stays alive until midnight, so not having solved today *yet* doesn't break it.
- Out of hearts? You can still finish for the base reward and streak bonus.
- Once solved, extra Submits are practice only. Practising past quests from the Quest Log is never scored.
- A new day starts at **midnight on the computer running the server**.

## Temples

- **Every week (Monday to Sunday) is a temple.** Seven temples take turns: Ember Forge, Tidal Sanctum,
  Verdant Hollow, Storm Spire, Stone Deep, Moonlit Crypt and Star Observatory.
- **Sunday's quest is the temple's guardian** (a boss battle).
- **Clear the temple** by defeating the guardian and solving at least **5 of the week's 7 quests**.
- Rewards: a **Heart Crystal** (one more heart every day, up to 8), the temple's **sigil** for your
  Relic Altar, and **+50 rupees**. Collect all seven sigils for the "Keeper of Seven" trophy.
- Rupees also count as experience for your **hero level**, and **trophies** unlock as you play.

The temples, guardians, sigils, emblem and sounds are original creations for this project.

## The World Map (extra practice)

`/map` holds 100 practice questions in four locations, separate from the daily quest. Nothing there
affects hearts, rupees, streaks or temples; it has its own progress bars.

| Location | Topic | Format |
|---|---|---|
| Syntax Village | Everyday JavaScript | Write code (tests) |
| Numeral Peaks | Maths for coding | Write code (tests) |
| The Architect's Citadel | Logic & software architecture | Multiple choice (checked on the server) |
| The Proving Grounds | LeetCode-style algorithms | Write code (tests) |

Questions live in `challenges/map/` (one file per location). `npm test` checks they're well formed.

## Your adventurer and inventory

- **XP** = rupees from daily quests and temples + **10 XP per World Map question**. XP sets your hero level.
- **Gear** unlocks as you go and the best piece in each slot is equipped automatically, changing how your
  adventurer looks: swords and armour by level, shields by level (plus one for clearing a temple), and
  boots, a cloak and a helm for completing World Map locations.
- **Completing a World Map location** (all 25 questions) also gives a unique treasure:
  Scribe's Quill, Astrolabe, Blueprint Codex and Proving Laurel.
- See it all at `/inventory`. The adventurer (an original grown-up elven ranger) and every item are
  original artwork (`lib/gearArt.js`). The legendary **Sword of Life** is the reward for collecting all four treasures.

## More pages (the "More ▾" menu)

| Page | What it is |
|---|---|
| `/handbook` | A message in a bottle: uncork it to read an old page explaining the basics of coding, maths for coding and LeetCode patterns, with links to practice questions (`content/handbook.js`) |
| `/treasure-map` | A hand-drawn sea chart with an ✕ for each milestone on the road to mastering coding. Each ✕ turns gold when you've solved its practice questions (`content/roadmap.js`) |
| `/shrine` | The Daily Shrine: spin a fortune wheel once a day for 3-15 bonus XP and a coding fortune (the server decides the result) |
| `/observatory` | Animated algorithms you can play, pause, step and speed up: bubble sort, binary search, and breadth-first search on a grid you draw walls on |
| `/spellbook` | A free JavaScript playground with example "spells". Code runs safely in a Web Worker with a time limit |
| `/bug-hunt` | A minigame: click the buggy line before time runs out. +2 XP per bug (up to 30 XP a day), high scores and two trophies. Every puzzle is tested: the buggy code fails and the fix passes (`content/bughunt.js`) |
| `/sage` | The Sage's Abacus, a calculator you chat with. Sums, fractions, units, `derivative(...)` and `simplify(...)` are answered instantly in your browser by math.js; word problems, equations and "explain" questions go to Claude (`claude-opus-5-5`), who shows the steps. Needs `ANTHROPIC_API_KEY` (in `.env`, or `npx wrangler secret put ANTHROPIC_API_KEY` on Cloudflare); each player gets 25 Sage questions a day (`SAGE_DAILY_LIMIT`) |

## Adding a challenge

Copy an entry in `challenges/bank.js`, give it a new unique `slug`, edit the rest, and restart the server.
The first 2 tests are shown as examples; the rest are hidden. Run `npm test` to check it's well formed.
Never change or remove a `slug` that has been used. If you delete a challenge from the bank, it stays in
the database so your history still works, but it won't be picked again.

## Project layout

| Path | What it is |
|---|---|
| `app.js` | Builds the app: security headers, sessions, the dashboard route and error pages |
| `server.js` | Runs the app with Node and a local SQLite file (`npm run dev`, `npm start`) |
| `worker.js`, `wrangler.jsonc` | Runs the app on Cloudflare Workers with a D1 database |
| `scripts/build-worker.js` | Prepares `dist/` for Cloudflare: precompiled templates and static files |
| `routes/auth.js` | Register, log in (with a lockout after 10 wrong passwords), log out |
| `routes/quest.js` | Today's challenge page, practice pages and saving Submits |
| `routes/history.js` | The Quest Log calendar, list and day pages |
| `routes/map.js`, `lib/mapProgress.js` | The World Map pages and practice progress |
| `challenges/map/` | The 100 World Map questions |
| `lib/challenges.js` | Loads the challenge bank and picks the challenge of the day |
| `lib/progress.js` | Hearts, rupees, streaks, stats and history (the game rules live here) |
| `challenges/bank.js` | All the challenges (add your own here) |
| `db/index.js` | The database API used by all app code (every query is async) |
| `db/schema.js` | All the tables, shared by SQLite and D1 |
| `db/database.js`, `db/sqliteBackend.js` | The local SQLite file |
| `db/d1Backend.js` | Cloudflare D1 |
| `db/sessionStore.js` | Keeps you logged in across server restarts |
| `views/` | Page templates (EJS) |
| `public/js/` | The challenge page, the Web Worker that runs your code, and the test judge |
| `public/img/`, `public/css/` | Original artwork and the theme |
| `test/` | Automated tests (`npm test`) |

Your data lives in `db/quest.sqlite`. Back up that file to keep your progress.
It and `.env` are deliberately left out of Git.

## Security notes

- Passwords are hashed with PBKDF2-SHA256 (100,000 rounds, via Web Crypto); accounts from before the
  switch keep working with their old bcrypt hashes, which are upgraded at their next login.
  Sessions use `httpOnly`, `SameSite=Lax` cookies.
- Pages send a strict Content Security Policy. Only the code-running Web Worker may use `new Function`.
- Your code runs in **your own browser** (in a Web Worker with a 3-second time limit) and the result
  is sent to the server. That's fine for a personal practice site, but it means the server trusts the
  browser, so it isn't suitable as-is for a public competition.

## Putting it online with Cloudflare Workers

`wrangler.jsonc` has everything Cloudflare needs. The same app runs there, with two differences:
the database is **Cloudflare D1** instead of a file, and the page templates are precompiled by
`scripts/build-worker.js` (Wrangler runs it automatically before every deploy).

**Deploying from GitHub** (Workers & Pages → your `code-quest` Worker → Settings → Builds):

- Build command: *(leave empty)*. Deploy command: `npx wrangler deploy`.
- The first deploy creates a D1 database called `code-quest`. The app creates its tables itself.
- Every `git push` to `main` redeploys.

**From your computer** instead: `npx wrangler login` once, then `npm run cf:deploy`.

Settings (in `wrangler.jsonc` under `"vars"`, or the Worker's Settings → Variables):

| Name | What it does |
|---|---|
| `QUEST_TIMEZONE` | when a new day starts, e.g. `Europe/London` (Cloudflare's clocks are UTC) |
| `ALLOW_REGISTRATION` | `"true"` until you've made your account, then `"false"` |
| `SESSION_SECRET` | optional secret (`npx wrangler secret put SESSION_SECRET`). Without it, one is made and kept in D1 |

To try the Cloudflare version locally: `npm run cf:dev` (a local D1 database is kept in `.wrangler/`).
Your local `db/quest.sqlite` is **not** copied to D1: the online site starts with a fresh database.

## Putting it online with Railway

`railway.json` already tells Railway how to start the app and where its health check is.

1. **Sign up** at [railway.com](https://railway.com) with your GitHub account and choose the **Hobby** plan.
2. **New Project → Deploy from GitHub repo →** pick `code-quest`. (Allow Railway to see the repo if asked.)
   The first deploy will fail until step 4. That's expected.
3. **Add a volume** (where the database lives, so it survives restarts): right-click the service on the
   project canvas (or press `Ctrl/Cmd + K`) → **Add Volume**, and set the mount path to **`/data`**.
4. **Variables** tab of the service → add:

   | Name | Value |
   |---|---|
   | `NODE_ENV` | `production` |
   | `SESSION_SECRET` | a long random string (make one with the command in "Running it" above) |
   | `QUEST_DB` | `/data/quest.sqlite` |
   | `TZ` | your time zone, e.g. `Europe/London` (sets when a new day starts) |
   | `ALLOW_REGISTRATION` | `true` for now |

5. **Settings → Networking → Generate Domain** to get a public `https://….up.railway.app` address.
6. Wait for the deploy to turn green, open the address and **create your account**.
7. Close the gate: change `ALLOW_REGISTRATION` to **`false`** so nobody else can sign up.

Every `git push` to `main` redeploys automatically. Keep the service at **one replica**:
SQLite and the login lockout live inside a single server.

Other Node hosts (Fly.io, Render's paid plans) work the same way: set the same variables and point
`QUEST_DB` at a persistent disk.
