import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = join(__dirname, "..", "screenshots");
const BASE = process.env.BASE || "http://localhost:3001";
mkdirSync(OUT, { recursive: true });

const ROUTES = [
  ["landing", "/"],
  ["command-center", "/console"],
  ["biometrics", "/console/biometrics"],
  ["vault", "/console/vault"],
  ["graph", "/console/graph"],
  ["incident", "/console/incident"],
  ["session", "/console/session/s-rahul"],
];
const THEMES = (process.env.THEMES || "light,dark").split(",");

const browser = await chromium.launch();
for (const theme of THEMES) {
  const ctx = await browser.newContext({
    viewport: { width: 1512, height: 950 },
    deviceScaleFactor: 2,
  });
  await ctx.addInitScript((t) => localStorage.setItem("theme", t), theme);
  const page = await ctx.newPage();
  for (const [name, route] of ROUTES) {
    await page.goto(BASE + route, { waitUntil: "networkidle" });
    await page.waitForTimeout(1600);
    const file = join(OUT, `${name}-${theme}.png`);
    await page.screenshot({ path: file });
    console.log("shot", file);
  }
  await ctx.close();
}
await browser.close();
console.log("done");
