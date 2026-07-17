import { chromium } from "playwright";
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, join } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const htmlUrl = pathToFileURL(join(__dirname, "..", "docs", "architecture.html")).href;
const out = join(__dirname, "..", "screenshots", "architecture.png");

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 2 });
await page.goto(htmlUrl, { waitUntil: "networkidle" });
await page.waitForTimeout(400);
await page.screenshot({ path: out });
await browser.close();
console.log("shot", out);
