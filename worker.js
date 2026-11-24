// worker.js — runs the app on Cloudflare Workers, with a D1 database.
// (For running on your own computer, server.js is used instead.)
//
// The same Express app as on Node is used: Cloudflare's Node.js compatibility lets an Express
// server run inside a Worker (httpServerHandler passes each request to it).
// Static files (CSS, images, browser JS) never reach this code: Cloudflare serves them
// straight from dist/assets (see wrangler.jsonc).

import { env } from "cloudflare:workers";
import { httpServerHandler } from "cloudflare:node";
import crypto from "node:crypto";
import db from "./db/index.js";
import d1Backend from "./db/d1Backend.js";
import { createApp } from "./app.js";
import views from "./dist/views.mjs";

const PORT = 8080; // only used inside the Worker to connect Cloudflare to Express

// Settings from wrangler.jsonc "vars" and secrets become process.env, like on Node.
for (const [key, value] of Object.entries(env)) {
  if (typeof value === "string" && process.env[key] === undefined) process.env[key] = value;
}

db.use(d1Backend(env.DB));

// The cookie-signing secret: the SESSION_SECRET secret if you set one, otherwise a random one
// made on first use and kept in the database (so logins survive new deploys).
async function sessionSecret() {
  if (process.env.SESSION_SECRET) return process.env.SESSION_SECRET;
  await db.migrate();
  await db.run("INSERT OR IGNORE INTO meta (key, value) VALUES ('session_secret', ?)", crypto.randomBytes(32).toString("hex"));
  return (await db.get("SELECT value FROM meta WHERE key = 'session_secret'")).value;
}

// The app is built on the first request (it needs the secret, which may come from the database).
let handler = null;
let starting = null;
function getHandler() {
  starting ??= (async () => {
    process.env.SESSION_SECRET = await sessionSecret();
    const app = createApp({ views, behindProxy: true, secureCookies: "auto" });
    app.listen(PORT);
    handler = httpServerHandler({ port: PORT });
    return handler;
  })().catch((err) => {
    starting = null; // try again on the next request
    throw err;
  });
  return handler || starting;
}

export default {
  async fetch(request) {
    // Tell Express the real protocol and visitor address. These are always overwritten here,
    // so visitors can't fake them.
    const url = new URL(request.url);
    const headers = new Headers(request.headers);
    headers.set("x-forwarded-proto", url.protocol.replace(":", ""));
    headers.set("x-forwarded-for", request.headers.get("cf-connecting-ip") || "127.0.0.1");
    try {
      const app = await getHandler();
      return await app.fetch(new Request(request, { headers }));
    } catch (err) {
      console.error(err);
      return new Response("Code Quest couldn't start: " + err.message, { status: 500, headers: { "content-type": "text/plain" } });
    }
  },
};
