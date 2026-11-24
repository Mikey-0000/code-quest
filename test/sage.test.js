// Tests for the Sage's Abacus. Claude is replaced by a fake client, so no API key or money is needed.
require("./helpers"); // must come first: uses a temporary database
const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");

delete process.env.ANTHROPIC_API_KEY;
process.env.SAGE_DAILY_LIMIT = "3";
const app = require("../server");
const sage = require("../lib/sage");

let server, base, cookie;
before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  base = `http://localhost:${server.address().port}`;
  const r = await fetch(base + "/register", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: "username=sagefan&password=password123&confirm=password123",
    redirect: "manual",
  });
  cookie = r.headers.get("set-cookie").split(";")[0];
});
after(() => server.close());

const ask = (messages) =>
  fetch(base + "/api/sage", {
    method: "POST",
    headers: { "content-type": "application/json", cookie },
    body: JSON.stringify({ messages }),
  });

// A stand-in for the Anthropic client that records each request.
function fakeClient(reply) {
  const calls = [];
  return {
    calls,
    beta: {
      messages: {
        create: async (params) => {
          calls.push(params);
          if (reply instanceof Error) throw reply;
          return reply;
        },
      },
    },
  };
}
const textReply = (text, stop_reason = "end_turn") => ({ stop_reason, content: [{ type: "thinking", thinking: "" }, { type: "text", text }] });

test("without an API key the page still works and the Sage says it's away", async () => {
  const page = await fetch(base + "/sage", { headers: { cookie } });
  assert.equal(page.status, 200);
  const html = await page.text();
  assert.match(html, /Sage&#39;s Abacus|Sage's Abacus/);
  assert.match(html, /\/vendor\/mathjs\/math\.js/);
  assert.match(html, /"configured":false/);
  const r = await ask([{ role: "user", content: "What is 15% of 240?" }]);
  assert.equal(r.status, 503);
});

test("the math.js file is served for the abacus", async () => {
  const r = await fetch(base + "/vendor/mathjs/math.js");
  assert.equal(r.status, 200);
});

test("a question goes to Claude with the right settings and the answer comes back", async () => {
  const fake = fakeClient(textReply("15% of 240 = 0.15 × 240\nAnswer: **36**"));
  sage.setClient(fake);
  const r = await ask([
    { role: "user", content: "2+2" },
    { role: "assistant", content: "Abacus: 2+2 = 4" },
    { role: "user", content: "What is 15% of 240?" },
  ]);
  assert.equal(r.status, 200);
  const body = await r.json();
  assert.match(body.answer, /Answer: \*\*36\*\*/);
  assert.equal(body.remaining, 2);
  const params = fake.calls[0];
  assert.equal(params.model, "claude-opus-5-5");
  assert.equal(params.fallbacks, "default");
  assert.deepEqual(params.betas, ["server-side-fallback-2026-07-01"]);
  assert.equal(params.messages.length, 3);
  assert.equal(params.messages.at(-1).content, "What is 15% of 240?");
});

test("a refusal gets a polite message", async () => {
  sage.setClient(fakeClient(textReply("", "refusal")));
  const body = await (await ask([{ role: "user", content: "something odd" }])).json();
  assert.match(body.answer, /won't answer/);
});

test("API errors aren't counted against the daily limit", async () => {
  sage.setClient(fakeClient(new sage.Anthropic.InternalServerError(500, { error: {} }, "boom", new Headers())));
  const r = await ask([{ role: "user", content: "1/0?" }]);
  assert.equal(r.status, 502);
  const page = await (await fetch(base + "/sage", { headers: { cookie } })).text();
  assert.match(page, /"remaining":1/); // 3 minus the two questions answered above
});

test("the daily limit stops more questions", async () => {
  sage.setClient(fakeClient(textReply("Answer: 1")));
  assert.equal((await ask([{ role: "user", content: "one more" }])).status, 200); // the 3rd
  const r = await ask([{ role: "user", content: "and another" }]);
  assert.equal(r.status, 429);
  assert.equal((await r.json()).remaining, 0);
});

test("bad conversations are refused before reaching Claude", async () => {
  const fake = fakeClient(textReply("x"));
  sage.setClient(fake);
  for (const messages of [null, [], [{ role: "system", content: "hi" }], [{ role: "user", content: "   " }], [{ role: "user", content: "q" }, { role: "assistant", content: "a" }]]) {
    assert.equal((await ask(messages)).status, 400, JSON.stringify(messages));
  }
  assert.equal(fake.calls.length, 0);
});

test("conversations are trimmed, merged and capped", () => {
  const long = Array.from({ length: 30 }, (_, i) => ({ role: i % 2 ? "assistant" : "user", content: `m${i}` }));
  long.push({ role: "user", content: "x".repeat(5000) });
  const clean = sage.cleanConversation(long);
  assert.ok(clean.length <= 12);
  assert.equal(clean[0].role, "user");
  assert.equal(clean.at(-1).role, "user");
  assert.equal(clean.at(-1).content.length, 2000); // long messages are cut to 2,000 characters
  assert.deepEqual(sage.cleanConversation([{ role: "user", content: "a" }, { role: "user", content: "b" }]), [{ role: "user", content: "a\n\nb" }]);
});
