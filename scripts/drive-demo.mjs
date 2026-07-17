import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = join(__dirname, "..", "screenshots");
const BASE = process.env.BASE || "http://localhost:3001";
mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1512, height: 950 }, deviceScaleFactor: 2 });
await ctx.addInitScript((t) => localStorage.setItem("theme", t), "light");
const page = await ctx.newPage();
const logs = [];
page.on("console", (m) => { if (m.type() === "error") logs.push("PAGE ERROR: " + m.text()); });
page.on("pageerror", (e) => logs.push("PAGE EXCEPTION: " + e.message));

async function shot(name) {
  await page.waitForTimeout(1200);
  await page.screenshot({ path: join(OUT, `demo-${name}.png`) });
  console.log("shot", name, "| url:", new URL(page.url()).pathname);
}

await page.goto(BASE + "/console", { waitUntil: "networkidle" });
await page.waitForTimeout(1500);

// Start the scripted attack
await page.getByText("Simulate Insider Attack").click();
await page.waitForTimeout(800);
// Pause auto-advance so we can step deterministically
await page.locator('[title="Pause"]').click().catch(() => {});
await shot("1-intrusion");

async function next(name) {
  await page.locator('[title="Next scene"]').click();
  await page.waitForTimeout(1400);
  await shot(name);
}
await next("2-biometric");
await next("3-deception");
await next("4-antiforensics");
await next("5-containment");

console.log(logs.length ? "\n--- console errors ---\n" + logs.join("\n") : "\nno console errors");
await browser.close();
console.log("done");
