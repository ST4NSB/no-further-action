import { page as p, browser } from "../head.mjs";
import { mkdirSync, writeFileSync } from "node:fs";
const root = "audit/perf01/" + process.argv[2] + "/";
mkdirSync(root, { recursive: true });
p.setDefaultTimeout(120000);
await p.route("**/main.js", async (route) => {
  const response = await route.fetch();
  await route.fulfill({
    response,
    body: (await response.text()).replace(
      "var renderer = new WebGLRenderer",
      "var renderer = window.gpu = new WebGLRenderer",
    ),
  });
});
const shot = (name) =>
  p.screenshot({ path: root + name + ".jpg", quality: 92 });
const all = ["office", "conference", "bathroom", "kitchen", "storage"];
const results = process.env.SHORT
  ? JSON.parse((await import("node:fs")).readFileSync(root + "stats.json"))
  : {};
async function view(name, x, z, a, b, c, bench = false) {
  const r = await p.evaluate(
    ({ name, x, z, a, b, c, bench }) => {
      const o = office,
        gl = gpu.getContext(),
        pixel = new Uint8Array(4);
      if (o.state !== "pc" || name === "computer") {
        o.camera.position.set(x, 1.58, z);
        o.camera.lookAt(a, b, c);
      }
      const times = [],
        cpu = [];
      gpu.info.autoReset = false;
      for (let i = 0; i < (bench ? 14 : 1); i++) {
        gpu.info.reset();
        if (bench && o.state === "walk") o.camera.rotation.y += 0.001;
        const start = performance.now();
        o.render(o.state === "pc");
        const sent = performance.now();
        gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
        if (i >= 2) {
          times.push(performance.now() - start);
          cpu.push(sent - start);
        }
      }
      gpu.info.autoReset = true;
      const stats = {
        ...gpu.info.render,
        ...gpu.info.memory,
        programs: gpu.info.programs.length,
        heap: performance.memory.usedJSHeapSize,
        times,
        cpu,
      };
      if (o.state === "walk") while (o.refine()) {}
      return stats;
    },
    { name, x, z, a, b, c, bench },
  );
  if (bench) {
    results[name] = r;
    console.log(name, r.calls, r.triangles, r.times[0]);
    writeFileSync(root + "stats.json", JSON.stringify(results, null, 2));
  }
  await shot(name);
}
try {
  const start = Date.now();
  if (process.env.PRESET) {
    const { presets } = await import("../graphics.js");
    await p.addInitScript(
      (settings) =>
        localStorage.setItem("office.graphics.v1", JSON.stringify(settings)),
      presets[process.env.PRESET],
    );
  }
  await p.goto("http://127.0.0.1:5173/");
  await p.waitForFunction(() => window.office);
  if (!process.env.SHORT)
    results.environment = [
      browser.version(),
      Date.now() - start,
      await p.evaluate(() => {
        const gl = gpu.getContext();
        return gl.getParameter(
          gl.getExtension("WEBGL_debug_renderer_info").UNMASKED_RENDERER_WEBGL,
        );
      }),
    ];
  console.log(results.environment);
  await shot("menu");
  await p.click("#start-game");
  await p.waitForFunction(() => document.pointerLockElement);
  const lights = (l) => p.evaluate((l) => office.setLights(l), l);
  if (process.env.PREVIEW) {
    await lights(all);
    for (const [name, ...pose] of [
      ["portrait", 18.98, 2.55, 20, 1.57, 2.55],
      ["side", 18.73, 2.1, 20, 1.48, 2.64],
      ["board", -5, -3, -5, 1.67, -5.9],
      ["label", 7.03, -1, 7.03, 1.42, -2.5],
      ["desk", 11.76, -4, 11.76, 1.2, -5.5],
      ["window", -7.45, 2.77, -30, 1.5, 2.77],
      ["terrain", -7.56, 3.79, -30, -16, -4],
    ])
      await view(name, ...pose);
    await browser.close();
    process.exit(process.exitCode || 0);
  }
  const quick = process.env.QUICK;
  const desks = [
    [4.96, -5.23],
    [7.23, -5.23],
    [9.5, -5.23],
    [11.76, -5.23],
    [7.03, -2.35],
    [9.5, -2.35],
    [11.76, -2.35],
    ...[-0.65, 2.24].flatMap((z) =>
      [-5.47, -2.06, 2.04, 4.49].map((x) => [x, z]),
    ),
    [7.03, 2.24],
  ];
  const rooms = {
    office: [0, 4.76, -4, 1, 0],
    conference: [-2, -3.39, -6, 1, -4],
    board: [-5, -3, -5, 1.67, -5.9],
    plant: [-7.25, -3.85, -7.39, 0.7, -5.36],
    director: [1.97, -3.13, 0.45, 1, -4.35],
    kitchen: [13.66, 3.35, 12.2, 1, 5.9],
    quote: [10.4, 3.55, 10.36, 1.86, 1.295],
    mirror: [18.64, 2.55, 20, 1.54, 2.55],
    stalls: [16.4, 2.5, 17.6, 1, 5],
    archive: [16.32, -1.7, 17, 1, -5],
    corridor: [12.5, 0, 19, 1, 0],
    exit: [0, 4.7, 0, 2.49, 5.91],
    printer: [1.69, 4.15, 1.69, 0.84, 5.5],
    entrance: [-1, 3.5, 0, 1.4, 6],
    window: [-7.45, 2.77, -30, 1.5, 2.77],
    ground: [-7.56, 3.79, -30, -16, -4],
    glass: [-7.41, -4.11, -30, 0, -12],
    sill: [-7.43, 0.2, -32, -6, 8],
  };
  if (!process.env.SHORT)
    for (const on of [false, true]) {
      if (on) await lights(all);
      for (const [name, v] of Object.entries(rooms)) {
        const bench = on
          ? [
              "office",
              "conference",
              "kitchen",
              "mirror",
              "archive",
              "window",
            ].includes(name)
          : name === "office";
        if (!quick || bench) await view(name + (on ? "" : "-off"), ...v, bench);
      }
      if (quick) continue;
      for (const [i, [x, z]] of desks.entries()) {
        let id = "desk" + String(i + 1).padStart(2, "0");
        await view(id + (on ? "" : "-off"), x, z + 1.25, x, 1, z);
        if (on) {
          await view(id + "-close", x - 0.28, z + 0.68, x, 0.78, z);
          await view(id + "-label", x + 0.18, z + 1.4, x, 1.42, z);
        }
      }
      console.log("rooms", on);
    }
  if (!process.env.SHORT && !quick) {
    for (const z of [-5, -3, -1, 1, 3, 5])
      await view("pane" + z, -7.42, z, -29, -3, z);
    await view("ceiling", 0.3, 4.35, -3, 3, 2);
    await view("carpet", -0.3, 3.8, -2, 0, 2.6);
    await view("fridge", 13.7, 3.85, 14.55, 1, 5.4);
    await view("faucet", 18.75, 2.1, 19.65, 0.91, 2.1);
    await view("side", 18.73, 2.1, 20, 1.48, 2.64);
  }
  await lights(all);
  await view("cabinet", 16.2, -4.29, 16.07, 1.13, -5.2);
  await p.mouse.down();
  await p.mouse.up();
  await p.waitForSelector("#digits");
  await p.keyboard.type("0248");
  await p.keyboard.press("Enter");
  await p.waitForSelector("#copy");
  await view("document", 16.2, -4.29, 16.07, 1.13, -5.2, true);
  for (let i = 0; i < 5; i++) await p.keyboard.press("ArrowRight");
  await shot("drawing");
  await p.click("#close-doc");
  await p.waitForFunction(() => office.state === "walk");
  await view("player", 7.03, -1.15, 7.03, 1.053, -2.187);
  await p.mouse.down();
  await p.mouse.up();
  await p.waitForFunction(() => office.state === "pc", {}, { timeout: 12000 });
  await shot("pc");
  await view("focused", 0, 0, 0, 0, 0, true);
  // Retain the original diagnostic's elevated camera for matched comparisons.
  await view(
    "computer",
    ...(await p.evaluate(() => [
      office.camera.position.x,
      office.camera.position.z,
      ...office.screen.position.toArray(),
    ])),
    true,
  );
} finally {
  await browser.close();
}
