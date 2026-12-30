import { createRequire } from "module"; import path from "path"; import { spawn } from "child_process"; import fs from "fs";
const { chromium } = createRequire(path.resolve("../video-verstappen-interlagos/render.mjs"))("playwright");
const [mode, out, ...ts] = process.argv.slice(2);
const b = await chromium.launch({ args: ["--allow-file-access-from-files"] });
const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
await p.goto("file://" + path.resolve("anim.html")); await p.waitForFunction(() => window.ready);
if (mode === "stills") { fs.mkdirSync(out, { recursive: true });
  for (const t of ts) { await p.evaluate(t => renderAt(t), +t); await p.screenshot({ path: `${out}/${(+t).toFixed(2).padStart(5,"0")}.jpg`, quality: 80, type: "jpeg" }); } }
else { const fps = 30, N = 30 * fps;
  const ff = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", "30", "-i", "-", "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-pix_fmt", "yuv420p", out]);
  for (let i = 0; i < N; i++) { await p.evaluate(t => renderAt(t), i / fps); const buf = await p.screenshot({ type: "jpeg", quality: 88 }); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once("drain", r)); if (i % 150 == 0) console.log(i); }
  ff.stdin.end(); await new Promise(r => ff.on("close", r)); }
await b.close();
