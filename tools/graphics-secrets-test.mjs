import { page as p, browser } from "../head.mjs";
import { presets } from "../graphics.js";
import assert from "node:assert/strict";
p.setDefaultTimeout(90000);
try {
  for (const name of [...Object.keys(presets), "Custom"]) {
    await p.goto("http://127.0.0.1:5173/");
    await p.click("#settings-toggle");
    if (name === "Custom") await p.selectOption("#graphics-fps", "30");
    else await p.selectOption("#graphics-preset", name);
    assert.equal(await p.inputValue("#graphics-preset"), name);
    await p.click("#settings-back");
    await p.click("#start-game");
    await p.waitForFunction(() => window.office);
    await p.evaluate(() => office.collectUV());
    await p.click("#start-game");
    await p.waitForFunction(() => document.pointerLockElement);
    for (const on of [true, false]) {
      for (const uv of [false, true]) {
        const visible = await p.evaluate(
          ({ on, uv }) => {
            office.setLights(on ? ["bathroom"] : []);
            office.camera.position.set(16.05, 1.58, 4.53);
            office.camera.lookAt(16.709, 1.34, 4.65);
            if (office.uvState().enabled !== uv) office.toggleUV();
            office.updateUV();
            office.render();
            return office.uvState().noteVisible;
          },
          { on, uv },
        );
        assert.equal(visible, uv);
        if (uv)
          await p.screenshot({ path: "qa-uv-" + name + "-" + on + ".jpg" });
      }
      await p.evaluate((on) => {
        office.toggleUV();
        office.setLights(on ? ["storage"] : []);
        office.camera.position.set(16.2, 1.58, -4.29);
        office.camera.lookAt(16.07, 1.13, -5.2);
        office.render();
      }, on);
      await p.mouse.down();
      await p.mouse.up();
      await p.fill("#digits", "0248");
      await p.press("#digits", "Enter");
      await p.waitForSelector("#copy:visible");
      for (let i = 0; i < 5; i++) await p.keyboard.press("ArrowRight");
      await p.keyboard.press("Space");
      assert.equal((await p.textContent("#copy")).includes("MUM"), !on);
      await p.click("#close-doc");
      await p.waitForFunction(() => document.pointerLockElement);
    }
    await p.keyboard.press("Escape");
    console.log(name, "UV and drawing passed");
  }
} finally {
  await browser.close();
}
