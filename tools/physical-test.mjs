import { page as p, browser } from "../head.mjs";
import assert from "node:assert/strict";
import { mkdirSync, readFileSync } from "node:fs";
const dir = "audit/astra63/";
mkdirSync(dir, { recursive: true });
p.setDefaultTimeout(120000);
const snap = async (name) => {
  await p.waitForTimeout(300);
  await p.screenshot({ path: dir + name + ".png" });
  console.log(name);
};
const key = (k) => p.keyboard.press(k);
const count = async (n) =>
  assert.equal(await p.evaluate(() => office.computer.shift.secretCount), n);
const click = async () => {
  await p.mouse.down();
  await p.mouse.up();
  console.log(await p.evaluate(() => office.state));
};
const close = async () => {
  await p.click("#close-doc");
  await p.waitForFunction(
    () => office.state === "walk" && document.pointerLockElement,
  );
};
async function pose(pos, look, lights) {
  return p.evaluate(
    ({ pos, look, lights }) => {
      const o = office;
      if (lights) o.setLights(lights);
      o.camera.position.set(...pos);
      o.camera.lookAt(...look);
      o.updateUV();
      o.render();
      window.dispatchEvent(new Event("resize"));
      return [
        o.documentTarget(),
        o.uvState(),
        o.collides(pos[0], pos[2]),
        o.lightAt(o.camera.position),
      ];
    },
    { pos, look, lights },
  );
}
const cabinet = () =>
  pose([16.2, 1.58, -4.29], [16.07, 1.13, -5.2], ["storage"]);
async function openDrawing() {
  await click();
  await p.waitForSelector("#digits");
  await p.keyboard.type("0248");
  await key("Enter");
  await p.waitForSelector("#copy");
  for (let i = 0; i < 5; i++) await key("ArrowRight");
}
const plant = () =>
  pose([-7.25, 1.58, -3.85], [-7.39, 0.433, -5.36], ["conference"]);
const read = () => p.locator("#copy").textContent();
const init = async () => {
  await p.waitForFunction(() => window.office);
  await p.click("main button");
  await p.waitForFunction(() => document.pointerLockElement);
  await count(0);
  assert.deepEqual(await p.evaluate(() => office.uvState()), {
    owned: false,
    enabled: false,
    noteVisible: false,
  });
};
try {
  await p.addInitScript(() => {
    window.tones = [];
    const start = OscillatorNode.prototype.start;
    OscillatorNode.prototype.start = function (...args) {
      if (this.frequency.value > 500)
        window.tones.push(Math.round(this.frequency.value));
      return start.apply(this, args);
    };
  });
  await p.setViewportSize({ width: 1280, height: 800 });
  await p.goto("http://127.0.0.1:" + (process.env.PORT || 5196));
  await init();
  console.log(await cabinet());
  await snap("cabinet");
  for (const [ref, num] of [
    ["0246", 4],
    ["0247", 5],
    ["0261", 7],
    ["0248", 6],
  ]) {
    await click();
    await p.waitForSelector("#drawer", { timeout: 8000 });
    if (num === 4) {
      await snap("drawer");
      assert.equal(await p.locator("#drawer button").count(), 1);
      await p.keyboard.type("9999");
      await key("Enter");
      assert.match(
        await p.locator("#lookup-result").textContent(),
        /No folder/,
      );
    }
    await p.keyboard.type(ref);
    await key("Enter");
    await p.waitForSelector("#copy");
    const bodies = readFileSync("narrative/NAR-0" + num + ".md", "utf8")
      .replaceAll("\r", "")
      .split(/^## .+$/m)
      .slice(2);
    for (let i = 0; i < bodies.length; i++) {
      if (i) await key("ArrowRight");
      if (ref === "0248" && i === 5) {
        await snap("drawing");
        await key("Space");
        await snap("reverse-lit");
        assert.ok(!(await read()).includes("MUM"));
        await count(0);
        await key("Space");
      } else assert.ok((await read()).endsWith(bodies[i].trim()));
      if (i === 2 && ref === "0261") await snap("interview");
    }
    await key("ArrowLeft");
    await close();
    await key("r");
    assert.equal(await p.evaluate(() => office.state), "walk");
    assert.ok(await p.locator("#held").isVisible());
    assert.equal(await read(), "");
  }
  await count(0);
  console.log(await plant());
  await snap("plant");
  await click();
  await p.waitForSelector("#copy:visible");
  await count(1);
  assert.equal(
    await read(),
    readFileSync("narrative/NAR-03.md", "utf8")
      .split("## Physical correspondence")[1]
      .split("## Intranet")[0]
      .trim()
      .replaceAll("\r", ""),
  );
  const toast = p.locator("#found");
  const tones = () => p.evaluate(() => window.tones);
  assert.deepEqual(await tones(), [523, 784]);
  assert.match(await toast.textContent(), /1\/2 secrets found/);
  const bounds = await toast.boundingBox();
  assert.ok(bounds.y < 30 && bounds.x + bounds.width > 1230);
  await snap("letter");
  await p.waitForTimeout(4300);
  assert.ok(await toast.isVisible());
  await toast.waitFor({ state: "hidden", timeout: 5000 });
  await close();
  await key("l");
  await count(1);
  await close();
  console.log(
    await pose([11.08, 1.58, -4.04], [11.36, 0.793, -4.93], ["office"]),
  );
  await snap("torch");
  await click();
  assert.ok(await p.evaluate(() => office.uvState().owned));
  const center = [16.709, 1.34, 4.65],
    at = [16.05, 1.58, 4.53];
  for (const [name, on, uv, pos, look, visible] of [
    ["lit", true, false, at, center, false],
    ["lit-uv", true, true, at, center, true],
    ["unlit-uv", false, true, at, center, true],
    ["sweep", false, true, [16.12, 1.58, 4.24], [16.709, 1.46, 5.04], true],
    ["away", false, true, at, [15.3, 1.34, 4.5], false],
    ["blocked", false, true, [17.3, 1.58, 4.6], center, false],
    ["unlit", false, false, at, center, false],
  ]) {
    if (uv !== (await p.evaluate(() => office.uvState().enabled)))
      await key("f");
    const result = await pose(pos, look, on ? ["bathroom"] : []);
    console.log(name, result);
    assert.equal(result[1].noteVisible, visible);
    await snap(name);
  }
  await count(1);
  await cabinet();
  await key("l");
  assert.ok((await read()).includes("MED-0187"));
  await close();
  await openDrawing();
  await key("f");
  await key("Space");
  assert.ok(!(await read()).includes("MUM"));
  await count(1);
  await snap("reverse-lit-uv");
  await key("f");
  await close();
  await p.evaluate(() => office.setLights([]));
  await p.evaluate(() =>
    ["0246", "0247", "0248"].forEach((id) =>
      office.computer.shift.submit(id, "approve"),
    ),
  );
  await openDrawing();
  await key("Space");
  await count(2);
  assert.equal(
    await read(),
    "THAT IS NOT MUM\n\nSHE SAID IF I DIDNT LIE\n\nSHE WOULD GET ANOTHER ME",
  );
  assert.deepEqual(await tones(), [523, 784, 523, 784]);
  assert.match(await toast.textContent(), /2\/2 secrets found/);
  await snap("reverse-dark");
  await key("f");
  await count(2);
  await snap("reverse-uv");
  assert.deepEqual(await tones(), [523, 784, 523, 784]);
  await close();
  assert.ok(await p.evaluate(() => office.computer.shift.canLeave));
  await p.evaluate(() => document.exitPointerLock());
  await p.waitForSelector("#new-game");
  await Promise.all([p.waitForEvent("load"), p.click("#new-game")]);
  await p.waitForFunction(() => window.office);
  await p.evaluate(() => {
    const slider = document.querySelector("#volume");
    slider.value = 0;
    slider.dispatchEvent(new Event("input"));
  });
  await init();
  assert.ok(await p.locator("#held").isVisible());
  await cabinet();
  await p.evaluate(() => office.setLights([]));
  await openDrawing();
  await key("Space");
  await count(1);
  await close();
  await p.evaluate(() =>
    ["0246", "0247", "0248"].forEach((id) =>
      office.computer.shift.submit(id, "return", "Other"),
    ),
  );
  await plant();
  await click();
  await p.waitForSelector("#copy:visible");
  await count(2);
  await close();
  assert.deepEqual(await tones(), []);
  assert.ok(await toast.isVisible());
  console.log(
    "Both discovery orders, chime, mute and notification timing passed",
  );
} finally {
  await browser.close();
}
