import { JOHAN_DESK } from "../workstations.js";
import {
  panels,
  depthResolution,
  depthSlope,
  sourceHeight,
} from "../fixtures.js";
import { channels, roomAt } from "../circuits.js";
import { build } from "esbuild";
import { chromium } from "playwright";
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync, readFileSync, existsSync } from "node:fs";
import { gzipSync } from "node:zlib";
const path = ".bake";
mkdirSync(path, { recursive: true });
const win = process.platform === "win32";
const exe = path + "/baker" + (win ? ".exe" : "");
const run = (program, args) =>
  execFileSync(program, args, { stdio: "inherit" });
if (win && !process.env.CXX) {
  const vswhere =
    process.env["ProgramFiles(x86)"] +
    "/Microsoft Visual Studio/Installer/vswhere.exe";
  const vs = execFileSync(
    vswhere,
    [
      "-latest",
      "-products",
      "*",
      "-requires",
      "Microsoft.VisualStudio.Component.VC.Tools.x86.x64",
      "-property",
      "installationPath",
    ],
    { encoding: "utf8" },
  ).trim();
  if (!vs) throw Error("Install Visual C++ build tools or set CXX");
  writeFileSync(
    path + "/compile.cmd",
    '@call "' +
      vs +
      '\\VC\\Auxiliary\\Build\\vcvars64.bat" && cl /nologo /std:c++17 /EHsc /O2 /openmp /Fo.bake/baker.obj /Fe.bake/baker.exe tools/baker.cpp\r\n',
  );
  run("cmd.exe", ["/d", "/c", ".bake\\compile.cmd"]);
} else
  run(process.env.CXX || "c++", [
    "-O3",
    "-std=c++17",
    "-fopenmp",
    "tools/baker.cpp",
    "-o",
    exe,
  ]);
if (!process.argv.includes("--reuse")) {
  await build({
    entryPoints: ["tools/export.js"],
    outfile: path + "/export.js",
    bundle: true,
    format: "esm",
    loader: { ".jpg": "file" },
  });
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const page = await browser.newPage();
    page.on("pageerror", console.error);
    await page.route("http://export.local/**", async (route) => {
      const name = new URL(route.request().url()).pathname.slice(1);
      if (name === "mesh") {
        const mesh = route.request().postDataBuffer();
        console.log(mesh.length / 48, "triangles");
        writeFileSync(path + "/office.mesh", mesh);
        return route.fulfill({ body: "ok" });
      }
      if (!name)
        return route.fulfill({
          contentType: "text/html",
          body: '<script type="module" src="export.js"></script>',
        });
      return route.fulfill({ path: path + "/" + name });
    });
    await page.goto("http://export.local/");
    await page.waitForFunction(() => window.done);
  } finally {
    await browser.close();
  }
}
writeFileSync(
  path + "/lamps.txt",
  [
    depthResolution + " " + depthSlope,
    ...panels.map(([x, z]) => [x, sourceHeight, z].join(" ")),
  ].join("\n"),
);
const sources = [];
function source(x, y, z, tint, room, panel = false) {
  sources.push(
    [x, y, z, ...tint, channels.indexOf(room), Number(panel)].join(" "),
  );
}
for (const x of [-6, -2, 2, 6, 10, 14, 18])
  for (const z of [-4.5, -1.5, 1.5, 4.5]) {
    if (
      (x === 2 && z > 0) ||
      (x === -6 && z === 1.5) ||
      (x === -2 && z === -1.5)
    )
      continue;
    const tint =
      x === 6 || (x < 16 && x >= 10 && z > 0)
        ? [1, 0.86, 0.68]
        : [0.84, 1, 0.91];
    for (const u of [-0.35, 0.35])
      for (const v of [-0.15, 0.15])
        source(
          x + u,
          2.785,
          z + v,
          tint.map((c) => c * 0.73),
          roomAt(x, z),
          true,
        );
  }
for (const x of [12, 16.9])
  source(x, 2.8, 0, [0.7, 0.85, 0.72], "office", true);
for (let z = -5; z <= 5; z += 2)
  source(-7.75, 1.38, z, [0.095, 0.18, 0.31], "night");
source(JOHAN_DESK.x - 0.55, 1.1, JOHAN_DESK.z - 0.01, [0.4, 0.19, 0.065], "office");
source(JOHAN_DESK.x, 1.06, JOHAN_DESK.z + 0.29, [0.022, 0.043, 0.09], "crt");
writeFileSync(path + "/sources.txt", sources.join("\n"));
run(exe, [
  path + "/office.mesh",
  path + "/probes.raw",
  path + "/lamps.txt",
  path + "/depth.raw",
  path + "/sources.txt",
]);
const depth = readFileSync(path + "/depth.raw");
if (depth.length !== depthResolution ** 2 * panels.length * 2)
  throw Error("Invalid shadow layers");
const shadows = gzipSync(depth);
writeFileSync("shadows.bin", shadows);
if (existsSync(".dev")) writeFileSync(".dev/shadows.bin", shadows);
console.log("Packed shadow bytes", shadows.length);
const data = readFileSync(path + "/probes.raw");
if (data.length !== 224 * 144 * 96 * channels.length * 3)
  throw Error("Unexpected probe grid");
const packed = gzipSync(data, { level: 6 });
writeFileSync("irradiance.bin", packed);
if (existsSync(".dev")) writeFileSync(".dev/irradiance.bin", packed);
console.log("Packed bytes", packed.length);
