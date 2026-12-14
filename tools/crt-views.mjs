import { page, browser } from "../head.mjs";
import { mkdirSync } from "node:fs";
const dir = "audit/astra63/" + (process.argv[2] || "after");
mkdirSync(dir, { recursive: true });
try {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("http://127.0.0.1:" + (process.env.PORT || 5196));
  await page.waitForFunction(() => window.office, null, { timeout: 120000 });
  await page.evaluate(() => {
    document.querySelector("main").hidden = true;
    office.computer.click(40, 55);
  });
  for (const on of [true, false])
    for (const mode of ["off", "walk", "focus"]) {
      await page.evaluate(
        ({ on, mode }) => {
          const { screen, camera, setLights, render, refine } = office;
          setLights([
            ...(on ? ["office"] : []),
            ...(mode === "off" ? [] : ["crt"]),
          ]);
          camera.position.copy(screen.position);
          if (mode === "focus") {
            camera.position.z += 0.198 / Math.tan((camera.fov * Math.PI) / 360);
            camera.rotation.set(0, 0, 0);
          } else {
            camera.position.add({ x: 0.18, y: 0.527, z: 0.85 });
            camera.lookAt(screen.position);
          }
          render(mode === "focus");
          while (refine()) {}
        },
        { on, mode },
      );
      await page.screenshot({
        path: dir + "/" + mode + (on ? "-lit" : "-dark") + ".png",
      });
    }
} finally {
  await browser.close();
}
