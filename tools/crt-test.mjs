import { page as p, browser } from "../head.mjs";
import assert from "node:assert/strict";
p.setDefaultTimeout(120000);
try {
  await p.goto("http://127.0.0.1:" + (process.env.PORT || 5196));
  await p.waitForFunction(() => window.office);
  const routes = await p.evaluate(() => {
    const queue = [[0, 49]],
      seen = new Set();
    for (let n = 0; n < queue.length; n++) {
      const [x, z] = queue[n];
      if (
        seen.has(x + "," + z) ||
        x < -80 ||
        x > 200 ||
        Math.abs(z) > 60 ||
        office.collides(x / 10, z / 10)
      )
        continue;
      seen.add(x + "," + z);
      queue.push([x + 1, z], [x - 1, z], [x, z + 1], [x, z - 1]);
    }
    return [
      [-72, -39],
      [162, -43],
      [161, 45],
      [70, -12],
      [111, -40],
    ].map(([x, z]) => [
      x,
      z,
      seen.has(x + "," + z),
      office.collides(x / 10, z / 10),
    ]);
  });
  console.log(routes);
  assert.ok(routes.every((route) => route[2]));
  await p.click("main button");
  await p.waitForFunction(() => document.pointerLockElement);
  await p.evaluate(() => {
    office.setLights(["office"]);
    office.camera.position.set(7.03, 1.58, -1.15);
    office.camera.lookAt(office.screen.position);
  });
  await p.mouse.down();
  await p.mouse.up();
  await p.waitForFunction(() => office.state === "pc");
  for (const [width, height] of [
    [1100, 650],
    [960, 900],
  ]) {
    await p.setViewportSize({ width, height });
    await p.waitForFunction(
      () => office.camera.aspect === innerWidth / innerHeight,
    );
    await p.waitForTimeout(300);
    const scale = Math.min(height / 800, (width * 0.396) / (0.3 * 1.53) / 800);
    const click = (x, y) =>
      p.mouse.click(
        width / 2 + (x - 400) * scale,
        height / 2 + (y - 300) * scale,
      );
    await p.screenshot({ path: "audit/pc/desktop-" + width + ".png" });
    await click(45, 55);
    assert.equal(await p.evaluate(() => office.computer.info.app), "Records");
    if (width === 1100) {
      await click(33, 584);
      await click(61, 409);
      assert.deepEqual(await p.evaluate(() => office.computer.info.tasks), [
        "Records",
        "Email",
      ]);
      await p.screenshot({ path: "audit/pc/email.png" });
      await click(64, 171);
      await click(150, 581);
      await p.screenshot({ path: "audit/pc/records.png" });
      await click(425, 481);
      await p.screenshot({ path: "audit/pc/reasons.png" });
      await click(701, 502);
      await click(342, 582);
      await p.screenshot({ path: "audit/pc/switched.png" });
      await click(751, 16);
      assert.equal(await p.evaluate(() => office.computer.info.app), "Records");
      await click(335, 581);
      await click(780, 17);
      assert.deepEqual(await p.evaluate(() => office.computer.info.tasks), [
        "Records",
      ]);
    }
    await click(175, 122);
    for (let i = 0; i < 8; i++) await p.keyboard.press("Backspace");
    await p.keyboard.type("MED-0187");
    await click(375, 122);
    assert.equal(await p.evaluate(() => office.computer.shift.secretCount), 0);
    await p.screenshot({ path: "audit/pc/search-" + width + ".png" });
    await click(769, 24);
    assert.equal(await p.evaluate(() => office.computer.info.app), "");
    await click(43, 161);
    assert.equal(await p.evaluate(() => office.computer.info.app), "Email");
    await click(750, 17);
    assert.equal(await p.evaluate(() => office.computer.info.app), "");
    await click(155, 587);
    assert.equal(await p.evaluate(() => office.computer.info.app), "Email");
    await click(769, 24);
    assert.equal(await p.evaluate(() => office.computer.info.app), "");
    console.log("CRT passed", width);
  }
  await p.keyboard.press("Escape");
  await p.waitForFunction(() => office.state === "walk");
  console.log("Returned to walking");
} finally {
  await browser.close();
}
