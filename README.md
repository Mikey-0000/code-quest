# Code Quest

A daily coding challenge website with a fantasy dungeon-adventure theme. Log in, solve one JavaScript
puzzle a day, and build your streak. You have 3 hearts per challenge and earn rupee-style gems for each win.

> Work in progress: login, the daily challenge, the coding page, hearts, rupees, streaks and the
> dashboard are done; the history page and the full theme pass are coming next.

## How scoring works

- You get **3 hearts** for each day's quest. **Run examples** is free; each **Submit** that fails costs a heart.
- Solving earns rupees: **10 / 20 / 40** for easy / medium / hard, plus **5 per heart** you still have.
- **Streak bonus:** +2 rupees for each day in a row you solved before today, up to +20.
  Your streak stays alive until midnight, so not having solved today *yet* doesn't break it.
- Out of hearts? You can still finish for the base reward and streak bonus. Once solved, extra Submits are practice only.

Your code runs in your own browser (in a Web Worker with a 3-second time limit), and the result is
sent to the server. That's fine for a personal practice site, but it means the server trusts the
browser, so don't use this as-is for a public competition.

## Running it

You need [Node.js](https://nodejs.org/) 22.13 or newer (it includes the built-in SQLite this project uses).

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

`npm run dev` restarts the server automatically when you change `server.js` or other server files.

## Project layout

| Path | What it is |
|---|---|
| `server.js` | Starts the web server and lists the pages |
| `routes/auth.js` | Register, log in, log out |
| `routes/quest.js` | Today's challenge page and saving Submits |
| `lib/progress.js` | Hearts, rupees and saving attempts (the scoring rules live here) |
| `public/js/` | The challenge page, the Web Worker and the test judge |
| `lib/challenges.js` | Loads the challenge bank and picks the challenge of the day |
| `challenges/bank.js` | All the challenges (add your own here) |
| `db/database.js` | Creates the SQLite tables |
| `db/sessionStore.js` | Keeps you logged in across server restarts |
| `views/` | Page templates (EJS) |
| `public/` | CSS, images and browser JavaScript |

## Adding a challenge

Copy an entry in `challenges/bank.js`, give it a new unique `slug`, edit the rest and restart the server.
Days of the week set the difficulty: Mon–Wed easy, Thu–Fri medium, Sat–Sun hard.

## Credits

All artwork and icons are original. The look is inspired by classic fantasy adventure games;
no third-party game assets are used.
