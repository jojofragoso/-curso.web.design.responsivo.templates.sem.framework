// imprime o quadro do meio de cada cena (pra conferência)
import fs from "node:fs";
const src = fs.readFileSync("src/videos/fordlandia/scene.ts", "utf8");
const T = Function("return " + src.match(/export const T = (\{[\s\S]*?\n\});/)[1])();
const defs = [...src.matchAll(/\{ id: "(\w+)", t: ([^,]+), place/g)].map((m) => [m[1], Function("T", "return " + m[2])(T)]);
const out = defs.map(([id, t], i) => { const tb = i + 1 < defs.length ? defs[i + 1][1] : T.fim; return [id, Math.round(((t + tb) / 2) * 30)]; });
console.log(out.map((x) => x.join(":")).join(" "));
console.log(out.map((x) => x[1]).join(","));
