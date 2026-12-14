import { page, browser } from "../head.mjs";
import { mkdirSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";
const out = "audit/circuits";
mkdirSync(out, { recursive: true });
const rooms = [
  ["office", -0.91, 4.87, Math.PI, 0, 4, 0, 4.76, 0.88],
  ["conference", -2.23, -3.04, -Math.PI / 2, -5, -4, -2, -2.14, 0.65],
  ["kitchen", 11.55, 0.05, Math.PI, 12, 3, 12.58, 0.42, Math.PI],
  ["storage", 17.31, -0.05, 0, 16, -3, 16.3, -0.42, 0],
  ["bathroom", 16.35, 0.05, Math.PI, 17, 3, 17.35, 0.42, Math.PI],
];
try {
  page.setDefaultTimeout(150000);
  await page.goto(`http://127.0.0.1:${process.env.PORT || 5173}/`);
  await page.waitForFunction(() => window.office);
  await page.click("main button");
  await page.waitForFunction(() => document.pointerLockElement);
  for (const [name, x, z, yaw] of rooms) {
    const hit = await page.evaluate(
      ([x, z, yaw]) => {
        if (office.collides(x, z))
          throw Error("Switch approach blocked " + x + " " + z);
        office.camera.position.set(x, 1.58, z);
        office.camera.rotation.set(
          -Math.atan2(0.27, x === -2.23 ? 0.712 : 1.022),
          yaw,
          0,
        );
        office.render();
        return office.facingSwitch();
      },
      [x, z, yaw],
    );
    assert.equal(hit, name);
    for (const expected of [true, false]) {
      await page.mouse.down();
      await page.mouse.up();
      assert.equal(
        await page.evaluate((name) => office.powered(name), name),
        expected,
        name,
      );
    }
  }
  await page.addStyleTag({ content: "#hint,#dot{display:none!important}" });
  const samples = await page.evaluate((rooms) => {
    const result = [];
    for (let mask = 0; mask < 32; mask++) {
      const active = rooms.filter((_, i) => mask & (1 << i)).map((r) => r[0]);
      office.setLights(active);
      const probes = rooms.map(([name, , , , x, z]) => {
        const sample = office.lightAt({ x, y: 1.28, z });
        if (sample.room !== name || sample.dark === active.includes(name))
          throw Error(JSON.stringify({ active, sample }));
        return sample.luminance;
      });
      // Just inside the four doorways, the corridor still contributes.
      const thresholds = [
        [-2, -2.8],
        [12.58, 1.35],
        [16.3, -1.35],
        [17.35, 1.35],
      ].map(([x, z], i) => {
        const sample = office.lightAt({ x, y: 1.28, z });
        if (
          sample.room !== rooms[i + 1][0] ||
          (mask === 1 && sample.luminance <= probes[i + 1]) ||
          (mask === 0 && !sample.dark)
        )
          throw Error(JSON.stringify({ active, sample, x, z }));
        return sample.luminance;
      });
      result.push({ active, probes, thresholds });
    }
    return result;
  }, rooms);
  writeFileSync(out + "/probes.json", JSON.stringify(samples, null, 2));
  for (const [name, , , , , , x, z, yaw] of rooms) {
    for (const [tag, active] of [
      ["dark", []],
      ["local", [name]],
      ["neighbor", rooms.map((r) => r[0]).filter((n) => n !== name)],
      ["all", rooms.map((r) => r[0])],
    ]) {
      await page.evaluate(
        ({ x, z, yaw, active }) => {
          office.setLights(active);
          office.camera.position.set(x, 1.58, z);
          office.camera.rotation.set(-0.12, yaw, 0);
          office.validateHDR();
          const gl = document.querySelector("canvas").getContext("webgl2");
          if (gl.getError()) throw Error("WebGL error");
        },
        { x, z, yaw, active },
      );
      await page.screenshot({
        path: out + "/" + name + "-" + tag + ".jpg",
        quality: 92,
      });
    }
    console.log(name, "passed");
  }
} finally {
  await browser.close();
}
