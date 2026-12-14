import { createHash } from "node:crypto";
import { build, context } from "esbuild";
import {
  readFileSync,
  writeFileSync,
  copyFileSync,
  cpSync,
  mkdirSync,
  watch,
} from "node:fs";
const dev = process.argv[2] === "dev";
const out = dev ? ".dev" : "dist";
mkdirSync(out, { recursive: true });
const html = () => copyFileSync("index.html", out + "/index.html");
html();
copyFileSync("shadows.bin", out + "/shadows.bin");
copyFileSync("irradiance.bin", out + "/irradiance.bin");
cpSync("steps", out + "/steps", { recursive: true });
copyFileSync("node_modules/three/LICENSE", out + "/three-LICENSE.txt");
const options = {
  entryPoints: ["startup.js"],
  outfile: out + "/main.js",
  format: "esm",
  bundle: true,
  loader: { ".jpg": "file", ".md": "text" },
  minify: !dev,
  define: { "import.meta.env.DEV": String(dev) },
};
if (dev) {
  const ctx = await context(options);
  let timer;
  watch("index.html", () => {
    clearTimeout(timer);
    timer = setTimeout(html, 180);
  });
  await ctx.watch();
  const port = Number(process.env.PORT || 5173);
  await ctx.serve({ host: "127.0.0.1", port, servedir: out });
  console.log(`Office • http://127.0.0.1:${port}`);
} else {
  await build(options);
  const hash = createHash("sha256")
    .update(readFileSync(out + "/main.js"))
    .digest("hex")
    .slice(0, 16);
  writeFileSync(
    out + "/index.html",
    readFileSync("index.html", "utf8").replace(
      "./main.js",
      "./main.js?v=" + hash,
    ),
  );
}
