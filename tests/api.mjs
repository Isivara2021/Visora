import { test } from "node:test";
import assert from "node:assert/strict";
import generate, { schema, photo } from "../api/generate.ts";
import stages from "../src/questions.json" with { type: "json" };
test("all discovery stages and final review inputs", () => {
  assert.equal(stages.length, 16);
  assert.deepEqual(
    stages.map((s) => s.q.length),
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 4, 1, 2],
  );
});
test("Gemini outages retry planning once and preserve plans on image failure", async (t) => {
  process.env.GEMINI_API_KEY = "test-only";
  process.env.GEMINI_IMAGE_MODEL = "fixture";
  delete process.env.PEXELS_API_KEY;
  delete process.env.UNSPLASH_ACCESS_KEY;
  const plan = Object.fromEntries(
    Object.keys(schema.shape).map((key) => [key, ["idea"]]),
  );
  Object.assign(plan, {
    boardTitle: "Dreams",
    personalitySummary: "Creative",
    layoutSuggestion: "Journal",
    colorPalette: ["#ffffff", "#000000"],
  });
  const down = () =>
    new Response(null, { status: 503, headers: { "Retry-After": "0" } });
  const replies = [
    down(),
    down(),
    down(),
    Response.json({
      candidates: [{ content: { parts: [{ text: JSON.stringify(plan) }] } }],
    }),
    down(),
  ];
  t.mock.method(globalThis, "fetch", async () => replies.shift());
  let status, body;
  const run = () =>
    generate(
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        socket: { remoteAddress: "fixture" },
        body: {
          input: { goal: "Travel" },
          template: "Journal",
          aiImages: true,
        },
      },
      {
        writeHead(s) {
          status = s;
        },
        end(data) {
          body = JSON.parse(data);
        },
      },
    );
  await run();
  assert.equal(status, 503);
  assert.match(body.error, /temporarily unavailable/);
  await run();
  assert.equal(status, 200);
  assert.equal(body.plan.boardTitle, "Dreams");
  assert.match(body.warning, /image generation/);
  assert.equal(replies.length, 0);
});
test("rejects empty or incomplete plans", () => {
  for (const p of [{}, null, { boardTitle: " " }, { colorPalette: ["red"] }])
    assert.equal(schema.safeParse(p).success, false);
});
test("no credentials, invalid inputs and quota enforcement", async () => {
  delete process.env.GEMINI_API_KEY;
  async function request() {
    let status;
    await generate(
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: {},
        socket: {},
      },
      {
        writeHead(s) {
          status = s;
        },
        end() {},
      },
    );
    return status;
  }
  assert.equal(await request(), 503);
  process.env.GEMINI_API_KEY = "test-only";
  for (let i = 0; i < 4; i++) assert.equal(await request(), 400);
  assert.equal(await request(), 429);
});
test("encoded stock search and credit mapping", async (t) => {
  process.env.PEXELS_API_KEY = "test-only";
  t.mock.method(globalThis, "fetch", async (url) => {
    assert.ok(url.endsWith("olive%20tree"));
    return Response.json({
      photos: [{ photographer: "Fixture", src: { large2x: "sample" } }],
    });
  });
  assert.equal((await photo("olive tree")).credit, "Fixture on Pexels");
});
