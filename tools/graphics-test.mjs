import { page as p, browser } from "../head.mjs";
import assert from "node:assert/strict";
import { presets } from "../graphics.js";
const base = process.env.GAME_URL || "http://127.0.0.1:5173/";
const pick = "#graphics-preset";
const ready = () => p.waitForSelector("#start-game:enabled");
const open = () => p.click("#settings-toggle");
const start = async () => {
  await p.click("#settings-back");
  await p.click("#start-game");
  await p.waitForFunction(() => document.pointerLockElement);
};
const failures = [];
p.on("response", (r) => {
  if (r.status() >= 400) failures.push(r.url());
});
p.setDefaultTimeout(120000);
await p.addInitScript(() => {
  const Audio = window.AudioContext;
  window.AudioContext = class extends Audio {
    constructor(...args) {
      super(...args);
      window.testAudio = this;
    }
  };
});
try {
  if (!process.env.GAME_URL) {
    await p.route("**/main.js", async (route) => {
      const response = await route.fetch();
      await route.fulfill({
        response,
        body: (await response.text()).replace(
          "renderer = new WebGLRenderer",
          "renderer = window.gpu = new WebGLRenderer",
        ),
      });
    });
  }
  await p.goto(base);
  await ready();
  await p.click("#start-game");
  await ready();
  assert.equal(await p.title(), "No Further Action - Demo Game");
  await open();
  assert.equal(await p.inputValue(pick), "Default");
  await p.fill("#volume", "0.4");
  await p.fill("#sensitivity", "1.5");
  const width = () => p.evaluate(() => document.querySelector("canvas").width);
  const full = await width();
  if (!process.env.GAME_URL) await p.screenshot({ path: "qa-graphics.jpg" });
  const counts = [];
  for (let i = 0; i < 3; i++) {
    for (const [name, settings] of Object.entries(presets)) {
      // Renderer changes require a fresh session (covered by mobile-test).
      if (settings.renderer !== "HDR") continue;
      await p.selectOption(pick, name);
      await p.evaluate(
        () =>
          new Promise((r) =>
            requestAnimationFrame(() => requestAnimationFrame(() => r())),
          ),
      );
      assert.ok(Math.abs((await width()) - (full * settings.scale) / 100) <= 1);
      assert.equal(
        await p.evaluate(() =>
          document.querySelector("canvas").getContext("webgl2").getError(),
        ),
        0,
      );
    }
    if (!process.env.GAME_URL)
      counts.push(
        await p.evaluate(() => ({
          ...gpu.info.memory,
          programs: gpu.info.programs.length,
        })),
      );
  }
  if (counts.length) {
    console.log(counts);
    assert.deepEqual(counts[2], counts[1]);
  }
  await p.selectOption("#graphics-fps", "30");
  assert.equal(await p.inputValue(pick), "Custom");
  await p.reload();
  await ready();
  await p.click("#start-game");
  await ready();
  await open();
  assert.equal(await p.inputValue(pick), "Custom");
  assert.equal(await p.inputValue("#graphics-fps"), "30");
  await start();
  await p.keyboard.down("w");
  await p.waitForTimeout(430);
  await p.keyboard.up("w");
  assert.equal(await p.evaluate(() => testAudio.state), "running");
  await p.keyboard.press("Escape");
  await open();
  await p.click("#graphics-reset");
  assert.equal(await p.inputValue(pick), "Default");
  assert.equal(await width(), full);
  assert.equal(await p.inputValue("#volume"), "0.4");
  assert.equal(await p.inputValue("#sensitivity"), "1.5");
  await p.selectOption(pick, "Low");
  await p.click("#settings-back");
  await Promise.all([p.waitForEvent("load"), p.click("#new-game")]);
  await ready();
  assert.equal(await p.inputValue(pick), "Low");
  assert.deepEqual(failures, []);
  console.log(
    base,
    full,
    "presets, custom, refresh, audio, pointer, pause, restore, new game passed",
  );
} finally {
  await browser.close();
}
