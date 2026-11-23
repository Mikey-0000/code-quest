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

## Adding a challenge

Copy an entry in `challenges/bank.js`, give it a new unique `slug`, edit the rest, and restart the server.
The first 2 tests are shown as examples; the rest are hidden. Run `npm test` to check it's well formed.
Never change or remove a `slug` that has been used. If you delete a challenge from the bank, it stays in
the database so your history still works, but it won't be picked again.

## Project layout

| Path | What it is |
|---|---|
| `server.js` | Starts the web server, security headers, the dashboard route and error pages |
| `routes/auth.js` | Register, log in (with a lockout after 10 wrong passwords), log out |
| `routes/quest.js` | Today's challenge page, practice pages and saving Submits |
| `routes/history.js` | The Quest Log calendar, list and day pages |
| `lib/challenges.js` | Loads the challenge bank and picks the challenge of the day |
| `lib/progress.js` | Hearts, rupees, streaks, stats and history (the game rules live here) |
| `challenges/bank.js` | All the challenges (add your own here) |
| `db/database.js` | Creates the SQLite tables and upgrades older databases |
| `db/sessionStore.js` | Keeps you logged in across server restarts |
| `views/` | Page templates (EJS) |
| `public/js/` | The challenge page, the Web Worker that runs your code, and the test judge |
| `public/img/`, `public/css/` | Original artwork and the theme |
| `test/` | Automated tests (`npm test`) |

Your data lives in `db/quest.sqlite`. Back up that file to keep your progress.
It and `.env` are deliberately left out of Git.

## Security notes

- Passwords are hashed with bcrypt; sessions use `httpOnly`, `SameSite=Lax` cookies.
- Pages send a strict Content Security Policy. Only the code-running Web Worker may use `new Function`.
- Your code runs in **your own browser** (in a Web Worker with a 3-second time limit) and the result
  is sent to the server. That's fine for a personal practice site, but it means the server trusts the
  browser, so it isn't suitable as-is for a public competition.

## Putting it online (later)

Any host that runs Node.js works (e.g. Render, Railway, Fly.io). Set `SESSION_SECRET` (and optionally
`PORT`) as environment variables. Note that SQLite needs a **persistent disk**: on hosts where the file
system is wiped on each deploy or restart, attach a volume and point `QUEST_DB` at a file on it.
If you serve over HTTPS behind a proxy, also set `cookie.secure` and `app.set("trust proxy", 1)` in `server.js`.
