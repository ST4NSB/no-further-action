import { page as p, browser } from "../head.mjs";
try {
  await p.setViewportSize({ width: 1920, height: 1080 });
  await p.goto("http://127.0.0.1:5173/");
  await p.waitForFunction(() => window.office, null, { timeout: 120000 });
  await p.click("#settings-toggle");
  await p.evaluate(() =>
    office.setLights([
      "office",
      "conference",
      "bathroom",
      "kitchen",
      "storage",
    ]),
  );
  const names = ["Default", "Medium", "Low", "Very Low"];
  for (const name of [...names, ...names.reverse()]) {
    await p.selectOption("#graphics-preset", name);
    const results = await p.evaluate(() => {
      const gl = document.querySelector("canvas").getContext("webgl2"),
        pixel = new Uint8Array(4);
      return [
        [0, 4.76, -4, 1, 0],
        [18.64, 2.55, 20, 1.54, 2.55],
        [-7.45, 2.77, -30, 1.5, 2.77],
      ].map(([x, z, a, b, c]) => {
        office.camera.position.set(x, 1.58, z);
        office.camera.lookAt(a, b, c);
        const times = [];
        for (let i = 0; i < 35; i++) {
          office.camera.rotation.y += 0.001;
          const start = performance.now();
          office.render();
          gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
          if (i >= 5) times.push(performance.now() - start);
        }
        return times.reduce((a, b) => a + b) / times.length;
      });
    });
    console.log(name, results);
  }
} finally {
  await browser.close();
}
