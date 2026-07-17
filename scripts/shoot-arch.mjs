import { chromium } from "playwright";
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, join } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const docs = join(__dirname, "..", "docs");
const out = join(__dirname, "..", "screenshots");

const jobs = [
  { html: "architecture.html", png: "architecture.png", w: 1880, h: 1060 },
  { html: "attack-flow.html", png: "attack-flow.png", w: 1780, h: 520 },
];

const browser = await chromium.launch();
for (const j of jobs) {
  const page = await browser.newPage({ viewport: { width: j.w, height: j.h }, deviceScaleFactor: 2 });
  await page.goto(pathToFileURL(join(docs, j.html)).href, { waitUntil: "networkidle" });
  await page.waitForTimeout(400);
  await page.screenshot({ path: join(out, j.png) });
  await page.close();
  console.log("shot", j.png);
}
await browser.close();
console.log("done");
