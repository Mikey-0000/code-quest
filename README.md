# Code Quest

A daily coding challenge website with a fantasy dungeon-adventure theme. Log in, solve one JavaScript
puzzle a day, and build your streak. You have 3 hearts per challenge and earn rupee-style gems for each win.

> Work in progress: login and the daily challenge picker are done; the coding page, scoring,
> streaks and history are coming next.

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
