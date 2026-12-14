import { chromium, webkit, devices } from "playwright";
import assert from "node:assert/strict";
const safari = process.env.WEBKIT;
const browser = safari
  ? await webkit.launch()
  : await chromium.launch({ channel: "chrome" });
const wide = { width: 844, height: 390 },
  tall = { width: 390, height: 844 };
const p = await browser.newPage({
  ...devices[safari ? "iPhone 13" : "Pixel 7"],
  viewport: tall,
  deviceScaleFactor: 1.5,
});
p.setDefaultTimeout(12000);
p.on("pageerror", (e) => {
  console.error(e);
  process.exitCode = 1;
});
p.on("console", (m) => {
  if (m.type() === "error") console.error(m.text().slice(-300));
});
const tap = (id) => p.tap("#" + id),
  wait = (id) => p.waitForSelector("#" + id),
  state = () => p.evaluate(() => office.state);
const shot = (name) =>
  p.screenshot({ path: "qa-mobile-" + name + ".jpg", scale: "css" });
const session = !safari && (await p.context().newCDPSession(p));
const touches = (type, ...points) =>
  session.send("Input.dispatchTouchEvent", {
    type,
    touchPoints: points.map(([x, y], id) => ({ x, y, id })),
  });
const pose = async (pos, look, lights) => {
  await p.evaluate(
    ({ pos, look, lights }) => {
      if (lights) office.setLights(lights);
      office.camera.position.set(...pos);
      office.camera.lookAt(...look);
      window.dispatchEvent(new Event("resize"));
    },
    { pos, look, lights },
  );
  await p.waitForTimeout(170);
};
const rotate = async () => {
  await p.setViewportSize(tall);
  await p.waitForSelector("#rotate:not([hidden])");
  await p.setViewportSize({ width: 852, height: 393 });
  await tap("continue");
};
const screenTap = async (x, y) => {
  const r = await p.locator("#monitor canvas").boundingBox();
  await p.touchscreen.tap(
    r.x + (r.width * x) / 800,
    r.y + (r.height * y) / 600,
  );
};
try {
  await p.addInitScript(() => {
    if (!window.AudioContext) return;
    const Audio = AudioContext;
    window.AudioContext = class extends Audio {
      constructor(...a) {
        super(...a);
        window.ctx = this;
      }
    };
  });
  if (process.env.CONSTRAINED_GPU) await p.addInitScript(() => {
    const gl = WebGL2RenderingContext.prototype;
    const { getExtension, getParameter } = gl;
    gl.getExtension = function (name) {
      return /color_buffer.*float/i.test(name) ? null : getExtension.call(this, name);
    };
    gl.getParameter = function (name) {
      return name === this.MAX_3D_TEXTURE_SIZE ? 256 : getParameter.call(this, name);
    };
  });
  await p.goto(process.env.GAME_URL || "http://127.0.0.1:" + (process.env.PORT || 5173) + "/");
  await p.waitForSelector("#rotate", { timeout: 120000 });
  await p.waitForSelector("#start-game:enabled", { timeout: 120000 });
  await p.setViewportSize(wide);
  await tap("settings-toggle");
  await p.selectOption("#graphics-preset", "Very Low");
  await tap("settings-back");
  await tap("start-game");
  await p.waitForSelector("#start-game:enabled", { timeout: 120000 });
  await tap("start-game");
  await wait("pad");
  if (!safari) assert.equal(await p.evaluate(() => ctx.state), "running");
  await tap("sprint");
  await shot("walk");
  if (!safari) {
    const before = await p.evaluate(() =>
      window.office?.camera.position.toArray(),
    );
    await touches("touchStart", [85, 310], [600, 180]);
    await touches("touchMove", [85, 275], [695, 200]);
    await p.waitForTimeout(550);
    assert.equal(await p.evaluate(() => visualViewport.scale), 1);
    if (before)
      assert.ok(
        await p.evaluate(
          (before) =>
            office.camera.position.distanceTo({
              x: before[0],
              y: before[1],
              z: before[2],
            }) > 0.32 && office.camera.rotation.y < 0.9,
          before,
        ),
      );
    await touches("touchEnd");
  }
  await rotate();
  await tap("pause");
  await tap("settings-toggle");
  assert.equal(await p.inputValue("#graphics-preset"), "Very Low");
  await tap("settings-back");
  await tap("start-game");
  await wait("pad");
  console.log("Landscape, pause, settings passed");
  if (!process.env.GAME_URL) {
    await pose([-0.91, 1.58, 4.87], [-0.91, 1.31, 5.9], []);
    await tap("use");
    assert.ok(await p.evaluate(() => office.lightsOn));
    await pose([11.08, 1.58, -4.04], [11.36, 0.793, -4.93], ["office"]);
    await tap("use");
    await tap("uv");
    for (const lights of [[], ["bathroom"]]) {
      await pose([16.05, 1.58, 4.53], [16.709, 1.34, 4.65], lights);
      assert.ok(await p.evaluate(() => office.uvState().noteVisible));
    }
    await tap("uv");
    assert.ok(!(await p.evaluate(() => office.uvState().noteVisible)));
    await pose([-7.25, 1.58, -3.85], [-7.39, 0.433, -5.36], ["conference"]);
    await tap("use");
    await wait("copy");
    await tap("close-doc");
    await tap("note");
    await tap("close-doc");
    console.log("Switch, UV, medical note passed");
    for (const [ref, lit] of [
      ["0246", true],
      ["0247", true],
      ["0248", true],
      ["0248", false],
    ]) {
      await pose(
        [16.2, 1.58, -4.29],
        [16.07, 1.13, -5.2],
        lit ? ["storage"] : [],
      );
      await tap("use");
      await p.fill("#digits", ref);
      await p.tap("#lookup button");
      await wait("copy");
      if (ref === "0248") {
        for (let i = 0; i < 5; i++) await tap("next");
        await tap("turn");
        assert.equal((await p.textContent("#copy")).includes("MUM"), !lit);
        await shot("document");
        await rotate();
        assert.equal(await state(), "inspect");
      }
      await tap("close-doc");
    }
    console.log("Archive and drawing passed");
    await pose([7.03, 1.58, -1.15], [7.03, 1.053, -2.187], ["office"]);
    await tap("use");
    await wait("terminal");
    assert.deepEqual(await p.evaluate(() => {
      const { canvas } = office.computer;
      const map = office.screen.material.map;
      return [canvas.width, canvas.height, map.image.width, map.image.height, map.generateMipmaps];
    }), [800, 600, 320, 240, false]);
    for (let i = 0; i < 2; i++) {
      await tap("pc-back");
      await wait("pad");
      await wait("use");
      await tap("use");
      await wait("terminal");
      assert.equal(await p.evaluate(() => office.computer.info.app), "Email");
    }
    await shot("pc");
    if (!safari) {
      await touches("touchStart", [270, 290]);
      await touches("touchMove", [270, 180]);
      await touches("touchEnd");
    }
    await p.waitForTimeout(300);
    await tap("zoom");
    await p.waitForSelector("#monitor.large");
    await p.waitForTimeout(300);
    await tap("zoom");
    await p.waitForSelector("#monitor:not(.large)");
    await screenTap(55, 583);
    await screenTap(80, 355);
    assert.equal(await p.evaluate(() => office.computer.info.app), "Records");
    await screenTap(179, 120);
    await wait("typing");
    await p.fill("#typing input", "0246");
    await p.setViewportSize({ width: 844, height: 230 });
    assert.equal(await p.isVisible("#rotate"), false);
    await p.tap("#typing button");
    await p.setViewportSize(wide);
    await rotate();
    assert.equal(await state(), "pc");
    for (let i = 0; i < 3; i++) {
      await screenTap(100, 210 + 56 * i);
      if (i === 1) {
        await screenTap(440, 480);
        await screenTap(350, 318);
      } else await screenTap(311, 480);
      assert.equal(
        await p.evaluate(() => office.computer.shift.completed),
        i + 1,
      );
    }
    await tap("pc-back");
    await wait("pad");
    await pose([0, 1.58, 4.7], [0, 1.3, 5.9]);
    await tap("use");
    await wait("ending");
    assert.equal(await p.evaluate(() => office.computer.shift.secretCount), 2);
    await Promise.all([p.waitForEvent("load"), tap("return-menu")]);
    console.log("PC input, reviews, both secrets and exit passed");
  } else {
    await tap("pause");
    await Promise.all([p.waitForEvent("load"), tap("new-game")]);
  }
  await p.waitForSelector("#start-game:enabled", { timeout: 120000 });
  assert.equal(await p.inputValue("#graphics-preset"), "Very Low");
  console.log("Fresh game passed");
} catch (e) {
  await shot("error");
  throw e;
} finally {
  await browser.close();
}
