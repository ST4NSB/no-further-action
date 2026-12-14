import { page, browser } from "../head.mjs";
import { mkdirSync, writeFileSync } from "node:fs";
const dir = "audit/" + (process.argv[2] || "current");
mkdirSync(dir, { recursive: true });
const poses = {
  cooler: [7.59, 1.19, 1.43, -0.3, -1.9],
  cabinet: [14.67, 1.42, -4.32, -0.24, 0.31],
  brewer: [13.16, 1.52, 4.76, -0.49, 2.93],
  jug: [8.29, 1.44, 2.01, -0.36, -1.34],
  office: [-0.2, 1.58, 4.76, -0.18, 0.88],
  desk: [-1.85, 1.58, 3.54, -0.39, 0.13],
  keys: [-2.25, 1.58, 2.994, -0.928, 0.01],
  chair: [-3.64, 1.58, 4.18, -0.56, -0.73],
  sink: [17.61, 1.58, 3.28, -0.16, -1.19],
  coffee: [13.32, 1.58, 4.35, -0.48, 2.82],
  glass: [-6.92, 1.58, -2.02, 0.04, 0.99],
  archive: [16.32, 1.58, -1.7, -0.14, -0.27],
};
try {
  page.setDefaultTimeout(120000);
  if (process.env.ASTRA_BUNDLE)
    await page.route("**/main.js", (route) =>
      route.fulfill({
        path: process.env.ASTRA_BUNDLE,
        contentType: "text/javascript",
      }),
    );
  await page.goto(`http://127.0.0.1:${process.env.PORT || 5173}/`);
  await page.waitForFunction(() => window.office);
  await page.evaluate(() => (document.querySelector("main").hidden = true));
  const results = {};
  for (const light of ["on", "off", "low"]) {
    await page.evaluate(
      (on) =>
        office.setLights(
          on === "on"
            ? ["office", "conference", "kitchen", "storage", "bathroom", "crt"]
            : on === "low"
              ? ["crt"]
              : [],
        ),
      light,
    );
    for (const [name, pose] of Object.entries(poses)) {
      if (process.argv[3] && !process.argv.slice(3).includes(name)) continue;
      const stats = await page.evaluate(
        ({ pose, measure }) => {
          const [x, y, z, rx, ry] = pose;
          const gl = document.querySelector("canvas").getContext("webgl2");
          const gpu = gl.getExtension("WEBGL_debug_renderer_info");
          const pixel = new Uint8Array(4),
            times = [];
          office.camera.position.set(x, y, z);
          for (let i = measure ? 24 : 0; i >= 0; i--) {
            office.camera.rotation.set(rx, ry + i * 0.001, 0);
            const start = performance.now();
            office.render();
            gl.readPixels(550, 325, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
            if (i < 20) times.push(performance.now() - start);
          }
          while (office.refine()) {}
          if (gl.getError()) throw Error("GL error");
          times.sort((a, b) => a - b);
          return measure
            ? {
                gpu: gpu && gl.getParameter(gpu.UNMASKED_RENDERER_WEBGL),
                median: times[10],
                p90: times[17],
                times,
              }
            : null;
        },
        { pose, measure: ["cooler", "office", "desk"].includes(name) },
      );
      if (stats) {
        results[name + "-" + light] = stats;
        console.log(name, light, stats.median, stats.p90);
      }
      await page.screenshot({
        path: dir + "/" + name + "-" + light + ".jpg",
        quality: 94,
      });
    }
  }
  writeFileSync(dir + "/timings.json", JSON.stringify(results, null, 2));
} finally {
  await browser.close();
}
