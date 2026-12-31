import { chromium } from "playwright";
import { createServer } from "vite";
import assert from "node:assert/strict";
process.env.GEMINI_API_KEY = "";
process.env.VITE_SUPABASE_URL = "";
const server = await createServer({
  mode: "test",
  server: { host: "127.0.0.1", port: 5234 },
});
await server.listen();
const browser = await chromium.launch({ channel: "chrome", headless: true });
try {
  const p = await browser.newPage();
  p.setDefaultTimeout(30000);
  p.on("pageerror", (e) => console.log("Error", e.message));
  p.on("console", (m) => {
    if (m.type() === "error") console.log(m.text().slice(0, 150));
  });
  const click = (x) => p.getByText(x, { exact: true }).first().click();
  p.on("response", async (r) => {
    if (r.url().includes("/api/"))
      console.log(r.url(), r.status(), (await r.text()).slice(0, 150));
  });
  await p.goto(server.resolvedUrls.local[0]);
  await p.locator("h1").waitFor();
  await p.waitForTimeout(950);
  await p.screenshot({ path: "test-results/home.jpg" });
  await p.setViewportSize({ width: 390, height: 844 });
  assert(await p.evaluate(() => document.body.scrollWidth <= innerWidth));
  await p.screenshot({ path: "test-results/mobile-home.png" });
  await click("Sign in");
  await click("Continue as guest");
  await click("Create my vision board");
  await p.waitForTimeout(450);
  await p.screenshot({ path: "test-results/welcome.png" });
  await p.locator('[placeholder="Your name or nickname"]').fill("Maya");
  await click("Continue");
  await click("Prefer not to say");
  await click("Continue");
  await p.getByPlaceholder("Age in years").fill("24");
  await click("Open my postcard");
  await p.getByText(/Hey Maya/).waitFor();
  await p.getByRole("button", { name: "Explorer" }).click();
  await p.waitForTimeout(400);
  await p.screenshot({ path: "test-results/story.png" });
  assert(await p.evaluate(() => document.body.scrollWidth <= innerWidth));
  await click("Next");
  await p.reload();
  const meter = async (n) => {
    assert.equal(await p.locator(".rail strong").textContent(), n + "/42");
    assert.equal(await p.locator("progress").getAttribute("value"), String(n));
    assert.equal(await p.locator("progress").getAttribute("max"), "42");
  };
  await click("Curious");
  await meter(2);
  await p.getByText(/Tell Pip more/).click();
  await meter(2);
  await click("Finish chapter");
  await meter(3);
  await p.getByRole("button", { name: "Back", exact: true }).click();
  await meter(2);
  await click("Next");
  await p.getByText("What fills your days?", { exact: true }).waitFor();
  await p.locator("textarea").first().fill("Visit Japan");
  for (let i = 1; i < 15; i++) {
    if (i === 5) await p.getByRole("button", { name: "Italy" }).click();
    if (i === 13) await click("Vintage");
    if (i === 14) {
      await p.locator("input[type=file]").setInputFiles("public/1.webp");
      await p.getByText("Remove", { exact: true }).waitFor();
    }
    for (let k = 0; k < (i === 14 ? 1 : i === 13 ? 8 : 2); k++) {
      if (i === 13 && k === 1) await click("Sage");
      if (i === 13 && k === 6) await click("Scrapbook");
      await click("Next");
    }
  }
  await p.getByRole("button", { name: "Travel", exact: true }).click();
  await p.getByRole("button", { name: "Health", exact: true }).click();
  await click("Next");
  for (const item of [
    "Find balance",
    "Take a trip",
    "Write a book",
    "Freedom",
  ]) {
    await click(item);
    await click("Next");
  }
  await p.locator("textarea").fill("Live slowly");
  await click("Next");
  await meter(42);
  await click("Review");
  await click("CREATE MY VISION BOARD");
  console.log(await p.locator("[role=alert]").innerText());
  await p.getByText(/Gemini is not configured/).waitFor();
  await click("Create manually without AI");
  await p.setViewportSize({ width: 1360, height: 900 });
  await p.waitForTimeout(2000);
  console.log((await p.locator("body").innerText()).slice(0, 250));
  await p.getByText("Saved", { exact: true }).waitFor();
  await p
    .locator(".lower-canvas")
    .screenshot({ path: "test-results/board.png" });
  await click("+ Text");
  await p.getByLabel("Text", { exact: true }).fill("Daily ritual");
  await click("Undo");
  await p.waitForTimeout(400);
  await click("Redo");
  await p.waitForTimeout(1200);
  await p.screenshot({ path: "test-results/editor.jpg" });
  for (const x of ["PNG", "HD PNG", "PDF"]) {
    const download = p.waitForEvent("download", { timeout: 60000 });
    await click(x);
    const d = await download;
    assert.equal(await d.failure(), null);
    console.log(d.suggestedFilename());
  }
  await click("← Boards");
  await click("Duplicate");
  await p.getByText("Live slowly copy", { exact: true }).waitFor();
  await p.reload();
  await click("Live slowly");
  await p.waitForTimeout(2000);
  console.log((await p.locator("body").innerText()).slice(0, 250));
  await p.getByText("Saved", { exact: true }).waitFor();
  p.on("dialog", (d) => d.accept());
  for (let i = 1; i < 15; i++) {
    await p.getByLabel("Template", { exact: true }).selectOption(String(i));
    await p.getByText("Saving…", { exact: true }).waitFor();
    await p.getByText("Saved", { exact: true }).waitFor();
    if (i === 2 || i === 3)
      await p
        .locator(".lower-canvas")
        .screenshot({ path: "test-results/board" + i + ".png" });
  }
  await click("Undo");
  await p.waitForTimeout(1000);
  assert.equal(
    await p.getByLabel("Template", { exact: true }).inputValue(),
    "13",
  );
  console.log("Guest journey and template switching passed");
} finally {
  await browser.close();
  await server.close();
}
