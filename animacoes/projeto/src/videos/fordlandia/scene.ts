// "Henry Ford construiu uma cidade americana inteira no meio da Amazônia" — short de ~80 s em 3D.
// Vários lugares num mundo só (cada um deslocado em x): Fordlândia (origem), plantação (PL), mata nativa (NAT),
// Detroit (DT), sala de aula (CL), cidade nova rio abaixo (BT).
// Tempos das palavras em T (segundos). Rascunho a ~3,7 palavras/s; trocar pelos tempos do words.json da narração.
import * as THREE from "three";
import { Char, toon, Look, Face } from "./chars";
import { NOINK } from "../pisa/ink";

export const FPS = 30;
// ------------------------------------------------------------------ tempos (s) — ajustados pela narração
export const T = {
  // tempos tirados de words.json (narração ElevenLabs, 103,7 s)
  amazonia: 4.14, nunca: 5.54, prestasse: 6.94,
  y1928: 8.9, rei: 10.4, pneus: 12.64, ingleses: 14.96, comprou: 16.76, para: 17.66, paises: 19.18,
  mandou: 20.42, casa: 22.82, hospital: 23.98, piscina: 24.8, golfe: 25.6, refeitorio: 26.98, hamburguer: 27.84, aveia: 28.62,
  bebida: 29.06, proibida: 30.32,
  seringueiros: 31.66, riram: 33.52, golfe2: 34.4, selva: 35.96,
  riram2: 37.2, plantacao: 39.0, amazonia2: 40.38, sozinha: 42.14, longe: 44.6, americanos: 45.66, fila: 46.96, colada: 47.96, montagem: 50.0,
  sabe: 51.1, gripe: 53.42, espirra: 55.38, turma: 56.26, pega: 57.1,
  praga: 58.24, folha: 59.3, secou: 60.46, arvore: 61.9,
  trabalhadores: 63.12, comida: 64.36, bandejao: 66.22, horario: 67.1, sol: 68.2,
  y1930: 70.1, cansaram: 71.4, quebraram: 72.52, gerentes: 74.96, fugiram: 75.32, barcos: 76.18,
  sorte: 77.62, nova: 80.66, abaixo: 81.72, azar: 83.08, sintetica: 86.76,
  y1945: 88.36, neto: 90.34, devolveu: 90.98, brasil: 92.22, vinte: 94.84, milhoes: 95.3, vendeu: 97.04, duzentos: 97.78, mil: 99.24,
  henry: 100.36, nunca2: 101.46, pisou: 101.96, cidade: 102.78,
  fim: 104.4,
};
export const TOTAL = Math.round(T.fim * FPS);

export type Light = "day" | "golden";
type Place = "town" | "plant" | "nat" | "dt" | "cl" | "bt";
// cenas: começo em segundos (a próxima começa onde esta termina)
const SHOT_DEF: { id: string; t: number; place: Place; light: Light }[] = [
  { id: "aerial", t: 0, place: "town", light: "day" },
  { id: "cup", t: T.nunca - 0.55, place: "plant", light: "day" },
  { id: "detroit", t: T.y1928 - 0.12, place: "dt", light: "day" },
  { id: "map", t: T.comprou - 0.08, place: "dt", light: "day" },
  { id: "ship", t: T.mandou - 0.15, place: "town", light: "day" },
  { id: "street", t: T.casa - 0.2, place: "town", light: "day" },
  { id: "food", t: T.refeitorio - 0.15, place: "town", light: "day" },
  { id: "laugh", t: T.seringueiros - 0.3, place: "town", light: "day" },
  { id: "laugh2", t: T.riram2 - 0.3, place: "plant", light: "day" },
  { id: "native", t: T.amazonia2 - 0.25, place: "nat", light: "day" },
  { id: "rows", t: T.americanos - 0.25, place: "plant", light: "day" },
  { id: "sabe", t: T.sabe - 0.15, place: "plant", light: "day" },
  { id: "class", t: T.gripe - 0.5, place: "cl", light: "day" },
  { id: "blight", t: T.praga - 0.3, place: "plant", light: "day" },
  { id: "tray", t: T.trabalhadores - 0.25, place: "town", light: "day" },
  { id: "noon", t: T.horario - 0.12, place: "plant", light: "day" },
  { id: "riot", t: T.y1930 - 0.3, place: "town", light: "day" },
  { id: "flee", t: T.gerentes - 0.12, place: "town", light: "day" },
  { id: "luck", t: T.sorte - 0.4, place: "dt", light: "day" },
  { id: "newtown", t: T.nova - 0.65, place: "bt", light: "day" },
  { id: "synth", t: T.azar - 0.3, place: "dt", light: "day" },
  { id: "key", t: T.y1945 - 0.3, place: "town", light: "golden" },
  { id: "money", t: T.vinte - 1.75, place: "town", light: "golden" },
  { id: "tiny", t: T.vendeu - 0.12, place: "town", light: "golden" },
  { id: "office", t: T.henry - 0.6, place: "dt", light: "day" },
  { id: "empty", t: T.cidade - 0.15, place: "town", light: "golden" },
];
export type Shot = { id: string; a: number; b: number; ta: number; tb: number; place: Place; light: Light };
export const SHOTS: Shot[] = SHOT_DEF.map((s, i) => {
  const tb = i + 1 < SHOT_DEF.length ? SHOT_DEF[i + 1].t : T.fim + 5;
  return { ...s, ta: s.t, tb, a: Math.round(s.t * FPS), b: Math.round(tb * FPS) };
});
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
// flash branco nas trocas de lugar/tempo
export const FLASHES = ["detroit", "ship", "key", "office"].map((id) => SHOTS.find((s) => s.id === id)!.a);

// ------------------------------------------------------------------ utilidades
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const sm = (x: number) => { const u = clamp01(x); return u * u * u * (u * (6 * u - 15) + 10); };
const eo = (x: number) => 1 - (1 - clamp01(x)) ** 3;
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
/** sobe passando do ponto (pra coisas que "brotam") */
const back = (x: number) => { const u = clamp01(x), c1 = 1.9, c3 = c1 + 1; return 1 + c3 * (u - 1) ** 3 + c1 * (u - 1) ** 2; };
const pop = (t: number, t0: number, d = 0.35) => (t < t0 ? 0 : back((t - t0) / d));
const hash = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

const PL = -1000, NAT = -1000, NATZ = 400, DT = 1000, CL = 2000, BT = -2000;

const canvasTex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, rep?: [number, number]) => {
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
  draw(cv.getContext("2d")!);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); }
  return t;
};
const FONT = "800 {s}px Helvetica, Arial, sans-serif";
const unlit = (map: THREE.Texture, transparent = false) => new THREE.MeshBasicMaterial({ map, toneMapped: false, transparent, side: THREE.DoubleSide });
const GRADM = (toon("#fff") as THREE.MeshToonMaterial).gradientMap;
const toonTex = (map: THREE.Texture) => new THREE.MeshToonMaterial({ map, gradientMap: GRADM });

const mesh = (g: THREE.BufferGeometry, m: THREE.Material, pos: THREE.Vector3, opts: { cast?: boolean; recv?: boolean; noink?: boolean } = {}) => {
  const x = new THREE.Mesh(g, m);
  x.position.copy(pos);
  x.castShadow = opts.cast ?? true; x.receiveShadow = opts.recv ?? true;
  if (opts.noink) x.layers.set(NOINK);
  return x;
};
const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);

// ------------------------------------------------------------------ peças do cenário
/** casa americana de madeira: caixa clara, telhado de duas águas, varanda com colunas, janelas */
const house = (wall: string, roof: string, w = 6, d = 5, h = 3.2) => {
  const g = new THREE.Group();
  g.add(mesh(box(w, h, d), toon(wall), V(0, h / 2, 0)));
  const rr = (w / 2) * 1.22, rz = 0.45; // prisma triangular deitado, ponta pra cima
  const r = mesh(new THREE.CylinderGeometry(rr, rr, d + 0.6, 3, 1), toon(roof), V(0, h + 0.5 * rr * rz, 0)); r.rotation.x = -Math.PI / 2; r.scale.set(1, 1, rz); g.add(r);
  // varanda
  g.add(mesh(box(w, 0.25, 1.8), toon("#cdbfa8"), V(0, 0.12, d / 2 + 0.9)));
  g.add(mesh(box(w + 0.2, 0.15, 2.0), toon(roof), V(0, h - 0.3, d / 2 + 0.95)));
  for (const x of [-w / 2 + 0.2, -w / 6, w / 6, w / 2 - 0.2]) g.add(mesh(new THREE.CylinderGeometry(0.08, 0.08, h - 0.5, 8), toon("#fbf8f0"), V(x, (h - 0.3) / 2 + 0.1, d / 2 + 1.75)));
  // janelas e porta
  const win = toon("#3a4a5c");
  for (const x of [-w / 3, w / 3]) g.add(mesh(box(0.9, 1.0, 0.06), win, V(x, h * 0.55, d / 2 + 0.02), { cast: false }));
  g.add(mesh(box(0.9, 1.9, 0.06), toon("#7a4a2a"), V(0, 0.95 + 0.25, d / 2 + 0.02), { cast: false }));
  // chaminé
  g.add(mesh(box(0.5, 1.4, 0.5), toon("#a0523a"), V(w * 0.28, h + 1.2, -d * 0.15)));
  return g;
};
/** a caixa d'água de ferro da Fordlândia */
const waterTower = (col = "#b9c1c4") => {
  const g = new THREE.Group();
  const m = toon(col), dark = toon("#5a6066");
  for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
    const leg = mesh(new THREE.CylinderGeometry(0.16, 0.22, 16, 8), dark, V(sx * 2.0, 8, sz * 2.0));
    leg.rotation.z = -sx * 0.06; leg.rotation.x = sz * 0.06; g.add(leg);
  }
  for (const y of [5, 10]) for (const [a, b] of [[[1, 1], [1, -1]], [[1, -1], [-1, -1]], [[-1, -1], [-1, 1]], [[-1, 1], [1, 1]]]) {
    const k = 2.0 - (y / 16) * 1.0;
    const p1 = V(a[0] * k, y, a[1] * k), p2 = V(b[0] * k, y, b[1] * k);
    const d = p2.clone().sub(p1);
    const s = mesh(new THREE.CylinderGeometry(0.06, 0.06, d.length(), 6), dark, p1.clone().addScaledVector(d, 0.5));
    s.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); g.add(s);
  }
  g.add(mesh(new THREE.CylinderGeometry(3.0, 3.0, 4.2, 28), m, V(0, 18, 0)));
  g.add(mesh(new THREE.CylinderGeometry(3.05, 3.05, 0.25, 28), dark, V(0, 16.0, 0)));
  g.add(mesh(new THREE.ConeGeometry(3.25, 1.8, 28), m, V(0, 21.0, 0)));
  g.add(mesh(new THREE.SphereGeometry(0.25, 10, 8), dark, V(0, 22.0, 0)));
  return g;
};
/** árvore da mata: tronco + 3 bolotas verde-escuras */
const jungleTree = (seed: number, s = 1) => {
  const g = new THREE.Group();
  const greens = ["#2f7a3a", "#3a8a3c", "#276b35", "#4a9a40", "#2c6e44"];
  g.userData.tree = true;
  const h = (5 + hash(seed) * 5) * s;
  g.add(mesh(new THREE.CylinderGeometry(0.25 * s, 0.4 * s, h, 7), toon("#6b4a32"), V(0, h / 2, 0)));
  for (let k = 0; k < 3; k++) {
    const r = (2.0 + hash(seed + k) * 1.6) * s;
    g.add(mesh(new THREE.SphereGeometry(r, 12, 9), toon(greens[(seed + k) % greens.length]), V((hash(seed * 3 + k) - 0.5) * 2.2 * s, h + (k - 1) * 0.6 * s, (hash(seed * 7 + k) - 0.5) * 2.2 * s)));
  }
  return g;
};
/** palmeira (açaí): tronco fino + folhas em leque */
const palm = (seed: number, s = 1) => {
  const g = new THREE.Group();
  const h = (7 + hash(seed) * 4) * s;
  g.userData.tree = true;
  const trunk = mesh(new THREE.CylinderGeometry(0.15 * s, 0.22 * s, h, 6), toon("#7a6a4a"), V(0, h / 2, 0));
  g.add(trunk);
  for (let k = 0; k < 7; k++) {
    const leaf = mesh(new THREE.ConeGeometry(0.45 * s, 3.4 * s, 4), toon(k % 2 ? "#3f8f3a" : "#5aa845"), V(0, h, 0));
    leaf.geometry.translate(0, 1.7 * s, 0);
    leaf.rotation.set(1.15, (k / 7) * Math.PI * 2, 0, "YXZ"); leaf.scale.z = 0.25; g.add(leaf);
  }
  return g;
};
/** seringueira: tronco claro com corte em diagonal e tigelinha; copa que pode mudar de cor (praga) */
type Rubber = { g: THREE.Group; crown: THREE.Mesh[]; mat: THREE.MeshToonMaterial; x: number; z: number };
const rubberTree = (seed: number, s = 1, cup = false): Rubber => {
  const g = new THREE.Group(); g.userData.tree = !cup;
  const h = 4.2 * s;
  g.add(mesh(new THREE.CylinderGeometry(0.22 * s, 0.3 * s, h, 9), toon("#b7a58a"), V(0, h / 2, 0)));
  const mat = new THREE.MeshToonMaterial({ color: "#3f9a3a", gradientMap: GRADM });
  const crown: THREE.Mesh[] = [];
  for (let k = 0; k < 3; k++) {
    const c = mesh(new THREE.SphereGeometry((1.3 + hash(seed + k) * 0.4) * s, 12, 9), mat, V((k - 1) * 0.8 * s, h + 0.6 * s + (k === 1 ? 0.7 * s : 0), (hash(seed + k * 3) - 0.5) * 0.8 * s));
    crown.push(c); g.add(c);
  }
  if (cup) {
    // corte em espiral (risco escuro) e a tigelinha
    const cut = mesh(new THREE.TorusGeometry(0.31 * s, 0.03, 6, 20, Math.PI * 0.9), toon("#5a3b24"), V(0, 1.3 * s, 0), { cast: false });
    cut.rotation.set(Math.PI / 2 + 0.35, 0, 0.4); g.add(cut);
    const c = mesh(new THREE.CylinderGeometry(0.16, 0.11, 0.16, 14, 1, true), toon("#8a5a34"), V(0, 0.9 * s, 0.43 * s));
    g.add(mesh(new THREE.CircleGeometry(0.11, 14).rotateX(-Math.PI / 2), toon("#6a4024"), V(0, 0.9 * s - 0.079, 0.43 * s), { cast: false }));
    (c.material as THREE.Material).side = THREE.DoubleSide; c.name = "cup"; g.add(c);
  }
  return { g, crown, mat, x: 0, z: 0 };
};
/** Ford Modelo T preto */
const modelT = (col = "#1d1b22") => {
  const g = new THREE.Group();
  const b = toon(col);
  g.add(mesh(box(1.5, 0.55, 3.2), b, V(0, 0.85, 0)));
  g.add(mesh(box(1.4, 0.9, 1.3), b, V(0, 1.55, -0.35)));
  g.add(mesh(box(1.55, 0.08, 1.5), b, V(0, 2.03, -0.35)));
  g.add(mesh(box(1.1, 0.5, 0.9), b, V(0, 1.0, 1.2)));
  g.add(mesh(box(1.25, 0.04, 0.5), toon("#8fb4cf"), V(0, 1.65, 0.33), { cast: false }));
  for (const x of [-0.82, 0.82]) for (const z of [-1.1, 1.15]) {
    const w = new THREE.Group();
    w.add(mesh(new THREE.TorusGeometry(0.42, 0.09, 8, 22), toon("#141218"), V(0, 0, 0)));
    for (let i = 0; i < 6; i++) { const sp = mesh(box(0.03, 0.8, 0.03), toon("#c9a24a"), V(0, 0, 0)); sp.rotation.z = (i * Math.PI) / 6; w.add(sp); }
    w.position.set(x, 0.45, z); w.rotation.y = Math.PI / 2; g.add(w);
  }
  for (const x of [-0.5, 0.5]) g.add(mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.1, 12), toon("#f6e7a8"), V(x, 1.1, 1.66), { noink: true }).rotateX(Math.PI / 2));
  return g;
};
const tire = () => mesh(new THREE.TorusGeometry(0.42, 0.16, 10, 24), toon("#1a181d"), V(0, 0, 0));
/** saco de dinheiro com cifrão */
const dollarTex = canvasTex(128, 128, (g) => { g.fillStyle = "#2a6a2a"; g.font = FONT.replace("{s}", "100"); g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("$", 64, 70); });
const moneyBag = (s = 1) => {
  const g = new THREE.Group();
  const b = mesh(new THREE.SphereGeometry(0.45 * s, 16, 12), toon("#c9b07a"), V(0, 0.42 * s, 0)); b.scale.set(1, 0.95, 0.9); g.add(b);
  g.add(mesh(new THREE.ConeGeometry(0.2 * s, 0.35 * s, 10), toon("#c9b07a"), V(0, 0.92 * s, 0)));
  g.add(mesh(new THREE.TorusGeometry(0.13 * s, 0.035 * s, 6, 14), toon("#6a4a2a"), V(0, 0.82 * s, 0)).rotateX(Math.PI / 2));
  const lab = mesh(new THREE.PlaneGeometry(0.5 * s, 0.5 * s), unlit(dollarTex, true), V(0, 0.42 * s, 0.42 * s), { cast: false, noink: true });
  g.add(lab);
  return g;
};
/** etiqueta de preço gigante dos ingleses */
const priceTag = () => {
  const tex = canvasTex(512, 300, (g) => {
    g.fillStyle = "#f7f1dc"; g.beginPath(); g.moveTo(90, 0); g.lineTo(512, 0); g.lineTo(512, 300); g.lineTo(90, 300); g.lineTo(0, 150); g.closePath(); g.fill();
    g.fillStyle = "#c8323f"; g.font = FONT.replace("{s}", "170"); g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("$$$", 300, 160);
    g.fillStyle = "#3a2a20"; g.beginPath(); g.arc(70, 150, 22, 0, Math.PI * 2); g.fill();
  });
  return mesh(new THREE.PlaneGeometry(1.6, 0.94), unlit(tex, true), V(0, 0, 0), { cast: false, noink: true });
};
/** mapa do Brasil (desenho simples) com a área da Fordlândia que cresce */
const mapTex = canvasTex(1024, 1024, (g) => {
  g.fillStyle = "#efe2bf"; g.fillRect(0, 0, 1024, 1024);
  g.strokeStyle = "rgba(120,90,50,.22)"; g.lineWidth = 3;
  for (let i = 0; i < 1024; i += 128) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 1024); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(1024, i); g.stroke(); }
  // oceano em volta
  g.fillStyle = "#a9d3e6"; g.fillRect(0, 0, 1024, 1024);
  g.save(); g.translate(0, -75);
  g.fillStyle = "#8acb72"; g.strokeStyle = "#2f5a2a"; g.lineWidth = 9;
  const pts = [[230, 250], [360, 180], [520, 200], [640, 170], [760, 260], [880, 330], [900, 420], [820, 520], [760, 640], [700, 760], [600, 860], [520, 900], [470, 820], [430, 700], [340, 640], [260, 560], [180, 470], [150, 360]];
  g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); g.stroke();
  // estado do Pará (mais claro, tracejado)
  g.fillStyle = "#b5dc8e"; g.setLineDash([16, 12]); g.lineWidth = 6; g.strokeStyle = "#3f6a2a";
  const pa = [[420, 250], [520, 205], [640, 178], [700, 230], [690, 320], [640, 400], [600, 500], [520, 530], [450, 500], [430, 400], [400, 320]];
  g.beginPath(); pa.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); g.stroke(); g.setLineDash([]);
  // rio Amazonas e Tapajós
  g.strokeStyle = "#3f8ac8"; g.lineWidth = 12;
  g.beginPath(); g.moveTo(170, 330); g.bezierCurveTo(320, 300, 460, 330, 640, 260); g.stroke();
  g.lineWidth = 7; g.beginPath(); g.moveTo(500, 316); g.bezierCurveTo(490, 380, 520, 430, 500, 520); g.stroke();
  g.fillStyle = "#2f4a2a"; g.font = FONT.replace("{s}", "46"); g.textAlign = "center"; g.fillText("PARÁ", 600, 470);
  g.font = FONT.replace("{s}", "64"); g.fillStyle = "rgba(47,74,42,.55)"; g.fillText("BRASIL", 640, 700);
  g.restore();
  // borda do papel
  g.strokeStyle = "#7a5a34"; g.lineWidth = 18; g.strokeRect(0, 0, 1024, 1024);
});
/** ponto do mapa (px da textura, já com o deslocamento) onde fica a Fordlândia */
const MAP_PX: [number, number] = [500, 380 - 75];
/** mesa do mapa: o Ford fica em (fx, fz) olhando +z; na pose do carimbo (fwdR 1.57, cotovelo 0.05, lean -0.3) a mão fica em +0.261/0.905/+0.719 */
const MAPK = (() => {
  const fx = 1000 - 20, fz = 4.0, size = 1.3;
  const hand = V(fx + 0.261, fz === 4.0 ? 0.905 : 0, fz + 0.719);
  const top = hand.y - 0.25; // altura do carimbo (do pegador à base)
  const cp = V(hand.x, top, hand.z);
  return { fx, fz, size, top, cp, mx: cp.x - (MAP_PX[0] / 1024 - 0.5) * size, mz: cp.z - (MAP_PX[1] / 1024 - 0.5) * size };
})();
/** marca do carimbo */
const stampTex = canvasTex(256, 256, (g) => {
  g.strokeStyle = "#d0202a"; g.fillStyle = "#d0202a"; g.lineWidth = 18; g.strokeRect(14, 14, 228, 228);
  g.font = FONT.replace("{s}", "92"); g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("FORD", 128, 120);
  g.font = FONT.replace("{s}", "34"); g.fillText("COMPRADO", 128, 196);
});
/** mancha da terra comprada (borda irregular) */
const blobTex = (col: string, seed: number) => canvasTex(256, 256, (g) => {
  g.fillStyle = col; g.strokeStyle = "#7a1018"; g.lineWidth = 8; g.beginPath();
  for (let k = 0; k <= 24; k++) { const a = (k / 24) * Math.PI * 2, r = 100 + (hash(seed + (k % 24)) - 0.5) * 34; const x = 128 + Math.cos(a) * r, y = 128 + Math.sin(a) * r; k ? g.lineTo(x, y) : g.moveTo(x, y); }
  g.closePath(); g.fill(); g.stroke();
});
/** plaquinha de comparação (país + bandeira) */
const labelTex = (name: string, cols: string[]) => canvasTex(512, 160, (g) => {
  g.fillStyle = "#fbf8f0"; g.fillRect(0, 0, 512, 160); g.strokeStyle = "#241726"; g.lineWidth = 10; g.strokeRect(5, 5, 502, 150);
  cols.forEach((c, i) => { g.fillStyle = c; g.fillRect(24, 30 + i * (100 / cols.length), 110, 100 / cols.length); });
  g.strokeStyle = "#241726"; g.lineWidth = 4; g.strokeRect(24, 30, 110, 100);
  g.fillStyle = "#241726"; g.font = FONT.replace("{s}", name.length > 9 ? "50" : "60"); g.textAlign = "left"; g.textBaseline = "middle"; g.fillText(name, 150, 84);
});
/** nuvem de desenho: bolotas brancas */
const cloudMat = new THREE.MeshToonMaterial({ color: "#ffffff", gradientMap: GRADM, side: THREE.DoubleSide, fog: false });
const cloud = (seed: number, s = 1) => {
  const g = new THREE.Group();
  for (let k = 0; k < 7; k++) {
    const r = (10 + hash(seed + k) * 9) * s;
    const m = mesh(new THREE.SphereGeometry(r, 14, 10), cloudMat, V((k - 3) * 11 * s + hash(seed * 2 + k) * 6, (hash(seed + k * 5) - 0.3) * 8 * s, (hash(seed * 3 + k) - 0.5) * 18 * s), { cast: false, recv: false });
    m.scale.y = 0.65; g.add(m);
  }
  return g;
};
/** a Amazônia vista do alto: milhares de copas instanciadas (só aparece nos planos aéreos) */
const jungleCanopy = (keep: (x: number, z: number) => boolean) => {
  const pts: [number, number, number][] = [];
  const add = (cell: number, x0: number, x1: number, z0: number, z1: number, sc: number, skip?: (x: number, z: number) => boolean) => {
    let i = 0;
    for (let x = x0; x < x1; x += cell) for (let z = z0; z < z1; z += cell) {
      i++;
      const px = x + (hash(i * 1.3 + x) - 0.5) * cell, pz = z + (hash(i * 2.7 + z) - 0.5) * cell;
      if (skip && skip(px, pz)) continue;
      if (!keep(px, pz)) continue;
      pts.push([px, pz, sc * (0.8 + hash(i + x * 0.1) * 0.6)]);
    }
  };
  const near = (x: number, z: number) => Math.abs(x) < 260 && z > -330 && z < 600;
  add(11, -260, 260, -330, 600, 5.2);
  add(30, -1500, 1500, -1500, 1500, 14, near);
  const geo = new THREE.SphereGeometry(1, 9, 6);
  const mat = new THREE.MeshToonMaterial({ color: "#ffffff", gradientMap: GRADM });
  const im = new THREE.InstancedMesh(geo, mat, pts.length);
  const greens = ["#2f7a3a", "#3a8a3c", "#276b35", "#4a9a40", "#2c6e44", "#3f8f45", "#5aa845"].map((c) => new THREE.Color(c));
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
  pts.forEach(([x, z, r], i) => {
    m4.compose(V(x, r * 1.2, z), q, V(r, r * 0.8, r));
    im.setMatrixAt(i, m4); im.setColorAt(i, greens[i % greens.length]);
  });
  im.castShadow = false; im.receiveShadow = false; im.frustumCulled = false;
  return im;
};
/** fábrica (serraria e casa de força da Fordlândia): galpão de tijolo, chaminé alta com fumaça */
const factory = () => {
  const g = new THREE.Group();
  const brick = toon("#b0563c");
  g.add(mesh(box(14, 7, 8), brick, V(0, 3.5, 0)));
  const rr = 8.9, rz = 0.2;
  const r = mesh(new THREE.CylinderGeometry(rr, rr, 8.6, 3, 1), toon("#5a6066"), V(0, 7 + 0.5 * rr * rz, 0)); r.rotation.x = -Math.PI / 2; r.scale.set(1, 1, rz);
  g.add(r);
  for (let k = -2; k <= 2; k++) if (k !== 0) g.add(mesh(box(1.6, 1.8, 0.06), toon("#2a3a4a"), V(k * 2.8, 4.4, 4.02), { cast: false }));
  g.add(mesh(box(3.2, 4.2, 0.08), toon("#3a2a20"), V(0, 2.1, 4.02), { cast: false }));
  g.add(mesh(new THREE.CylinderGeometry(0.9, 1.3, 24, 14), toon("#8a4030"), V(5, 12, -2.5)));
  g.add(mesh(new THREE.CylinderGeometry(1.0, 1.0, 0.8, 14), toon("#3a2a2a"), V(5, 24.2, -2.5)));
  for (let k = 0; k < 5; k++) { const p = mesh(new THREE.SphereGeometry(1.2 + k * 0.5, 12, 9), toon("#d8d6d2"), V(5, 25, -2.5), { cast: false }); p.name = "smoke" + k; g.add(p); }
  // pilha de toras
  for (let k = 0; k < 9; k++) {
    const row = k < 4 ? 0 : k < 7 ? 1 : 2, idx = row === 0 ? k : row === 1 ? k - 4 : k - 7;
    const lg = mesh(new THREE.CylinderGeometry(0.32, 0.32, 4, 10), toon("#8a5a34"), V(-9.5, 0.32 + row * 0.55, 2.0 + (idx - (row === 0 ? 1.5 : row === 1 ? 1 : 0.5)) * 0.66));
    lg.rotation.x = Math.PI / 2; lg.rotation.z = Math.PI / 2; g.add(lg);
    g.add(mesh(new THREE.CircleGeometry(0.3, 12), toon("#e0b878"), lg.position.clone().add(V(2.01, 0, 0)), { cast: false }).rotateY(Math.PI / 2));
  }
  return g;
};
const stump = (seed: number) => {
  const g = new THREE.Group();
  const r = 0.35 + hash(seed) * 0.3, h = 0.4 + hash(seed + 1) * 0.4;
  g.add(mesh(new THREE.CylinderGeometry(r, r * 1.2, h, 10), toon("#6b4a32"), V(0, h / 2, 0)));
  g.add(mesh(new THREE.CircleGeometry(r * 0.95, 12).rotateX(-Math.PI / 2), toon("#e0b878"), V(0, h + 0.01, 0), { cast: false }));
  return g;
};
const log = () => { const l = mesh(new THREE.CylinderGeometry(0.16, 0.16, 1.6, 8), toon("#8a5a34"), V(0, -0.05, 0.1)); l.rotation.z = Math.PI / 2; return l; };

// ------------------------------------------------------------------ céu
const SKY: Record<Light, [string, string]> = { day: ["#2f73cf", "#bcd6f0"], golden: ["#6a4f8c", "#ffcf8a"] };
const skyMat = new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() } },
  vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0);} ",
  fragmentShader: "uniform vec3 top; uniform vec3 hor; varying vec3 vP; void main(){ float u = clamp(vP.y*1.6,0.0,1.0); gl_FragColor = vec4(mix(hor, top, pow(u,0.7)),1.0);} ",
});

// ------------------------------------------------------------------ elenco
const LOOK: Record<string, Look> = {
  ford: { shirt: "#5a5f6c", skin: "#f6d9bd", hat: "hair", hair: "#d9d9de", collar: true, tie: "#2b2330", scale: 0.97 },
  brit: { shirt: "#b8333a", skin: "#ffe0bf", hat: "top", hatCol: "#1d1b22", mustache: true, collar: true, tie: "#1d1b22" },
  ser0: { shirt: "#efe6cc", skin: "#a8714a", hat: "panama", hatCol: "#d9b86a", hair: "#1d1612" },
  ser1: { shirt: "#c8553a", skin: "#8a5a3c", hat: "panama", hatCol: "#e0c27a", hair: "#1d1612", mustache: true },
  ser2: { shirt: "#3a7ab0", skin: "#c99067", hat: "curly", hair: "#1d1612" },
  mgr: { shirt: "#f2f0ea", skin: "#ffe0bf", hat: "panama", hatCol: "#f6f2e6", hair: "#8a5a3a", tie: "#2f5fa8", collar: true },
  mgr2: { shirt: "#e6dcc4", skin: "#f6d3b0", hat: "panama", hatCol: "#f6f2e6", hair: "#3a2418", tie: "#c8323f", collar: true, mustache: true },
  cook: { shirt: "#fbf8f0", skin: "#f1c7a0", hat: "cap", hatCol: "#fbf8f0" },
  chem: { shirt: "#f4f4f2", skin: "#ffe0bf", hat: "hair", hair: "#c9893a", collar: true, tie: "#2f9a5f" },
  ford2: { shirt: "#2c3550", skin: "#f6d9bd", hat: "hair", hair: "#2a1d18", collar: true, tie: "#c8323f" },
  off: { shirt: "#7a5a3a", skin: "#c99067", hat: "bowler", hatCol: "#3a2e2a", mustache: true, collar: true, tie: "#2f9a5f" },
};
const WORKERS: Look[] = [
  { shirt: "#e8d9b0", skin: "#a8714a", hat: "panama", hatCol: "#d9b86a" },
  { shirt: "#2f9a5f", skin: "#8a5a3c", hat: "hair", hair: "#1d1612" },
  { shirt: "#f08a2c", skin: "#c99067", hat: "panama", hatCol: "#e0c27a" },
  { shirt: "#3f6fb5", skin: "#a8714a", hat: "curly", hair: "#1d1612" },
  { shirt: "#e2453c", skin: "#e9b98e", hat: "hair", hair: "#2a201a" },
  { shirt: "#8a5ad8", skin: "#8a5a3c", hat: "panama", hatCol: "#d9b86a", mustache: true },
  { shirt: "#f2c14e", skin: "#c99067", hat: "cap", hatCol: "#3f6fb5" },
];
const KIDS: Look[] = [
  { shirt: "#e2453c", skin: "#ffe0bf", hat: "hair", hair: "#5a3b2a", scale: 0.62 }, { shirt: "#f3d35a", skin: "#c99067", hat: "bun", hair: "#1d1612", scale: 0.62 },
  { shirt: "#2f9a5f", skin: "#f1c7a0", hat: "curly", hair: "#2a201a", scale: 0.62 }, { shirt: "#f08a2c", skin: "#8a5a3c", hat: "hair", hair: "#1d1612", scale: 0.62 },
  { shirt: "#8a5ad8", skin: "#e9b98e", hat: "bun", hair: "#c9893a", scale: 0.62 }, { shirt: "#3f6fb5", skin: "#a8714a", hat: "cap", hatCol: "#e2453c", scale: 0.62 },
  { shirt: "#e27aa0", skin: "#ffe0bf", hat: "bun", hair: "#2a201a", scale: 0.62 }, { shirt: "#2f8a8a", skin: "#c99067", hat: "hair", hair: "#2a201a", scale: 0.62 },
  { shirt: "#f2c14e", skin: "#8a5a3c", hat: "curly", hair: "#1d1612", scale: 0.62 }, { shirt: "#c8553a", skin: "#f1c7a0", hat: "hair", hair: "#c9893a", scale: 0.62 },
  { shirt: "#3a7ab0", skin: "#e9b98e", hat: "cap", hatCol: "#2f9a5f", scale: 0.62 }, { shirt: "#7ac25a", skin: "#a8714a", hat: "bun", hair: "#1d1612", scale: 0.62 },
];

// ------------------------------------------------------------------ vida: figurantes com tarefa, bichos, vento
type Act = "chat" | "listen" | "sweep" | "hammer" | "fish" | "wave" | "tap" | "hoe" | "walk" | "shoulder" | "carry" | "swim" | "saw" | "chop" | "point" | "eat" | "read" | "kick" | "lie" | "drive" | "paddle" | "jump" | "putt" | "caddy" | "bucket";
type Ex = {
  c: Char; place: Place; shots: string[]; act: Act; pos: THREE.Vector3; ry: number; ph: number; face?: Face;
  /** anda pela linha (m/s) a partir de t0; d0 = metros já andados em t0; some no fim (entrou na porta, saiu do quadro) */
  path?: { pts: THREE.Vector3[]; t0: number; sp: number; d0?: number; loop?: number; stay?: boolean };
  /** na cena "street" só aparece (pulinho) a partir deste tempo */
  appear?: keyof typeof T;
  tool?: THREE.Object3D; mate?: number; y?: number;
};
/** posição e direção a d metros ao longo de uma linha quebrada */
const along = (pts: THREE.Vector3[], d: number) => {
  let rest = d;
  for (let k = 0; k < pts.length - 1; k++) {
    const L = pts[k].distanceTo(pts[k + 1]);
    if (rest <= L || k === pts.length - 2) { const u = clamp01(rest / L); return { p: pts[k].clone().lerp(pts[k + 1], u), dir: pts[k + 1].clone().sub(pts[k]).normalize(), end: rest > L }; }
    rest -= L;
  }
  return { p: pts[0].clone(), dir: V(1, 0, 0), end: false };
};
const pathLen = (pts: THREE.Vector3[]) => pts.reduce((a, p, k) => (k ? a + p.distanceTo(pts[k - 1]) : 0), 0);
/** cilindro (cabo) de p1 até p2 */
const stick = (r: number, col: string) => { const m = mesh(new THREE.CylinderGeometry(r, r, 1, 8), toon(col), V(0, 0, 0)); return m; };
const placeStick = (m: THREE.Object3D, p1: THREE.Vector3, p2: THREE.Vector3) => {
  const d = p2.clone().sub(p1), L = d.length();
  m.position.copy(p1).addScaledVector(d, 0.5); m.scale.set(1, Math.max(0.001, L), 1);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
};
/** ferramenta com cabeça (machado, martelo, vassoura, enxada): o cabo vai de p1 a p2, a cabeça fica em p2 */
const tool = (kind: "axe" | "hammer" | "broom" | "hoe" | "knife" | "rod" | "club" | "spoon") => {
  const g = new THREE.Group();
  const shaft = stick(kind === "rod" ? 0.012 : kind === "knife" || kind === "spoon" ? 0.012 : 0.022, kind === "rod" ? "#6a4a2a" : kind === "club" ? "#c9ccd2" : "#8a5a34");
  shaft.name = "shaft"; g.add(shaft);
  const head = new THREE.Group(); head.name = "head"; g.add(head);
  if (kind === "axe") head.add(mesh(box(0.05, 0.16, 0.22), toon("#9aa0a8"), V(0, 0, 0.06)));
  if (kind === "hammer") head.add(mesh(box(0.06, 0.06, 0.16), toon("#5a6066"), V(0, 0, 0)));
  if (kind === "broom") { const b = mesh(new THREE.ConeGeometry(0.13, 0.3, 10), toon("#d9b86a"), V(0, -0.05, 0)); b.rotation.x = Math.PI; head.add(b); }
  if (kind === "hoe") head.add(mesh(box(0.22, 0.03, 0.14), toon("#5a6066"), V(0, 0, 0.06)));
  if (kind === "knife") head.add(mesh(box(0.02, 0.08, 0.03), toon("#c9ccd2"), V(0, 0.02, 0)));
  if (kind === "club") head.add(mesh(box(0.05, 0.05, 0.12), toon("#3a3a40"), V(0, 0, 0.04)));
  if (kind === "spoon") head.add(mesh(new THREE.SphereGeometry(0.03, 8, 6), toon("#c9ccd2"), V(0, 0, 0)));
  if (kind === "rod") { const line = stick(0.004, "#f4f4f2"); line.name = "line"; g.add(line); const bob = mesh(new THREE.SphereGeometry(0.04, 8, 6), toon("#e0343c"), V(0, 0, 0)); bob.name = "bob"; g.add(bob); }
  return g;
};
const setTool = (g: THREE.Object3D, p1: THREE.Vector3, p2: THREE.Vector3) => {
  placeStick(g.getObjectByName("shaft")!, p1, p2);
  const h = g.getObjectByName("head")!; h.position.copy(p2);
  h.quaternion.setFromUnitVectors(V(0, 1, 0), p2.clone().sub(p1).normalize());
};
/** cachorro caramelo de desenho */
const dog = () => {
  const g = new THREE.Group(); const c = toon("#c98a3a"), d = toon("#7a4a24");
  g.add(mesh(new THREE.CapsuleGeometry(0.13, 0.32, 4, 10).rotateX(Math.PI / 2), c, V(0, 0.36, 0)));
  const hd = new THREE.Group(); hd.name = "head"; hd.position.set(0, 0.52, 0.27); g.add(hd);
  hd.add(mesh(new THREE.SphereGeometry(0.13, 14, 10), c, V(0, 0, 0)));
  hd.add(mesh(new THREE.SphereGeometry(0.06, 10, 8), d, V(0, -0.03, 0.12)));
  for (const s of [-1, 1]) { const e = mesh(new THREE.SphereGeometry(0.06, 8, 6), d, V(0.09 * s, 0.09, -0.02)); e.scale.set(0.6, 1.3, 0.5); hd.add(e); hd.add(mesh(new THREE.SphereGeometry(0.022, 8, 6), toon("#1d1820"), V(0.055 * s, 0.03, 0.115), { noink: true })); }
  const tail = mesh(new THREE.CapsuleGeometry(0.025, 0.18, 3, 6), c, V(0, 0.45, -0.25)); tail.name = "tail"; tail.rotation.x = -0.8; g.add(tail);
  for (const [x, z] of [[-0.08, 0.16], [0.08, 0.16], [-0.08, -0.16], [0.08, -0.16]]) { const l = mesh(new THREE.CapsuleGeometry(0.03, 0.2, 3, 6), c, V(x, 0.15, z)); l.name = "leg"; g.add(l); }
  return g;
};
/** passarinho de desenho (V que bate asa) */
const birdGeo = new THREE.BoxGeometry(0.5, 0.04, 0.16).translate(0.25, 0, 0);
const bird = () => {
  const g = new THREE.Group(); const m = toon("#2a2730");
  g.add(mesh(new THREE.SphereGeometry(0.09, 8, 6), m, V(0, 0, 0), { cast: false, noink: true }));
  for (const s of [-1, 1]) { const w = mesh(birdGeo, m, V(0, 0, 0), { cast: false, noink: true }); w.name = s > 0 ? "wR" : "wL"; if (s < 0) w.scale.x = -1; g.add(w); }
  return g;
};
const crate = (s = 0.45) => { const g = new THREE.Group(); g.add(mesh(box(s, s * 0.75, s), toon("#c9a24a"), V(0, 0, 0))); g.add(mesh(box(s * 1.02, 0.05, s * 1.02), toon("#8a6a3a"), V(0, s * 0.2, 0))); return g; };
const truck = () => {
  const g = modelT("#3a4a3a");
  g.add(mesh(box(1.6, 0.12, 2.0), toon("#6a4a2a"), V(0, 1.2, -1.9)));
  for (let k = 0; k < 6; k++) { const l = mesh(new THREE.CylinderGeometry(0.2, 0.2, 2.2, 10), toon("#8a5a34"), V(-0.5 + (k % 3) * 0.5, 1.47 + Math.floor(k / 3) * 0.38, -1.9)); l.rotation.x = Math.PI / 2; g.add(l); }
  return g;
};
const canoe = () => { const g = new THREE.Group(); const h = mesh(new THREE.CapsuleGeometry(0.35, 3.2, 4, 12).rotateX(Math.PI / 2), toon("#8a5a34"), V(0, 0.05, 0)); h.scale.set(1, 0.45, 1); g.add(h); g.add(mesh(box(0.55, 0.05, 3.2), toon("#5a3b24"), V(0, 0.2, 0))); return g; };
const deckChair = () => { const g = new THREE.Group(); const c = toon("#2f8a8a"); const a = mesh(box(0.6, 0.06, 1.3), c, V(0, 0.35, 0)); g.add(a); const b = mesh(box(0.6, 0.06, 0.7), c, V(0, 0.62, -0.75)); b.rotation.x = 0.9; g.add(b); for (const x of [-0.27, 0.27]) for (const z of [-0.55, 0.55]) g.add(mesh(box(0.05, 0.35, 0.05), toon("#f4f4f2"), V(x, 0.17, z))); return g; };
const umbrella = (col: string) => { const g = new THREE.Group(); g.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.3, 6), toon("#f4f4f2"), V(0, 1.15, 0))); const top = mesh(new THREE.ConeGeometry(1.2, 0.5, 8), toon(col), V(0, 2.35, 0)); g.add(top); return g; };
const sawhorse = () => { const g = new THREE.Group(); for (const x of [-0.9, 0.9]) for (const s of [-1, 1]) { const l = mesh(box(0.08, 0.9, 0.08), toon("#6a4a2a"), V(x, 0.42, s * 0.18)); l.rotation.x = s * 0.4; g.add(l); } const lg = mesh(new THREE.CylinderGeometry(0.2, 0.2, 2.4, 12), toon("#8a5a34"), V(0, 0.95, 0)); lg.rotation.z = Math.PI / 2; g.add(lg); return g; };
const laundry = () => { const g = new THREE.Group(); for (const x of [-1.6, 1.6]) g.add(mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.0, 6), toon("#6a4a2a"), V(x, 1.0, 0))); const ln = stick(0.008, "#f4f4f2"); placeStick(ln, V(-1.6, 1.9, 0), V(1.6, 1.9, 0)); g.add(ln); ["#e0663b", "#fbf8f0", "#3f6fb5", "#f2c14e"].forEach((c, i) => { const cl = mesh(new THREE.PlaneGeometry(0.5, 0.6), new THREE.MeshToonMaterial({ color: c, gradientMap: GRADM, side: THREE.DoubleSide }), V(-1.1 + i * 0.72, 1.6, 0), { cast: true }); cl.name = "cloth" + i; g.add(cl); }); return g; };
const bush = (seed: number, s = 1) => { const g = new THREE.Group(); const greens = ["#3f8f3a", "#4a9a40", "#5aa845", "#2f7a3a"]; for (let k = 0; k < 3; k++) g.add(mesh(new THREE.SphereGeometry((0.45 + hash(seed + k) * 0.3) * s, 12, 9), toon(greens[(seed + k) % 4]), V((k - 1) * 0.45 * s, 0.35 * s, (hash(seed * 3 + k) - 0.5) * 0.4 * s))); if (hash(seed + 9) > 0.5) for (let k = 0; k < 4; k++) g.add(mesh(new THREE.SphereGeometry(0.08 * s, 8, 6), toon(["#f2c14e", "#e27aa0", "#fbf8f0"][(seed + k) % 3]), V((hash(seed + k * 7) - 0.5) * 1.2 * s, 0.55 * s + hash(seed + k) * 0.25 * s, 0.3 * s), { cast: false, noink: true })); return g; };

// ------------------------------------------------------------------ o mundo
export class FordWorld {
  root = new THREE.Group();
  sky: THREE.Mesh;
  hemi = new THREE.HemisphereLight("#dcecff", "#b49a78", 1.0);
  sun = new THREE.DirectionalLight("#fff3e0", 2.6);
  fog = new THREE.Fog("#bcd6f0", 40, 260);
  places: Record<Place, THREE.Group> = { town: new THREE.Group(), plant: new THREE.Group(), nat: new THREE.Group(), dt: new THREE.Group(), cl: new THREE.Group(), bt: new THREE.Group() };
  // pessoas
  ford: Char; brit: Char; ser: Char[] = []; mgr: Char; mgr2: Char; cook: Char; chem: Char; ford2: Char; off: Char;
  workers: Char[] = []; kids: Char[] = []; fieldW: Char[] = []; serP: Char[] = [];
  // coisas
  houses: { g: THREE.Group; t: keyof typeof T; d: number }[] = [];
  hospital: THREE.Group; pool: THREE.Group; flag: THREE.Group; ship: THREE.Group; rowboat: THREE.Group; tower: THREE.Group;
  burger: THREE.Group; oat: THREE.Group; bottle: THREE.Group; ban: THREE.Group; tag: THREE.Mesh; mapArea: THREE.Mesh; stamp: THREE.Group; stampMark: THREE.Mesh; dust: THREE.Mesh; countries: THREE.Group[] = [];
  rows: Rubber[] = []; cupTree: Rubber; latex: THREE.Mesh; drop: THREE.Mesh; cupMilk: THREE.Mesh; dripRing: THREE.Mesh; natTrees: Rubber[] = []; leaves: THREE.Mesh[] = []; plates: THREE.Mesh[] = []; ball: THREE.Mesh;
  sneeze: THREE.Mesh[] = []; trays: THREE.Mesh[] = []; noonSun: THREE.Mesh; cafeBoards: THREE.Mesh[] = [];
  btTrees: THREE.Group[] = []; btTower: THREE.Group; tires: THREE.Mesh[] = []; flask: THREE.Mesh; bags: THREE.Group[] = []; tinyBag: THREE.Group; key: THREE.Group;
  bigBag: THREE.Group; postcard: THREE.Mesh; hoe: THREE.Mesh[] = [];
  canopy: THREE.InstancedMesh; clouds = new THREE.Group(); fact: THREE.Group; factW: Char[] = [];
  allChars: Char[] = [];
  /** figurantes andando no fundo, por lugar */
  walkers: { c: Char; place: Place; a: THREE.Vector3; b: THREE.Vector3; sp: number; ph: number }[] = [];
  camWarn: string[] = [];

  constructor() {
    const R = this.root;
    const mk = (l: Look) => { const c = new Char(l); this.allChars.push(c); return c; };
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(700, 32, 16), skyMat);
    this.sky.layers.set(NOINK); this.sky.frustumCulled = false;
    R.add(this.sky, this.hemi, this.sun, this.sun.target);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.bias = -0.0003; this.sun.shadow.normalBias = 0.02;
    for (const p of Object.values(this.places)) R.add(p);
    const P = this.places;

    const grassTex = (base: string) => canvasTex(512, 512, (g) => {
      g.fillStyle = base; g.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 900; i++) { g.strokeStyle = i % 3 ? "rgba(40,110,40,.35)" : "rgba(200,230,120,.35)"; g.lineWidth = 3; const x = (i * 97) % 512, y = (i * 211) % 512; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 4, y - 14); g.stroke(); }
    }, [40, 40]);
    const grassMat = toonTex(grassTex("#6fb24a"));
    const riverMat = new THREE.MeshToonMaterial({ color: "#3f9db0", gradientMap: GRADM });
    const forestBelt = (grp: THREE.Group, cx: number, cz: number, rIn: number, rOut: number, n: number, seed: number, keep: (x: number, z: number) => boolean = () => true) => {
      for (let i = 0; i < n; i++) {
        const a = hash(seed + i) * Math.PI * 2, r = lerp(rIn, rOut, hash(seed + i * 5));
        const x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r;
        if (!keep(x, z)) continue;
        const tr = i % 4 === 0 ? palm(seed + i, 1 + hash(i) * 0.4) : jungleTree(seed + i, 1 + hash(i + 9) * 0.6);
        tr.position.set(x, 0, z); grp.add(tr);
      }
    };

    // ============ FORDLÂNDIA (origem): rua de casas, caixa d'água, hospital, piscina, golfe, refeitório, rio, cais ============
    {
      const G = P.town;
      G.add(mesh(new THREE.PlaneGeometry(500, 410).rotateX(-Math.PI / 2), grassMat, V(0, 0, -195), { cast: false }));
      G.add(mesh(new THREE.PlaneGeometry(3200, 300).rotateX(-Math.PI / 2), riverMat, V(0, -0.15, 160), { cast: false }));
      // chão verde-escuro embaixo da mata (dos dois lados do rio)
      G.add(mesh(new THREE.PlaneGeometry(3200, 1600).rotateX(-Math.PI / 2), toon("#2f6a32"), V(0, -0.06, -790), { cast: false }));
      G.add(mesh(new THREE.PlaneGeometry(3200, 1500).rotateX(-Math.PI / 2), toon("#2f6a32"), V(0, -0.06, 1060), { cast: false }));
      // clareira desmatada da fábrica: terra, tocos
      G.add(mesh(new THREE.CircleGeometry(26, 40).rotateX(-Math.PI / 2), toon("#b89068"), V(36, 0.02, -10), { cast: false }));
      for (let i = 0; i < 26; i++) { const a = hash(i + 40) * Math.PI * 2, r = 12 + hash(i + 41) * 13; const st = stump(i); st.position.set(36 + Math.cos(a) * r, 0, -10 + Math.sin(a) * r * 0.8); if (st.position.z < 4) G.add(st); }
      this.fact = factory(); this.fact.position.set(34, 0, -8); G.add(this.fact);
      // a Amazônia inteira (só nos planos aéreos)
      this.canopy = jungleCanopy((x, z) => (z < 2 || z > 318) && Math.hypot(x / 1.15, z + 32) > 92 && !(x > 8 && x < 64 && z > -40 && z < 4));
      G.add(this.canopy);
      // nuvens
      const cl: [number, number, number, number][] = [[-170, 255, 300, 1.3], [-110, 235, 215, 1.1], [-60, 270, 330, 1.2], [-200, 245, 180, 1.0], [40, 260, 260, 1.4], [-140, 290, 380, 1.0], [80, 240, 120, 1.2], [-20, 250, 150, 1.0], [150, 270, 330, 1.5], [-260, 280, 260, 1.2]];
      cl.forEach(([x, y, z, sc], i) => { const c = cloud(i * 13, sc); c.position.set(x, y, z); this.clouds.add(c); });
      G.add(this.clouds);
      // barranco de terra na beira do rio
      G.add(mesh(box(3200, 0.6, 2), toon("#b8865a"), V(0, -0.2, 10.5), { cast: false }));
      // rua de terra
      G.add(mesh(new THREE.PlaneGeometry(8, 90).rotateX(-Math.PI / 2), toon("#d2b48a"), V(0, 0.01, -30), { cast: false }));
      // cais
      G.add(mesh(box(4, 0.3, 14), toon("#8a6a4a"), V(6, 0.15, 16)));
      for (const z of [10, 14, 18, 22]) for (const x of [4.2, 7.8]) G.add(mesh(new THREE.CylinderGeometry(0.15, 0.15, 2.5, 8), toon("#6a4a2a"), V(x, -0.6, z)));
      // casas dos dois lados da rua (brotam em sequência na cena "street")
      const walls = ["#f4efe2", "#e8eef2", "#f6e8c8", "#eef4e6", "#f4e2dc", "#f4efe2"];
      const roofs = ["#a0423a", "#3a5a7a", "#4a7a4a", "#a0423a", "#7a4a6a", "#3a5a7a"];
      for (let i = 0; i < 6; i++) for (const side of [-1, 1]) {
        if (side < 0 && i === 2) continue; // lugar do refeitório
        const h = house(walls[(i + (side > 0 ? 2 : 0)) % 6], roofs[(i + (side > 0 ? 3 : 0)) % 6]);
        h.position.set(side * 9, 0, -6 - i * 10); h.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
        G.add(h); this.houses.push({ g: h, t: "casa", d: i * 0.06 + (side > 0 ? 0.03 : 0) });
      }
      // caixa d'água no fim da rua
      this.tower = waterTower(); this.tower.position.set(-8, 0, -72); G.add(this.tower);
      // hospital: comprido, branco, cruz vermelha
      const hos = new THREE.Group();
      hos.add(mesh(box(14, 4, 7), toon("#fbf8f0"), V(0, 2, 0)));
      hos.add(mesh(box(14.6, 0.35, 7.6), toon("#5a7a9a"), V(0, 4.15, 0)));
      for (let k = -2; k <= 2; k++) hos.add(mesh(box(1.2, 1.2, 0.06), toon("#3a4a5c"), V(k * 2.6, 2.3, 3.52), { cast: false }));
      hos.add(mesh(box(0.5, 1.8, 0.1), toon("#d8343c"), V(0, 5.4, 0), { noink: true }));
      hos.add(mesh(box(1.8, 0.5, 0.1), toon("#d8343c"), V(0, 5.4, 0), { noink: true }));
      hos.add(mesh(box(2.2, 2.2, 0.06), toon("#fbf8f0"), V(0, 5.4, -0.08)));
      hos.position.set(0, 0, -64); G.add(hos); this.hospital = hos;
      // piscina
      const pool = new THREE.Group();
      pool.add(mesh(box(10, 0.3, 6), toon("#f4f2ee"), V(0, 0.15, 0)));
      pool.add(mesh(box(9, 0.05, 5), new THREE.MeshToonMaterial({ color: "#5ac8e0", gradientMap: GRADM }), V(0, 0.31, 0), { cast: false }));
      for (const x of [-3, 0, 3]) pool.add(mesh(box(0.08, 0.06, 5), toon("#ffffff"), V(x, 0.33, 0), { cast: false, noink: true }));
      pool.position.set(16, 0, 2); G.add(pool); this.pool = pool;
      // bandeira de golfe num gramado mais claro
      const flag = new THREE.Group();
      flag.add(mesh(new THREE.CylinderGeometry(4, 4, 0.04, 30), toon("#8fd060"), V(0, 0.02, 0), { cast: false }));
      flag.add(mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.6, 6), toon("#f4f4f2"), V(0, 1.3, 0)));
      const fl = mesh(new THREE.PlaneGeometry(0.9, 0.55), new THREE.MeshToonMaterial({ color: "#e0343c", gradientMap: GRADM, side: THREE.DoubleSide }), V(0.45, 2.3, 0)); fl.name = "cloth"; flag.add(fl);
      flag.position.set(-20, 0, 2); G.add(flag); this.flag = flag;
      // refeitório: galpão aberto na frente, com mesas e o balcão da comida
      const cafe = new THREE.Group();
      cafe.add(mesh(box(12, 0.25, 8), toon("#cdbfa8"), V(0, 0.12, 0)));
      cafe.add(mesh(box(12, 4, 0.3), toon("#f2d9a8"), V(0, 2, -4)));
      for (let k = 0; k < 3; k++) cafe.add(mesh(box(1.6, 1.0, 0.06), toon(["#2f9a8f", "#e0663b", "#3f6fb5"][k]), V(-3 + k * 3, 2.6, -3.82), { cast: false }));
      for (const x of [-6, 6]) cafe.add(mesh(box(0.3, 4, 8), toon("#f4efe2"), V(x, 2, 0)));
      const rf = mesh(new THREE.CylinderGeometry(7.6, 7.6, 9, 3, 1), toon("#a0423a"), V(0, 4.0 + 0.5 * 7.6 * 0.3, 0)); rf.rotation.x = -Math.PI / 2; rf.scale.set(1, 1, 0.3); cafe.add(rf);
      for (const x of [-5.6, 0, 5.6]) cafe.add(mesh(new THREE.CylinderGeometry(0.12, 0.12, 4, 8), toon("#fbf8f0"), V(x, 2, 3.9)));
      // tábuas da fachada (caem na revolta)
      for (let k = 0; k < 4; k++) { const b = mesh(box(3, 0.6, 0.15), toon(["#e0663b", "#f2c14e", "#2f9a8f", "#e0663b"][k]), V(-4.5 + k * 3, 3.6, 4.0)); cafe.add(b); this.cafeBoards.push(b); }
      // balcão e mesas
      cafe.add(mesh(box(6, 1.0, 0.9), toon("#fbf8f0"), V(0, 0.5, -2.6)));
      cafe.add(mesh(box(6.04, 0.15, 0.94), toon("#e0663b"), V(0, 0.95, -2.6)));
      for (const x of [-3.5, 3.5]) { cafe.add(mesh(box(2.6, 0.08, 1.2), toon("#b07a3c"), V(x, 0.8, 1.2))); for (const sx of [-1.1, 1.1]) cafe.add(mesh(box(0.1, 0.8, 0.1), toon("#6a4a2a"), V(x + sx, 0.4, 1.2))); }
      cafe.position.set(-9, 0, -26); cafe.rotation.y = Math.PI / 2; G.add(cafe);
      // comida no balcão: hambúrguer, tigela de aveia, garrafa
      const burger = new THREE.Group();
      burger.add(mesh(new THREE.SphereGeometry(0.32, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), toon("#d99a4a"), V(0, 0.18, 0)));
      burger.add(mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.1, 18), toon("#6a3a24"), V(0, 0.12, 0)));
      burger.add(mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.03, 18), toon("#5ab04a"), V(0, 0.18, 0)));
      burger.add(mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.08, 18), toon("#d99a4a"), V(0, 0.04, 0)));
      burger.position.set(-0.8, 1.03, -2.6); cafe.add(burger); this.burger = burger;
      const oat = new THREE.Group();
      oat.add(mesh(new THREE.SphereGeometry(0.3, 16, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), toon("#4a7ab0"), V(0, 0.3, 0)));
      oat.add(mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.03, 18), toon("#e6d8b0"), V(0, 0.27, 0)));
      oat.position.set(0.3, 0.73, -2.6); cafe.add(oat); this.oat = oat;
      const bottle = new THREE.Group();
      bottle.add(mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.5, 14), new THREE.MeshToonMaterial({ color: "#3a8a4a", gradientMap: GRADM }), V(0, 0.25, 0)));
      bottle.add(mesh(new THREE.CylinderGeometry(0.05, 0.11, 0.25, 12), toon("#3a8a4a"), V(0, 0.62, 0)));
      bottle.add(mesh(new THREE.PlaneGeometry(0.22, 0.18), toon("#f4efe2"), V(0, 0.25, 0.135), { cast: false }));
      bottle.position.set(1.4, 1.03, -2.6); cafe.add(bottle); this.bottle = bottle;
      const ban = new THREE.Group();
      ban.add(mesh(new THREE.TorusGeometry(0.55, 0.07, 10, 32), toon("#e0242c"), V(0, 0, 0), { noink: true }));
      const bar = mesh(box(1.05, 0.13, 0.05), toon("#e0242c"), V(0, 0, 0), { noink: true }); bar.rotation.z = -Math.PI / 4; ban.add(bar);
      ban.position.set(1.4, 1.42, -2.3); cafe.add(ban); this.ban = ban;
      // pratos (voam na revolta) e bandejas
      for (let i = 0; i < 14; i++) { const p = mesh(new THREE.CylinderGeometry(0.22, 0.16, 0.04, 16), toon("#fbf8f0"), V(0, -10, 0)); G.add(p); this.plates.push(p); }
      // barco a vapor (traz as casas) e o bote dos gerentes
      const ship = new THREE.Group();
      const hull = mesh(box(4.4, 1.6, 14), toon("#f4f2ee"), V(0, 0.6, 0)); ship.add(hull);
      ship.add(mesh(box(4.5, 0.35, 14.1), toon("#c8323f"), V(0, 0.0, 0)));
      ship.add(mesh(box(3.2, 1.8, 5), toon("#f4efe2"), V(0, 2.3, -2.5)));
      ship.add(mesh(box(3.5, 0.2, 5.4), toon("#3a404c"), V(0, 3.25, -2.5)));
      const chim = mesh(new THREE.CylinderGeometry(0.4, 0.45, 3, 14), toon("#2a2730"), V(0, 4.6, -2.0)); ship.add(chim);
      ship.add(mesh(new THREE.CylinderGeometry(0.47, 0.47, 0.4, 14), toon("#c8323f"), V(0, 5.6, -2.0)));
      for (let k = 0; k < 6; k++) ship.add(mesh(box(1.4, 1.2, 1.4), toon(["#c9a24a", "#b07a3c", "#d9b86a"][k % 3]), V((k % 2 ? 0.8 : -0.8), 2.0 + (k > 3 ? 1.2 : 0), 2.0 + Math.floor(k / 2) % 2 * 1.6)));
      for (let k = 0; k < 4; k++) { const puff = mesh(new THREE.SphereGeometry(0.6 + k * 0.25, 12, 9), toon("#eceae6"), V(0, 6.4 + k * 1.1, -2.0 - k * 0.9), { cast: false }); puff.name = "puff" + k; ship.add(puff); }
      G.add(ship); this.ship = ship; ship.userData.dyn = true;
      const row = new THREE.Group();
      row.add(mesh(box(1.6, 0.5, 4), toon("#8a5a34"), V(0, 0.15, 0)));
      row.add(mesh(box(1.3, 0.1, 3.6), toon("#5a3b24"), V(0, 0.38, 0)));
      G.add(row); this.rowboat = row; row.userData.dyn = true;
      // bolinha de golfe
      this.ball = mesh(new THREE.SphereGeometry(0.07, 10, 8), toon("#ffffff"), V(0, -10, 0)); G.add(this.ball);
      // mata em volta
      forestBelt(G, 0, -40, 48, 120, 170, 11, (x, z) => z < 4 && !(x > 10 && x < 62 && z > -36));
      for (let i = 0; i < 26; i++) { const tr = i % 3 ? jungleTree(200 + i, 1.2) : palm(300 + i, 1.2); tr.position.set(-70 + i * 5.6 + hash(i) * 2, 0, -95 - hash(i + 4) * 20); G.add(tr); }
      // margem de lá do rio
      forestBelt(G, 0, 330, 0, 140, 90, 77, (x, z) => z > 215);

      // dinheiro (1945) e chave
      for (let i = 0; i < 40; i++) { const b = moneyBag(1.0); G.add(b); this.bags.push(b); }
      this.tinyBag = moneyBag(0.28); G.add(this.tinyBag);
      this.bigBag = moneyBag(1.0);
      const key = new THREE.Group();
      key.add(mesh(new THREE.TorusGeometry(0.25, 0.07, 8, 20), toon("#e8b83a"), V(0, 0.35, 0)));
      key.add(mesh(box(0.08, 0.8, 0.08), toon("#e8b83a"), V(0, -0.1, 0)));
      key.add(mesh(box(0.22, 0.08, 0.08), toon("#e8b83a"), V(0.1, -0.42, 0)));
      key.add(mesh(box(0.16, 0.08, 0.08), toon("#e8b83a"), V(0.08, -0.28, 0)));
      this.key = key;
    }

    // ============ PLANTAÇÃO (PL): seringueiras em fileiras de linha de montagem ============
    {
      const G = P.plant;
      G.add(mesh(new THREE.PlaneGeometry(500, 500).rotateX(-Math.PI / 2), toonTex(grassTex("#7ab24a")), V(PL, 0, -100), { cast: false }));
      for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) {
        const tr = rubberTree(r * 9 + c, 0.95);
        tr.x = PL - 16 + c * 4; tr.z = -6 - r * 4;
        tr.g.position.set(tr.x, 0, tr.z); G.add(tr.g); this.rows.push(tr);
      }
      forestBelt(G, PL, -22, 40, 110, 120, 501, (x, z) => z < 2 || Math.abs(x - PL) > 34);
      // a seringueira da tigelinha (abre o vídeo)
      this.cupTree = rubberTree(999, 1.1, true); this.cupTree.g.position.set(PL + 14, 0, 8); G.add(this.cupTree.g);
      // látex: filete branco escorrendo do corte até a tigelinha, a gota final e o fundinho da tigela
      const milk = new THREE.MeshToonMaterial({ color: "#fbf7ea", gradientMap: GRADM });
      this.latex = mesh(new THREE.CylinderGeometry(1, 1, 1, 10), milk, V(0, -10, 0), { cast: false }); this.latex.scale.z = 0.6; G.add(this.latex);
      this.drop = mesh(new THREE.SphereGeometry(1, 14, 10), milk, V(0, -10, 0), { cast: false }); G.add(this.drop);
      this.cupMilk = mesh(new THREE.CircleGeometry(1, 20).rotateX(-Math.PI / 2), milk, V(PL + 14, 0.925, 8 + 0.473), { cast: false, noink: true }); G.add(this.cupMilk);
      this.dripRing = mesh(new THREE.RingGeometry(0.6, 1, 20).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, depthWrite: false }), V(PL + 14, 0.93, 8 + 0.473), { cast: false, noink: true }); G.add(this.dripRing);
      for (let i = 0; i < 40; i++) { const l = mesh(new THREE.PlaneGeometry(0.22, 0.14), new THREE.MeshToonMaterial({ color: "#b8862a", gradientMap: GRADM, side: THREE.DoubleSide }), V(0, -10, 0), { cast: false }); G.add(l); this.leaves.push(l); }
      // sol do meio-dia (disco que brilha) — cena "noon"
      this.noonSun = mesh(new THREE.SphereGeometry(5, 24, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 2.6, 1.2), toneMapped: true, fog: false }), V(PL + 4, 26, -60), { cast: false, noink: true });
      G.add(this.noonSun);
    }
    // ============ MATA NATIVA (NAT): seringueiras sozinhas, uma aqui, outra lá longe ============
    {
      const G = P.nat;
      G.add(mesh(new THREE.PlaneGeometry(400, 400).rotateX(-Math.PI / 2), toonTex(grassTex("#5a9a3a")), V(NAT, 0, NATZ), { cast: false }));
      for (let i = 0; i < 160; i++) {
        const x = NAT - 60 + hash(i * 3) * 120, z = NATZ - 70 + hash(i * 7) * 100;
        if (Math.abs(x - NAT) < 3 && Math.abs(z - NATZ) < 8) continue;
        if (Math.abs(x - (NAT + 18)) < 4 && Math.abs(z - (NATZ - 26)) < 4) continue;
        const tr = i % 4 === 0 ? palm(700 + i, 1 + hash(i) * 0.3) : jungleTree(700 + i, 0.9 + hash(i + 1) * 0.5);
        tr.position.set(x, 0, z); G.add(tr);
      }
      for (const [x, z] of [[NAT, NATZ - 4], [NAT + 18, NATZ - 26]]) { const r = rubberTree(1200 + x, 1.25, true); r.g.position.set(x, 0, z); G.add(r.g); this.natTrees.push(r); }
    }

    // ============ DETROIT (DT): fábrica de tijolo, Modelos T, pneus, mapa, escritório ============
    {
      const G = P.dt;
      const brick = canvasTex(256, 256, (g) => {
        g.fillStyle = "#a8523a"; g.fillRect(0, 0, 256, 256); g.strokeStyle = "rgba(60,30,20,.45)"; g.lineWidth = 3;
        for (let y = 0; y < 256; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); for (let x = (y / 32) % 2 ? 0 : 32; x < 256; x += 64) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 32); g.stroke(); } }
      }, [8, 3]);
      G.add(mesh(new THREE.PlaneGeometry(400, 400).rotateX(-Math.PI / 2), toon("#9a9690"), V(DT, 0, -100), { cast: false }));
      const fac = mesh(box(70, 14, 10), toonTex(brick), V(DT, 7, -24)); G.add(fac);
      for (let k = -3; k <= 3; k++) G.add(mesh(box(5, 3, 0.1), toon("#3a4a5c"), V(DT + k * 9, 9, -18.95), { cast: false }));
      for (const x of [-22, -10, 8, 20]) { G.add(mesh(new THREE.CylinderGeometry(1.1, 1.4, 16, 14), toon("#8a4030"), V(DT + x, 22, -26))); }
      // fileira de Modelos T
      for (let i = 0; i < 7; i++) { const c = modelT(); c.position.set(DT - 12 + i * 3.4, 0, -10); c.rotation.y = 0.15; G.add(c); }
      // pilha de pneus
      for (let i = 0; i < 6; i++) { const tr = tire(); tr.rotation.x = Math.PI / 2; tr.position.set(DT + 3.5, 0.16 + i * 0.32, -4.6); G.add(tr); }
      // mesa com mapa (baixa: o Ford alcança o Pará com o carimbo na mão; ver MAPK)
      const tcx = MAPK.mx, tcz = MAPK.mz + 0.05, tt = MAPK.top;
      G.add(mesh(box(1.5, 0.08, 1.5), toon("#7a4a2a"), V(tcx, tt - 0.04, tcz)));
      for (const [x, z] of [[-0.66, -0.66], [0.66, -0.66], [-0.66, 0.66], [0.66, 0.66]]) G.add(mesh(box(0.09, tt - 0.08, 0.09), toon("#5a3420"), V(tcx + x, (tt - 0.08) / 2, tcz + z)));
      G.add(mesh(new THREE.PlaneGeometry(MAPK.size, MAPK.size).rotateX(-Math.PI / 2), toonTex(mapTex), V(MAPK.mx, tt + 0.004, MAPK.mz), { cast: false }));
      // terra comprada (cresce do ponto do carimbo), marca do carimbo, países pra comparar
      this.mapArea = mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: blobTex("rgba(225,20,40,0.85)", 7), transparent: true, depthWrite: false, toneMapped: false }), V(MAPK.cp.x, tt + 0.008, MAPK.cp.z), { cast: false, noink: true });
      G.add(this.mapArea);
      this.stampMark = mesh(new THREE.PlaneGeometry(0.2, 0.2).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: stampTex, transparent: true, depthWrite: false, toneMapped: false }), V(MAPK.cp.x, tt + 0.011, MAPK.cp.z), { cast: false, noink: true });
      G.add(this.stampMark);
      const ctry: [string, string[], number, number, number][] = [["LUXEMBURGO", ["#e0343c", "#fbf8f0", "#3fa8e0"], -0.36, 0.3, 0.12], ["SINGAPURA", ["#e0343c", "#fbf8f0"], -0.22, 0.56, 0.065]];
      ctry.forEach(([name, cols, dx, dz, r], i) => {
        const g = new THREE.Group();
        g.add(mesh(new THREE.PlaneGeometry(r * 2, r * 2).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: blobTex("rgba(60,90,200,0.7)", 30 + i), transparent: true, depthWrite: false, toneMapped: false }), V(0, 0.01, 0), { cast: false, noink: true }));
        g.add(mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.26, 6), toon("#3a3a40"), V(0, 0.13, 0)));
        const card = mesh(new THREE.PlaneGeometry(0.36, 0.1125), unlit(labelTex(name, cols)), V(0.16, 0.28, 0), { cast: false, noink: true }); g.add(card);
        g.position.set(MAPK.cp.x + dx, tt, MAPK.cp.z + dz); G.add(g); this.countries.push(g);
      });
      this.dust = mesh(new THREE.RingGeometry(0.1, 0.16, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#fff6e0", transparent: true, depthWrite: false }), V(MAPK.cp.x, tt + 0.02, MAPK.cp.z), { cast: false, noink: true });
      G.add(this.dust);
      const stamp = new THREE.Group();
      stamp.add(mesh(box(0.2, 0.06, 0.2), toon("#c8323f"), V(0, 0.03, 0)));
      stamp.add(mesh(box(0.2, 0.012, 0.2), toon("#3a1a1a"), V(0, 0.003, 0), { cast: false }));
      stamp.add(mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.14, 12), toon("#6a3a24"), V(0, 0.13, 0)));
      stamp.add(mesh(new THREE.SphereGeometry(0.065, 14, 10), toon("#6a3a24"), V(0, 0.24, 0)));
      G.add(stamp); this.stamp = stamp;
      this.tag = priceTag(); G.add(this.tag);
      // máquina da borracha sintética: caixa com esteira, tubos e balão de química
      G.add(mesh(box(4, 3, 3), toon("#5a7a9a"), V(DT + 20, 1.5, 4)));
      G.add(mesh(new THREE.CylinderGeometry(0.6, 0.6, 3, 16), toon("#c9ccd2"), V(DT + 18.5, 4.2, 4)));
      G.add(mesh(new THREE.SphereGeometry(0.9, 16, 12), toon("#f2c14e"), V(DT + 21, 3.9, 4)));
      G.add(mesh(box(10, 0.4, 1.6), toon("#2a2730"), V(DT + 13.5, 0.9, 4.5)));
      for (let i = 0; i < 12; i++) { const tr = tire(); tr.position.set(DT, -10, 0); G.add(tr); this.tires.push(tr); }
      this.flask = mesh(new THREE.SphereGeometry(0.2, 12, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.6, 2.2, 0.8), toneMapped: true }), V(0, 0, 0), { cast: false, noink: true });
      G.add(this.flask);
      // escritório de 1950-ish na sala ao lado (final): mesa, cadeira, cartão-postal
      G.add(mesh(box(14, 6, 0.3), toon("#e6dcc4"), V(DT + 40, 3, -4)));
      G.add(mesh(box(2.4, 1.6, 0.1), toon("#6a4a2a"), V(DT + 37, 3.6, -3.8)));
      G.add(mesh(box(2.2, 1.4, 0.05), toon("#8fb4cf"), V(DT + 37, 3.6, -3.72), { cast: false }));
      G.add(mesh(box(3.0, 0.12, 1.4), toon("#6a3a24"), V(DT + 40, 1.0, 0)));
      for (const x of [-1.3, 1.3]) G.add(mesh(box(0.15, 1.0, 1.2), toon("#5a3420"), V(DT + 40 + x, 0.5, 0)));
      const pc = canvasTex(400, 260, (g) => {
        const gr = g.createLinearGradient(0, 0, 0, 260); gr.addColorStop(0, "#5a9ad8"); gr.addColorStop(1, "#cfe2f2"); g.fillStyle = gr; g.fillRect(0, 0, 400, 260);
        g.fillStyle = "#3f8f45"; g.fillRect(0, 170, 400, 90);
        g.fillStyle = "#4a90a8"; g.fillRect(0, 220, 400, 40);
        g.fillStyle = "#b9c1c4"; g.fillRect(240, 40, 70, 50); g.beginPath(); g.moveTo(234, 42); g.lineTo(275, 18); g.lineTo(316, 42); g.fill();
        g.strokeStyle = "#5a6066"; g.lineWidth = 6; g.beginPath(); g.moveTo(250, 90); g.lineTo(244, 175); g.moveTo(300, 90); g.lineTo(306, 175); g.stroke();
        for (const x of [40, 120, 330]) { g.fillStyle = "#f4efe2"; g.fillRect(x, 140, 56, 40); g.fillStyle = "#a0423a"; g.beginPath(); g.moveTo(x - 6, 142); g.lineTo(x + 28, 118); g.lineTo(x + 62, 142); g.fill(); }
        g.strokeStyle = "#fbf8f0"; g.lineWidth = 14; g.strokeRect(0, 0, 400, 260);
      });
      this.postcard = mesh(new THREE.PlaneGeometry(0.6, 0.39), unlit(pc), V(0, 0, 0), { cast: false, noink: true }); G.add(this.postcard);
    }

    // ============ SALA DE AULA (CL) ============
    {
      const G = P.cl;
      G.add(mesh(new THREE.PlaneGeometry(40, 40).rotateX(-Math.PI / 2), toon("#c9a06a"), V(CL, 0, 0), { cast: false }));
      G.add(mesh(box(20, 7, 0.3), toon("#f2e6c8"), V(CL, 3.5, -6)));
      G.add(mesh(box(6, 2.6, 0.1), toon("#2f4a3a"), V(CL, 3.4, -5.8)));
      for (const x of [-10, 10]) G.add(mesh(box(0.3, 7, 20), toon("#ecdcb8"), V(CL + x, 3.5, 2)));
      for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) {
        const x = CL - 1.6 + c * 1.6, z = -3.0 + r * 1.7;
        G.add(mesh(box(1.1, 0.08, 0.6), toon("#b07a3c"), V(x, 0.62, z + 0.4)));
        for (const sx of [-0.48, 0.48]) G.add(mesh(box(0.08, 0.62, 0.5), toon("#5a3420"), V(x + sx, 0.31, z + 0.4)));
        const k = mk({ ...KIDS[r * 3 + c], scale: 0.7 }); k.root.position.set(x, 0, z - 0.25); G.add(k.root); this.kids.push(k);
      }
      for (let i = 0; i < 30; i++) { const d = mesh(new THREE.SphereGeometry(0.05, 6, 5), new THREE.MeshBasicMaterial({ color: "#d8f0ff", transparent: true, opacity: 0.85 }), V(0, -10, 0), { cast: false, noink: true }); G.add(d); this.sneeze.push(d); }
    }

    // ============ CIDADE NOVA RIO ABAIXO (BT) ============
    {
      const G = P.bt;
      G.add(mesh(new THREE.PlaneGeometry(400, 300).rotateX(-Math.PI / 2), toonTex(grassTex("#7ab24a")), V(BT, 0, -140), { cast: false }));
      G.add(mesh(box(400, 0.6, 2), toon("#b8865a"), V(BT, -0.2, 10.5), { cast: false }));
      G.add(mesh(new THREE.PlaneGeometry(600, 300).rotateX(-Math.PI / 2), riverMat, V(BT, -0.15, 160), { cast: false }));
      for (let r = 0; r < 6; r++) for (let c = 0; c < 10; c++) { const s = rubberTree(2000 + r * 10 + c, 0.55).g; s.position.set(BT - 18 + c * 4, 0, -4 - r * 4); G.add(s); this.btTrees.push(s); }
      this.btTower = waterTower("#d0d6d8"); this.btTower.position.set(BT + 22, 0, -30); G.add(this.btTower);
      for (let i = 0; i < 4; i++) { const h = house("#f4efe2", ["#a0423a", "#3a5a7a"][i % 2]); h.position.set(BT - 24 + i * 8, 0, -32); G.add(h); }
      forestBelt(G, BT, -30, 45, 110, 110, 901, (x, z) => z < 4);
    }

    // ============ ELENCO ============
        const self = this;
    // todo boneco criado daqui pra baixo entra na lista (pra trava da câmera)
    this.ford = mk(LOOK.ford); P.dt.add(this.ford.root);
    this.brit = mk(LOOK.brit); P.dt.add(this.brit.root);
    this.chem = mk(LOOK.chem); P.dt.add(this.chem.root);
    for (const k of ["ser0", "ser1", "ser2"]) { const c = mk(LOOK[k]); this.ser.push(c); P.town.add(c.root); }
    for (const k of ["ser0", "ser1", "ser2"]) { const c = mk(LOOK[k]); this.serP.push(c); P.plant.add(c.root); }
    this.mgr = mk(LOOK.mgr); P.town.add(this.mgr.root);
    this.mgr2 = mk(LOOK.mgr2); P.town.add(this.mgr2.root);
    this.cook = mk(LOOK.cook); P.town.add(this.cook.root);
    this.ford2 = mk(LOOK.ford2); P.town.add(this.ford2.root);
    this.off = mk(LOOK.off); P.town.add(this.off.root);
    this.ford2.hold.add(this.key);
    WORKERS.forEach((l) => { const c = mk(l); this.workers.push(c); P.town.add(c.root); });
    WORKERS.slice(0, 5).forEach((l) => { const c = mk(l); this.fieldW.push(c); P.plant.add(c.root); });
    for (let i = 0; i < 7; i++) { const tr = mesh(box(0.42, 0.04, 0.3), toon("#a8adb4"), V(0, 0, 0)); this.trays.push(tr); this.workers[i].hold.add(tr); tr.position.set(0, -0.02, 0.18); }
    // figurantes andando no fundo de cada lugar
    const W = (place: Place, l: Look, a: THREE.Vector3, b: THREE.Vector3, sp: number, ph: number) => { const c = mk(l); this.places[place].add(c.root); this.walkers.push({ c, place, a, b, sp, ph }); };
    WORKERS.forEach((l, i) => W("town", l, V(-70 + i * 1.5, 0, 8.6 - (i % 2) * 0.8), V(-34 + i * 1.5, 0, 8.6 - (i % 2) * 0.8), 1.2, i * 7.1));
    WORKERS.slice(0, 4).forEach((l, i) => W("town", { ...l, shirt: ["#e0663b", "#2f8a8a", "#f2c14e", "#7a4ab0"][i] }, V(-2.5 + i * 1.6, 0, -38), V(-2.5 + i * 1.6, 0, -58), 1.0 + i * 0.15, i * 5.3));
    WORKERS.slice(1, 6).forEach((l, i) => W("plant", l, V(PL - 19.5 + (i % 2) * 39, 0, -3 - i * 1.5), V(PL - 19.5 + (i % 2) * 39, 0, -38), 0.9 + i * 0.12, i * 6.7));
    WORKERS.slice(0, 5).forEach((l, i) => W("dt", { ...l, shirt: ["#3a4a6a", "#5a6a7a", "#4a5a4a", "#6a5a4a", "#3a5a7a"][i], hat: "cap", hatCol: "#2a2a30" }, V(DT - 30, 0, -16.5 + (i % 2) * 0.9), V(DT + 30, 0, -16.5 + (i % 2) * 0.9), 1.2 + i * 0.1, i * 11.3));
    WORKERS.slice(2, 6).forEach((l, i) => W("bt", l, V(BT - 22, 0, -25 - i), V(BT + 14, 0, -25 - i), 1.0 + i * 0.1, i * 4.4));
    void self;
    for (let i = 0; i < 5; i++) {
      const h = new THREE.Group();
      h.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.4, 6), toon("#8a5a34"), V(0, -0.5, 0)));
      h.add(mesh(box(0.3, 0.05, 0.2), toon("#5a6066"), V(0, -1.2, 0.1)));
      this.fieldW[i].hold.add(h);
    }
    this.buildLife(mk);
  }


  // ================================================================ VIDA (figurantes com tarefa, bichos, vento, capim)
  extras: Ex[] = [];
  props: { o: THREE.Object3D; place: Place; shots: string[] }[] = [];
  shoulderLogs: { m: THREE.Mesh; a: number; b: number }[] = [];
  sawBlade: THREE.Mesh; chips: THREE.Mesh[] = []; yardTruck: THREE.Group; dogs: { g: THREE.Group; place: Place; shots: string[]; cx: number; cz: number; r: number; sp: number }[] = [];
  birds: THREE.Group[] = []; sway: { g: THREE.Object3D; ph: number; place: Place }[] = []; ball2: THREE.Mesh; puttBall: THREE.Mesh; canoeG: THREE.Group; splash: THREE.Mesh[] = [];
  dtSmoke: THREE.Mesh[] = []; synthSteam: THREE.Mesh[] = []; rollTire: THREE.Mesh; laundryG: THREE.Group; paper: THREE.Mesh;
  /** caixas sólidas por lugar (pra checar colisão e pra não plantar capim dentro das coisas) */
  solids: Record<Place, THREE.Box3[]> = { town: [], plant: [], nat: [], dt: [], cl: [], bt: [] };

  buildLife(mk: (l: Look) => Char) {
    const P = this.places;
    const ex = (place: Place, shots: string[], l: Look, act: Act, pos: THREE.Vector3, ry: number, more: Partial<Ex> = {}) => {
      const c = mk(l); P[place].add(c.root);
      const e: Ex = { c, place, shots, act, pos, ry, ph: this.extras.length * 1.37, ...more };
      this.extras.push(e); return this.extras.length - 1;
    };
    const prop = (place: Place, shots: string[], o: THREE.Object3D) => { P[place].add(o); this.props.push({ o, place, shots }); return o; };
    const W = WORKERS;
    // ---------- serraria (fim do voo do céu; também aparece no fundo da piscina)
    const YARD = ["aerial", "street"];
    const P1 = [V(23, 0, -2.4), V(32.2, 0, -2.4), V(33.8, 0, -3.72)];
    const pair = (t0: number, d0: number, la: Look, lb: Look) => {
      const a = ex("town", YARD, la, "shoulder", V(0, 0, 0), 0, { path: { pts: P1, t0, sp: 1.0, d0: d0 + 2.6, loop: 13 } });
      const b = ex("town", YARD, lb, "shoulder", V(0, 0, 0), 0, { path: { pts: P1, t0, sp: 1.0, d0, loop: 13 } });
      this.extras[a].mate = b; this.extras[b].mate = a;
      const m = mesh(new THREE.CylinderGeometry(0.17, 0.17, 1, 10), toon("#8a5a34"), V(0, -10, 0)); P.town.add(m); this.shoulderLogs.push({ m, a, b });
    };
    pair(0, 1.9, W[2], W[3]); pair(3.5, 0, W[5], W[1]);
    ex("town", YARD, W[4], "walk", V(0, 0, 0), 0, { path: { pts: [V(33.8, 0, -3.72), V(33.2, 0, -0.8), V(23, 0, -0.8)], t0: 2.4, sp: 1.15, loop: 13 } });
    const sh = prop("town", YARD, sawhorse()); sh.position.set(38.2, 0, -0.9);
    ex("town", YARD, W[0], "saw", V(38.2, 0, -1.95), 0);
    ex("town", YARD, { ...W[6], shirt: "#c8553a" }, "saw", V(38.2, 0, 0.15), Math.PI, { ph: Math.PI });
    this.sawBlade = mesh(box(0.03, 0.12, 1.5), toon("#c9ccd2"), V(0, -10, 0)); P.town.add(this.sawBlade);
    const blk = prop("town", YARD, stump(77)); blk.position.set(29.5, 0, 1.7);
    ex("town", YARD, { ...W[1], shirt: "#e0663b" }, "chop", V(28.45, 0, 1.7), Math.PI / 2, { tool: tool("axe") });
    for (let i = 0; i < 6; i++) { const ch = mesh(box(0.1, 0.05, 0.06), toon("#e0b878"), V(0, -10, 0), { cast: false }); P.town.add(ch); this.chips.push(ch); }
    ex("town", YARD, LOOK.mgr2, "point", V(31.4, 0, 0.9), -2.4);
    ex("town", YARD, W[6], "hammer", V(24.5, 0, -4.3), Math.PI, { tool: tool("hammer") });
    this.yardTruck = prop("town", YARD, truck()) as THREE.Group; this.yardTruck.userData.dyn = true;
    ex("town", YARD, { ...W[0], hat: "cap", hatCol: "#3a4a3a" }, "drive", V(0, 0, 0), Math.PI / 2);
    // ---------- rua (as casas brotam na cena "street"; depois a cidade fica viva)
    const ST = ["street", "key", "money", "tiny", "laugh", "aerial"];
    ex("town", ST, { shirt: "#e27aa0", skin: "#ffe0bf", hat: "bun", hair: "#5a3b2a", skirt: true }, "sweep", V(-5.6, 0.25, -16), Math.PI / 2, { appear: "casa", tool: tool("broom") });
    ex("town", ST, { shirt: "#e6dcc4", skin: "#f1c7a0", hat: "hair", hair: "#8a5a3a", collar: true, tie: "#2f5fa8" }, "read", V(5.5, 0.25, -26), -Math.PI / 2, { appear: "casa" });
    this.paper = mesh(new THREE.PlaneGeometry(0.42, 0.3), new THREE.MeshToonMaterial({ color: "#f4f0e2", gradientMap: GRADM, side: THREE.DoubleSide }), V(0, -10, 0)); P.town.add(this.paper);
    ex("town", ST, { shirt: "#3f6fb5", skin: "#e9b98e", hat: "panama", hatCol: "#f6f2e6", hair: "#3a2418" }, "chat", V(5.3, 0.25, -35.3), Math.PI * 0.85, { appear: "casa" });
    ex("town", ST, { shirt: "#f3d35a", skin: "#ffe0bf", hat: "bun", hair: "#c9893a", skirt: true }, "listen", V(5.55, 0.25, -36.7), 0.1, { appear: "casa" });
    ex("town", ST, { ...KIDS[0], scale: 0.62 }, "kick", V(-2.6, 0, -29), -Math.PI / 2 + 0.3, { appear: "casa" });
    ex("town", ST, { ...KIDS[3], scale: 0.62 }, "kick", V(2.0, 0, -31), Math.PI / 2 + 0.3, { appear: "casa", ph: Math.PI });
    this.ball2 = mesh(new THREE.SphereGeometry(0.13, 14, 10), toon("#e0343c"), V(0, -10, 0)); P.town.add(this.ball2);
    const dg = dog(); P.town.add(dg); this.dogs.push({ g: dg, place: "town", shots: ST, cx: -0.3, cz: -30, r: 2.2, sp: 1.6 });
    this.laundryG = prop("town", ST, laundry()) as THREE.Group; this.laundryG.position.set(10.6, 0, -11);
    ex("town", ST, { shirt: "#7ac25a", skin: "#a8714a", hat: "bun", hair: "#1d1612", skirt: true }, "wave", V(10.2, 0, -10.3), Math.PI, { appear: "casa", face: "smile" });
    ex("town", ST, { ...W[2], shirt: "#2f8a8a" }, "hammer", V(5.2, 0.25, -4.6), Math.PI / 2, { appear: "casa", tool: tool("hammer") });
    ex("town", ST, { shirt: "#c8553a", skin: "#c99067", hat: "bun", hair: "#1d1612", skirt: true }, "wave", V(-5.4, 0.25, -46), Math.PI / 2, { appear: "casa" });
    const car = prop("town", ST, modelT("#2a3a5a")); car.position.set(3.85, 0, -20.5);
    // ---------- piscina e golfe (brotam junto)
    const PO = ["street"];
    ex("town", PO, { ...KIDS[6], scale: 0.7 }, "swim", V(14, 0, 1.5), 0.5, { appear: "piscina" });
    ex("town", PO, { ...KIDS[9], scale: 0.7 }, "swim", V(17.6, 0, 3.3), -2.0, { appear: "piscina", ph: 2 });
    ex("town", PO, { shirt: "#e2453c", skin: "#ffe0bf", hat: "hair", hair: "#c9893a" }, "swim", V(19.3, 0, 0.5), 2.6, { appear: "piscina", ph: 4 });
    ex("town", PO, { ...KIDS[1], scale: 0.7 }, "jump", V(12.2, 0.3, -0.75), 0.3, { appear: "piscina" });
    const dc = prop("town", PO, deckChair()); dc.position.set(22.7, 0, 2.3); dc.rotation.y = -Math.PI / 2;
    ex("town", PO, { shirt: "#f2c14e", skin: "#f6d3b0", hat: "panama", hatCol: "#f6f2e6", hair: "#8a5a3a" }, "lie", V(22.8, 0.42, 2.3), -Math.PI / 2, { appear: "piscina" });
    const um = prop("town", PO, umbrella("#e0663b")); um.position.set(23.6, 0, 3.7);
    for (let i = 0; i < 8; i++) { const sp = mesh(new THREE.SphereGeometry(0.08, 8, 6), new THREE.MeshBasicMaterial({ color: "#eaf8ff" }), V(0, -10, 0), { cast: false, noink: true }); P.town.add(sp); this.splash.push(sp); }
    ex("town", PO, LOOK.mgr2, "putt", V(-21.5, 0, 2.15), Math.PI / 2, { appear: "golfe", tool: tool("club") });
    ex("town", PO, { ...W[3], shirt: "#fbf8f0" }, "caddy", V(-22.5, 0, 3.5), Math.PI * 0.7, { appear: "golfe" });
    this.puttBall = mesh(new THREE.SphereGeometry(0.06, 10, 8), toon("#ffffff"), V(0, -10, 0)); P.town.add(this.puttBall);
    // ---------- beira-rio: pescador e canoa
    const RV = ["ship", "flee", "laugh", "key", "aerial"];
    ex("town", RV, { ...W[5], shirt: "#e8d9b0" }, "fish", V(-24, 0.1, 9.6), 0, { tool: tool("rod") });
    this.canoeG = prop("town", RV, canoe()) as THREE.Group; this.canoeG.userData.dyn = true;
    ex("town", RV, { ...W[1], shirt: "#f2c14e" }, "paddle", V(0, 0, 0), 0);
    // ---------- plantação: sangradores nas árvores e um carregador de baldes
    const PLS = ["cup", "laugh2", "sabe", "noon", "blight"];
    for (const [x, z] of [[PL + 12, -6], [PL + 16, -10], [PL - 4, -6], [PL, -10], [PL + 4, -6], [PL - 12, -10]]) ex("plant", PLS, W[Math.abs(Math.round(x + z)) % 7], "tap", V(x, 0, z + 0.62), Math.PI, { tool: tool("knife") });
    ex("plant", PLS, W[4], "bucket", V(0, 0, 0), 0, { path: { pts: [V(PL - 18, 0, -8), V(PL + 18, 0, -8)], t0: 0, sp: 0.9, loop: 44 } });
    ex("plant", PLS, W[2], "bucket", V(0, 0, 0), 0, { path: { pts: [V(PL + 18, 0, -12), V(PL - 18, 0, -12)], t0: 0, sp: 0.85, d0: 14, loop: 46 } });
    // ---------- Detroit: mecânico, rolador de pneu, papo na porta, fumaça das chaminés
    const DTS = ["detroit", "luck", "synth"];
    const blue = (l: Look, i: number) => ({ ...l, shirt: ["#3a4a6a", "#5a6a7a", "#4a5a4a"][i % 3], hat: "cap" as const, hatCol: "#2a2a30" });
    ex("dt", DTS, blue(W[1], 0), "hammer", V(DT - 5.0, 0, -7.9), Math.PI, { tool: tool("hammer") });
    ex("dt", DTS, blue(W[3], 1), "walk", V(0, 0, 0), 0, { path: { pts: [V(DT + 12, 0, -7.2), V(DT - 12, 0, -7.2)], t0: 0, sp: 1.3, loop: 24 } });
    this.rollTire = tire(); P.dt.add(this.rollTire);
    ex("dt", DTS, blue(W[4], 2), "chat", V(DT - 19, 0, -13.6), 2.5);
    ex("dt", DTS, blue(W[0], 0), "listen", V(DT - 18.2, 0, -14.3), -0.6);
    ex("dt", ["synth"], { shirt: "#f4f4f2", skin: "#e9b98e", hat: "hair", hair: "#2a201a", collar: true, tie: "#3f6fb5" }, "point", V(DT + 17.6, 0, 6.6), -2.6);
    for (const x of [-22, -10, 8, 20]) for (let k = 0; k < 4; k++) { const p = mesh(new THREE.SphereGeometry(1.0 + k * 0.4, 12, 9), toon("#d8d6d2"), V(DT + x, 30, -26), { cast: false }); p.userData.base = V(DT + x, 30.5, -26); p.userData.k = k; P.dt.add(p); this.dtSmoke.push(p); }
    for (let k = 0; k < 5; k++) { const p = mesh(new THREE.SphereGeometry(0.25 + k * 0.08, 10, 8), toon("#f4f4f2"), V(0, -10, 0), { cast: false }); p.userData.k = k; P.dt.add(p); this.synthSteam.push(p); }
    // ---------- cidade nova: plantando mudas
    for (const [x, z] of [[BT - 8, 1.5], [BT + 6, 2.2]]) ex("bt", ["newtown"], W[(Math.abs(x) + 1) % 7], "hoe", V(x, 0, z), Math.PI * 0.9, { tool: tool("hoe") });
    // ---------- bichos: passarinhos (todas as cenas de fora)
    for (let i = 0; i < 7; i++) { const b = bird(); this.root.add(b); this.birds.push(b); }
    // ---------- vento nas árvores
    this.root.updateMatrixWorld(true);
    for (const [k, g] of Object.entries(P) as [Place, THREE.Group][]) g.traverse((o) => { if (o.userData.tree) this.sway.push({ g: o, ph: hash(this.sway.length) * 9, place: k }); });
    // ---------- caixas sólidas (colisão) e capim/flores/arbustos
    this.computeSolids();
    this.scatter("town", -46, 46, -96, 8.5, 5200, ["#4f9a3a", "#86c95a", "#3f8a3a"], (x, z) => Math.abs(x) > 4.6 && !(Math.hypot(x - 36, z + 10) < 27) && !(Math.hypot(x + 20, z - 2) < 4.2));
    this.scatter("plant", PL - 34, PL + 34, -46, 14, 4200, ["#5a9a3a", "#8ac95a", "#4a8a3a"], () => true);
    this.scatter("bt", BT - 30, BT + 30, -40, 8.5, 2600, ["#5a9a3a", "#8ac95a", "#4a8a3a"], () => true);
    this.scatter("nat", NAT - 40, NAT + 40, NATZ - 60, NATZ + 20, 3600, ["#3f7a2a", "#6aa84a", "#2f6a2a"], () => true);
    // arbustos na frente das casas e pela beira
    let bi = 0;
    for (const h of this.houses) for (const s of [-1, 1]) {
      const b = bush(500 + bi++, 0.9); const wp = h.g.localToWorld(V(s * 3.4, 0, 2.6)); b.position.set(wp.x, 0, wp.z); P.town.add(b);
      b.userData.house = h; this.props.push({ o: b, place: "town", shots: ["*"] });
    }
    for (let i = 0; i < 30; i++) { const x = -44 + hash(i + 70) * 88, z = -92 + hash(i + 71) * 98; if (Math.abs(x) < 13 || Math.hypot(x - 36, z + 10) < 28 || z > 4) continue; const b = bush(600 + i, 1.1); b.position.set(x, 0, z); P.town.add(b); }
    this.computeSolids();
  }

  computeSolids() {
    for (const o of [...this.bags, ...this.tires, ...this.cafeBoards, this.tinyBag, this.stamp, this.tag, this.rollTire, this.key, this.postcard, this.flask, ...this.plates, ...this.shoulderLogs.map((l) => l.m), this.sawBlade, this.paper, this.cupMilk, this.dripRing, this.latex, this.drop]) if (o) o.userData.dyn = true;
    for (const e of this.extras) if (e.tool) e.tool.userData.dyn = true;
    this.root.updateMatrixWorld(true);
    const charRoots = new Set(this.allChars.map((c) => c.root));
    for (const [k, g] of Object.entries(this.places) as [Place, THREE.Group][]) {
      const list: THREE.Box3[] = [];
      const walk = (o: THREE.Object3D) => {
        if (charRoots.has(o as THREE.Group) || o.userData.dyn) return;
        if ((o as THREE.Mesh).isMesh && !(o as THREE.InstancedMesh).isInstancedMesh && o.visible) {
          const b = new THREE.Box3().setFromObject(o);
          const sz = b.getSize(V(0, 0, 0));
          if (b.max.y > 0.35 && b.min.y < 1.6 && b.min.y > -3 && sz.x < 40 && sz.z < 40 && !(sz.x > 6 && sz.z > 6 && sz.y < 0.5)) list.push(b);
        }
        o.children.forEach(walk);
      };
      walk(g);
      this.solids[k] = list;
    }
  }

  /** capim e florzinhas instanciados (sem contorno) */
  scatter(place: Place, x0: number, x1: number, z0: number, z1: number, n: number, cols: string[], keep: (x: number, z: number) => boolean) {
    const blade = new THREE.ConeGeometry(0.05, 0.24, 3).translate(0, 0.12, 0);
    const tufts = new THREE.InstancedMesh(blade, new THREE.MeshToonMaterial({ color: "#ffffff", gradientMap: GRADM }), n * 3);
    const flow = new THREE.InstancedMesh(new THREE.SphereGeometry(0.06, 6, 5), new THREE.MeshBasicMaterial({ color: "#ffffff" }), Math.floor(n / 6));
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    const solids = this.solids[place];
    const inside = (x: number, z: number) => solids.some((b) => x > b.min.x - 0.15 && x < b.max.x + 0.15 && z > b.min.z - 0.15 && z < b.max.z + 0.15 && b.min.y < 0.5);
    const fc = ["#fbf8f0", "#f2c14e", "#e27aa0", "#c9a0f0"].map((c) => new THREE.Color(c));
    const gc = cols.map((c) => new THREE.Color(c));
    let ti = 0, fi = 0;
    for (let i = 0; i < n; i++) {
      const x = x0 + hash(i * 1.71 + x0) * (x1 - x0), z = z0 + hash(i * 2.93 + z0) * (z1 - z0);
      if (!keep(x, z) || inside(x, z)) continue;
      const s = 0.7 + hash(i * 5.1) * 0.8;
      for (let k = 0; k < 3; k++) {
        e.set((hash(i + k * 3) - 0.5) * 0.7, hash(i * 3 + k) * 6.28, (hash(i * 7 + k) - 0.5) * 0.7); q.setFromEuler(e);
        m4.compose(V(x + (k - 1) * 0.06, 0, z + (hash(i + k) - 0.5) * 0.1), q, V(s, s * (0.8 + hash(i + k * 5) * 0.6), s));
        tufts.setMatrixAt(ti, m4); tufts.setColorAt(ti, gc[(i + k) % gc.length]); ti++;
      }
      if (i % 6 === 0 && fi < flow.count && place !== "nat") { m4.compose(V(x + 0.1, 0.22 * s, z), q.identity(), V(1, 1, 1)); flow.setMatrixAt(fi, m4); flow.setColorAt(fi, fc[i % fc.length]); fi++; }
    }
    tufts.count = ti; flow.count = fi;
    for (const im of [tufts, flow]) { im.layers.set(NOINK); im.castShadow = false; im.receiveShadow = true; this.places[place].add(im); }
  }

  updateLife(t: number, id: string, s: Shot, cam: THREE.PerspectiveCamera, blink: (i: number) => number) {
    const vis = (place: Place, shots: string[]) => place === s.place && (shots.includes("*") || shots.includes(id));
    for (const p of this.props) p.o.visible = vis(p.place, p.shots) && (p.o.userData.house ? (p.o.userData.house as { g: THREE.Group }).g.visible : true);
    const appearK = (e: Ex) => (id === "street" && e.appear ? pop(t, T[e.appear] + 0.25 + (e.ph % 1) * 0.3, 0.35) : 1);
    const hp = V(0, 0, 0), mp = V(0, 0, 0);
    this.extras.forEach((e, i) => {
      const c = e.c;
      let on = vis(e.place, e.shots);
      const k = on ? appearK(e) : 0;
      if (k < 0.001) on = false;
      c.root.visible = on;
      if (e.tool) { e.tool.visible = false; if (!e.tool.parent) this.places[e.place].add(e.tool); }
      if (!on) return;
      c.root.scale.setScalar((c.look.scale ?? 1) * k);
      const tt = t + e.ph;
      let walk: number | undefined;
      if (e.path) {
        const pp = e.path, L = pathLen(pp.pts);
        let el = t - pp.t0; if (pp.loop) el = ((el % pp.loop) + pp.loop) % pp.loop;
        const d = (pp.d0 ?? 0) + el * pp.sp;
        if (d > L && !pp.stay) { c.root.visible = false; return; }
        const a = along(pp.pts, Math.min(d, L));
        c.root.position.copy(a.p); c.root.rotation.y = Math.atan2(a.dir.x, a.dir.z);
        walk = d < L ? d * 0.75 : undefined;
      } else { c.root.position.copy(e.pos); c.root.rotation.y = e.ry; }
      const sad = id === "blight";
      const face = (f: Face) => (sad ? "sad" : e.face ?? f);
      const bl = blink(i + 40);
      switch (e.act) {
        case "walk": c.pose({ t: tt, walk, face: face("smile"), blink: bl }); break;
        case "shoulder": c.pose({ t: tt, walk, stride: 0.8, face: face(i % 2 ? "proud" : "neutral"), blink: bl, fwdR: 2.5, armR: 0.35, elbowR: 2.0, lean: 0.05 }); break;
        case "bucket": c.pose({ t: tt, walk, stride: 0.8, face: face("neutral"), blink: bl, armL: 0.45, armR: 0.45, elbowL: 0.05, elbowR: 0.05 }); break;
        case "saw": { const u = Math.sin(t * 6 + e.ph); c.pose({ t: tt, face: face("proud"), blink: bl, fwdR: 1.1 + u * 0.35, elbowR: 0.5 - u * 0.35, lean: -0.15 - u * 0.05, fwdL: 0.5 }); break; }
        case "chop": {
          const ph = (t * 1.3 + e.ph) % 1, up = ph < 0.65 ? sm(ph / 0.65) : 1 - clamp01((ph - 0.65) / 0.1);
          c.pose({ t: tt, face: face(ph > 0.7 && ph < 0.85 ? "shock" : "proud"), blink: bl, fwdR: 0.9 + up * 2.0, fwdL: 0.9 + up * 2.0, elbowR: 0.3, elbowL: 0.3, armL: -0.25, armR: -0.25, lean: -0.1 + up * 0.15 });
          const hit = ph >= 0.75 && ph < 1;
          this.chips.forEach((ch, j) => { const u2 = (ph - 0.75) / 0.25; ch.visible = hit; const a = j * 1.1; ch.position.set(29.5 + Math.cos(a) * u2 * 0.8, 0.75 + u2 * 1.2 - u2 * u2 * 1.6, 1.7 + Math.sin(a) * u2 * 0.8); ch.rotation.set(t * 9 + j, t * 7, 0); });
          break;
        }
        case "hammer": { const ph = (t * 2.2 + e.ph) % 1, up = ph < 0.6 ? ph / 0.6 : 1 - (ph - 0.6) / 0.4 * 1.0; c.pose({ t: tt, face: face("proud"), blink: bl, fwdR: 0.7 + (1 - up) * 1.1, elbowR: 0.6 + up * 0.7, nod: 0.25, lean: -0.12, fwdL: 0.6, elbowL: 0.6 }); break; }
        case "sweep": { const u = Math.sin(t * 3.4 + e.ph); c.pose({ t: tt, face: face("smile"), blink: bl, fwdR: 0.55 + u * 0.25, fwdL: 0.75 + u * 0.25, elbowR: 0.4, elbowL: 0.6, armR: -0.1, armL: -0.25, lean: -0.12, nod: 0.2 }); c.root.rotation.y = e.ry + u * 0.15; break; }
        case "fish": c.pose({ t: tt, face: face("smile"), blink: bl, fwdR: 1.0 + Math.sin(t * 0.9) * 0.05, elbowR: 0.5, fwdL: 0.7, elbowL: 0.8 }); break;
        case "wave": c.pose({ t: tt, face: face("grin"), blink: bl, armR: 2.6 + Math.sin(t * 9 + e.ph) * 0.35, elbowR: 0.3 + Math.sin(t * 9 + e.ph) * 0.2, armL: 0.2 }); break;
        case "tap": { const u = Math.sin(t * 2.5 + e.ph); c.pose({ t: tt, face: face("neutral"), blink: bl, fwdR: 1.2 + u * 0.15, elbowR: 0.9 + u * 0.25, fwdL: 0.9, elbowL: 1.1, lean: -0.12, nod: 0.15 }); break; }
        case "hoe": { const dig = Math.abs(Math.sin(t * 2.6 + e.ph)); c.pose({ t: tt, face: face("proud"), blink: bl, fwdR: 0.8 + dig * 0.9, fwdL: 0.8 + dig * 0.9, elbowR: 0.3, elbowL: 0.3, lean: -0.2 - dig * 0.1 }); break; }
        case "chat": { const m = Math.abs(Math.sin(t * 13 + e.ph)); c.pose({ t: tt, face: "talk", mouth: m, blink: bl, fwdR: 0.6 + Math.sin(t * 2.3 + e.ph) * 0.4, elbowR: 0.9, armL: 0.25 + Math.max(0, Math.sin(t * 1.7)) * 0.4, tilt: Math.sin(t * 1.4) * 0.1 }); break; }
        case "listen": { const lol = Math.sin(t * 0.8 + e.ph) > 0.75; c.pose({ t: tt, face: lol ? "laugh" : "smile", blink: bl, hop: lol ? Math.abs(Math.sin(t * 10)) * 0.03 : 0, nod: Math.sin(t * 2) * 0.08, fwdL: lol ? 0.8 : 0, elbowL: lol ? 1.6 : 0.3 }); break; }
        case "point": { const on2 = Math.sin(t * 1.1 + e.ph) > 0; c.pose({ t: tt, face: on2 ? "talk" : "proud", mouth: on2 ? Math.abs(Math.sin(t * 12)) : 0, blink: bl, fwdR: on2 ? 1.5 : 0.2, armR: on2 ? 0.5 : 0.18, elbowR: on2 ? 0.05 : 0.3, fwdL: 0.9, elbowL: 1.5 }); break; }
        case "read": c.pose({ t: tt, face: face(Math.sin(t * 0.7) > 0.6 ? "shock" : "neutral"), blink: bl, fwdR: 1.0, fwdL: 1.0, elbowR: 1.3, elbowL: 1.3, armR: -0.25, armL: -0.25, nod: 0.25 }); break;
        case "kick": {
          const per = 1.6, ph = ((t + (e.ph > 3 ? per / 2 : 0)) % per) / per, kick = ph < 0.12 ? Math.sin((ph / 0.12) * Math.PI) : 0;
          c.pose({ t: tt, face: face("laugh"), blink: bl, armL: 0.5, armR: 0.5, hop: Math.abs(Math.sin(t * 6 + e.ph)) * 0.03 });
          c.legR.root.rotation.x -= kick * 1.1;
          break;
        }
        case "swim": {
          c.root.position.y = -1.05 * (c.look.scale ?? 1) + Math.sin(t * 3 + e.ph) * 0.04;
          const st = t * 4 + e.ph; c.pose({ t: tt, face: face("laugh"), blink: bl, fwdR: 1.5 + Math.sin(st) * 1.4, fwdL: 1.5 - Math.sin(st) * 1.4, elbowR: 0.2, elbowL: 0.2, lean: -0.5 });
          c.root.position.addScaledVector(V(Math.sin(e.ry), 0, Math.cos(e.ry)), Math.sin(t * 0.6 + e.ph) * 0.8);
          break;
        }
        case "jump": {
          const tj = t - (T.piscina + 0.3), u = clamp01(tj / 0.55);
          if (tj < 0) c.pose({ t: tt, face: "grin", blink: bl, lean: -0.15, armL: 0.9, armR: 0.9, squash: 0.08 });
          else if (u < 1) { c.root.position.set(lerp(12.2, 13.6, u), 0.3 + 1.4 * u - 2.4 * u * u, lerp(-0.75, 0.6, u)); c.pose({ t: tt, face: "laugh", blink: bl, fwdL: 2.8, fwdR: 2.8, elbowL: 0.1, elbowR: 0.1, hop: 0.01 }); }
          else { c.root.position.set(13.6, -0.75 + Math.sin(t * 3) * 0.04, 0.6); c.pose({ t: tt, face: "laugh", blink: bl, fwdR: 2.2, fwdL: 2.2 }); }
          const sp = tj - 0.42;
          this.splash.forEach((d, j) => { const v = sp >= 0 && sp < 0.6; d.visible = v; if (!v) return; const a = (j / 8) * Math.PI * 2; d.position.set(13.6 + Math.cos(a) * sp * 1.4, 0.32 + sp * 3 - sp * sp * 6, 0.6 + Math.sin(a) * sp * 1.4); });
          break;
        }
        case "lie": c.root.rotation.set(-1.25, e.ry, 0, "YXZ"); c.pose({ t: tt, face: face("proud"), blink: 1, armL: 0.4, armR: 0.4, fwdR: 2.4, elbowR: 2.0 }); break;
        case "putt": {
          const tp = T.golfe + 0.45, sw = t - tp, ang = sw < -0.35 ? 0 : sw < 0 ? -0.35 * sm((sw + 0.35) / 0.35) : 0.25 * sm(sw / 0.15);
          const in2 = t > tp + 1.1;
          c.pose({ t: tt, face: in2 ? "cheer" : "proud", blink: bl, fwdR: 0.75 + ang, fwdL: 0.75 + ang, armR: -0.15, armL: 0.15, elbowR: 0.1, elbowL: 0.1, nod: in2 ? -0.1 : 0.35, lean: -0.15, hop: in2 ? Math.abs(Math.sin(t * 9)) * 0.06 : 0 });
          const u = clamp01((t - tp) / 1.1);
          this.puttBall.visible = true; this.puttBall.position.set(lerp(-21.0, -20.0, eo(u)), u >= 1 ? -0.2 : 0.07, lerp(2.15, 2.0, u));
          break;
        }
        case "caddy": c.pose({ t: tt, face: face(t > T.golfe + 1.55 ? "laugh" : "neutral"), blink: bl, fwdR: 0.3, elbowR: 1.4, armL: 0.3 }); break;
        case "drive": {
          const tr = this.yardTruck; const u = clamp01(t / 4.6);
          tr.position.set(lerp(6, 21.5, 1 - (1 - u) ** 2), 0, 2.8); tr.rotation.y = Math.PI / 2;
          c.root.position.copy(tr.position).add(V(-0.3, 0.55, 0.3)); c.root.rotation.y = Math.PI / 2;
          c.pose({ t: tt, face: face("grin"), blink: bl, fwdR: 1.2, fwdL: 1.2, elbowR: 0.6, elbowL: 0.6 });
          break;
        }
        case "paddle": {
          const cg = this.canoeG, u = ((t * 1.4 + 20) % 110) / 110;
          cg.position.set(lerp(-60, 50, u), -0.05, 30); cg.rotation.y = Math.PI / 2;
          c.root.position.copy(cg.position).add(V(0, 0.0, 0)); c.root.rotation.y = Math.PI / 2;
          const st = Math.sin(t * 3); c.pose({ t: tt, face: face("smile"), blink: bl, fwdR: 1.0 + st * 0.6, fwdL: 1.0 - st * 0.6, elbowR: 0.5, elbowL: 0.5 });
          c.legL.root.visible = c.legR.root.visible = false;
          break;
        }
      }
      // ferramentas na mão
      if (e.tool) {
        c.root.updateMatrixWorld(true);
        const tip = c.armR.tip.getWorldPosition(hp), mid = c.armR.mid.getWorldPosition(mp);
        const fwd = tip.clone().sub(mid).normalize();
        const facing = V(Math.sin(c.root.rotation.y), 0, Math.cos(c.root.rotation.y));
        e.tool.visible = true;
        if (e.act === "broom" || e.act === "sweep") setTool(e.tool, tip.clone().add(V(0, 0.25, 0)), V(tip.x, 0.25 + 0.15 + c.root.position.y - c.root.position.y, tip.z).addScaledVector(facing, 0.45).setY(c.root.position.y + 0.12));
        else if (e.act === "hoe") setTool(e.tool, tip.clone().add(V(0, 0.2, 0)), tip.clone().addScaledVector(facing, 0.5).setY(0.1));
        else if (e.act === "fish") {
          const end = tip.clone().addScaledVector(facing, 2.2).add(V(0, 1.2, 0)); setTool(e.tool, tip, end);
          const bob = V(end.x, 0.0 + Math.sin(t * 2) * 0.02, end.z).addScaledVector(facing, 0.6);
          placeStick(e.tool.getObjectByName("line")!, end, bob); e.tool.getObjectByName("bob")!.position.copy(bob);
        } else if (e.act === "putt") setTool(e.tool, tip.clone().add(V(0, 0.05, 0)), V(tip.x, 0.06, tip.z).addScaledVector(facing, 0.25));
        else setTool(e.tool, tip.clone().addScaledVector(fwd, -0.06), tip.clone().addScaledVector(fwd, e.act === "knife" || e.act === "tap" ? 0.16 : 0.42));
      }
      if (e.act === "read") { c.root.updateMatrixWorld(true); const a = c.armR.tip.getWorldPosition(hp).clone(), b2 = c.armL.tip.getWorldPosition(mp).clone(); this.paper.visible = true; this.paper.position.copy(a.add(b2).multiplyScalar(0.5)).add(V(0, 0.12, 0)); this.paper.rotation.set(-0.3, c.root.rotation.y, 0, "YXZ"); }
    });
    if (!this.extras.some((e) => e.act === "read" && e.c.root.visible)) this.paper.visible = false;
    // tora no ombro das duplas
    for (const L of this.shoulderLogs) {
      const a = this.extras[L.a].c, b = this.extras[L.b].c;
      L.m.visible = a.root.visible && b.root.visible;
      if (!L.m.visible) continue;
      a.root.updateMatrixWorld(true); b.root.updateMatrixWorld(true);
      const pa = a.head.getWorldPosition(V(0, 0, 0)), pb = b.head.getWorldPosition(V(0, 0, 0));
      const dir = pa.clone().sub(pb).normalize(), side = V(-dir.z, 0, dir.x).multiplyScalar(-0.3);
      placeStick(L.m, pb.clone().add(side).add(V(0, -0.22, 0)).addScaledVector(dir, -0.6), pa.clone().add(side).add(V(0, -0.22, 0)).addScaledVector(dir, 0.6));
    }
    // serrote entre os dois serradores
    const sw = this.extras.filter((e) => e.act === "saw");
    this.sawBlade.visible = sw.length === 2 && sw[0].c.root.visible;
    if (this.sawBlade.visible) { sw[0].c.root.updateMatrixWorld(true); sw[1].c.root.updateMatrixWorld(true); const a = sw[0].c.armR.tip.getWorldPosition(V(0, 0, 0)), b = sw[1].c.armR.tip.getWorldPosition(V(0, 0, 0)); placeStick(this.sawBlade, a, b); this.sawBlade.scale.set(1, 1, 1); this.sawBlade.position.copy(a).lerp(b, 0.5); this.sawBlade.lookAt(b); this.sawBlade.scale.z = Math.max(0.2, a.distanceTo(b) / 1.5); }
    if (!this.extras.some((e) => e.act === "chop" && e.c.root.visible)) this.chips.forEach((c) => (c.visible = false));
    if (!this.extras.some((e) => e.act === "jump" && e.c.root.visible)) this.splash.forEach((c) => (c.visible = false));
    if (!this.extras.some((e) => e.act === "putt" && e.c.root.visible)) this.puttBall.visible = false;
    // bola das crianças
    const kids = this.extras.filter((e) => e.act === "kick");
    this.ball2.visible = kids.length === 2 && kids[0].c.root.visible;
    if (this.ball2.visible) { const per = 1.6, ph = (t % per) / per, go = ph < 0.5, u = go ? ph / 0.5 : (ph - 0.5) / 0.5; const A = kids[0].pos, B = kids[1].pos; const p = go ? A.clone().lerp(B, u) : B.clone().lerp(A, u); p.y = 0.13 + Math.sin(u * Math.PI) * 0.6; this.ball2.position.copy(p); this.ball2.rotation.set(t * 8, t * 5, 0); }
    // rolador de pneu (Detroit)
    const roller = this.extras.find((e) => e.place === "dt" && e.act === "walk");
    this.rollTire.visible = !!roller && roller.c.root.visible;
    if (roller && this.rollTire.visible) { const f2 = V(Math.sin(roller.c.root.rotation.y), 0, Math.cos(roller.c.root.rotation.y)); this.rollTire.position.copy(roller.c.root.position).addScaledVector(f2, 0.75).setY(0.58); this.rollTire.rotation.set(0, roller.c.root.rotation.y + Math.PI / 2, 0); this.rollTire.rotateZ(-t * 3); roller.c.pose({ t, walk: t * 1.4, face: "smile", blink: blink(3), fwdR: 0.9, fwdL: 0.9, elbowR: 0.2, elbowL: 0.2, lean: -0.15 }); }
    // cachorro
    for (const d of this.dogs) {
      d.g.visible = vis(d.place, d.shots) && (id !== "street" || t > T.casa + 0.6);
      if (!d.g.visible) continue;
      const a = t * d.sp / d.r; d.g.position.set(d.cx + Math.cos(a) * d.r, Math.abs(Math.sin(t * 9)) * 0.05, d.cz + Math.sin(a) * d.r * 0.6); d.g.rotation.y = Math.atan2(-Math.sin(a), Math.cos(a) * 0.6);
      d.g.children.forEach((o, j) => { if (o.name === "leg") o.rotation.x = Math.sin(t * 14 + j * 1.7) * 0.6; if (o.name === "tail") o.rotation.z = Math.sin(t * 16) * 0.6; });
    }
    // varal balançando
    this.laundryG.children.forEach((o) => { if (o.name.startsWith("cloth")) o.rotation.x = Math.sin(t * 2.2 + +o.name.slice(5)) * 0.25; });
    // fumaça das chaminés de Detroit e vapor da máquina
    for (const p of this.dtSmoke) { const k2 = p.userData.k as number, ph = (t * 0.3 + k2 / 4) % 1, b0 = p.userData.base as THREE.Vector3; p.position.set(b0.x + ph * 5, b0.y + ph * 10, b0.z - ph * 3); p.scale.setScalar(0.6 + ph * 1.8); }
    this.synthSteam.forEach((p) => { const k2 = p.userData.k as number, ph = (t * 0.8 + k2 / 5) % 1; p.visible = id === "synth"; p.position.set(DT + 18.5 + Math.sin(ph * 6) * 0.15, 5.8 + ph * 2.4, 4); p.scale.setScalar(0.5 + ph * 1.5); });
    // vento nas árvores
    for (const w of this.sway) { if (w.place !== s.place) continue; w.g.rotation.z = Math.sin(t * 1.3 + w.ph) * 0.018; w.g.rotation.x = Math.cos(t * 1.05 + w.ph) * 0.012; }
    // passarinhos (cenas de fora): bando atravessando o céu na frente da câmera
    const outdoor = !["food", "class", "map", "office", "tray", "aerial"].includes(id);
    const fwd2 = V(0, 0, -1).applyQuaternion(cam.quaternion), right = V(1, 0, 0).applyQuaternion(cam.quaternion);
    const si = SHOTS.findIndex((x) => x.id === id);
    const u = (((t - s.ta) * 0.13 + hash(si) * 0.4) % 1);
    this.birds.forEach((b, j) => {
      b.visible = outdoor;
      if (!outdoor) return;
      const row = Math.ceil(j / 2), side = j % 2 ? 1 : -1;
      const c0 = cam.position.clone().addScaledVector(fwd2, 34 + hash(si + 3) * 10).addScaledVector(right, lerp(-28, 28, u) * (si % 2 ? 1 : -1)).add(V(0, 9 + hash(si + 5) * 5, 0));
      b.position.copy(c0).addScaledVector(right, -row * 0.9 * (si % 2 ? 1 : -1)).add(V(0, Math.sin(t * 2 + j) * 0.2, 0)).addScaledVector(fwd2, side * row * 0.9);
      b.lookAt(b.position.clone().addScaledVector(right, si % 2 ? 1 : -1));
      const fl = Math.sin(t * 14 + j * 0.9) * 0.6;
      b.getObjectByName("wR")!.rotation.z = fl; b.getObjectByName("wL")!.rotation.z = -fl;
    });
  }

  /** pose de tudo no quadro f */
  update(f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene): THREE.Vector3 {
    const t = f / FPS, s = shotAt(f), id = s.id;
    const c = camAt(f);
    cam.position.copy(c.pos); cam.up.set(0, 1, 0); cam.lookAt(c.look); cam.rotateZ(c.roll);
    const hi = id === "aerial" || id === "empty" ? c.pos.y : 0;
    cam.fov = c.fov; cam.near = hi > 6 ? Math.min(30, hi * 0.06) : 0.15; cam.far = hi > 6 ? 3000 : 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    cam.layers.enable(NOINK);
    for (const [k, g] of Object.entries(this.places)) g.visible = k === s.place;
    // luz
    const golden = s.light === "golden";
    const [top, hor] = SKY[s.light];
    (skyMat.uniforms.top.value as THREE.Color).set(top); (skyMat.uniforms.hor.value as THREE.Color).set(hor);
    this.sky.position.copy(cam.position);
    this.hemi.color.set(golden ? "#ffd9b0" : "#dcecff"); this.hemi.groundColor.set(golden ? "#7a5a7a" : "#b49a78"); this.hemi.intensity = golden ? 0.8 : 1.05;
    this.sun.color.set(golden ? "#ffb36b" : "#fff3e0"); this.sun.intensity = golden ? 2.9 : 2.3;
    const focus = c.look.clone();
    const sunDir = golden ? V(-0.35, 0.32, -0.88).normalize() : V(0.45, 0.8, 0.4).normalize();
    const sc = this.sun.shadow.camera; const Rr = c.shadowR ?? 22;
    // sombra estável: prende o centro da sombra na grade de texels da luz (nada de sombra "nadando"/piscando)
    {
      const tex = (2 * Rr) / 2048, rot = new THREE.Matrix4().lookAt(V(0, 0, 0), sunDir.clone().negate(), V(0, 1, 0)), inv = rot.clone().invert();
      const fl = focus.clone().applyMatrix4(inv); fl.x = Math.round(fl.x / tex) * tex; fl.y = Math.round(fl.y / tex) * tex; fl.applyMatrix4(rot);
      this.sun.position.copy(fl).addScaledVector(sunDir, 120); this.sun.target.position.copy(fl);
    }
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 20; sc.far = 260; sc.updateProjectionMatrix();
    this.fog.color.set(hor); this.fog.near = golden ? 60 : 55; this.fog.far = golden ? 420 : 320;
    scene.fog = this.fog; scene.background = null;

    const blink = (i: number) => { const k = (Math.round(f) + i * 37) % 71; return k === 0 || k === 3 ? 0.5 : k === 1 || k === 2 ? 1 : 0; };
    const gest = (t0: number, d = 0.32) => (t < t0 - 0.14 ? 0 : t < t0 ? -0.22 * sm((t - (t0 - 0.14)) / 0.14) : back((t - t0) / d));
    const flap = (a: number, b: number) => (t >= a && t < b ? Math.abs(Math.sin(t * 17)) : 0);
    const laughK = (t0: number, i: number) => (t >= t0 ? Math.abs(Math.sin((t - t0) * 11 + i)) : 0);
    const laughPose = (ch: Char, t0: number, i: number, extra: Partial<Parameters<Char["pose"]>[0]> = {}) => {
      const on = t >= t0, k = laughK(t0, i);
      ch.pose({ t: t + i, face: on ? "laugh" : "neutral", blink: blink(i + 3), hop: k * 0.06, squash: on ? (k - 0.5) * 0.12 : 0, lean: on ? 0.16 : 0,
        armL: on && i % 2 ? 0.7 : 0.18, fwdR: on && !(i % 2) ? 0.9 : 0, elbowR: on ? 1.4 : 0.25, tilt: on ? Math.sin(t * 9 + i) * 0.14 : 0, nod: on ? -0.15 : 0, ...extra });
    };
    const lookAtXZ = (ch: Char, x: number, z: number) => { ch.root.rotation.y = Math.atan2(x - ch.root.position.x, z - ch.root.position.z); };

    const aerial = id === "aerial" || id === "empty";
    this.canopy.visible = aerial; this.clouds.visible = id === "aerial";
    // lá de cima a mata não leva contorno (milhares de bolinhas com linha piscam); perto, leva
    this.canopy.layers.set(hi > 45 ? NOINK : 0);
    if (aerial) { this.fog.near = 250; this.fog.far = 1500; }
    // fumaça da chaminé
    this.fact.children.forEach((ch) => { if (ch.name.startsWith("smoke")) { const k = +ch.name.slice(5); const ph = (t * 0.35 + k / 5) % 1; ch.position.set(5 + ph * 4, 25 + ph * 9, -2.5 - ph * 2); ch.scale.setScalar(0.7 + ph * 1.6); } });
    // trabalhadores da fábrica: vão e voltam com toras
    // figurantes no fundo
    this.walkers.forEach((w, i) => {
      const on = w.place === s.place && !["food", "class", "map", "office", "riot", "flee", "empty", "tray"].includes(id);
      w.c.root.visible = on;
      if (!on) return;
      // vai de um ponto a outro (como quem tem destino) e some; depois volta a aparecer do começo
      const L = w.a.distanceTo(w.b), d = (t * w.sp + w.ph) % (L + 6);
      if (d > L) { w.c.root.visible = false; return; }
      const [A, B] = i % 2 ? [w.b, w.a] : [w.a, w.b];
      w.c.root.position.copy(A).lerp(B, d / L);
      const dd = B.clone().sub(A);
      w.c.root.rotation.y = Math.atan2(dd.x, dd.z);
      w.c.pose({ t: t + i, walk: t * 1.7 * w.sp + i * 0.37, face: i % 3 ? "smile" : "neutral", blink: blink(i + 30), armR: 0.25 });
    });
    this.updateLife(t, id, s, cam, blink);

    // ---------------- FORDLÂNDIA ----------------
    if (s.place === "town") {
      // casas: na abertura e daí em diante estão de pé; na cena "street" brotam em sequência
      const built = (key: keyof typeof T, d = 0) => (id === "street" ? pop(t, T[key] - 0.1 + d, 0.4) : id === "ship" ? 0 : 1);
      for (const h of this.houses) { const k = built(h.t, h.d); h.g.scale.set(1, Math.max(0.001, k), 1); h.g.visible = k > 0.001; }
      const kh = built("hospital"); this.hospital.scale.set(1, Math.max(0.001, kh), 1); this.hospital.visible = kh > 0.001;
      const kp = built("piscina"); this.pool.scale.setScalar(Math.max(0.001, kp)); this.pool.visible = kp > 0.001;
      const kf = built("golfe", -0.4); this.flag.scale.setScalar(Math.max(0.001, kf)); this.flag.visible = kf > 0.001;
      const cloth = this.flag.getObjectByName("cloth"); if (cloth) cloth.rotation.y = Math.sin(t * 5) * 0.25;
      this.tower.visible = id !== "ship";
      // navio subindo o rio até o cais
      this.ship.visible = id === "ship" || id === "aerial";
      if (id === "ship") { const u = (t - s.ta) / (s.tb - s.ta); this.ship.position.set(lerp(-60, 0, eo(u * 1.1)), 0, 28); this.ship.rotation.y = Math.PI / 2; }
      else { this.ship.position.set(0, 0, 28); this.ship.rotation.y = Math.PI / 2; }
      this.ship.children.forEach((ch) => { if (ch.name.startsWith("puff")) { const k = +ch.name.slice(4); const ph = (t * 0.7 + k / 4) % 1; ch.position.y = 6.2 + ph * 4.5; ch.scale.setScalar(0.6 + ph * 1.2); } });
      // comida
      const inFood = id === "food";
      this.burger.scale.setScalar(inFood ? Math.max(0.001, pop(t, T.hamburguer - 0.12)) : 1);
      this.oat.scale.setScalar(inFood ? Math.max(0.001, pop(t, T.aveia - 0.12)) : 1);
      this.bottle.scale.setScalar(inFood ? Math.max(0.001, pop(t, T.bebida - 0.12)) : 0.001);
      this.ban.scale.setScalar(inFood ? Math.max(0.001, pop(t, T.proibida - 0.08, 0.3)) : 0.001);
      // bote dos gerentes
      const fleeU = id === "flee" ? clamp01((t - (T.barcos - 0.2)) / 2.0) : 0;
      this.rowboat.position.set(9.6 + eo(fleeU) * 9, 0, 20 + eo(fleeU) * 8); this.rowboat.rotation.y = fleeU > 0 ? 1.2 * sm(fleeU * 3) : 0;
      this.ball.visible = id === "laugh";
      // tábuas da fachada caem na revolta
      this.cafeBoards.forEach((b, i) => {
        const tt = id === "riot" || id === "flee" ? t - (T.quebraram + i * 0.12) : -1;
        const k = clamp01(tt / 0.5);
        b.position.y = 3.6 - (tt > 0 ? 3.4 * k * k : 0); b.rotation.x = tt > 0 ? k * 1.3 : 0; b.rotation.z = tt > 0 ? (i % 2 ? 1 : -1) * k * 0.6 : 0;
      });
      this.plates.forEach((p, i) => {
        const tt = id === "riot" || id === "flee" ? t - (T.quebraram - 0.05 + (i % 7) * 0.09) : -1;
        if (tt < 0 || tt > 1.4) { p.visible = false; return; }
        p.visible = true;
        const ang = hash(i) * Math.PI * 2, sp = 3 + hash(i + 3) * 3;
        p.position.set(-6 + Math.cos(ang) * sp * tt, 1.5 + 6 * tt - 6 * tt * tt, -26 + Math.abs(Math.sin(ang)) * sp * tt);
        p.rotation.set(t * 9 + i, t * 7, t * 5 + i);
      });
      // dinheiro chovendo (1945)
      this.bags.forEach((b, i) => {
        const on = id === "money" || id === "tiny";
        if (!on) { b.visible = false; return; }
        const t0 = T.vinte - 0.15 + (i % 20) * 0.045 + Math.floor(i / 20) * 0.2;
        const tt = t - t0;
        b.visible = tt > 0;
        const tx = -0.6 + (hash(i) - 0.5) * 5.5, tz = 1.6 - hash(i + 2) * 4.5;
        const ground = 0.0 + (hash(i + 5) * 0.9) * (i % 3);
        const y = Math.max(ground, 9 - 25 * tt * tt);
        b.position.set(tx, y, tz); b.rotation.set(0, hash(i) * 6, y > ground ? t * 3 : 0.2 * (hash(i + 1) - 0.5));
      });
      this.tinyBag.visible = id === "tiny";

      // elenco da cidade: esconde tudo e liga o que a cena usa
      const all = [...this.ser, this.mgr, this.mgr2, this.cook, this.ford2, this.off, ...this.workers];
      for (const ch of all) ch.root.visible = false;
      const show = (...cs: Char[]) => cs.forEach((ch) => (ch.root.visible = true));

      if (id === "aerial" || id === "empty") {
        if (id === "aerial") {
          show(this.mgr);
          this.mgr.root.position.set(2.5, 0, -20 + t * 1.2); this.mgr.root.rotation.y = 0; this.mgr.pose({ t, walk: t * 1.6, face: "proud" });
        }
      } else if (id === "ship") {
        show(this.mgr, this.mgr2);
        this.mgr.root.position.set(5, 0.3, 13); this.mgr.root.rotation.y = -0.6; this.mgr2.root.position.set(7, 0.3, 12.5); this.mgr2.root.rotation.y = -0.9;
        const w1 = gest(T.mandou + 0.6, 0.3);
        this.mgr.pose({ t, face: "proud", blink: blink(1), armR: 0.2 + (Math.sin(t * 9) * 0.3 + 2.0) * w1, elbowR: 0.4 });
        this.mgr2.pose({ t, face: "grin", blink: blink(2), armL: 0.2 + 2.2 * w1, elbowL: 0.3 + Math.sin(t * 8) * 0.2 });
      } else if (id === "street") {
        show(this.mgr);
        this.mgr.root.position.set(1.2, 0, lerp(-4, -22, (t - s.ta) / (s.tb - s.ta))); this.mgr.root.rotation.y = Math.PI;
        this.mgr.pose({ t, walk: t * 1.6, face: "proud", blink: blink(1) });
      } else if (id === "food") {
        show(this.cook);
        // o balcão está no refeitório (girado 90°): na cidade fica em x ≈ -11.6, z ≈ -26
        this.cook.root.position.set(-12.6, 0, -26.2); lookAtXZ(this.cook, -6, -26);
        const wag = t >= T.proibida - 0.1 ? Math.sin(t * 16) * 0.35 : 0;
        const pt = gest(T.hamburguer - 0.2, 0.3);
        this.cook.pose({ t, face: t >= T.proibida - 0.1 ? "angry" : "proud", blink: blink(5), fwdR: t >= T.proibida - 0.1 ? 2.3 : pt * 0.9, armR: 0.2 + wag, elbowR: t >= T.proibida - 0.1 ? 0.4 : 0.3, armL: 0.2 + pt * 0.6 });
      } else if (id === "laugh") {
        show(...this.ser, this.mgr);
        // golfista americano no gramado, seringueiros olhando da beira do rio
        this.mgr.root.position.set(-17, 0, 3.2); this.mgr.root.rotation.y = -0.9;
        const swingT = T.seringueiros + 0.4, sw = t - swingT;
        const club = sw < 0 ? 0 : sw < 0.25 ? -sw / 0.25 : clamp01(1 - (sw - 0.25) / 0.2) * -1 + clamp01((sw - 0.25) / 0.2) * 1.4;
        this.mgr.pose({ t, face: t > T.golfe2 ? "shock" : "proud", blink: blink(1), fwdL: 0.9 + club * 0.8, fwdR: 0.9 + club * 0.8, elbowL: 0.1, elbowR: 0.1, armL: -0.2, armR: -0.2, lean: -0.1,
          tilt: t > T.golfe2 ? Math.sin(t * 3) * 0.2 : 0 });
        // bolinha some no mato
        const bt = t - (swingT + 0.32);
        this.ball.position.set(-17 - bt * 14, bt > 0 ? 0.3 + 9 * bt - 6 * bt * bt : 0.07, 3.6 - bt * 20); if (bt > 1.5) this.ball.visible = false;
        this.ser.forEach((c, i) => { c.root.position.set(-6 + i * 1.3, 0, 7.5 + (i % 2) * 0.4); lookAtXZ(c, -17, 3); laughPose(c, T.riram - 0.05 + i * 0.08, i); });
      } else if (id === "tray") {
        show(this.cook, ...this.workers);
        this.cook.root.position.set(-12.6, 0, -26.2); lookAtXZ(this.cook, -6, -26);
        const plop = gest(T.comida, 0.3);
        this.cook.pose({ t, face: "proud", blink: blink(5), fwdR: 0.6 + plop * 0.9, elbowR: 0.5 });
        this.workers.forEach((w, i) => {
          // fila do bandejão: vai andando devagar em direção ao balcão
          const adv = clamp01((t - s.ta) / (s.tb - s.ta)) * 0.9;
          w.root.position.set(-10.2 + i * 0.95 - adv * 0.75, 0, -24.6 + (i % 2) * 0.15); lookAtXZ(w, -14, -25);
          w.pose({ t: t + i, face: i === 0 ? (t > T.comida + 0.2 ? "sick" : "neutral") : i % 3 === 0 ? "sad" : "neutral", blink: blink(i + 2), fwdR: 0.35, elbowR: 1.3, walk: i > 0 && Math.sin(t * 2 + i) > 0.7 ? t * 1.6 : undefined, stride: 0.4 });
        });
      } else if (id === "riot" || id === "flee") {
        show(...this.workers, this.mgr, this.mgr2, this.cook);
        const charge = clamp01((t - T.cansaram) / 0.6);
        this.workers.forEach((w, i) => {
          const bx = -2 - (i % 4) * 1.3, bz = -22.5 - Math.floor(i / 4) * 1.6 - i * 0.2;
          w.root.position.set(lerp(bx + 2, bx - 0.55, eo(charge)), 0, bz); lookAtXZ(w, -9, -26);
          const smash = t >= T.quebraram - 0.1;
          const k = smash ? Math.abs(Math.sin((t - T.quebraram) * 10 + i)) : 0;
          w.pose({ t: t + i, face: t > T.y1930 + 0.4 ? "angry" : "neutral", blink: blink(i + 4), walk: charge > 0 && charge < 1 ? t * 2.2 : undefined, armL: smash ? 2.3 + k * 0.4 : 0.3, armR: smash ? 2.2 + k * 0.4 : 0.3, elbowL: 0.3, elbowR: 0.3, hop: k * 0.1, lean: -0.1 });
          // bandejas voam junto com os pratos
          this.trays[i].visible = !smash;
        });
        // gerentes e cozinheiro correm pro cais e pulam no bote
        const runners = [this.mgr, this.mgr2, this.cook];
        runners.forEach((m, i) => {
          const tt = t - (T.fugiram - 0.2 + i * 0.12);
          if (id === "riot") { m.root.position.set(-6 + i * 1.2, 0, -30 - i); lookAtXZ(m, -3, -22); m.pose({ t, face: t > T.quebraram ? "shock" : "neutral", blink: blink(i + 9), lean: 0.2, armL: 1.0, armR: 1.0 }); return; }
          const u = clamp01(tt / 1.2);
          const p0 = V(-4 + i * 1.0, 0, -18), p1 = V(6.2 + i * 0.5, 0.3, 18.5 + i * 0.7);
          const inBoat = tt > 1.2;
          const pos = inBoat ? this.rowboat.position.clone().add(V(-0.3 + i * 0.3, 0.15, -1 + i * 0.9)) : p0.clone().lerp(p1, u);
          m.root.position.copy(pos); m.root.rotation.y = inBoat ? Math.PI : Math.atan2(p1.x - p0.x, p1.z - p0.z);
          m.pose({ t, walk: inBoat ? undefined : t * 3.2, stride: 1.4, face: "shock", blink: blink(i + 9), armL: inBoat ? 0.4 : 1.2, armR: inBoat ? 0.4 : 1.2, fwdL: inBoat ? 1.2 + Math.sin(t * 7) * 0.5 : 0, fwdR: inBoat ? 1.2 + Math.sin(t * 7) * 0.5 : 0, lean: inBoat ? 0 : -0.25 });
        });
      } else if (id === "key" || id === "money" || id === "tiny") {
        show(this.ford2, this.off);
        this.ford2.root.position.set(-0.8, 0, 3.0); lookAtXZ(this.ford2, 0.6, 3.5);
        this.off.root.position.set(0.6, 0, 3.5); lookAtXZ(this.off, -0.8, 3.0);
        if (id === "key") {
          const give = gest(T.devolveu - 0.1, 0.35);
          this.key.visible = true; this.key.scale.setScalar(0.8);
          this.ford2.pose({ t, face: t < T.devolveu ? "proud" : "smile", blink: blink(1), fwdR: 0.3 + give * 1.1, elbowR: 0.3, walk: t < T.neto ? t * 1.6 : undefined });
          this.ford2.root.position.x = lerp(-2.4, -0.8, sm((t - s.ta) / 1.6));
          this.off.pose({ t, face: t > T.devolveu ? "grin" : "smile", blink: blink(2), fwdL: give * 1.0, elbowL: 0.3, hop: t > T.brasil - 0.1 && t < T.brasil + 0.25 ? Math.sin(((t - T.brasil + 0.1) / 0.35) * Math.PI) * 0.08 : 0 });
        } else if (id === "money") {
          this.key.visible = false;
          const shock = t > T.vinte;
          this.ford2.pose({ t, face: shock ? "shock" : "neutral", blink: blink(1), lean: shock ? 0.15 : 0, armL: shock ? 0.9 : 0.2, armR: shock ? 0.9 : 0.2, tilt: shock ? Math.sin(t * 6) * 0.05 : 0 });
          this.off.pose({ t, face: "grin", blink: blink(2) });
        } else {
          this.key.visible = false;
          const give = gest(T.duzentos - 0.15, 0.35);
          this.off.pose({ t, face: "grin", blink: blink(2), fwdL: give * 1.2, elbowL: 0.25 });
          this.off.root.updateMatrixWorld(true); this.ford2.root.updateMatrixWorld(true);
          const hand = t < T.duzentos + 0.25 ? this.off.armL.tip : this.ford2.armR.tip;
          hand.updateMatrixWorld(true);
          this.tinyBag.position.copy(hand.getWorldPosition(V(0, 0, 0))).add(V(0, -0.3, 0)); this.tinyBag.rotation.set(0, 0, 0);
          const got = t >= T.duzentos + 0.25, shock = t >= T.mil - 0.1;
          this.ford2.pose({ t, face: shock ? "shock" : got ? "neutral" : "neutral", blink: blink(1), fwdR: got ? 1.3 : 0.2, elbowR: got ? 0.9 : 0.25, nod: got ? 0.35 : 0, lean: shock ? 0.12 : 0,
            hop: shock && t < T.mil + 0.3 ? Math.sin(((t - T.mil + 0.1) / 0.4) * Math.PI) * 0.08 : 0 });
        }
      }
    }

    // ---------------- PLANTAÇÃO ----------------
    if (s.place === "plant") {
      // fileiras: brotam linha a linha na cena "rows"; secam na praga
      const src = this.rows[4 * 9 + 4];
      this.rows.forEach((r, i) => {
        const row = Math.floor(i / 9), col = i % 9;
        let k = 1;
        if (id === "rows") k = pop(t, T.fila - 0.3 + row * 0.22 + col * 0.03, 0.35);
        r.g.scale.setScalar(Math.max(0.001, k)); r.g.visible = k > 0.001;
        // praga: onda a partir da árvore do meio
        const d = Math.hypot(r.x - src.x, r.z - src.z);
        const sick = id === "blight" ? clamp01((t - T.praga + 0.1 - d * 0.075) / 0.6) : id === "noon" ? 0 : 0;
        r.mat.color.set("#3f9a3a").lerp(new THREE.Color("#b07a2a"), sick).lerp(new THREE.Color("#6a4a2a"), clamp01((t - T.secou - d * 0.04) / 0.8) * (id === "blight" ? 1 : 0));
        const shrink = id === "blight" ? 1 - 0.35 * clamp01((t - T.secou - d * 0.04) / 0.8) : 1;
        r.crown.forEach((cm) => cm.scale.setScalar(shrink));
      });
      this.rows.forEach((r) => { if (id !== "blight") r.mat.color.set("#3f9a3a"); });
      // folhas secas caindo na praga / na abertura
      this.leaves.forEach((l, i) => {
        let on = false, x = 0, y = 0, z = 0;
        if (id === "blight") {
          const tr = this.rows[(i * 7) % this.rows.length]; const tt = t - (T.folha + hash(i) * 2.2);
          on = tt > 0 && tt < 2.5; x = tr.x + Math.sin(tt * 3 + i) * 0.8; y = 5 - tt * 1.8; z = tr.z + Math.cos(tt * 2 + i) * 0.5;
        } else if (id === "cup" && i === 0) {
          const tt = t - (T.prestasse - 0.2); on = tt > 0; x = PL + 14.3 + Math.sin(tt * 3) * 0.3; y = Math.max(0.05, 4.5 - tt * 1.3); z = 8.6;
        }
        l.visible = on; l.position.set(x, y, z); l.rotation.set(t * 3 + i, t * 2, t + i);
      });
      this.noonSun.visible = id === "noon";
      for (const ch of [...this.serP, ...this.fieldW]) ch.root.visible = false;
      // a seringueira escorre... afina... e sobra um pinguinho só
      {
        const on = id === "cup", X = PL + 14, TOP = 1.4, BOT = 1.075, Z = 8 + 0.316;
        const tEnd = T.prestasse - 0.75; // o filete acaba aqui
        const thin = on ? 1 - sm((t - (T.nunca + 0.2)) / (tEnd - (T.nunca + 0.2))) : 0;
        const top = lerp(BOT, TOP, 1 - sm((t - (tEnd - 0.5)) / 0.5) * 0.98); // o fim do filete desce
        this.latex.visible = on && thin > 0.02;
        if (this.latex.visible) { const r = 0.006 + 0.03 * thin; placeStick(this.latex, V(X, top, Z), V(X, 0.93, Z + 0.15)); this.latex.scale.x = r; this.latex.scale.z = r * 0.7; }
        // a última gota: incha no corte, desce pela casca, cai na tigela
        const g0 = T.prestasse - 0.55, g1 = g0 + 0.45, g2 = g1 + 0.35, g3 = g2 + 0.14;
        this.drop.visible = on && t > g0 && t < g3;
        if (this.drop.visible) {
          const r = t < g1 ? 0.004 + 0.016 * sm((t - g0) / (g1 - g0)) : 0.02;
          let y = TOP, z = Z;
          if (t >= g1 && t < g2) { const u = (t - g1) / (g2 - g1); y = lerp(TOP, BOT + 0.03, u * u); }
          else if (t >= g2) { const u = (t - g2) / (g3 - g2); y = lerp(BOT + 0.03, 0.94, u * u); z = lerp(Z, Z + 0.15, u); }
          this.drop.position.set(X, y, z + 0.012); this.drop.scale.set(r, t >= g1 ? r * 1.35 : r * (1 + 0.3 * sm((t - g0) / 0.45)), r);
        }
        const rk = (t - g3) / 0.35;
        this.dripRing.visible = on && rk >= 0 && rk < 1; this.dripRing.scale.setScalar(0.02 + rk * 0.07); (this.dripRing.material as THREE.MeshBasicMaterial).opacity = 0.9 * (1 - rk);
        // tigelinha quase vazia
        this.cupMilk.visible = on; this.cupMilk.scale.setScalar(on ? 0.035 + 0.02 * (1 - thin) : 0.001);
      }
      if (id === "cup") {
        const w = this.serP[0]; w.root.visible = true;
        w.root.position.set(PL + 12.9, 0, 8.6); w.root.rotation.y = Math.PI / 2 + 0.25;
        const peek = t >= T.nunca;
        const flip = gest(T.prestasse - 0.15, 0.3);
        w.pose({ t, face: t > T.prestasse ? "sad" : peek ? "shock" : "proud", blink: blink(1), nod: peek ? 0.35 : 0, fwdR: 0.9 + flip * 0.6, elbowR: 0.6, fwdL: 0.4, lean: peek ? -0.1 : 0 });
      } else if (id === "laugh2" || id === "sabe") {
        this.serP.forEach((c, i) => {
          c.root.visible = true; c.root.position.set(PL - 3 + i * 1.4, 0, 2.5 + (i % 2) * 0.5);
          if (id === "laugh2") { c.root.rotation.y = (i - 1) * 0.25; laughPose(c, T.riram2 - 0.05 + i * 0.07, i, { tilt: 0 }); }
          else {
            c.root.rotation.y = 0.05 * (i - 1);
            const talk = i === 1;
            const pt = gest(T.sabe - 0.1, 0.3);
            c.pose({ t: t + i, face: talk ? (t < T.gripe - 0.6 ? "talk" : "proud") : "smile", mouth: talk ? flap(T.sabe - 0.05, T.gripe - 0.6) : 0, blink: blink(i + 4), fwdR: talk ? pt * 2.4 : 0, elbowR: talk ? 0.2 : 0.25, tilt: talk ? 0.12 : 0 });
          }
        });
      } else if (id === "noon") {
        this.fieldW.forEach((w, i) => {
          w.root.visible = true; w.root.position.set(PL - 6 + i * 2.6, 0, 1.5 - (i % 2) * 1.2); w.root.rotation.y = 0.3 * Math.sin(i);
          const dig = Math.abs(Math.sin(t * 3 + i));
          const wipe = i === 2 && t > T.sol;
          w.pose({ t: t + i, face: i % 2 ? "sad" : "sick", blink: blink(i + 1), fwdR: 0.8 + dig * 0.8, elbowR: 0.5, lean: -0.2 - dig * 0.1, fwdL: wipe ? 2.6 : 0.6, elbowL: wipe ? 1.9 : 0.5, nod: 0.12 });
        });
      }
    }

    // ---------------- MATA NATIVA ----------------
    // (só a câmera anda: uma seringueira aqui... outra lá longe)

    // ---------------- DETROIT ----------------
    if (s.place === "dt") {
      const F = this.ford, B = this.brit, C = this.chem;
      for (const ch of [F, B, C]) ch.root.visible = false;
      this.tag.visible = false; this.stamp.visible = false; this.mapArea.visible = false; this.stampMark.visible = false; this.dust.visible = false; this.countries.forEach((c) => (c.visible = false));
      this.tires.forEach((tr) => (tr.visible = false));
      this.flask.visible = false; this.postcard.visible = false;
      if (id === "detroit") {
        F.root.visible = true;
        const walkIn = clamp01((t - s.ta) / 1.8);
        F.root.position.set(lerp(DT - 6, DT + 2.5, eo(walkIn)), 0, -4.8); F.root.rotation.y = walkIn < 1 ? Math.PI / 2 : 0.25;
        const pat = gest(T.pneus - 0.1, 0.3);
        const shock = t >= T.ingleses - 0.05;
        F.pose({ t, walk: walkIn < 1 ? t * 1.6 : undefined, face: shock ? "angry" : t > T.rei - 0.2 ? "proud" : "smile", blink: blink(1), armR: 0.2 + pat * 1.1, elbowR: 0.3 + pat * 0.4, fwdR: pat * 0.5,
          lean: shock ? 0.18 : 0, squash: shock && t < T.ingleses + 0.3 ? -0.08 : 0 });
        if (t >= T.ingleses - 0.45) {
          B.root.visible = true;
          const k = eo((t - (T.ingleses - 0.45)) / 0.4);
          B.root.position.set(lerp(DT + 9, DT + 4.4, k), 0, -3.4); B.root.rotation.y = -Math.PI / 2 - 0.3;
          const raise = gest(T.ingleses - 0.05, 0.3);
          B.pose({ t, walk: k < 1 ? t * 2 : undefined, face: "grin", blink: blink(2), fwdR: raise * 2.2, elbowR: 0.15, armL: 0.25 });
          this.tag.visible = true;
          B.root.updateMatrixWorld(true);
          const hp = B.armR.tip.getWorldPosition(V(0, 0, 0));
          this.tag.position.copy(hp).add(V(-0.2, 0.35, 0.2)); this.tag.scale.setScalar(0.4 + raise * 0.9);
          this.tag.rotation.set(0, -0.3 + Math.sin(t * 6) * 0.08, Math.sin(t * 4) * 0.1);
        }
      } else if (id === "map") {
        F.root.visible = true;
        F.root.position.set(MAPK.fx, 0, MAPK.fz); F.root.rotation.y = 0;
        // carimbo: no alto (antecipação) -> PÁ no Pará -> segura -> levanta e mostra a marca
        const tS = T.comprou - 0.13, tC = T.comprou, tH = T.comprou + 0.38, tL = tH + 0.3;
        const A = { fwdR: 2.55 + Math.sin(t * 9) * 0.05, elbowR: 0.45, lean: 0.06 }, Cp = { fwdR: 1.57, elbowR: 0.05, lean: -0.3 }, R = { fwdR: 0.95, elbowR: 0.7, lean: -0.08 };
        const mix = (p: typeof A, q: typeof A, u: number) => ({ fwdR: lerp(p.fwdR, q.fwdR, u), elbowR: lerp(p.elbowR, q.elbowR, u), lean: lerp(p.lean, q.lean, u) });
        const ps = t < tS ? A : t < tC ? mix(A, Cp, ((t - tS) / (tC - tS)) ** 2) : t < tH ? Cp : mix(Cp, R, sm((t - tH) / (tL - tH)));
        const cheer = t >= T.paises - 0.1;
        const hopK = cheer ? Math.abs(Math.sin((t - T.paises) * 8)) : 0;
        F.pose({ t, face: cheer ? "laugh" : t > tC + 0.05 ? "grin" : "proud", blink: blink(1), ...ps, squash: t >= tC && t < tC + 0.15 ? 0.06 : 0,
          armL: cheer ? 2.4 + Math.sin(t * 10) * 0.2 : 0.25, elbowL: cheer ? 0.4 : 0.3, hop: cheer ? hopK * 0.05 : 0, nod: t < tC ? 0.25 : 0.15 });
        this.stamp.visible = true;
        F.root.updateMatrixWorld(true);
        const hand = F.armR.tip.getWorldPosition(V(0, 0, 0));
        if (t >= tC && t < tH) this.stamp.position.copy(MAPK.cp);
        else this.stamp.position.copy(hand).add(V(0, -0.25, 0));
        this.stamp.rotation.set(0, 0, 0);
        // marca, terra crescendo, poeirinha, países
        const mk = t >= tC ? back((t - tC) / 0.18) : 0;
        this.stampMark.visible = mk > 0; this.stampMark.scale.set(Math.max(0.001, mk), 1, Math.max(0.001, mk));
        const g = t < tC ? 0 : lerp(0.2, 0.46, sm((t - (T.para - 0.25)) / (T.paises - T.para + 0.15)));
        this.mapArea.visible = g > 0; this.mapArea.scale.set(Math.max(0.001, g), 1, Math.max(0.001, g * 0.86));
        const du = (t - tC) / 0.4;
        this.dust.visible = du >= 0 && du < 1; this.dust.scale.setScalar(1 + du * 3.5); (this.dust.material as THREE.MeshBasicMaterial).opacity = 0.9 * (1 - du);
        this.countries.forEach((c, i) => { const k = pop(t, T.paises - 0.15 + i * 0.25, 0.35); c.visible = k > 0.001; c.scale.setScalar(Math.max(0.001, k)); });
      } else if (id === "luck") {
        F.root.visible = true; F.root.position.set(DT + 2.5, 0, -4.8); F.root.rotation.y = 0.1;
        const hop = Math.abs(Math.sin((t - s.ta) * 7));
        F.pose({ t, face: "cheer", blink: blink(1), armL: 2.3 + Math.sin(t * 9) * 0.2, armR: 2.3 + Math.cos(t * 9) * 0.2, hop: hop * 0.12, squash: (hop - 0.5) * 0.1 });
      } else if (id === "synth") {
        C.root.visible = true; C.root.position.set(DT + 14.2, 0, 7.4); C.root.rotation.y = -0.3;
        const lift = gest(T.azar + 0.4, 0.35);
        C.pose({ t, face: t > T.sintetica - 0.2 ? "cheer" : "proud", blink: blink(3), fwdR: lift * 2.4, elbowR: 0.2, hop: t > T.sintetica ? Math.abs(Math.sin(t * 9)) * 0.08 : 0 });
        this.flask.visible = true;
        C.root.updateMatrixWorld(true); this.flask.position.copy(C.armR.tip.getWorldPosition(V(0, 0, 0))).add(V(0, 0.18, 0));
        // pneus saindo da máquina numa esteira, cada vez mais rápido
        this.tires.forEach((tr, i) => {
          const tt = t - (T.azar + 0.2) - i * 0.28;
          if (tt < 0) return;
          tr.visible = true;
          const x = DT + 18 - tt * 4.5;
          if (x > DT + 9) { tr.position.set(x, 1.55, 4.5); tr.rotation.set(0, 0, tt * 6); }
          else { const ft = (DT + 9 - x) / 4.5; tr.position.set(DT + 9 - ft * 2.5, Math.max(0.42, 1.55 - 6 * ft * ft) + Math.abs(Math.sin(ft * 8)) * 0.3 * Math.exp(-ft * 2), 4.5 + (i % 3 - 1) * 0.8); tr.rotation.set(0, 0, tt * 6); }
        });
      } else if (id === "office") {
        F.root.visible = true; F.root.position.set(DT + 40, 0, -1.3); F.root.rotation.y = 0;
        const shrug = gest(T.pisou - 0.05, 0.3);
        F.pose({ t, face: t > T.nunca2 ? "grin" : "proud", blink: blink(1), fwdR: 0.55, elbowR: 1.35 - shrug * 0.4, fwdL: 0.6 + shrug * 0.3, armL: 0.2 + shrug * 0.9, elbowL: 0.6 + shrug * 0.6, tilt: shrug * 0.18, nod: 0.15 - shrug * 0.15, hop: shrug * 0.03 });
        this.postcard.visible = true;
        F.root.updateMatrixWorld(true);
        this.postcard.position.copy(F.armR.tip.getWorldPosition(V(0, 0, 0))).add(V(-0.1, 0.12, 0.12)); this.postcard.rotation.set(-0.35, 0.2, 0.05);
      }
    }

    // ---------------- SALA DE AULA ----------------
    if (s.place === "cl") {
      const src = this.kids[4];
      this.kids.forEach((k, i) => {
        const d = k.root.position.distanceTo(src.root.position);
        const tSick = i === 4 ? T.espirra : T.turma - 0.25 + d * 0.22;
        const sick = t >= tSick;
        const sn = t - tSick, achoo = sn >= 0 && sn < 0.45 ? Math.sin((sn / 0.45) * Math.PI) : 0;
        const pre = i === 4 && t > T.espirra - 0.6 && t < T.espirra ? (t - (T.espirra - 0.6)) / 0.6 : 0;
        k.root.rotation.y = 0;
        k.pose({ t: t + i, face: sick ? (achoo > 0.2 ? "shock" : "sick") : pre > 0 ? "shock" : "smile", blink: blink(i), lean: pre * 0.25 - achoo * 0.3, squash: achoo * 0.15 - pre * 0.08, hop: achoo * 0.05,
          fwdL: sick ? 1.6 : 0, elbowL: sick ? 1.8 : 0.25, nod: -pre * 0.2 + achoo * 0.25 });
        const headMesh = k.head.children[0] as THREE.Mesh;
        headMesh.material = toon(sick ? "#bcd98c" : (k.look.skin ?? "#ffe0bf"));
      });
      // gotinhas do espirro
      this.sneeze.forEach((d, i) => {
        const tt = t - T.espirra;
        if (tt < 0 || tt > 1.0) { d.visible = false; return; }
        d.visible = true;
        const a = hash(i) * Math.PI - Math.PI / 2, e = hash(i + 7) * 0.8 - 0.2, v = 3 + hash(i + 3) * 3;
        const p = src.root.position;
        d.position.set(p.x + Math.sin(a) * v * tt, 1.0 + e * v * tt - 2 * tt * tt, p.z - Math.cos(a) * v * tt * 0.3 + v * tt * 0.6);
      });
    }

    // ---------------- CIDADE NOVA ----------------
    if (s.place === "bt") {
      this.btTrees.forEach((g, i) => { const k = pop(t, T.nova - 0.4 + (i % 10) * 0.05 + Math.floor(i / 10) * 0.12, 0.35); g.scale.setScalar(Math.max(0.001, k)); g.visible = k > 0.001; });
      const k = pop(t, T.abaixo - 0.2, 0.4); this.btTower.scale.set(1, Math.max(0.001, k), 1);
    }
    // trava da câmera: nenhum boneco a menos de 0,8 m da lente (se acontecer, some e avisa)
    const hp = new THREE.Vector3();
    for (const ch of this.allChars) {
      let o: THREE.Object3D | null = ch.root, vis = true;
      while (o) { if (!o.visible) { vis = false; break; } o = o.parent; }
      if (!vis) continue;
      ch.root.updateMatrixWorld(true);
      ch.head.getWorldPosition(hp);
      const d = hp.distanceTo(cam.position);
      const body = ch.root.getWorldPosition(new THREE.Vector3()).add(V(0, 0.7 * ch.root.scale.y, 0)).distanceTo(cam.position);
      if (d < 0.8 || body < 0.7) { ch.root.visible = false; const msg = `CAM_PERTO f=${Math.round(f)} cena=${id} d=${Math.min(d, body).toFixed(2)}`; this.camWarn.push(msg); if (typeof console !== "undefined") console.warn(msg); }
    }
    return focus;
  }
}

// ------------------------------------------------------------------ câmera
type Cam = { pos: THREE.Vector3; look: THREE.Vector3; fov: number; roll: number; shadowR?: number };
type Key = { t: number; pos: [number, number, number]; look: [number, number, number]; fov: number; roll?: number; cut?: boolean };
const K = (t: number, pos: [number, number, number], look: [number, number, number], fov: number, roll = 0, cut = false): Key => ({ t, pos, look, fov, roll, cut });
const S = (id: string) => SHOTS.find((s) => s.id === id)!;
const KEYS: Record<string, Key[]> = {
  // do céu, atravessando as nuvens, a Amazônia, o rio, mergulho até a fábrica na clareira
  aerial: [K(0, [-250, 520, 470], [-40, 0, 40], 52), K(1.3, [-150, 262, 290], [10, 0, -10], 54), K(2.5, [-60, 110, 150], [25, 0, -20], 50),
    K(3.7, [22, 24, 38], [32, 3, -4], 46), K(S("aerial").tb, [36.5, 3.4, 9.8], [31.5, 0.9, -1.2], 50, -0.04)],
  cup: [K(S("cup").ta, [PL + 14.4, 1.6, 13.2], [PL + 13.6, 1.25, 8.4], 40), K(T.prestasse - 0.95, [PL + 14.35, 1.55, 12.3], [PL + 13.7, 1.2, 8.4], 37), K(T.prestasse - 0.6, [PL + 14.15, 1.85, 9.7], [PL + 14.0, 1.3, 8.35], 34), K(T.prestasse + 0.5, [PL + 14.12, 1.8, 9.55], [PL + 14.0, 1.27, 8.35], 33), K(S("cup").tb, [PL + 14.3, 1.5, 12.0], [PL + 13.5, 1.2, 8.4], 36, 0.05)],
  detroit: [K(S("detroit").ta, [DT - 10, 6, 16], [DT, 5, -16], 50), K(T.rei - 0.15, [DT - 2, 2.4, 9], [DT + 1.5, 2.2, -8], 44), K(T.rei - 0.1, [DT + 0.6, 1.5, 0.6], [DT + 2.4, 1.6, -4.8], 36, 0, true), K(T.pneus + 0.6, [DT + 3.6, 1.5, 0.4], [DT + 2.6, 1.45, -4.8], 34, 0.03), K(T.ingleses - 0.3, [DT + 1.6, 1.7, 2.6], [DT + 3.4, 1.4, -4.2], 40, 0, true), K(S("detroit").tb, [DT + 2.4, 1.6, 1.4], [DT + 3.4, 1.45, -4.0], 34, 0.05)],
  map: [K(S("map").ta, [MAPK.cp.x + 0.35, 2.25, 6.55], [MAPK.cp.x, 0.85, 4.75], 46), K(T.comprou + 0.1, [MAPK.cp.x + 0.25, 2.1, 6.35], [MAPK.cp.x, 0.8, 4.78], 44), K(T.paises - 0.25, [MAPK.cp.x + 0.05, 2.45, 6.75], [MAPK.cp.x - 0.08, 0.9, 4.75], 46), K(S("map").tb, [MAPK.cp.x - 0.1, 2.4, 6.6], [MAPK.cp.x - 0.1, 0.92, 4.75], 44, -0.04)],
  ship: [K(S("ship").ta, [16, 4, 60], [-10, 3.2, 28], 52), K(S("ship").tb, [11, 4, 55], [-2, 3.4, 27], 50)],
  street: [K(S("street").ta, [0, 2.2, 8], [0, 3.0, -30], 50), K(T.piscina - 0.35, [2, 2.6, 9], [0, 3.0, -40], 46), K(T.piscina - 0.3, [7, 3.4, 11], [16, 0.4, 2], 46, 0, true), K(T.golfe - 0.6, [9, 3.0, 9.5], [16, 0.4, 2], 42), K(T.golfe - 0.55, [-13, 2.4, 8.5], [-20, 1.3, 2], 44, 0, true), K(S("street").tb, [-14, 2.2, 7.5], [-20, 1.4, 2], 38)],
  food: [K(S("food").ta, [-3.8, 2.4, -29.2], [-11.6, 1.2, -26.4], 46), K(T.bebida - 0.2, [-4.2, 2.0, -28.4], [-11.6, 1.2, -26.8], 44), K(S("food").tb, [-5.6, 1.7, -27.8], [-11.6, 1.25, -27.2], 36, 0.04)],
  laugh: [K(S("laugh").ta, [-4.2, 1.6, 12.5], [-10, 1.3, 4], 44), K(T.riram - 0.1, [-6.8, 1.6, 12.6], [-4.8, 1.3, 7.4], 38, 0, true), K(T.golfe2 - 0.1, [-19.6, 1.5, 6.0], [-17.0, 1.3, 3.2], 40, 0, true), K(S("laugh").tb, [-20.0, 1.6, 6.6], [-17.0, 1.6, 3.2], 46, -0.05)],
  laugh2: [K(S("laugh2").ta, [PL - 1.6, 1.4, 9.5], [PL - 1.6, 1.6, 2.4], 42), K(S("laugh2").tb, [PL - 1.6, 1.35, 8.4], [PL - 1.6, 1.5, 2.4], 38)],
  native: [K(S("native").ta, [NAT - 6, 1.6, NATZ + 7], [NAT, 3.0, NATZ - 4], 46), K(T.sozinha + 0.2, [NAT - 2, 2.6, NATZ + 4], [NAT, 3.6, NATZ - 4], 42), K(T.longe - 0.6, [NAT + 2, 4.5, NATZ - 6], [NAT + 18, 3.6, NATZ - 26], 40), K(S("native").tb, [NAT + 7, 5, NATZ - 9], [NAT + 18, 3.2, NATZ - 26], 34)],
  rows: [K(S("rows").ta, [PL + 26, 14, 16], [PL, 1, -16], 46), K(T.colada, [PL + 8, 20, 22], [PL, 0, -18], 46), K(S("rows").tb, [PL - 12, 18, 18], [PL, 0, -20], 44, 0.04)],
  sabe: [K(S("sabe").ta, [PL - 1.5, 1.6, 7.6], [PL - 1.6, 1.3, 3.0], 38), K(S("sabe").tb, [PL - 1.5, 1.55, 6.9], [PL - 1.6, 1.35, 3.0], 34)],
  class: [K(S("class").ta, [CL + 1.8, 4.2, 6.4], [CL, 0.7, -0.6], 50), K(T.espirra - 0.2, [CL + 0.5, 2.7, 3.9], [CL, 0.8, -1.4], 42), K(S("class").tb, [CL - 0.6, 3.6, 5.0], [CL, 0.7, -0.6], 50, 0.04)],
  blight: [K(S("blight").ta, [PL + 18, 18, 22], [PL, 2, -20], 46), K(S("blight").tb, [PL + 10, 12, 10], [PL, 2.5, -22], 44)],
  tray: [K(S("tray").ta, [-12.2, 1.9, -22.4], [-7.6, 1.1, -24.8], 48), K(S("tray").tb, [-11.9, 1.8, -23.0], [-7.6, 1.1, -24.8], 44)],
  noon: [K(S("noon").ta, [PL - 1, 1.0, 10], [PL + 2, 4.0, -2], 50), K(S("noon").tb, [PL - 0.5, 1.1, 8], [PL + 2, 3.6, -2], 46)],
  riot: [K(S("riot").ta, [5, 3.2, -12], [-7, 1.6, -25], 46), K(T.quebraram - 0.1, [1.5, 2.0, -16.5], [-7, 1.8, -25], 50, 0.06), K(S("riot").tb, [4, 2.8, -20], [-7, 1.8, -25], 54, -0.04)],
  flee: [K(S("flee").ta, [9, 2.6, 40], [3, 1.4, 6], 44), K(T.barcos + 0.2, [10, 2.4, 38], [8, 1.0, 19], 46), K(S("flee").tb, [11, 2.4, 40], [17.5, 0.8, 27], 44)],
  luck: [K(S("luck").ta, [DT + 2.6, 1.6, 0.6], [DT + 2.5, 1.4, -4.8], 40), K(S("luck").tb, [DT + 2.6, 1.6, -0.6], [DT + 2.5, 1.4, -4.8], 36)],
  newtown: [K(S("newtown").ta, [BT + 4, 12, 24], [BT, 1, -14], 46), K(S("newtown").tb, [BT + 10, 9, 16], [BT + 6, 3, -20], 44)],
  synth: [K(S("synth").ta, [DT + 7.5, 2.0, 12.5], [DT + 14.5, 1.4, 5.2], 46), K(T.sintetica - 0.8, [DT + 12.2, 2.4, 13.4], [DT + 14.5, 1.3, 5.2], 44), K(T.sintetica - 0.75, [DT + 15.4, 1.6, 10.2], [DT + 14.2, 1.5, 7.4], 36, 0, true), K(S("synth").tb, [DT + 15.0, 1.55, 9.6], [DT + 14.2, 1.5, 7.4], 32, 0.04)],
  key: [K(S("key").ta, [3.5, 2.6, 13], [-0.1, 1.5, 3.2], 44), K(T.neto - 0.2, [0.4, 1.8, 9.6], [-0.1, 1.3, 3.2], 44), K(T.neto - 0.15, [1.9, 1.55, 5.6], [-0.4, 1.4, 3.1], 38, 0, true), K(S("key").tb, [1.6, 1.5, 5.2], [-0.3, 1.4, 3.2], 34, -0.03)],
  money: [K(S("money").ta, [0.2, 1.9, 9.0], [-0.2, 2.0, 2.0], 48), K(S("money").tb, [0.6, 2.5, 11.0], [-0.2, 2.3, 1.0], 54)],
  tiny: [K(S("tiny").ta, [-0.1, 1.6, 7.6], [-0.1, 1.2, 3.2], 40), K(T.mil - 0.12, [-0.3, 1.5, 6.4], [-0.6, 1.2, 3.0], 36), K(S("tiny").tb, [-0.35, 1.5, 6.0], [-0.65, 1.25, 3.0], 32, -0.06)],
  office: [K(S("office").ta, [DT + 41.2, 1.9, 3.6], [DT + 40, 1.45, -1.3], 38), K(S("office").tb, [DT + 40.9, 1.8, 2.8], [DT + 40, 1.45, -1.3], 32)],
  empty: [K(S("empty").ta, [1.5, 3, 16], [-5, 8, -60], 44), K(S("empty").tb, [16, 18, 46], [-6, 12, -70], 46)],
};
const SPLINE = new Set(["aerial"]);
const SHADOW_R: Record<string, number> = { aerial: 70, rows: 45, blight: 45, newtown: 45, empty: 70, ship: 40, street: 35, flee: 35, native: 40, money: 18 };
export const camAt = (f: number): Cam => {
  const t = f / FPS, s = shotAt(f), ks = KEYS[s.id];
  let i = 0;
  while (i < ks.length - 1 && t >= ks[i + 1].t) i++;
  const a = ks[i], b = ks[Math.min(i + 1, ks.length - 1)];
  let u = b.t > a.t ? (t - a.t) / (b.t - a.t) : 0;
  if (b.cut) u = 0;
  let w = sm(u);
  let L = (x: [number, number, number], y: [number, number, number]) => V(lerp(x[0], y[0], w), lerp(x[1], y[1], w), lerp(x[2], y[2], w));
  if (SPLINE.has(s.id)) {
    // voo contínuo (sem parar em cada chave): Catmull-Rom com o tempo da cena inteira suavizado
    const T0 = ks[0].t, T1 = ks[ks.length - 1].t;
    const g = T0 + (T1 - T0) * (0.5 - 0.5 * Math.cos(Math.PI * clamp01((t - T0) / (T1 - T0))));
    let j = 0;
    while (j < ks.length - 2 && g >= ks[j + 1].t) j++;
    const uu = clamp01((g - ks[j].t) / (ks[j + 1].t - ks[j].t));
    const P = (k: number) => ks[Math.max(0, Math.min(ks.length - 1, k))];
    const cr = (f0: number, f1: number, f2: number, f3: number) => 0.5 * (2 * f1 + (-f0 + f2) * uu + (2 * f0 - 5 * f1 + 4 * f2 - f3) * uu * uu + (-f0 + 3 * f1 - 3 * f2 + f3) * uu * uu * uu);
    const C = (sel: (k: Key) => [number, number, number]) => V(...([0, 1, 2].map((c) => cr(sel(P(j - 1))[c], sel(P(j))[c], sel(P(j + 1))[c], sel(P(j + 2))[c])) as [number, number, number]));
    const pos = C((k) => k.pos), look = C((k) => k.look);
    return { pos, look, fov: lerp(P(j).fov, P(j + 1).fov, uu), roll: lerp(P(j).roll ?? 0, P(j + 1).roll ?? 0, uu), shadowR: SHADOW_R[s.id] };
  }
  void L;
  // tremida curtinha nos impactos
  const kicks = [T.nunca, T.ingleses, T.comprou + 0.05, T.proibida, T.riram, T.espirra, T.quebraram, T.cansaram, T.vinte, T.mil, T.azar, T.pisou];
  const kick = kicks.reduce((acc, k) => { const d = t - k; return d >= 0 && d < 0.23 ? acc + (1 - d / 0.23) * 0.035 * (Math.round(d * FPS) % 2 ? 1 : -1) : acc; }, 0);
  // soco de zoom nos impactos: a lente fecha rápido e volta devagar
  const punch = kicks.reduce((acc, k) => { const d = t - k + 0.05; return d >= 0 && d < 0.7 ? Math.max(acc, d < 0.1 ? d / 0.1 : 1 - (d - 0.1) / 0.6) : acc; }, 0);
  const pos = L(a.pos, b.pos); pos.x += kick;
  return { pos, look: L(a.look, b.look), fov: lerp(a.fov, b.fov, w) * (1 - 0.1 * sm(punch)), roll: lerp(a.roll ?? 0, b.roll ?? 0, w), shadowR: SHADOW_R[s.id] };
};
/** foco da lente: o que a câmera olha; nos planos abertos a lente fica nítida (cInf baixo, ver Fordlandia.tsx) */
export const focusAt = (f: number): THREE.Vector3 => camAt(f).look.clone();
/** desfoque por cena (px a 1080) */
export const blurAt = (f: number) => {
  const id = shotAt(f).id;
  if (id === "aerial") return f / FPS > 4.1 ? 10 : 0; // no fim do mergulho foca nos trabalhadores
  if (["rows", "blight", "newtown", "empty", "ship", "flee", "money"].includes(id)) return 0;
  if (["street", "native", "riot", "noon", "class"].includes(id)) return 7;
  return 15;
};
