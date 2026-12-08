// Colisão sem renderizar: boneco dentro de coisa sólida, câmera dentro de coisa, boneco dentro de boneco.
// uso: node scripts/collide_qa.mjs [passo]   (gera out/collide_qa.txt)
import { build } from "esbuild";
import fs from "node:fs";
const ctx = () => new Proxy({}, { get: (t, p) => (p in t ? t[p] : p === "createLinearGradient" ? () => ({ addColorStop() {} }) : () => {}), set: (t, p, v) => ((t[p] = v), true) });
globalThis.document = { createElement: () => ({ width: 0, height: 0, getContext: ctx }) };
await build({ entryPoints: ["src/videos/fordlandia/scene.ts"], bundle: true, format: "esm", platform: "node", outfile: "out/qa_scene.mjs", logLevel: "error" });
const THREE = await import("three");
const S = await import(process.cwd() + "/out/qa_scene.mjs");
const step = +(process.argv[2] || 2);
const w = new S.FordWorld(), cam = new THREE.PerspectiveCamera(40, 1080 / 1920, 0.15, 1500), scene = new THREE.Scene();
scene.add(w.root);
const visible = (o) => { while (o) { if (!o.visible) return false; o = o.parent; } return true; };
const name = (c) => (w.extras.find((e) => e.c === c)?.act ?? (w.walkers.find((x) => x.c === c) ? "walker" : "cast")) + "#" + w.allChars.indexOf(c);
const out = [], count = {};
const seen = new Set();
const p = new THREE.Vector3();
for (let f = 0; f < S.TOTAL; f += step) {
  w.update(f, cam, scene); w.root.updateMatrixWorld(true);
  const s = S.shotAt(f), boxes = w.solids[s.place];
  const chars = w.allChars.filter((c) => visible(c.root));
  const skip = (c) => { const e = w.extras.find((x) => x.c === c); return e && ["swim", "paddle", "drive", "lie", "jump"].includes(e.act); };
  for (const c of chars) {
    if (skip(c)) continue;
    c.root.getWorldPosition(p);
    for (const b of boxes) {
      if (p.x > b.min.x - 0.12 && p.x < b.max.x + 0.12 && p.z > b.min.z - 0.12 && p.z < b.max.z + 0.12 && b.max.y > p.y + 0.3 && b.min.y < p.y + 1.2) {
        const k = `${s.id} ${name(c)} dentro de caixa ${b.min.toArray().map((v) => v.toFixed(1))}..${b.max.toArray().map((v) => v.toFixed(1))}`;
        count[s.id] = (count[s.id] || 0) + 1; if (!seen.has(k)) { seen.add(k); out.push(`f=${f} ` + k); }
      }
    }
  }
  for (let i = 0; i < chars.length; i++) for (let j = i + 1; j < chars.length; j++) {
    if (skip(chars[i]) || skip(chars[j])) continue;
    const a = chars[i].root.getWorldPosition(new THREE.Vector3()), b = chars[j].root.getWorldPosition(new THREE.Vector3());
    const r = 0.42 * Math.min(chars[i].root.scale.x, chars[j].root.scale.x);
    if (Math.hypot(a.x - b.x, a.z - b.z) < r && Math.abs(a.y - b.y) < 1) { const k = `${s.id} ${name(chars[i])} x ${name(chars[j])}`; count[s.id] = (count[s.id] || 0) + 1; if (!seen.has(k)) { seen.add(k); out.push(`f=${f} ` + k + " d=" + Math.hypot(a.x - b.x, a.z - b.z).toFixed(2)); } }
  }
  for (const b of boxes) if (b.containsPoint(cam.position)) { const k = `${s.id} CAMERA dentro de ${b.min.toArray().map((v) => v.toFixed(1))}`; count[s.id] = (count[s.id] || 0) + 1; if (!seen.has(k)) { seen.add(k); out.push(`f=${f} ` + k); } }
}
fs.writeFileSync("out/collide_qa.txt", out.join("\n"));
console.log("casos:", out.length, JSON.stringify(count));
console.log(out.slice(0, 60).join("\n"));
