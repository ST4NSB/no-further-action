import { page, browser } from "../head.mjs";
const tag = process.argv[2] || "after";
page.setDefaultTimeout(95000);
try {
  await page.goto("http://127.0.0.1:5173/");
  await page.waitForFunction(() => window.office);
  await page.evaluate(() => (document.querySelector("main").hidden = true));
  for (const [name, ...pose] of [
    ["office", -0.2, 1.58, 4.76, -0.18, 0.88],
    ["table", -2, 1.58, -3.39, -0.13, 1.22],
    ["desk", -1.85, 1.58, 3.54, -0.39, 0.13],
    ["kitchen", 13.66, 1.58, 3.35, -0.19, 2.54],
    ["wide", 0.04, 1.58, -1.79, -0.08, -2.62],
    ["street", -7.56, 1.58, 3.79, -0.415, 1.21],
    ["sky", -7.45, 1.58, 2.77, 0.01, 1.22],
    ["brick", -7.45, 1.58, 3.11, -0.05, 1.91],
    ["sill", -7.41, 1.58, -4.11, -0.46, 1.12],
    ["blind", -7.51, 1.58, 0.98, -0.12, 1.55],
    ["keys", -2.25, 1.58, 2.994, -0.928, 0.01],
    ["chair", -3.64, 1.58, 4.18, -0.56, -0.73],
    ["cubes", 0.44, 1.58, 3.87, -0.28, -0.9],
    ["door", -1.32, 1.58, 4.75, -0.12, -2.4],
    ["sink", 17.61, 1.58, 3.28, -0.16, -1.19],
    ["archive", 16.32, 1.58, -1.7, -0.14, -0.27],
    ["leaves", -6.58, 1.58, 3.55, -0.29, 2.77],
    ["coffee", 13.32, 1.58, 4.35, -0.48, 2.82],
    ["phone", -2.72, 1.28, 2.8, -0.71, -0.16],
    ["glass", -6.92, 1.58, -2.02, 0.04, 0.99],
  ]) {
    await page.evaluate(([x, y, z, rx, ry]) => {
      office.camera.position.set(x, y, z);
      office.camera.rotation.set(rx, ry, 0);
      office.render();
      while (office.refine()) {}
    }, pose);
    await page.screenshot({
      path: "qa-" + tag + "-" + name + ".jpg",
      quality: 94,
    });
  }
  if (!process.argv.includes("--shots")) {
    await page.setViewportSize({ width: 1920, height: 1080 });
    console.log(
      tag,
      await page.evaluate(async () => {
        const gl = document.querySelector("canvas").getContext("webgl2");
        const pixel = new Uint8Array(4);
        const sync = () =>
          gl.readPixels(960, 540, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
        office.camera.position.set(0, 1.58, 4.7);
        function measure(walk) {
          const times = [];
          for (let i = 0; i < 42; i++) {
            if (walk) office.camera.position.z = 4.7 - i * 0.042;
            office.camera.rotation.set(-0.19, 0.15 + i * 0.035, 0);
            const t = performance.now();
            office.render();
            sync();
            if (i >= 6) times.push(performance.now() - t);
          }
          times.sort((a, b) => a - b);
          return {
            medianMs: times[18],
            p90Ms: times[32],
            error: gl.getError(),
          };
        }
        const result = { turn: measure(false), walk: measure(true) };
        if (result.walk.error || result.turn.error)
          throw Error(JSON.stringify(result));
        return result;
      }),
    );
  }
} finally {
  await browser.close();
}
