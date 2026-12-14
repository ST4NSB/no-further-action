import { page, browser } from "./head.mjs";
page.setDefaultTimeout(18000);
try {
  await page.goto(`http://127.0.0.1:${process.env.PORT || 5173}/`);
  await page.click("#start-game");
  await page.waitForFunction(() => window.office, null, { timeout: 120000 });
  async function shot(name, coords) {
    await page.evaluate(
      ({ p, checkHDR }) => {
        if (p) {
          document.querySelector("main").hidden = true;
          document.querySelector("#hint").hidden = true;
          office.camera.position.set(...p);
          office.camera.rotation.set(p[3], p[4], 0);
          if (checkHDR) office.validateHDR();
          else {
            office.render();
            while (office.refine()) {}
          }
        }
      },
      {
        p: coords,
        checkHDR: ["desk", "approach", "close", "street", "kitchen"].includes(
          name,
        ),
      },
    );
    await page.screenshot({ path: "qa-" + name + ".jpg", quality: 92 });
  }
  await shot("start");
  await page.evaluate(() => {
    if (
      ["office", "conference", "kitchen", "storage", "bathroom", "crt"].some(
        office.powered,
      )
    )
      throw Error("Lights on at startup");
    office.setLights([
      "office",
      "kitchen",
      "conference",
      "storage",
      "bathroom",
    ]);
  });
  // Exercise the real GPU samplers. A successful fetch alone does not prove
  // that depth and irradiance actually reach the material shaders.
  console.log(
    "Lighting check",
    await page.evaluate(() => {
      const { camera, render, baked } = office;
      const saved = [camera.position.clone(), camera.quaternion.clone()];
      camera.position.set(13.66, 1.58, 3.35);
      camera.rotation.set(-0.19, 2.54, 0);
      const gl = document.querySelector("canvas").getContext("webgl2");
      const w = gl.drawingBufferWidth,
        h = gl.drawingBufferHeight;
      function read() {
        render();
        let pixels = new Uint8Array(4 * w * h);
        gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
        if (gl.getError() !== gl.NO_ERROR)
          throw Error("Lighting readback failed");
        return pixels;
      }
      const reference = read();
      function changed() {
        const image = read();
        let count = 0;
        for (let i = 0; i < image.length; i += 4)
          if (Math.abs(image[i + 1] - reference[i + 1]) > 3) count++;
        return count;
      }
      const results = { pixels: w * h };
      for (const [name, tex] of Object.entries(baked)) {
        const buffer = tex.image.data,
          copy = buffer.slice();
        try {
          buffer.fill(name === "layers" ? 65535 : 0);
          tex.needsUpdate = true;
          results[name] = changed();
        } finally {
          buffer.set(copy);
          tex.needsUpdate = true;
        }
        if (changed() > w * h * 0.0005)
          throw Error("Lighting restoration failed: " + name);
        if (results[name] < w * h * 0.002)
          throw Error("Inactive lighting: " + name);
      }
      camera.position.copy(saved[0]);
      camera.quaternion.copy(saved[1]);
      render();
      return results;
    }),
  );

  await page.evaluate(() => {
    const queue = [[0, 49]],
      seen = new Set();
    for (let n = 0; n < queue.length; n++) {
      const [x, z] = queue[n],
        key = x + "," + z;
      if (
        x < -80 ||
        x > 200 ||
        Math.abs(z) > 60 ||
        seen.has(key) ||
        office.collides(x / 10, z / 10)
      )
        continue;
      seen.add(key);
      queue.push([x + 1, z], [x - 1, z], [x, z + 1], [x, z - 1]);
    }
    for (let point of [
      "70,-12", // Johan
      "111,-40", // Michael
      "-72,-39", // conference palm
      "162,-43", // archive drawers
      "-23,-43",
      "24,-40",
      "57,-36",
      "106,-36",
      "126,19",
      "134,39",
      "173,27",
      "161,47",
      "163,-29",
      "181,-43",
      "61,9",
      "-70,39",
    ]) {
      if (!seen.has(point)) throw Error("Blocked path to " + point);
    }
    if (
      !office.collides(-2, 2.3) ||
      !office.collides(0, -2.65) ||
      !office.collides(6.36, -1.402)
    )
      throw Error("Missing collision");
    console.log("Room connectivity and collisions passed");
  });
  await page.click("main button");
  await page.waitForFunction(() => document.pointerLockElement);
  await page.keyboard.down("w");
  await page.waitForFunction(() => office.camera.position.z < 4.64);
  await page.keyboard.up("w");
  await page.waitForTimeout(600);
  await shot("desk", [-1.85, 1.58, 3.54, -0.39, 0.13]);
  await shot("wide", [0.04, 1.58, -1.79, -0.08, -2.62]);
  await shot("room", [-2, 1.58, -3.39, -0.13, 1.22]);
  await page.evaluate(() => office.setLights(["office"]));
  await shot("switch", [-0.91, 1.58, 4.87, -0.261, Math.PI]);
  await page.mouse.down();
  await page.mouse.up();
  await page.waitForTimeout(140);
  await shot("switchOff");
  if (await page.evaluate(() => office.lightsOn))
    throw Error("Wall switch failed");
  await page.keyboard.press("l");
  if (await page.evaluate(() => office.lightsOn))
    throw Error("L bypassed switch");
  await shot("dark", [-0.2, 1.58, 4.76, -0.18, 0.88]);
  await shot("returnSwitch", [-0.91, 1.58, 4.87, -0.261, Math.PI]);
  await page.mouse.down();
  await page.mouse.up();
  if (!(await page.evaluate(() => office.lightsOn)))
    throw Error("Lights did not return");
  await shot("seat", [-3.97, 1.58, 4.14, -0.47, -0.74]);
  await shot("plant", [-6.58, 1.58, 3.55, -0.29, 2.77]);
  await shot("street", [-7.66, 1.58, -0.16, -0.84, 1.52]);
  await shot("skyline", [-7.45, 1.58, 2.77, 0.01, 1.22]);
  await shot("avenue", [-7.54, 1.58, -3.04, -0.48, 2.46]);
  await shot("city", [-7.56, 1.58, 3.79, -0.415, 1.21]);
  await shot("folders", [14.08, 1.58, -2.04, -0.73, 1.57]);
  await shot("archive", [14.47, 1.58, -2.74, -0.78, 1.92]);
  await shot("board", [-2.81, 1.58, 4.87, 0.05, Math.PI]);
  await shot("sign", [-3.14, 1.58, -1.45, -0.08, -0.13]);
  await shot("close", [-2.25, 1.58, 2.994, -0.928, 0.01]);
  await shot("lights", [-0.2, 1.58, 4.76, -0.18, 0.88]);
  await shot("approach", [7.03, 1.58, -1.15, -0.47, 0]);
  await page.mouse.down();
  await page.mouse.up();
  await page.waitForFunction(() => office.state === "pc");
  await shot("pc");
  async function click(x, y) {
    await page.mouse.click(550 + (x - 400) * 0.8125, 325 + (y - 300) * 0.8125);
  }
  if (await page.evaluate(() => !!office.computer.shift)) {
    await page.evaluate(() => office.computer.click(769,24));
    await click(49, 56);
    if ((await page.evaluate(() => office.computer.info.app)) !== "Records")
      throw Error("Records did not open");
    await click(170, 122);
    await page.keyboard.type("0261");
    await click(373, 122);
    await shot("historical");
    await click(769, 24);
    await click(50, 162);
    if ((await page.evaluate(() => office.computer.info.app)) !== "Email")
      throw Error("Email did not open");
    await click(65, 165);
    await shot("email");
    await click(769, 24);
    if (await page.evaluate(() => office.computer.info.app || office.computer.shift.secretCount))
      throw Error("Close or secret tracking failed");
  } else {
    // Older builds exposed the prototype desktop instead of the shift apps.
    await click(50, 365);
    await page.keyboard.type("Testing 2004");
    await shot("notes");
    if (
      !(await page.evaluate(
        () => localStorage.getItem("meridian.notes") === "Testing 2004",
      ))
    )
      throw Error("Notes save failed");
    await click(769, 24);
    await click(50, 261);
    await click(158, 140);
    await click(317, 140);
    await shot("pairs");
    if (await page.evaluate(() => office.computer.info.app !== "Pairs"))
      throw Error("Pairs failed");
    await click(769, 24);
    await click(50, 162);
    await shot("note");
    if ((await page.evaluate(() => office.computer.info.app)) !== "Read Me")
      throw Error("Read Me did not open");
    await click(769, 24);
    await click(49, 56);
    await shot("web");
    await click(67, 281);
    await shot("link");
    async function verify(address) {
      const actual = await page.evaluate(() => office.computer.info.address);
      if (actual !== "http://" + address)
        throw Error("Address mismatch " + actual);
    }
    await verify("help.meridian.local");
    await click(40, 54);
    await verify("intra.meridian.local");
    await click(145, 54);
    await verify("help.meridian.local");
    await click(249, 54);
    await verify("intra.meridian.local");
    await page.mouse.wheel(0, 203);
    await page.waitForFunction(() => office.computer.info.offset > 0);
    await click(163, 86);
    await page.keyboard.type("www.lakewire.com");
    await page.keyboard.press("Enter");
    await shot("address");
    await verify("www.lakewire.com");
  }
  await page.keyboard.press("Escape");
  await page.waitForFunction(() => ["menu", "walk"].includes(office.state));
  console.log("Returned to", await page.evaluate(() => office.state));
  await page.setViewportSize({ width: 1920, height: 1080 });
  console.log(
    "1080p",
    await page.evaluate(async () => {
      let t = performance.now();
      for (let i = 0; i < 42; i++) {
        office.camera.rotation.y += 0.04;
        office.render();
        await new Promise(requestAnimationFrame);
      }
      return Math.round(42000 / (performance.now() - t)) + " fps";
    }),
  );
  await shot("office", [-0.2, 1.58, 4.76, -0.18, 0.88]);
  await shot("intersection", [-7.56, 1.58, 3.79, -0.415, 1.21]);
  await page.setViewportSize({ width: 1100, height: 650 });
  await shot("kitchen", [12.58, 1.58, 1.65, -0.17, -2.94]);
  await shot("counter", [13.66, 1.58, 3.35, -0.19, 2.54]);
  await shot("restroom", [17.48, 1.58, 1.75, -0.16, -2.42]);
  await shot("sinks", [17.61, 1.58, 3.28, -0.16, -1.19]);
  await shot("stall", [16.05, 1.58, 3.61, -0.48, Math.PI]);
  await shot("records", [16.32, 1.58, -1.7, -0.14, -0.27]);
  await shot("shelving", [17.46, 1.58, -2.97, -0.12, 1.18]);
  await shot("director", [2.54, 1.58, -2.99, -0.151, 0.96]);
  await shot("extension", [6.21, 1.58, -0.06, -0.12, -1.22]);
  await shot("hall", [12.14, 1.58, -0.14, -0.09, -1.72]);
  await shot("aisle", [0.08, 1.58, 3.98, -0.05, -0.03]);
} finally {
  await browser.close();
}
