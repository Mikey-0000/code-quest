// lib/passwords.js — scrambling ("hashing") passwords so the real ones are never stored.
//
// New passwords use PBKDF2-SHA256 from the Web Crypto API, which is built into both Node and
// Cloudflare Workers (the old `bcrypt` package needs compiled C++, which Workers can't run).
// Accounts made before the switch have bcrypt hashes; those still work (checked with the
// pure-JavaScript bcryptjs) and are upgraded to PBKDF2 the next time that person logs in.
//
// Stored format: "pbkdf2$<iterations>$<salt, base64>$<hash, base64>"

const bcrypt = require("bcryptjs");

// More iterations = slower for attackers. 100,000 is the most Cloudflare Workers allow.
const ITERATIONS = 100000;
const subtle = globalThis.crypto.subtle;

const toBase64 = (bytes) => Buffer.from(bytes).toString("base64");
const fromBase64 = (text) => new Uint8Array(Buffer.from(text, "base64"));

async function derive(password, salt, iterations) {
  const key = await subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations }, key, 256);
  return new Uint8Array(bits);
}

async function hash(password) {
  const salt = globalThis.crypto.getRandomValues(new Uint8Array(16));
  const derived = await derive(password, salt, ITERATIONS);
  return `pbkdf2$${ITERATIONS}$${toBase64(salt)}$${toBase64(derived)}`;
}

// Compares every byte, so the time taken doesn't hint at how much matched.
function sameBytes(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

// Returns { ok, upgrade }: upgrade is true for an old bcrypt hash that should be re-saved.
async function verify(password, stored) {
  if (typeof stored !== "string") return { ok: false, upgrade: false };
  if (stored.startsWith("pbkdf2$")) {
    const [, iterations, salt, expected] = stored.split("$");
    const derived = await derive(password, fromBase64(salt), Number(iterations));
    return { ok: sameBytes(derived, fromBase64(expected)), upgrade: false };
  }
  if (stored.startsWith("$2")) {
    const ok = await bcrypt.compare(password, stored);
    return { ok, upgrade: ok };
  }
  return { ok: false, upgrade: false };
}

module.exports = { hash, verify, ITERATIONS };
