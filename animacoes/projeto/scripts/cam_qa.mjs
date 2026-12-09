// Confere a câmera quadro a quadro sem renderizar: nenhum boneco a menos de 0,8 m da lente.
// uso: node scripts/cam_qa.mjs   (gera out/cam_qa.txt)
import { build } from "esbuild";
import fs from "node:fs";
const ctx = () => new Proxy({}, { get: (t, p) => (p in t ? t[p] : p === "createLinearGradient" ? () => ({ addColorStop() {} }) : () => {}), set: (t, p, v) => ((t[p] = v), true) });
globalThis.document = { createElement: () => ({ width: 0, height: 0, getContext: ctx }) };
await build({ entryPoints: [`src/videos/${process.env.SCENE || "fordlandia"}/scene.ts`], bundle: true, format: "esm", platform: "node", outfile: "out/qa_scene.mjs", logLevel: "error" });
const THREE = await import("three");
const S = await import(process.cwd() + "/out/qa_scene.mjs");
const w = new (S.FordWorld || S.TeslaWorld)(), cam = new THREE.PerspectiveCamera(40, 1080 / 1920, 0.15, 1500), scene = new THREE.Scene();
scene.add(w.root);
const shots = {};
for (let f = 0; f < S.TOTAL; f++) { const n = w.camWarn.length; w.update(f, cam, scene); if (w.camWarn.length > n) { const id = S.shotAt(f).id; shots[id] = (shots[id] || 0) + 1; } }
fs.writeFileSync("out/cam_qa.txt", w.camWarn.join("\n"));
console.log("quadros:", S.TOTAL, "avisos:", w.camWarn.length, JSON.stringify(shots));
console.log(w.camWarn.slice(0, 15).join("\n"));
