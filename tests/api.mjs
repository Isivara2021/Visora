import { test } from "node:test";
import assert from "node:assert/strict";
import generate, { schema, photo } from "../api/generate.ts";
import stages from "../src/questions.json" with { type: "json" };
test("all discovery stages and final review inputs", () => {
  assert.equal(stages.length, 16);
  assert.deepEqual(
    stages.map((s) => s.q.length),
    [6, 6, 6, 5, 5, 6, 5, 5, 6, 5, 5, 5, 5, 8, 1, 7],
  );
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
