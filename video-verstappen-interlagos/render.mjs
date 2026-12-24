// Renderiza o vídeo quadro a quadro (1080x1920, 30 fps) em paralelo e junta os pedaços.
// Uso: node render.mjs [saida.mp4] [--from s] [--to s] [--workers n]
import { createRequire } from "module";
import { spawn, execFileSync } from "child_process";
import fs from "fs";
import path from "path";
const { chromium } = createRequire(import.meta.url)("playwright");

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const out = args[0] && !args[0].startsWith("--") ? args[0] : "build/video_sem_audio.mp4";
const FPS = 30;
// cor do estilo editorial: tudo em preto e branco, menos os vermelhos (McLaren, macacão, gráficos)
const GRADE = args.includes("--cor") ? "null" : "eq=contrast=1.08:saturation=1.05:brightness=-0.01,colorbalance=rs=-0.04:bs=0.05:rh=0.05:gh=0.01:bh=-0.04,curves=master='0/0.03 0.25/0.22 0.75/0.79 1/0.97',noise=alls=3:allf=t";
const workers = +opt("--workers", 3);
fs.mkdirSync("build", { recursive: true });

const browser = await chromium.launch({ args: ["--allow-file-access-from-files", "--disable-web-security"] });
const probe = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
await probe.goto("file://" + path.resolve("index.html") + "?render");
await probe.waitForFunction(() => window.renderAt);
const { dur, events, errs } = await probe.evaluate(() => ({ dur: window.DURATION, events: window.getEvents(), errs: window.ENGINE_ERRORS }));
if (errs.length) { console.error(errs.join("\n")); process.exit(1); }
fs.writeFileSync("build/events.json", JSON.stringify({ duration: dur, events }, null, 0));
if (args.includes("--needs")) {          // passo seco: lista os quadros da fonte que cada instante usa
  await probe.goto("file://" + path.resolve("index.html") + "?render&dry");
  await probe.waitForFunction(() => window.renderAt);
  const needs = await probe.evaluate(async (d) => { for (let f = 0; f < d * 30; f++) await window.renderAt(f / 30); return window.getNeeds(); }, dur);
  fs.writeFileSync("build/needs.json", JSON.stringify(needs));
  fs.writeFileSync("build/bokeh.json", JSON.stringify(await probe.evaluate(() => window.getBokeh())));
  console.log(`quadros da fonte necessários: ${needs.length}`);
  await browser.close(); process.exit(0);
}
await probe.close();

const f0 = Math.round(+opt("--from", 0) * FPS), f1 = Math.round(+opt("--to", dur) * FPS);
const total = f1 - f0, per = Math.ceil(total / workers);
let done = 0;
const t0 = Date.now();

async function work(k) {
  const a = f0 + k * per, b = Math.min(f1, a + per);
  if (a >= b) return null;
  const seg = `build/seg_${k}.mp4`;
  const ff = spawn("ffmpeg", ["-loglevel", "error", "-y", "-f", "image2pipe", "-c:v", "mjpeg", "-framerate", String(FPS), "-i", "-",
    "-vf", GRADE, "-c:v", "libx264", "-preset", "slow", "-crf", "16", "-pix_fmt", "yuv420p", seg], { stdio: ["pipe", "inherit", "inherit"] });
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  await page.goto("file://" + path.resolve("index.html") + "?render");
  await page.waitForFunction(() => window.renderAt);
  for (let f = a; f < b; f++) {
    await page.evaluate((t) => window.renderAt(t), f / FPS);
    const buf = await page.screenshot({ type: "jpeg", quality: 97, clip: { x: 0, y: 0, width: 1920, height: 1080 } });
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once("drain", r));
    if (++done % 150 === 0) {
      const el = (Date.now() - t0) / 1000;
      console.log(`${done}/${total} quadros · ${(done / el).toFixed(1)} q/s · faltam ~${((total - done) / (done / el) / 60).toFixed(1)} min`);
    }
  }
  ff.stdin.end();
  await new Promise((r) => ff.on("close", r));
  await page.close();
  return seg;
}

const segs = (await Promise.all([...Array(workers).keys()].map(work))).filter(Boolean);
await browser.close();
fs.writeFileSync("build/segs.txt", segs.map((s) => `file '${path.resolve(s)}'`).join("\n"));
execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-f", "concat", "-safe", "0", "-i", "build/segs.txt", "-c", "copy", out]);
segs.forEach((s) => fs.unlinkSync(s));
console.log(`pronto: ${out} (${total} quadros em ${((Date.now() - t0) / 60000).toFixed(1)} min)`);
