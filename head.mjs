import { chromium } from "playwright";
export const browser = await chromium.launch({ channel: "chrome" });
export const page = await browser.newPage({
  viewport: { width: 1100, height: 650 },
});
page.on("pageerror", (e) => {
  console.error(e);
  process.exitCode = 1;
});
page.on("console", (m) => {
  if (m.type() === "error") process.exitCode = 1;
  console.log(m.text().slice(-800));
});
