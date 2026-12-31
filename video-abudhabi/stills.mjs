// Gera quadros soltos para conferência: node stills.mjs saida/ 3.5 12 40 ...
import { createRequire } from "module";
const { chromium } = createRequire(import.meta.url)("playwright");
import path from "path";
const [out, ...ts] = process.argv.slice(2);
const b = await chromium.launch({ args: ["--allow-file-access-from-files", "--disable-web-security"] });
const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
p.on("console", (m) => m.type() === "error" && console.log("console:", m.text()));
p.on("pageerror", (e) => console.log("pageerror:", e.message));
await p.goto("file://" + path.resolve("index.html") + "?render");
await p.waitForFunction(() => window.renderAt);
for (const t of ts) {
  await p.evaluate((t) => window.renderAt(t), +t);
  await p.locator("#stage").screenshot({ path: `${out}/t${(+t).toFixed(1).padStart(6, "0")}.jpg`, quality: 80 });
}
console.log(await p.evaluate(() => JSON.stringify({ errs: window.ENGINE_ERRORS, ev: window.getEvents().length, dur: window.DURATION })));
await b.close();
