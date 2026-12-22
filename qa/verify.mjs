import assert from "node:assert/strict";
import fs from "node:fs";
import { spawn, execFileSync } from "node:child_process";
import { chromium } from "playwright";

const html = fs.readFileSync("index.html", "utf8");
const moduleSource = html.match(/<script type="module">([\s\S]*?)<\/script>/)?.[1];
assert(moduleSource, "Missing game module");
fs.mkdirSync("qa-artifacts", { recursive: true });
fs.writeFileSync("qa-artifacts/game-module.mjs", moduleSource);
execFileSync(process.execPath, ["--check", "qa-artifacts/game-module.mjs"], { stdio: "inherit" });

const server = spawn("python3", ["-m", "http.server", "4173", "--bind", "127.0.0.1"], { stdio: "ignore" });
let browser;
const errors = [];
try {
  let ready = false;
  for (let i = 0; i < 50; i++) {
    try { const r = await fetch("http://127.0.0.1:4173/index.html"); ready = r.ok; if (ready) break; }
    catch {}
    await new Promise(resolve => setTimeout(resolve, 180));
  }
  assert(ready, "Local web server failed");
  browser = await chromium.launch({
    headless: true,
    args: ["--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader", "--enable-webgl",
      "--enable-unsafe-swiftshader", "--disable-gpu-sandbox"]
  });
  const page = await browser.newPage({ viewport: { width: 960, height: 640 }, deviceScaleFactor: 1 });
  page.on("pageerror", e => errors.push(String(e.stack || e)));
  page.on("console", m => { if (m.type() === "error") errors.push(m.text()); });
  await page.goto("http://127.0.0.1:4173/?qa=1", { waitUntil: "domcontentloaded", timeout: 90000 });
  await page.waitForFunction(() => !!window.__chapterOneQA && !!window.__qaTools, null, { timeout: 90000 });
  const audit = await page.evaluate(() => window.__chapterOneQA);
  fs.writeFileSync("qa-artifacts/map-audit.json", JSON.stringify(audit, null, 2));
  console.log("MAP AUDIT", JSON.stringify(audit));
  assert(audit.passed, "Map geometry audit failed: " + audit.failures.join("; "));
  assert.equal(audit.metrics.houseCount, 22);
  assert(audit.metrics.areaRatio >= 2);
  assert(audit.metrics.roadNetworkConnected);

  await page.locator("#menuPlay").click();
  await page.evaluate(() => window.__qaTools.skipArrival());
  try { await page.locator("#arrivalText button").first().waitFor({ timeout: 25000 }); }
  catch (e) { throw new Error("Opening character-selection timeout: " + JSON.stringify(
    await page.evaluate(() => ({ menu: document.querySelector("#mainMenu")?.hidden,
      arrivalText: document.querySelector("#arrivalText")?.textContent,
      error: document.querySelector("#error")?.textContent,
      qa: window.__qaTools?.missionState() }))) + " " + errors.join("; ") + "\n" + e); }
  await page.locator("#arrivalText button").nth(1).click();
  await page.waitForTimeout(350);
  const houses = await page.evaluate(() => window.__qaTools.houses());
  const entrances = await page.evaluate(() => window.__qaTools.checkEntrances());
  assert(houses.length === audit.metrics.houseCount);
  assert(entrances.every(x => x.clear && x.roof && !!x.layout), "House entrance, roof, or layout check failed");
  for (const house of houses) {
    const n = String(house.index).padStart(2, "0");
    for (const [kind, inside, roof] of [["entrance", false, false], ["interior", true, false], ["roof", false, true]]) {
      await page.evaluate(({ index, inside, roof }) => window.__qaTools.focusHouse(index, inside, roof),
        { index: house.index, inside, roof });
      await page.waitForTimeout(90);
      const img = await page.screenshot({ type: "jpeg", quality: 55 });
      assert(img.length > 1600, "Empty screenshot for house " + house.index + " " + kind);
      fs.writeFileSync("qa-artifacts/house-" + n + "-" + kind + ".jpg", img);
    }
  }

  await page.evaluate(() => {
    const buttons = Array.from({ length: 18 }, () => ({ pressed: false, value: 0 }));
    window.__qaPad = { id: "DualSense (QA)", connected: true, axes: [0, -1, 0, 0], buttons };
    Object.defineProperty(navigator, "getGamepads", { configurable: true, value: () => [window.__qaPad] });
  });
  const samples = [];
  for (let tier = 0; tier <= 4; tier++) {
    await page.evaluate(t => window.__qaTools.fly(t), tier);
    await page.waitForTimeout(1400);
    const t = await page.evaluate(() => window.__qaTools.telemetry());
    console.log("FLIGHT", tier, JSON.stringify(t));
    assert.equal(t.tier, tier);
    assert(t.torchFlying && t.flameEnabled);
    assert(Number.isFinite(t.speed) && t.speed >= 0 && t.speed <= [6, 14, 25, 42, 60][tier] + 3);
    assert(Number.isFinite(t.fov) && t.fov >= 40 && t.fov <= 90);
    samples.push(t);
    fs.writeFileSync("qa-artifacts/flight-tier-" + tier + ".jpg",
      await page.screenshot({ type: "jpeg", quality: 65 }));
  }
  assert(samples[4].speed > samples[0].speed + 8, "Flight speed tiers are not distinct");
  await page.evaluate(() => { window.__qaPad.axes[0] = 1; window.__qaPad.axes[1] = 0; });
  await page.waitForTimeout(300);
  const turn = await page.evaluate(() => window.__qaTools.telemetry());
  assert(Number.isFinite(turn.bank) && Number.isFinite(turn.pitch), "Turn animation invalid");
  await page.evaluate(() => { window.__qaPad.buttons[0].pressed = true; });
  await page.waitForTimeout(230);
  const rise = await page.evaluate(() => window.__qaTools.telemetry());
  assert(rise.vertical > 1, "Rapid ascent did not engage");
  await page.evaluate(() => { window.__qaPad.buttons[0].pressed = false; window.__qaPad.buttons[1].pressed = true; });
  await page.waitForTimeout(350);
  const descent = await page.evaluate(() => window.__qaTools.telemetry());
  assert(descent.vertical < 0, "Descent input did not engage");
  const padState = await page.evaluate(() => window.__qaTools.missionState());
  assert(padState.gamepad, "PS5-compatible controller path not recognized");
  fs.writeFileSync("qa-artifacts/flight-telemetry.json", JSON.stringify({ samples, turn, rise, descent, padState }, null, 2));
  assert.equal(errors.length, 0, "Browser errors: " + errors.join("\n"));
  console.log("PASS: " + houses.length + " houses inspected in 3 views, 5 flight speed tiers, ascent/descent, PS5 input, no browser errors.");
} finally {
  fs.writeFileSync("qa-artifacts/browser-errors.json", JSON.stringify(errors, null, 2));
  if (browser) await browser.close();
  server.kill("SIGTERM");
}