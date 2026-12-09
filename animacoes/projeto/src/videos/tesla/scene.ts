// "Nikola Tesla" — short de ~74 s em 3D, sobre a narração do próprio usuário (words.json).
// Vários lugares num mundo só, cada um deslocado em x: laboratório (LAB), bancada (BEN), cidade (CITY), palco (STG),
// torre (TWR), sala dos industriais (BRD), auditório (HALL), hotel (HOT), fachada do hotel (EXT), arquivo (ARC),
// casa do sobrinho (NEP), depósito (WARE).
import * as THREE from "three";
import { Char, toon, Look } from "../fordlandia/chars";
import { NOINK } from "../pisa/ink";

export const FPS = 30;
// ------------------------------------------------------------------ tempos (s) — tirados de words.json
export const T = {
  sumiram: 1.5, nikola: 2.44, genios: 6.4, nikola2: 7.52, radio: 10.64, raiox: 11.06, laser: 11.78, motor: 12.14, lampadas: 13.54,
  correntes: 14.94, hoje: 16.46, fora: 17.16, credito: 19.74, ficando: 21.24, injusticado: 22.92, principalmente: 24.28,
  eletricidade: 27.0, gratuito: 27.5, todo: 28.38, infelizmente: 28.98, perigo: 31.4, lucravam: 33.26, fortunas: 33.7,
  disponibilizar: 35.58, graca: 36.46, imagem: 37.06, denegrida: 37.46, vezes: 38.88, serio: 40.62, muito: 42.0, pensava: 43.32,
  cem: 45.36, celulares: 46.46, wifi: 47.22, mas: 47.86, sozinho: 49.88, falido: 50.58, anos: 51.68, enterro: 53.06, fbi: 53.6,
  pertences: 54.82, fucar: 56.74, projetos: 57.32, energia: 59.5, raio: 61.04, discos: 62.36, seus: 63.48, sobrinho: 64.76,
  herdeiro: 65.92, mas2: 66.46, especulacoes: 66.68, devolvidos: 69.24,
  fim: 74.25,
};
export const TOTAL = Math.round(T.fim * FPS);

export type Light = "day" | "golden" | "night";
type Place = "lab" | "ben" | "city" | "stg" | "twr" | "brd" | "hall" | "hot" | "ext" | "arc" | "nep" | "ware";
const OX: Record<Place, number> = { lab: 0, ben: 1000, city: 2000, stg: 3000, twr: 4000, brd: 5000, hall: 6000, hot: 7000, ext: 8000, arc: 9000, nep: 10000, ware: 11000 };
const SHOT_DEF: { id: string; t: number; place: Place; light: Light }[] = [
  { id: "hook", t: 0, place: "lab", light: "night" },
  { id: "intro", t: T.nikola - 0.1, place: "lab", light: "night" },
  { id: "bench", t: T.nikola2 - 0.1, place: "ben", light: "night" },
  { id: "city", t: T.correntes - 0.2, place: "city", light: "night" },
  { id: "stage", t: T.fora - 0.1, place: "stg", light: "day" },
  { id: "tower", t: T.principalmente - 0.1, place: "twr", light: "golden" },
  { id: "board", t: T.infelizmente - 0.1, place: "brd", light: "day" },
  { id: "hall", t: T.vezes - 0.1, place: "hall", light: "day" },
  { id: "dream", t: T.muito - 0.1, place: "lab", light: "night" },
  { id: "hotel", t: T.mas - 0.08, place: "hot", light: "night" },
  { id: "seize", t: 52.15, place: "ext", light: "night" },
  { id: "snoop", t: T.fucar - 0.7, place: "arc", light: "night" },
  { id: "nephew", t: T.seus - 0.1, place: "nep", light: "day" },
  { id: "ware", t: T.mas2 - 0.1, place: "ware", light: "night" },
];
export type Shot = { id: string; a: number; b: number; ta: number; tb: number; place: Place; light: Light };
export const SHOTS: Shot[] = SHOT_DEF.map((s, i) => {
  const tb = i + 1 < SHOT_DEF.length ? SHOT_DEF[i + 1].t : T.fim + 5;
  return { ...s, ta: s.t, tb, a: Math.round(s.t * FPS), b: Math.round(tb * FPS) };
});
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
const S = (id: string) => SHOTS.find((s) => s.id === id)!;
// flash branco: Tesla reaparece, a torre, a polícia chega, a caixa abre
export const FLASHES = [S("intro").a, S("tower").a, Math.round(T.fbi * FPS) - 1, Math.round(T.devolvidos * FPS)];

// ------------------------------------------------------------------ utilidades
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const sm = (x: number) => { const u = clamp01(x); return u * u * u * (u * (6 * u - 15) + 10); };
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const back = (x: number) => { const u = clamp01(x), c1 = 1.9, c3 = c1 + 1; return 1 + c3 * (u - 1) ** 3 + c1 * (u - 1) ** 2; };
const pop = (t: number, t0: number, d = 0.35) => (t < t0 ? 0 : back((t - t0) / d));
const hash = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const canvasTex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, rep?: [number, number]) => {
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
  draw(cv.getContext("2d")!);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); }
  return t;
};
const FONT = (s: number) => `800 ${s}px Helvetica, Arial, sans-serif`;
const GRADM = (toon("#fff") as THREE.MeshToonMaterial).gradientMap;
const toonTex = (map: THREE.Texture) => new THREE.MeshToonMaterial({ map, gradientMap: GRADM });
const unlit = (map: THREE.Texture, transparent = false) => new THREE.MeshBasicMaterial({ map, toneMapped: false, transparent, side: THREE.DoubleSide });
const glow = (r: number, g: number, b: number, opacity = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g, b), toneMapped: false, transparent: opacity < 1, opacity, depthWrite: opacity >= 1 });
const mesh = (g: THREE.BufferGeometry, m: THREE.Material, pos: THREE.Vector3, opts: { cast?: boolean; recv?: boolean; noink?: boolean } = {}) => {
  const x = new THREE.Mesh(g, m);
  x.position.copy(pos);
  x.castShadow = opts.cast ?? true; x.receiveShadow = opts.recv ?? true;
  if (opts.noink) x.layers.set(NOINK);
  return x;
};
const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
const placeStick = (m: THREE.Object3D, p1: THREE.Vector3, p2: THREE.Vector3) => {
  const d = p2.clone().sub(p1), L = d.length();
  m.position.copy(p1).addScaledVector(d, 0.5); m.scale.set(1, Math.max(0.001, L), 1);
  if (L > 1e-6) m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
};
const show = (o: THREE.Object3D, k: number) => { o.visible = k > 0.001; o.scale.setScalar(Math.max(0.001, k)); };

// ------------------------------------------------------------------ raios
const BOLT = glow(2.6, 2.7, 4.2);
const BOLT2 = glow(1.6, 1.2, 3.6);
const RED = glow(4.0, 0.5, 0.4);
class Bolt {
  g = new THREE.Group(); segs: THREE.Mesh[] = []; core: THREE.Mesh[] = [];
  constructor(n: number, r: number, mat: THREE.Material = BOLT2) {
    for (let i = 0; i < n; i++) {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 5), mat); m.layers.set(NOINK); m.castShadow = false;
      const c = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.45, r * 0.45, 1, 5), BOLT); c.layers.set(NOINK); c.castShadow = false; c.renderOrder = 3;
      this.segs.push(m); this.core.push(c); this.g.add(m, c);
    }
  }
  set(a: THREE.Vector3, b: THREE.Vector3, seed: number, jit = 0.18) {
    const n = this.segs.length, d = b.clone().sub(a), L = d.length();
    const up = Math.abs(d.y / Math.max(L, 1e-6)) > 0.9 ? V(1, 0, 0) : V(0, 1, 0);
    const p1 = d.clone().cross(up).normalize(), p2 = d.clone().cross(p1).normalize();
    let prev = a.clone();
    for (let i = 1; i <= n; i++) {
      const u = i / n, e = i === n ? 0 : Math.sin(u * Math.PI) * 0.7 + 0.3;
      const q = a.clone().addScaledVector(d, u)
        .addScaledVector(p1, (hash(seed + i * 7.3) - 0.5) * 2 * jit * L * e / Math.sqrt(n / 4))
        .addScaledVector(p2, (hash(seed + i * 3.1) - 0.5) * 2 * jit * L * e / Math.sqrt(n / 4));
      placeStick(this.segs[i - 1], prev, q); placeStick(this.core[i - 1], prev, q); prev = q;
    }
    this.g.visible = true;
  }
}

// ------------------------------------------------------------------ peças
const brickTex = (base: string, line: string, rep: [number, number]) => canvasTex(256, 256, (g) => {
  g.fillStyle = base; g.fillRect(0, 0, 256, 256); g.strokeStyle = line; g.lineWidth = 4;
  for (let y = 0; y < 256; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); for (let x = (y / 32) % 2 ? 32 : 0; x < 256; x += 64) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 32); g.stroke(); } }
}, rep);
const plankTex = (base: string, line: string, rep: [number, number]) => canvasTex(256, 256, (g) => {
  g.fillStyle = base; g.fillRect(0, 0, 256, 256); g.strokeStyle = line; g.lineWidth = 3;
  for (let x = 0; x < 256; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); }
  for (let i = 0; i < 12; i++) { const x = (i * 53) % 256, y = (i * 97) % 256; g.beginPath(); g.moveTo(x - 10, y); g.lineTo(x + 10, y); g.stroke(); }
}, rep);
/** sala sem parede da frente nem teto (a câmera entra pela frente); paredes não fazem sombra */
const room = (cx: number, w: number, d: number, h: number, wall: THREE.Material, floor: THREE.Material, sides = true) => {
  const g = new THREE.Group();
  g.add(mesh(new THREE.PlaneGeometry(w, d + 20).rotateX(-Math.PI / 2), floor, V(cx, 0, 10 - 0), { cast: false }));
  g.add(mesh(box(w, h, 0.3), wall, V(cx, h / 2, -d / 2), { cast: false }));
  if (sides) for (const s of [-1, 1]) g.add(mesh(box(0.3, h, d), wall, V(cx + (s * w) / 2, h / 2, 0), { cast: false }));
  return g;
};
const lampPost = () => {
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(0.07, 0.1, 3.6, 8), toon("#24262c"), V(0, 1.8, 0)));
  g.add(mesh(box(0.34, 0.42, 0.34), toon("#24262c"), V(0, 3.75, 0)));
  const l = mesh(new THREE.SphereGeometry(0.15, 12, 8), glow(3, 2.4, 1.3), V(0, 3.72, 0), { cast: false, noink: true }); g.add(l);
  return g;
};
const house = (wall: string, roof: string, w = 5, h = 3.4, d = 4.5) => {
  const g = new THREE.Group();
  g.add(mesh(box(w, h, d), toon(wall), V(0, h / 2, 0)));
  const rr = (w / 2) * 1.22;
  const r = mesh(new THREE.CylinderGeometry(rr, rr, d + 0.4, 3, 1), toon(roof), V(0, h + 0.22 * rr, 0)); r.rotation.x = -Math.PI / 2; r.scale.set(1, 1, 0.45); g.add(r);
  const wins: THREE.Mesh[] = [];
  for (const x of [-w / 3.2, w / 3.2]) { const m = mesh(box(0.8, 0.9, 0.06), new THREE.MeshBasicMaterial({ color: "#2a3348", toneMapped: false }), V(x, h * 0.55, d / 2 + 0.03), { cast: false }); wins.push(m); g.add(m); }
  g.add(mesh(box(0.85, 1.8, 0.06), toon("#5a3420"), V(0, 0.9, d / 2 + 0.03), { cast: false }));
  g.userData.wins = wins;
  return g;
};
const setWin = (h: THREE.Object3D, on: number) => (h.userData.wins as THREE.Mesh[]).forEach((m) => (m.material as THREE.MeshBasicMaterial).color.setRGB(lerp(0.16, 2.6, on), lerp(0.2, 2.0, on), lerp(0.28, 0.9, on)));
/** a bobina de Tesla: base, cilindro com espiras de cobre, anel no topo */
const coil = () => {
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(1.1, 1.3, 0.5, 24), toon("#3a2e2a"), V(0, 0.25, 0)));
  const ct = canvasTex(64, 256, (c) => { c.fillStyle = "#b8743a"; c.fillRect(0, 0, 64, 256); c.fillStyle = "#7a4520"; for (let y = 0; y < 256; y += 8) c.fillRect(0, y, 64, 3); });
  g.add(mesh(new THREE.CylinderGeometry(0.45, 0.45, 4.2, 24), toonTex(ct), V(0, 2.6, 0)));
  g.add(mesh(new THREE.TorusGeometry(1.0, 0.32, 14, 36).rotateX(Math.PI / 2), toon("#c9ccd2"), V(0, 4.95, 0)));
  g.add(mesh(new THREE.SphereGeometry(0.5, 20, 12), toon("#c9ccd2"), V(0, 5.0, 0)));
  return g;
};
const chair = (col = "#6a2a2a") => {
  const g = new THREE.Group();
  g.add(mesh(box(0.7, 0.12, 0.7), toon(col), V(0, 0.5, 0)));
  g.add(mesh(box(0.7, 0.8, 0.12), toon(col), V(0, 0.95, -0.3)));
  for (const x of [-0.3, 0.3]) for (const z of [-0.3, 0.3]) g.add(mesh(box(0.06, 0.5, 0.06), toon("#3a2418"), V(x, 0.25, z)));
  return g;
};
const table = (w: number, d: number, h = 0.85, col = "#7a4a2a") => {
  const g = new THREE.Group();
  g.add(mesh(box(w, 0.1, d), toon(col), V(0, h, 0)));
  for (const x of [-w / 2 + 0.1, w / 2 - 0.1]) for (const z of [-d / 2 + 0.1, d / 2 - 0.1]) g.add(mesh(box(0.08, h, 0.08), toon("#3a2418"), V(x, h / 2, z)));
  return g;
};
const crate = (s = 0.9, col = "#b8894a") => {
  const g = new THREE.Group();
  g.add(mesh(box(s, s * 0.8, s), toon(col), V(0, s * 0.4, 0)));
  for (const y of [0.1, 0.7]) g.add(mesh(box(s * 1.02, 0.06, s * 1.02), toon("#6a4a2a"), V(0, s * y, 0)));
  return g;
};
const carBlack = () => {
  const g = new THREE.Group(), k = toon("#16151a");
  g.add(mesh(box(1.7, 0.7, 4.2), k, V(0, 0.75, 0)));
  g.add(mesh(box(1.5, 0.8, 2.0), k, V(0, 1.45, -0.3)));
  g.add(mesh(box(1.42, 0.55, 0.05), new THREE.MeshBasicMaterial({ color: "#2a3348" }), V(0, 1.5, 0.71), { cast: false }));
  for (const x of [-0.85, 0.85]) for (const z of [-1.4, 1.4]) { const w = mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.3, 18), toon("#0d0c10"), V(x, 0.42, z)); w.rotation.z = Math.PI / 2; g.add(w); }
  for (const x of [-0.55, 0.55]) g.add(mesh(new THREE.SphereGeometry(0.14, 10, 8), glow(3, 2.6, 1.6), V(x, 0.85, 2.12), { cast: false, noink: true }));
  return g;
};
const pigeon = (col = "#a7acb8") => {
  const g = new THREE.Group();
  const b = mesh(new THREE.SphereGeometry(0.12, 12, 9), toon(col), V(0, 0.12, 0)); b.scale.set(0.8, 0.8, 1.25); g.add(b);
  const h = new THREE.Group(); h.name = "head"; h.position.set(0, 0.24, 0.1); g.add(h);
  h.add(mesh(new THREE.SphereGeometry(0.06, 10, 8), toon("#6a7488"), V(0, 0, 0)));
  h.add(mesh(new THREE.ConeGeometry(0.018, 0.05, 6).rotateX(Math.PI / 2), toon("#e0a040"), V(0, -0.005, 0.07)));
  g.add(mesh(new THREE.ConeGeometry(0.07, 0.18, 6).rotateX(-Math.PI / 2 - 0.4), toon("#6a7488"), V(0, 0.12, -0.18)));
  return g;
};
const moneyStack = () => { const g = new THREE.Group(); for (let i = 0; i < 4; i++) g.add(mesh(box(0.34, 0.07, 0.16), toon(i % 2 ? "#6aa860" : "#5a9a52"), V(0, 0.035 + i * 0.07, 0))); return g; };
const coins = () => { const g = new THREE.Group(); for (let i = 0; i < 6; i++) g.add(mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.025, 14), toon("#e8b83a"), V(0, 0.013 + i * 0.026, 0))); return g; };
const bill = () => mesh(new THREE.PlaneGeometry(0.3, 0.14), new THREE.MeshToonMaterial({ color: "#7ab870", gradientMap: GRADM, side: THREE.DoubleSide }), V(0, 0, 0), { cast: false });
const teslaFaceDraw = (g: CanvasRenderingContext2D, x: number, y: number, s: number) => {
  g.fillStyle = "#f3d3b5"; g.beginPath(); g.ellipse(x, y, 60 * s, 74 * s, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#1a1416"; g.beginPath(); g.ellipse(x, y - 52 * s, 64 * s, 34 * s, 0, Math.PI, 0); g.fill();
  g.fillRect(x - 64 * s, y - 54 * s, 128 * s, 16 * s);
  g.beginPath(); g.ellipse(x - 22 * s, y, 7 * s, 9 * s, 0, 0, 7); g.ellipse(x + 22 * s, y, 7 * s, 9 * s, 0, 0, 7); g.fill();
  g.beginPath(); g.ellipse(x - 16 * s, y + 30 * s, 22 * s, 8 * s, 0.2, 0, 7); g.ellipse(x + 16 * s, y + 30 * s, 22 * s, 8 * s, -0.2, 0, 7); g.fill();
};
const portraitTex = canvasTex(256, 320, (g) => {
  g.fillStyle = "#c9a24a"; g.fillRect(0, 0, 256, 320); g.fillStyle = "#3a3048"; g.fillRect(18, 18, 220, 284);
  g.fillStyle = "#24222c"; g.beginPath(); g.ellipse(128, 300, 100, 80, 0, Math.PI, 0); g.fill();
  teslaFaceDraw(g, 128, 150, 1.05);
});
const paperTex = canvasTex(512, 640, (g) => {
  g.fillStyle = "#efe8d6"; g.fillRect(0, 0, 512, 640);
  g.fillStyle = "#1d1b22"; g.font = FONT(64); g.textAlign = "center"; g.fillText("THE DAILY", 256, 80);
  g.fillRect(30, 100, 452, 6);
  g.font = FONT(78); g.fillText("TESLA É", 256, 196); g.fillText("LOUCO!", 256, 280);
  g.fillStyle = "#d9d2c0"; g.fillRect(40, 310, 210, 250); teslaFaceDraw(g, 145, 435, 0.95);
  g.strokeStyle = "#d81e2a"; g.lineWidth = 16; g.beginPath(); g.moveTo(52, 322); g.lineTo(238, 548); g.moveTo(238, 322); g.lineTo(52, 548); g.stroke();
  g.fillStyle = "#6a6458"; for (let y = 320; y < 600; y += 22) g.fillRect(272, y, 200, 9);
});
const folderTex = canvasTex(512, 384, (g) => {
  g.fillStyle = "#d8b57a"; g.fillRect(0, 0, 512, 384);
  g.save(); g.translate(256, 180); g.rotate(-0.18); g.strokeStyle = "#c8202a"; g.lineWidth = 12; g.strokeRect(-200, -60, 400, 120);
  g.fillStyle = "#c8202a"; g.font = FONT(84); g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("TOP SECRET", 0, 4); g.restore();
  g.fillStyle = "#1d1b22"; g.font = FONT(34); g.textAlign = "left"; g.fillText("N. TESLA", 30, 350);
});
const blueTex = canvasTex(512, 384, (g) => {
  g.fillStyle = "#2a5aa8"; g.fillRect(0, 0, 512, 384); g.strokeStyle = "rgba(255,255,255,.18)"; g.lineWidth = 2;
  for (let x = 0; x < 512; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 384); g.stroke(); }
  for (let y = 0; y < 384; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
  g.strokeStyle = "#eef4ff"; g.lineWidth = 5;
  g.strokeRect(60, 220, 90, 120); g.beginPath(); g.arc(105, 200, 34, 0, 7); g.stroke();
  g.beginPath(); g.moveTo(140, 200); g.lineTo(470, 150); g.stroke();
  g.beginPath(); g.ellipse(340, 300, 110, 26, 0, 0, 7); g.stroke(); g.beginPath(); g.ellipse(340, 286, 46, 30, 0, Math.PI, 0); g.stroke();
});
const xrayTex = canvasTex(256, 320, (g) => {
  g.fillStyle = "#0e1a2a"; g.fillRect(0, 0, 256, 320); g.strokeStyle = "#cfe6ff"; g.lineCap = "round";
  g.lineWidth = 14; g.beginPath(); g.moveTo(110, 310); g.lineTo(118, 210); g.moveTo(150, 310); g.lineTo(140, 210); g.stroke();
  const fingers: [number, number, number][] = [[80, 120, -0.5], [105, 60, -0.15], [130, 50, 0], [155, 62, 0.15], [180, 90, 0.35]];
  g.lineWidth = 11; for (const [x, y] of fingers) { g.beginPath(); g.moveTo(130, 200); g.lineTo(x, y + 60); g.stroke(); g.beginPath(); g.moveTo(x, y + 52); g.lineTo(x + (x - 130) * 0.15, y); g.stroke(); }
});
const boardTex = canvasTex(512, 256, (g) => {
  g.fillStyle = "#1f3a2c"; g.fillRect(0, 0, 512, 256); g.strokeStyle = "#eef0e8"; g.lineWidth = 5;
  g.beginPath(); for (let x = 20; x < 300; x += 2) { const y = 128 + Math.sin(x / 22) * 60; if (x === 20) g.moveTo(x, y); else g.lineTo(x, y); } g.stroke();
  g.beginPath(); g.moveTo(20, 128); g.lineTo(300, 128); g.stroke();
  g.strokeRect(360, 60, 50, 150); g.beginPath(); g.arc(385, 50, 34, 0, 7); g.stroke();
  for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(420, 50); g.lineTo(470 + i * 8, 20 + i * 30); g.stroke(); }
});
const phoneTex = canvasTex(256, 512, (g) => {
  g.fillStyle = "#3a7ad8"; g.fillRect(0, 0, 256, 512); const cols = ["#f2c14e", "#e2453c", "#2f9a5f", "#8a5ad8", "#f08a2c", "#2fb4c8"];
  for (let i = 0; i < 12; i++) { g.fillStyle = cols[i % 6]; const x = 26 + (i % 3) * 74, y = 60 + Math.floor(i / 3) * 90; g.beginPath(); g.roundRect(x, y, 56, 56, 14); g.fill(); }
  g.fillStyle = "#fff"; g.font = FONT(40); g.textAlign = "center"; g.fillText("12:00", 128, 450);
});
const curtainTex = canvasTex(256, 256, (g) => { for (let x = 0; x < 256; x += 32) { const gr = g.createLinearGradient(x, 0, x + 32, 0); gr.addColorStop(0, "#7a1220"); gr.addColorStop(0.5, "#c8283a"); gr.addColorStop(1, "#7a1220"); g.fillStyle = gr; g.fillRect(x, 0, 32, 256); } }, [6, 1]);

// ------------------------------------------------------------------ céu
const SKY: Record<Light, [string, string]> = { day: ["#2f73cf", "#bcd6f0"], golden: ["#6a4f8c", "#ffcf8a"], night: ["#0d1638", "#34477c"] };
const skyMat = new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() } },
  vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0);} ",
  fragmentShader: "uniform vec3 top; uniform vec3 hor; varying vec3 vP; void main(){ float u = clamp(vP.y*1.6,0.0,1.0); gl_FragColor = vec4(mix(hor, top, pow(u,0.7)),1.0);} ",
});
const STARS = (() => {
  const p: number[] = [];
  for (let i = 0; i < 320; i++) { const a = hash(i) * Math.PI * 2, e = 0.15 + hash(i + 7) * 1.3; p.push(Math.cos(a) * Math.cos(e) * 600, Math.sin(e) * 600, Math.sin(a) * Math.cos(e) * 600); }
  return new THREE.Points(new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(p, 3)),
    new THREE.PointsMaterial({ color: "#ffffff", size: 2.2, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.85 }));
})();

// ------------------------------------------------------------------ elenco
const LOOK: Record<string, Look> = {
  tesla: { shirt: "#23242e", skin: "#f3d3b5", hat: "hair", hair: "#16121a", mustache: true, collar: true, tie: "#6a1d2c", scale: 1.06 },
  old: { shirt: "#3a3a44", skin: "#efcdb0", hat: "hair", hair: "#d8d8dc", mustache: true, collar: true, tie: "#3a2430", scale: 1.0 },
  rival: { shirt: "#2c3550", skin: "#f6d3b0", hat: "top", hatCol: "#16151a", mustache: true, collar: true, tie: "#c8323f", scale: 1.0 },
  agent: { shirt: "#5a5248", skin: "#f1c7a0", hat: "bowler", hatCol: "#1d1b22", collar: true, tie: "#1d1b22" },
  nephew: { shirt: "#3f6fb5", skin: "#f3d3b5", hat: "cap", hatCol: "#5a4a3a", hair: "#2a1d18", collar: true },
};
const RICH: Look[] = [
  { shirt: "#1d1b22", skin: "#f6d3b0", hat: "top", hatCol: "#16151a", mustache: true, collar: true, tie: "#c8323f" },
  { shirt: "#3a2e4a", skin: "#ffe0bf", hat: "bowler", hatCol: "#2a2028", mustache: true, collar: true, tie: "#e8b83a" },
  { shirt: "#4a3a2a", skin: "#e9b98e", hat: "top", hatCol: "#2a2028", collar: true, tie: "#2f5fa8" },
  { shirt: "#2a3a3a", skin: "#f6d9bd", hat: "hair", hair: "#d9d9de", mustache: true, collar: true, tie: "#6a1d2c" },
];
const CROWD: Look[] = [
  { shirt: "#7a5a3a", skin: "#f1c7a0", hat: "bowler", hatCol: "#3a2e2a", mustache: true, collar: true },
  { shirt: "#c8553a", skin: "#ffe0bf", hat: "bun", hair: "#5a3b2a", skirt: true },
  { shirt: "#3f6fb5", skin: "#e9b98e", hat: "cap", hatCol: "#3a3a40" },
  { shirt: "#6a4a7a", skin: "#f6d3b0", hat: "bun", hair: "#2a201a", skirt: true },
  { shirt: "#2f6a5a", skin: "#c99067", hat: "bowler", hatCol: "#1d1b22", collar: true },
  { shirt: "#b8862a", skin: "#ffe0bf", hat: "hair", hair: "#c9893a" },
  { shirt: "#8a2a3a", skin: "#f1c7a0", hat: "top", hatCol: "#1d1b22", mustache: true, collar: true },
  { shirt: "#4a5a6a", skin: "#a8714a", hat: "cap", hatCol: "#6a4a2a" },
  { shirt: "#e0a0b0", skin: "#f6d9bd", hat: "bun", hair: "#8a5a3a", skirt: true },
  { shirt: "#5a6a3a", skin: "#e9b98e", hat: "panama", hatCol: "#d9b86a", mustache: true },
];

// ------------------------------------------------------------------ o mundo
export class TeslaWorld {
  root = new THREE.Group();
  sky: THREE.Mesh;
  hemi = new THREE.HemisphereLight("#dcecff", "#b49a78", 1.0);
  sun = new THREE.DirectionalLight("#fff3e0", 2.6);
  lamp = new THREE.PointLight("#ffd9a0", 0, 18, 1.6);
  zap = new THREE.PointLight("#b8c8ff", 0, 22, 1.4);
  fog = new THREE.Fog("#bcd6f0", 40, 260);
  places = {} as Record<Place, THREE.Group>;
  allChars: Char[] = [];
  tesla: Char; stgTesla: Char; hallTesla: Char; nepAgent: Char; old: Char; rival: Char; agents: Char[] = []; rich: Char[] = []; crowd: Char[] = []; hallC: Char[] = []; folks: Char[] = []; nephew: Char; walkers: { c: Char; a: THREE.Vector3; b: THREE.Vector3; sp: number; ph: number }[] = [];
  bolts: Bolt[] = []; ballBolts: Bolt[] = [];
  coil: THREE.Group; plasma: THREE.Mesh; bulb: THREE.Mesh; puff: THREE.Mesh; ring: THREE.Mesh;
  radio: THREE.Group; waves: THREE.Mesh[] = []; xray: THREE.Group; xrayGlow: THREE.Mesh; motor: THREE.Group; rotor: THREE.Group; tubes: THREE.Mesh[] = []; benchTesla: Char;
  houses: THREE.Group[] = []; pulse: THREE.Mesh[] = []; wires: { a: THREE.Vector3; b: THREE.Vector3 }[] = [];
  trophy: THREE.Group; rain: THREE.Group; drops: THREE.Mesh[] = []; claps: Char[] = [];
  tower: THREE.Group; dome: THREE.Mesh; rings: THREE.Mesh[] = []; twHouses: THREE.Group[] = []; twBolts: Bolt[] = [];
  bills: THREE.Mesh[] = []; stacks: THREE.Group[] = []; paper: THREE.Mesh; portrait: THREE.Mesh;
  bubble: THREE.Group; phone: THREE.Group; wifi: THREE.Mesh[] = []; dreamT: Char;
  pigeons: THREE.Group[] = []; hotLamp: THREE.Mesh;
  car: THREE.Group; boxes: THREE.Group[] = [];
  folder: THREE.Mesh; blue: THREE.Mesh; beam: THREE.Mesh; spark: THREE.Mesh; saucer: THREE.Group; papers: THREE.Mesh[] = []; arcLamp: THREE.Mesh; miniTower: THREE.Group;
  gift: THREE.Group;
  bigCrate: THREE.Group; lid: THREE.Mesh; cracks: THREE.Mesh[] = []; crateBolts: Bolt[] = [];
  camWarn: string[] = [];

  constructor() {
    const R = this.root;
    const mk = (l: Look) => { const c = new Char(l); this.allChars.push(c); return c; };
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(700, 32, 16), skyMat);
    this.sky.layers.set(NOINK); this.sky.frustumCulled = false; STARS.layers.set(NOINK); STARS.frustumCulled = false;
    R.add(this.sky, STARS, this.hemi, this.sun, this.sun.target, this.lamp, this.zap);
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048); this.sun.shadow.bias = -0.0003; this.sun.shadow.normalBias = 0.02;
    for (const k of Object.keys(OX) as Place[]) { this.places[k] = new THREE.Group(); R.add(this.places[k]); }
    const P = this.places;
    const wood = toonTex(plankTex("#6a4428", "#3a2414", [6, 6]));
    const darkBrick = toonTex(brickTex("#4a3a40", "#2a2028", [8, 4]));
    const redBrick = toonTex(brickTex("#a0523a", "#6a3020", [8, 4]));

    // ============ LABORATÓRIO: bobina gigante, cadeira, bola de plasma ============
    {
      const G = P.lab, X = OX.lab;
      G.add(room(X, 18, 14, 10, darkBrick, wood));
      this.coil = coil(); this.coil.position.set(X - 2.5, 0, -3.5); G.add(this.coil);
      // vigas e janelas altas
      for (const x of [-6, 0, 6]) G.add(mesh(box(0.4, 10, 0.4), toon("#2a2028"), V(X + x, 5, -6.8), { cast: false }));
      for (const x of [-3, 3]) G.add(mesh(box(2.2, 3.2, 0.1), new THREE.MeshBasicMaterial({ color: "#3a4f8a" }), V(X + x + 3, 6.8, -6.8), { cast: false }));
      G.add(mesh(box(2.4, 1.0, 1.0), toon("#3a3030"), V(X + 5.5, 0.5, -5)));
      G.add(mesh(box(1.2, 1.8, 0.8), toon("#5a6066"), V(X - 6.5, 0.9, -5.2)));
      const ch = chair(); ch.position.set(X + 0.3, 0, 2.2); ch.rotation.y = 0.9; ch.name = "chair"; G.add(ch);
      // bola de plasma num pedestal
      G.add(mesh(new THREE.CylinderGeometry(0.25, 0.32, 1.1, 16), toon("#2a2028"), V(X + 2.6, 0.55, -0.4)));
      this.plasma = mesh(new THREE.SphereGeometry(0.34, 24, 16), glow(0.7, 0.35, 1.4, 0.55), V(X + 2.6, 1.45, -0.4), { cast: false, noink: true }); G.add(this.plasma);
      G.add(mesh(new THREE.SphereGeometry(0.08, 12, 8), glow(3, 2.2, 4), V(X + 2.6, 1.45, -0.4), { cast: false, noink: true }));
      for (let i = 0; i < 4; i++) { const b = new Bolt(4, 0.008, BOLT2); this.ballBolts.push(b); G.add(b.g); }
      for (let i = 0; i < 5; i++) { const b = new Bolt(9, 0.035); this.bolts.push(b); G.add(b.g); }
      this.puff = mesh(new THREE.SphereGeometry(1, 20, 14), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 2.2, 3.6), toneMapped: false, transparent: true, opacity: 0.85 }), V(X + 1.6, 1.1, 1.0), { cast: false, noink: true }); G.add(this.puff);
      this.ring = mesh(new THREE.TorusGeometry(1, 0.05, 8, 40).rotateX(Math.PI / 2), glow(2.4, 2.4, 3.6, 0.85), V(X + 1.6, 0.1, 1.0), { cast: false, noink: true }); G.add(this.ring);
      this.tesla = mk(LOOK.tesla); G.add(this.tesla.root);
      this.bulb = mesh(new THREE.SphereGeometry(0.11, 16, 12), glow(0.6, 0.6, 0.6), V(0, -0.12, 0.05), { cast: false, noink: true });
      const base = mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.1, 10), toon("#c9a24a"), V(0, -0.02, 0.05)); this.tesla.hold.add(base, this.bulb); this.bulb.name = "bulb"; base.name = "bulbBase";
      // pensamento (sonho do celular)
      this.dreamT = mk(LOOK.tesla); G.add(this.dreamT.root);
      this.bubble = new THREE.Group(); G.add(this.bubble);
      const white = toon("#fbf8f0");
      for (const [x, y, r] of [[0, 0, 1.0], [0.9, 0.2, 0.75], [-0.9, 0.15, 0.8], [0.45, 0.75, 0.75], [-0.5, 0.7, 0.7], [0, -0.55, 0.7], [0.75, -0.45, 0.6], [-0.75, -0.45, 0.6]] as [number, number, number][]) {
        const m = mesh(new THREE.SphereGeometry(r, 20, 14), white, V(x, y, -0.4), { cast: false }); m.scale.z = 0.35; this.bubble.add(m);
      }
      for (const [x, y, r] of [[-0.9, -1.25, 0.18], [-1.2, -1.6, 0.11]] as [number, number, number][]) this.bubble.add(mesh(new THREE.SphereGeometry(r, 12, 9), white, V(x, y, -0.3), { cast: false }));
      this.phone = new THREE.Group(); this.bubble.add(this.phone);
      this.phone.add(mesh(box(0.62, 1.15, 0.08), toon("#1d1b22"), V(0, 0, 0)));
      this.phone.add(mesh(new THREE.PlaneGeometry(0.54, 1.02), unlit(phoneTex), V(0, 0, 0.045), { cast: false, noink: true }));
      for (let i = 0; i < 3; i++) { const w = mesh(new THREE.TorusGeometry(0.22 + i * 0.17, 0.04, 8, 30, Math.PI / 2), glow(0.4, 1.6, 2.6), V(0.85, 0.3, 0.05), { cast: false, noink: true }); w.rotation.z = Math.PI / 4; this.wifi.push(w); this.bubble.add(w); }
      this.bubble.add(mesh(new THREE.SphereGeometry(0.07, 10, 8), glow(0.4, 1.6, 2.6), V(0.85, 0.3, 0.05), { cast: false, noink: true }));
    }

    // ============ BANCADA: rádio, raio-x, motor, lâmpadas ============
    {
      const G = P.ben, X = OX.ben;
      G.add(room(X, 16, 10, 6, darkBrick, wood));
      const tb = table(9, 1.4, 0.9, "#5a3b24"); tb.position.set(X, 0, -2.6); G.add(tb);
      // rádio
      this.radio = new THREE.Group(); this.radio.position.set(X - 1.35, 0.95, -2.5); G.add(this.radio);
      this.radio.add(mesh(box(0.9, 0.6, 0.5), toon("#8a5a34"), V(0, 0.3, 0)));
      this.radio.add(mesh(new THREE.CircleGeometry(0.17, 20), toon("#3a2a20"), V(-0.18, 0.32, 0.26), { cast: false }));
      this.radio.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.05, 12).rotateX(Math.PI / 2), toon("#e8b83a"), V(0.22, 0.4, 0.27)));
      this.radio.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.05, 12).rotateX(Math.PI / 2), toon("#e8b83a"), V(0.22, 0.2, 0.27)));
      const ant = mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.9, 6), toon("#c9ccd2"), V(0.3, 1.0, -0.1)); ant.rotation.z = -0.3; this.radio.add(ant);
      for (let i = 0; i < 3; i++) { const w = mesh(new THREE.TorusGeometry(0.3, 0.02, 6, 30), glow(1.2, 2.4, 1.4, 0.8), V(0.43, 1.45, -0.1), { cast: false, noink: true }); this.waves.push(w); this.radio.add(w); }
      // raio-x
      this.xray = new THREE.Group(); this.xray.position.set(X - 0.55, 0.95, -2.75); G.add(this.xray);
      this.xray.add(mesh(box(0.85, 1.05, 0.1), toon("#3a3a44"), V(0, 0.6, 0)));
      this.xrayGlow = mesh(new THREE.PlaneGeometry(0.7, 0.88), unlit(xrayTex), V(0, 0.6, 0.06), { cast: false, noink: true }); this.xray.add(this.xrayGlow);
      // laser: uma caixinha com feixe vermelho
      const lz = new THREE.Group(); lz.position.set(X + 0.05, 0.95, -2.2); lz.name = "laser"; G.add(lz);
      lz.add(mesh(box(0.4, 0.22, 0.22), toon("#5a6066"), V(0, 0.11, 0)));
      const lb = mesh(new THREE.CylinderGeometry(0.018, 0.018, 1, 8), RED, V(0, 0.13, 0), { cast: false, noink: true }); lb.name = "beam"; lz.add(lb);
      // motor de indução
      this.motor = new THREE.Group(); this.motor.position.set(X + 0.75, 0.95, -2.5); G.add(this.motor);
      this.motor.add(mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.6, 20).rotateZ(Math.PI / 2), toon("#2f5fa8"), V(0, 0.42, 0)));
      this.motor.add(mesh(box(0.7, 0.1, 0.5), toon("#3a3a44"), V(0, 0.05, 0)));
      this.rotor = new THREE.Group(); this.rotor.position.set(0.4, 0.42, 0); this.motor.add(this.rotor);
      this.rotor.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.25, 8).rotateZ(Math.PI / 2), toon("#c9ccd2"), V(0.05, 0, 0)));
      for (let i = 0; i < 3; i++) { const bl = mesh(box(0.03, 0.42, 0.1), toon("#e8b83a"), V(0.18, 0, 0)); const p = new THREE.Group(); p.rotation.x = (i * Math.PI * 2) / 3; p.add(bl); bl.position.y = 0.2; this.rotor.add(p); }
      // lâmpadas fluorescentes
      for (let i = 0; i < 3; i++) {
        const st = mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.2, 8), toon("#3a3a44"), V(X + 1.35 + i * 0.32, 1.55, -2.95)); G.add(st);
        const tu = mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.1, 12), glow(0.5, 0.55, 0.6), V(X + 1.35 + i * 0.32, 1.6, -2.82), { cast: false, noink: true }); this.tubes.push(tu); G.add(tu);
      }
      this.benchTesla = mk(LOOK.tesla); G.add(this.benchTesla.root);
    }

    // ============ CIDADE à noite: postes, fios, casas que acendem ============
    {
      const G = P.city, X = OX.city;
      G.add(mesh(new THREE.PlaneGeometry(300, 300).rotateX(-Math.PI / 2), toon("#3a4a3a"), V(X, 0, -60), { cast: false }));
      G.add(mesh(new THREE.PlaneGeometry(7, 140).rotateX(-Math.PI / 2), toon("#5a5650"), V(X, 0.01, -50), { cast: false }));
      // usina no fundo
      G.add(mesh(box(10, 6, 6), redBrick, V(X, 3, -70)));
      G.add(mesh(new THREE.CylinderGeometry(0.8, 1.0, 14, 12), redBrick, V(X + 3, 7, -72)));
      const cols = [["#e8d9b0", "#8a3a2a"], ["#c9d8e8", "#3a4a6a"], ["#e8c9a0", "#6a3a2a"], ["#d8e0c0", "#4a5a3a"], ["#f0d0b0", "#7a2a3a"], ["#e0d0e0", "#3a3a5a"]];
      for (let i = 0; i < 6; i++) for (const s of [-1, 1]) {
        const [w, r] = cols[(i + (s > 0 ? 3 : 0)) % 6]; const h = house(w, r); h.position.set(X + s * 7, 0, -6 - i * 9); h.rotation.y = s > 0 ? -Math.PI / 2 : Math.PI / 2; G.add(h); this.houses.push(h);
      }
      for (let i = 0; i < 8; i++) for (const s of [-1, 1]) {
        const x = X + s * 4.2, z = -2 - i * 9;
        const pole = mesh(new THREE.CylinderGeometry(0.1, 0.12, 6.5, 8), toon("#5a3b24"), V(x, 3.25, z)); G.add(pole);
        G.add(mesh(box(1.2, 0.1, 0.1), toon("#5a3b24"), V(x, 6.2, z)));
        if (i < 7) { const a = V(x, 6.25, z), b = V(x, 6.25, z - 9); const w = mesh(new THREE.CylinderGeometry(0.02, 0.02, 1, 5), toon("#1d1b22"), V(0, 0, 0), { cast: false }); placeStick(w, a, b); G.add(w); this.wires.push({ a, b }); }
      }
      for (let i = 0; i < 2; i++) { const p = mesh(new THREE.SphereGeometry(0.22, 14, 10), glow(2.6, 2.8, 4.5), V(0, 0, 0), { cast: false, noink: true }); this.pulse.push(p); G.add(p); }
      for (let i = 0; i < 5; i++) { const l = lampPost(); l.position.set(X + (i % 2 ? 3.2 : -3.2), 0, -4 - i * 13); G.add(l); }
      // gente passeando à noite
      for (let i = 0; i < 6; i++) { const c = mk(CROWD[i]); G.add(c.root); const x = X + (i % 2 ? 1.6 : -1.8); this.walkers.push({ c, a: V(x, 0, -60), b: V(x, 0, -2), sp: 0.9 + hash(i) * 0.4, ph: i * 9 }); }
    }

    // ============ PALCO: prêmio pro rival, Tesla com nuvem de chuva ============
    {
      const G = P.stg, X = OX.stg;
      G.add(room(X, 22, 16, 9, toon("#5a2a30"), wood));
      G.add(mesh(box(12, 1.0, 5), toonTex(plankTex("#8a5a34", "#4a2a14", [4, 2])), V(X, 0.5, -4.5)));
      G.add(mesh(new THREE.PlaneGeometry(14, 7.5), toonTex(curtainTex), V(X, 4.75, -6.9), { cast: false }));
      G.add(mesh(box(14, 0.8, 0.3), toon("#c9a24a"), V(X, 8.4, -6.8), { cast: false }));
      const pod = mesh(box(0.9, 1.2, 0.6), toon("#5a3b24"), V(X - 1.2, 1.6, -3.4)); G.add(pod);
      this.stgTesla = mk(LOOK.tesla); G.add(this.stgTesla.root);
      this.rival = mk(LOOK.rival); G.add(this.rival.root); this.rival.root.scale.set(1.12, 1, 1.12);
      this.trophy = new THREE.Group();
      const gold = toon("#f0c040");
      this.trophy.add(mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.05, 12), toon("#5a3b24"), V(0, 0, 0)));
      this.trophy.add(mesh(new THREE.CylinderGeometry(0.02, 0.03, 0.12, 8), gold, V(0, 0.08, 0)));
      this.trophy.add(mesh(new THREE.CylinderGeometry(0.12, 0.05, 0.18, 16, 1, true), gold, V(0, 0.23, 0)));
      for (const s of [-1, 1]) this.trophy.add(mesh(new THREE.TorusGeometry(0.05, 0.015, 6, 12), gold, V(s * 0.13, 0.25, 0)));
      this.rival.hold.add(this.trophy); this.trophy.position.y = 0.02; this.trophy.scale.setScalar(1.4);
      this.rain = new THREE.Group(); G.add(this.rain);
      const cloudM = toon("#6a6a78");
      for (const [x, y, r] of [[0, 0, 0.3], [0.3, 0.05, 0.24], [-0.3, 0.02, 0.25], [0.1, 0.2, 0.22], [-0.15, 0.18, 0.2]] as [number, number, number][]) this.rain.add(mesh(new THREE.SphereGeometry(r, 14, 10), cloudM, V(x, y, 0), { cast: false }));
      for (let i = 0; i < 9; i++) { const d = mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.12, 5), glow(0.5, 0.7, 1.2), V(0, 0, 0), { cast: false, noink: true }); this.drops.push(d); this.rain.add(d); }
      // plateia de costas, batendo palma
      for (let i = 0; i < 10; i++) { const c = mk(CROWD[i]); c.root.position.set(X - 4.5 + (i % 5) * 2.2 + (i > 4 ? 1.1 : 0), 0, 1.2 + (i > 4 ? 2.0 : 0)); c.root.rotation.y = Math.PI; G.add(c.root); this.claps.push(c); }
    }

    // ============ TORRE WARDENCLYFFE ao entardecer ============
    {
      const G = P.twr, X = OX.twr;
      const grass = canvasTex(256, 256, (g) => { g.fillStyle = "#6fa24a"; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 300; i++) { g.strokeStyle = i % 2 ? "rgba(40,90,30,.35)" : "rgba(200,220,120,.3)"; g.lineWidth = 3; const x = (i * 97) % 256, y = (i * 211) % 256; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 3, y - 10); g.stroke(); } }, [60, 60]);
      G.add(mesh(new THREE.PlaneGeometry(600, 600).rotateX(-Math.PI / 2), toonTex(grass), V(X, 0, -100), { cast: false }));
      this.tower = new THREE.Group(); this.tower.position.set(X, 0, -30); G.add(this.tower);
      const lat = toon("#5a4a3a");
      for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const l = mesh(new THREE.CylinderGeometry(0.25, 0.35, 1, 6), lat, V(0, 0, 0)); placeStick(l, V(sx * 4.5, 0, sz * 4.5), V(sx * 1.6, 26, sz * 1.6)); this.tower.add(l); }
      for (let k = 1; k < 7; k++) { const y = k * 3.7, s = lerp(4.5, 1.6, y / 26); for (const [a, b] of [[[1, 1], [1, -1]], [[1, -1], [-1, -1]], [[-1, -1], [-1, 1]], [[-1, 1], [1, 1]]]) { const m = mesh(new THREE.CylinderGeometry(0.1, 0.1, 1, 5), lat, V(0, 0, 0)); placeStick(m, V(a[0] * s, y, a[1] * s), V(b[0] * s, y, b[1] * s)); this.tower.add(m); const m2 = mesh(new THREE.CylinderGeometry(0.07, 0.07, 1, 5), lat, V(0, 0, 0)); const s2 = lerp(4.5, 1.6, (y - 3.7) / 26); placeStick(m2, V(a[0] * s2, y - 3.7, a[1] * s2), V(b[0] * s, y, b[1] * s)); this.tower.add(m2); } }
      this.dome = mesh(new THREE.SphereGeometry(5.5, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), toon("#8a8a90"), V(0, 26, 0)); this.dome.scale.y = 0.65; this.tower.add(this.dome);
      this.tower.add(mesh(new THREE.CylinderGeometry(5.6, 5.6, 0.4, 28), toon("#5a5a60"), V(0, 26, 0)));
      const lab2 = mesh(box(16, 6, 10), redBrick, V(X - 4, 3, -48)); G.add(lab2);
      G.add(mesh(new THREE.CylinderGeometry(0.7, 0.8, 12, 10), redBrick, V(X - 8, 9, -48)));
      for (let i = 0; i < 3; i++) { const r = mesh(new THREE.TorusGeometry(1, 0.12, 8, 48).rotateX(Math.PI / 2), glow(2.0, 2.4, 3.8, 0.9), V(X, 27, -30), { cast: false, noink: true }); this.rings.push(r); G.add(r); }
      for (let i = 0; i < 9; i++) {
        const a = [-2.5, -1.9, -1.3, -0.75, 0.75, 1.3, 1.9, 2.5, 3.14][i], r = 30 + hash(i + 4) * 16;
        const h = house(["#e8d9b0", "#c9d8e8", "#e8c9a0", "#f0d0b0"][i % 4], ["#8a3a2a", "#3a4a6a", "#4a5a3a"][i % 3], 4, 3, 4);
        h.position.set(X + Math.sin(a) * r, 0, -30 + Math.cos(a) * r); h.rotation.y = a + Math.PI; G.add(h); this.twHouses.push(h);
        const b = new Bolt(10, 0.09); this.twBolts.push(b); G.add(b.g);
      }
      for (let i = 0; i < 5; i++) { const c = mk(CROWD[(i * 3) % 10]); c.root.position.set(X - 6 + i * 2.8, 0, 14 + (i % 2) * 1.3); G.add(c.root); this.folks.push(c); }
      for (let i = 0; i < 26; i++) { const a = hash(i + 50) * Math.PI * 2, r = 70 + hash(i + 51) * 80; const tr = new THREE.Group(); tr.add(mesh(new THREE.CylinderGeometry(0.3, 0.4, 3, 6), toon("#5a3b24"), V(0, 1.5, 0))); tr.add(mesh(new THREE.SphereGeometry(2.6, 10, 8), toon(["#4a8a3a", "#3f7a34", "#5a9a42"][i % 3]), V(0, 4.5, 0))); tr.position.set(X + Math.cos(a) * r, 0, -30 + Math.sin(a) * r); G.add(tr); }
    }

    // ============ SALA DOS INDUSTRIAIS: dinheiro, retrato, jornal ============
    {
      const G = P.brd, X = OX.brd;
      const wall = toonTex(canvasTex(256, 256, (g) => { g.fillStyle = "#6a3a2a"; g.fillRect(0, 0, 256, 256); g.fillStyle = "#7a4632"; for (let x = 0; x < 256; x += 32) g.fillRect(x, 0, 14, 256); }, [6, 2]));
      G.add(room(X, 14, 10, 5, wall, wood));
      const tb = table(5.4, 1.8, 0.85, "#3a2014"); tb.position.set(X, 0, -1.6); G.add(tb);
      this.portrait = mesh(new THREE.PlaneGeometry(1.4, 1.75), toonTex(portraitTex), V(X, 3.2, -4.82), { cast: false }); G.add(this.portrait);
      G.add(mesh(box(1.4, 1.9, 1.1), toon("#3a3a44"), V(X + 4.6, 0.95, -4.0)));
      G.add(mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.08, 16).rotateX(Math.PI / 2), toon("#c9a24a"), V(X + 4.6, 1.1, -3.42)));
      for (let i = 0; i < 6; i++) { const s = i % 2 ? coins() : moneyStack(); s.position.set(X - 2.1 + i * 0.84, 0.9, -1.4 + (i % 3 - 1) * 0.3); G.add(s); this.stacks.push(s); }
      for (let i = 0; i < 28; i++) { const b = bill(); b.layers.set(NOINK); G.add(b); this.bills.push(b); }
      for (let i = 0; i < 4; i++) { const c = mk(RICH[i]); c.root.scale.set(1.15, 1, 1.15); G.add(c.root); this.rich.push(c); }
      this.paper = mesh(new THREE.PlaneGeometry(0.62, 0.78), toonTex(paperTex), V(0, 0, 0), { cast: false }); G.add(this.paper);
    }

    // ============ AUDITÓRIO: Tesla explica, plateia ri ============
    {
      const G = P.hall, X = OX.hall;
      G.add(room(X, 18, 14, 7, toonTex(plankTex("#c9b090", "#a08868", [8, 3])), wood));
      G.add(mesh(new THREE.PlaneGeometry(4.2, 2.1), toonTex(boardTex), V(X - 1.2, 2.6, -6.8), { cast: false }));
      G.add(mesh(box(4.4, 2.3, 0.08), toon("#5a3b24"), V(X - 1.2, 2.6, -6.86), { cast: false }));
      G.add(mesh(box(1.0, 1.15, 0.6), toon("#5a3b24"), V(X + 1.4, 0.58, -4.6)));
      this.hallTesla = mk(LOOK.tesla); G.add(this.hallTesla.root);
      for (let i = 0; i < 12; i++) { const c = mk(CROWD[i % 10]); c.root.position.set(X - 4 + (i % 6) * 1.6 + (i > 5 ? 0.8 : 0), 0, 0.5 + (i > 5 ? 1.8 : 0)); c.root.rotation.y = Math.PI - (i % 6 - 2.5) * 0.06; G.add(c.root); this.hallC.push(c); }
    }

    // ============ QUARTO DE HOTEL à noite: pombos, abajur ============
    {
      const G = P.hot, X = OX.hot;
      const wp = toonTex(canvasTex(256, 256, (g) => { g.fillStyle = "#5a6a5a"; g.fillRect(0, 0, 256, 256); g.fillStyle = "#4e5e4e"; for (let x = 0; x < 256; x += 40) g.fillRect(x, 0, 18, 256); }, [5, 2]));
      G.add(room(X, 10, 8, 4.5, wp, wood));
      G.add(mesh(new THREE.PlaneGeometry(1.8, 1.8), new THREE.MeshBasicMaterial({ color: "#2a3a6a" }), V(X + 1.6, 2.3, -3.83), { cast: false }));
      G.add(mesh(new THREE.CircleGeometry(0.28, 20), glow(1.6, 1.6, 1.8), V(X + 2.1, 2.8, -3.82), { cast: false, noink: true }));
      G.add(mesh(box(2.1, 0.12, 0.5), toon("#e8e0d0"), V(X + 1.6, 1.35, -3.6)));
      for (const x of [-0.95, 0.95]) G.add(mesh(box(0.12, 2.0, 0.1), toon("#e8e0d0"), V(X + 1.6 + x, 2.3, -3.8), { cast: false }));
      for (let i = 0; i < 4; i++) { const p = pigeon(i % 2 ? "#a7acb8" : "#d8d8e0"); p.position.set(X + 0.85 + i * 0.5, 1.41, -3.5); p.rotation.y = (i % 2 ? 0.5 : -0.4); G.add(p); this.pigeons.push(p); }
      const bed = new THREE.Group(); bed.add(mesh(box(1.8, 0.5, 2.6), toon("#e8e0d0"), V(0, 0.45, 0))); bed.add(mesh(box(1.8, 1.0, 0.15), toon("#5a3b24"), V(0, 0.7, -1.3))); bed.add(mesh(box(1.6, 0.1, 1.6), toon("#8a3a3a"), V(0, 0.72, 0.4))); bed.position.set(X - 2.6, 0, -2.4); G.add(bed);
      const arm = chair("#6a4a5a"); arm.position.set(X - 0.9, 0, -1.0); arm.rotation.y = 0.5; G.add(arm);
      G.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.5, 8), toon("#3a3a40"), V(X - 1.0, 0.75, -2.8)));
      this.hotLamp = mesh(new THREE.ConeGeometry(0.32, 0.36, 16, 1, true), glow(2.4, 1.8, 0.9), V(X - 1.0, 1.6, -2.8), { cast: false, noink: true }); G.add(this.hotLamp);
      this.old = mk(LOOK.old); G.add(this.old.root);
    }

    // ============ FACHADA DO HOTEL: agentes levam as caixas ============
    {
      const G = P.ext, X = OX.ext;
      G.add(mesh(new THREE.PlaneGeometry(200, 200).rotateX(-Math.PI / 2), toon("#4a4a50"), V(X, 0, -20), { cast: false }));
      G.add(mesh(box(200, 0.04, 4), toon("#7a7a80"), V(X, 0.02, -5), { cast: false }));
      const fac = mesh(box(24, 30, 4), redBrick, V(X, 15, -9)); G.add(fac);
      for (let r = 0; r < 8; r++) for (let c = 0; c < 7; c++) { const lit = hash(r * 7 + c) > 0.55; G.add(mesh(box(1.1, 1.5, 0.08), new THREE.MeshBasicMaterial({ color: lit ? new THREE.Color(2.2, 1.7, 0.8) : "#1e2438", toneMapped: !lit }), V(X - 9 + c * 3, 4.5 + r * 3.2, -6.95), { cast: false })); }
      G.add(mesh(box(3, 3, 0.1), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.8, 1.4, 0.7), toneMapped: false }), V(X, 1.6, -6.9), { cast: false }));
      G.add(mesh(box(5, 0.3, 2.2), toon("#2a2028"), V(X, 3.4, -6.0)));
      this.car = carBlack(); this.car.position.set(X + 4.5, 0, -1.2); this.car.rotation.y = Math.PI / 2; G.add(this.car);
      for (let i = 0; i < 3; i++) { const c = mk(LOOK.agent); G.add(c.root); this.agents.push(c); const b = i === 2 ? crate(0.6, "#5a3b24") : crate(0.5); this.boxes.push(b); G.add(b); }
      for (let i = 0; i < 3; i++) { const l = lampPost(); l.position.set(X - 10 + i * 10, 0, -3.5); G.add(l); }
    }

    // ============ ARQUIVO: abajur, pasta TOP SECRET, raio da morte, disco voador ============
    {
      const G = P.arc, X = OX.arc;
      G.add(room(X, 10, 8, 4.5, toon("#3a3e4a"), toon("#2a2a30")));
      for (let i = 0; i < 4; i++) { const cab = mesh(box(0.9, 1.6, 0.7), toon("#5a6066"), V(X - 3.5 + i * 1.0, 0.8, -3.5)); G.add(cab); }
      const tb = table(2.6, 1.4, 0.85, "#4a3a2a"); tb.position.set(X, 0, -0.6); G.add(tb);
      this.folder = mesh(new THREE.PlaneGeometry(0.8, 0.6).rotateX(-Math.PI / 2), toonTex(folderTex), V(X - 0.5, 0.91, -0.5), { cast: false }); G.add(this.folder);
      this.blue = mesh(new THREE.PlaneGeometry(0.9, 0.68).rotateX(-Math.PI / 2), unlit(blueTex), V(X + 0.55, 0.91, -0.6), { cast: false }); G.add(this.blue);
      G.add(mesh(new THREE.CylinderGeometry(0.01, 0.01, 1.8, 6), toon("#1d1b22"), V(X, 3.6, -0.6), { cast: false }));
      this.arcLamp = mesh(new THREE.ConeGeometry(0.4, 0.35, 18, 1, true), toon("#2f5a3a"), V(X, 2.65, -0.6), { cast: false }); G.add(this.arcLamp);
      G.add(mesh(new THREE.SphereGeometry(0.1, 10, 8), glow(3, 2.6, 1.6), V(X, 2.55, -0.6), { cast: false, noink: true }));
      // maquete da torre do raio da morte em cima da planta
      this.miniTower = new THREE.Group(); this.miniTower.position.set(X + 0.4, 0.91, -0.75); G.add(this.miniTower);
      this.miniTower.add(mesh(new THREE.CylinderGeometry(0.06, 0.1, 0.32, 8), toon("#8a8a90"), V(0, 0.16, 0)));
      this.miniTower.add(mesh(new THREE.SphereGeometry(0.09, 12, 8), toon("#c9ccd2"), V(0, 0.36, 0)));
      this.beam = mesh(new THREE.CylinderGeometry(0.03, 0.03, 1, 8), RED, V(0, 0, 0), { cast: false, noink: true }); G.add(this.beam);
      this.spark = mesh(new THREE.SphereGeometry(0.25, 14, 10), glow(4, 1.4, 0.6, 0.9), V(X + 4.85, 1.3, -1.6), { cast: false, noink: true }); G.add(this.spark);
      this.saucer = new THREE.Group(); G.add(this.saucer);
      const sd = mesh(new THREE.SphereGeometry(0.5, 24, 12), toon("#b8bcc8"), V(0, 0, 0)); sd.scale.set(1, 0.22, 1); this.saucer.add(sd);
      this.saucer.add(mesh(new THREE.SphereGeometry(0.22, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), glow(0.7, 1.8, 1.4, 0.85), V(0, 0.06, 0), { cast: false, noink: true }));
      for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; this.saucer.add(mesh(new THREE.SphereGeometry(0.035, 8, 6), glow(3, 2.6, 0.6), V(Math.cos(a) * 0.45, -0.02, Math.sin(a) * 0.45), { cast: false, noink: true })); }
      for (let i = 0; i < 10; i++) { const p = mesh(new THREE.PlaneGeometry(0.28, 0.36), new THREE.MeshToonMaterial({ color: i % 3 ? "#efe8d6" : "#d8b57a", gradientMap: GRADM, side: THREE.DoubleSide }), V(0, 0, 0), { cast: false }); p.layers.set(NOINK); this.papers.push(p); G.add(p); }
      for (let i = 0; i < 3; i++) { const c = mk(LOOK.agent); G.add(c.root); this.agents.push(c); }
    }

    // ============ CASA DO SOBRINHO (dia) ============
    {
      const G = P.nep, X = OX.nep;
      G.add(mesh(new THREE.PlaneGeometry(200, 200).rotateX(-Math.PI / 2), toon("#7a9a5a"), V(X, 0, -20), { cast: false }));
      G.add(mesh(box(200, 0.03, 3), toon("#a8a49a"), V(X, 0.015, 1.5), { cast: false }));
      const h = house("#e8d9b0", "#3a4a6a", 8, 5, 6); h.position.set(X, 0, -4.2); G.add(h);
      for (let i = 0; i < 4; i++) { const hh = house(["#c9d8e8", "#e8c9a0", "#d8e0c0", "#f0d0b0"][i], ["#8a3a2a", "#6a3a2a", "#4a5a3a", "#7a2a3a"][i]); hh.position.set(X + (i < 2 ? -12 - i * 9 : 12 + (i - 2) * 9), 0, -4); G.add(hh); }
      this.nephew = mk(LOOK.nephew); G.add(this.nephew.root);
      this.nepAgent = mk(LOOK.agent); G.add(this.nepAgent.root);
      this.gift = crate(0.55); G.add(this.gift);
      for (let i = 0; i < 5; i++) { const tr = new THREE.Group(); tr.add(mesh(new THREE.CylinderGeometry(0.2, 0.28, 2.4, 6), toon("#5a3b24"), V(0, 1.2, 0))); tr.add(mesh(new THREE.SphereGeometry(1.5, 10, 8), toon("#4a8a3a"), V(0, 3.3, 0))); tr.position.set(X - 20 + i * 10, 0, -14); G.add(tr); }
    }

    // ============ DEPÓSITO: a caixa que brilha ============
    {
      const G = P.ware, X = OX.ware;
      G.add(room(X, 16, 14, 7, toon("#3a3a44"), toon("#3a3a40")));
      for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) for (let k = 0; k < 2; k++) {
        if (hash(r * 11 + c * 3 + k) < 0.2) continue;
        const cr = crate(0.95, ["#9a7240", "#8a6838", "#a87a48"][(r + c + k) % 3]); cr.position.set(X - 6 + c * 3 + k * 1.05, r * 0.77, -6); G.add(cr);
      }
      this.bigCrate = crate(1.3, "#7a5a34"); this.bigCrate.position.set(X, 0, -1.2); G.add(this.bigCrate);
      this.lid = mesh(box(1.36, 0.1, 1.36), toon("#6a4a2a"), V(X, 1.09, -1.2)); G.add(this.lid);
      for (let i = 0; i < 4; i++) { const c = mesh(box(i % 2 ? 0.02 : 1.0, 0.03, i % 2 ? 1.0 : 0.02), glow(2.4, 2.6, 4), V(X, 0.55 + (i % 2) * 0.2, -1.2), { cast: false, noink: true }); this.cracks.push(c); G.add(c); }
      for (let i = 0; i < 4; i++) { const b = new Bolt(6, 0.02); this.crateBolts.push(b); G.add(b.g); }
      G.add(mesh(new THREE.ConeGeometry(2.2, 6, 24, 1, true), glow(0.35, 0.4, 0.6, 0.12), V(X, 3.5, -1.2), { cast: false, noink: true }));
    }
  }

  update(f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene): THREE.Vector3 {
    const t = f / FPS, s = shotAt(f), id = s.id;
    const c = camAt(f);
    cam.position.copy(c.pos); cam.up.set(0, 1, 0); cam.lookAt(c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.12; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    cam.layers.enable(NOINK);
    for (const [k, g] of Object.entries(this.places)) g.visible = k === s.place;
    const night = s.light === "night", golden = s.light === "golden";
    const [top, hor] = SKY[s.light];
    (skyMat.uniforms.top.value as THREE.Color).set(top); (skyMat.uniforms.hor.value as THREE.Color).set(hor);
    this.sky.position.copy(cam.position); STARS.position.copy(cam.position); STARS.visible = night;
    this.hemi.color.set(night ? "#8a9ad8" : golden ? "#ffd9b0" : "#dcecff"); this.hemi.groundColor.set(night ? "#2a2838" : golden ? "#7a5a7a" : "#b49a78");
    this.hemi.intensity = night ? 0.95 : golden ? 0.8 : 1.05;
    this.sun.color.set(night ? "#a8b8ff" : golden ? "#ffb36b" : "#fff3e0"); this.sun.intensity = night ? 1.3 : golden ? 2.9 : 2.3;
    const focus = c.look.clone();
    const sunDir = golden ? V(-0.35, 0.32, -0.88).normalize() : V(0.45, 0.8, 0.4).normalize();
    const sc = this.sun.shadow.camera, Rr = c.shadowR ?? 16;
    {
      const tex = (2 * Rr) / 2048, rot = new THREE.Matrix4().lookAt(V(0, 0, 0), sunDir.clone().negate(), V(0, 1, 0)), inv = rot.clone().invert();
      const fl = focus.clone().applyMatrix4(inv); fl.x = Math.round(fl.x / tex) * tex; fl.y = Math.round(fl.y / tex) * tex; fl.applyMatrix4(rot);
      this.sun.position.copy(fl).addScaledVector(sunDir, 120); this.sun.target.position.copy(fl);
    }
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 20; sc.far = 260; sc.updateProjectionMatrix();
    this.fog.color.set(hor); this.fog.near = night ? 40 : 55; this.fog.far = night ? 220 : golden ? 420 : 320;
    scene.fog = this.fog; scene.background = null;
    this.lamp.intensity = 0; this.zap.intensity = 0;

    const blink = (i: number) => { const k = (Math.round(f) + i * 37) % 71; return k === 0 || k === 3 ? 0.5 : k === 1 || k === 2 ? 1 : 0; };
    const gest = (t0: number, d = 0.32) => (t < t0 - 0.14 ? 0 : t < t0 ? -0.22 * sm((t - (t0 - 0.14)) / 0.14) : back((t - t0) / d));
    const flap = (a: number, b: number) => (t >= a && t < b ? Math.abs(Math.sin(t * 17)) : 0);
    const laughPose = (ch: Char, t0: number, i: number) => {
      const on = t >= t0, k = on ? Math.abs(Math.sin((t - t0) * 11 + i)) : 0;
      ch.pose({ t: t + i, face: on ? "laugh" : "neutral", blink: blink(i + 3), hop: k * 0.06, squash: on ? (k - 0.5) * 0.12 : 0, lean: on ? 0.16 : 0,
        armL: on && i % 2 ? 0.7 : 0.18, fwdR: on && !(i % 2) ? 0.9 : 0, elbowR: on ? 1.4 : 0.25, tilt: on ? Math.sin(t * 9 + i) * 0.14 : 0, nod: on ? -0.15 : 0 });
    };
    const lookAtXZ = (ch: Char, x: number, z: number) => { ch.root.rotation.y = Math.atan2(x - ch.root.position.x, z - ch.root.position.z); };
    const fl = (k: number) => 0.55 + 0.45 * Math.abs(Math.sin(t * 23 + k * 1.7) * Math.sin(t * 7.1 + k));

    // ---------------- LABORATÓRIO ----------------
    if (s.place === "lab") {
      const X = OX.lab;
      this.lamp.position.set(X + 3, 3.5, 3); this.lamp.intensity = 14;
      // raios da bobina: ligados no gancho e na apresentação, calmos no sonho
      const top = V(X - 2.5, 5.0, -3.5);
      const tgt = [V(X - 7, 0.2, -1), V(X - 6.5, 4.5, -6.6), V(X + 1.5, 7, -6.6), V(X + 2.6, 1.45, -0.4), V(X - 4, 0.1, 1.5)];
      const nOn = id === "dream" ? 2 : 5;
      this.bolts.forEach((b, i) => {
        const seed = Math.floor(t * 15) * 13 + i * 101; const on = i < nOn && hash(seed) > 0.25;
        if (!on) { b.g.visible = false; return; }
        const a = top.clone().add(V((hash(seed + 1) - 0.5) * 1.6, 0, (hash(seed + 2) - 0.5) * 1.6));
        b.set(a, tgt[i].clone().add(V((hash(seed + 3) - 0.5) * 2, (hash(seed + 4) - 0.5) * 1.2, 0)), seed, 0.16);
      });
      this.zap.position.copy(top); this.zap.intensity = (id === "dream" ? 18 : 40) * fl(1);
      // bola de plasma
      this.ballBolts.forEach((b, i) => { const seed = Math.floor(t * 12) * 7 + i * 31, a = (hash(seed) * 2 - 1) * Math.PI; b.set(V(X + 2.6, 1.45, -0.4), V(X + 2.6 + Math.cos(a) * 0.32, 1.45 + (hash(seed + 1) - 0.5) * 0.5, -0.4 + Math.sin(a) * 0.32), seed, 0.25); });
      const chairG = this.places.lab.getObjectByName("chair")!;
      const T1 = this.tesla, D = this.dreamT;
      D.root.visible = id === "dream"; T1.root.visible = id !== "dream"; this.bubble.visible = false; chairG.visible = true;
      if (id === "hook" || id === "intro") {
        // sentado lendo na frente da bobina; some num puf; reaparece de pé
        const gone = t >= T.sumiram && t < T.nikola - 0.05;
        const back2 = id === "intro";
        T1.root.visible = !gone;
        if (!back2) {
          // de frente pra câmera, lâmpada acesa na mão, raios em volta; os raios o atingem e ele some
          const strike = T.sumiram - 0.35;
          const pre = t > T.sumiram - 0.15 ? sm((t - (T.sumiram - 0.15)) / 0.15) : 0;
          const hit = t > strike ? sm((t - strike) / 0.2) : 0;
          T1.root.position.set(X + 0.6, 0, 1.6); T1.root.rotation.y = 0.5 + Math.sin(t * 1.3) * 0.05;
          T1.pose({ t, face: hit > 0 ? "shock" : t > 0.74 ? "grin" : "proud", blink: blink(1), fwdR: 1.55 - hit * 0.3, elbowR: 1.0, armL: 0.35 + hit * 0.9, fwdL: hit * 0.6,
            lean: -0.04 - hit * 0.1, nod: -0.12, tilt: 0.06 + (hit ? Math.sin(t * 60) * 0.06 : 0), hop: hit * 0.08 * Math.abs(Math.sin(t * 45)) });
          T1.root.scale.setScalar(1 - pre * 0.92 + 0.0001);
          const bm = T1.hold.getObjectByName("bulb") as THREE.Mesh; bm.visible = true; (T1.hold.getObjectByName("bulbBase") as THREE.Mesh).visible = true;
          const on = Math.min(1, 0.75 + 0.25 * fl(4) + hit);
          (bm.material as THREE.MeshBasicMaterial).color.setRGB(3.6 * on + hit * 2, 3.0 * on + hit * 2.5, 1.6 * on + hit * 4);
          T1.root.updateMatrixWorld(true); const bp = new THREE.Vector3(); T1.hold.getWorldPosition(bp);
          // raios: dois descem da bobina na lâmpada; no golpe, todos caem nele
          this.bolts.forEach((b, i) => {
            const seed = Math.floor(t * 15) * 13 + i * 101;
            if (hit > 0) { b.g.visible = i < 3; b.set(top.clone().add(V((hash(seed + 1) - 0.5) * 1.6, 0, 0)), V(X + 0.6 + (hash(seed + 3) - 0.5) * 0.5, 0.4 + hash(seed + 4) * 1.4, 1.6), seed, 0.1); }
            else if (i < 2 && hash(seed + 9) > 0.35) { b.g.visible = true; b.set(top.clone().add(V((hash(seed + 1) - 0.5) * 1.2, 0, 0)), bp, seed, 0.09); }
          });
          this.zap.intensity = 40 * fl(1) + hit * 120;
                } else {
          const k = pop(t, T.nikola - 0.05, 0.4);
          T1.root.position.set(X + 1.3, 0, 1.3); T1.root.rotation.y = 0.15; T1.root.scale.setScalar(Math.max(0.001, k));
          const lit = t >= T.genios - 0.05;
          const g1 = gest(T.genios - 0.3, 0.4);
          T1.pose({ t, face: lit ? "proud" : t < T.nikola + 0.6 ? "grin" : "smile", blink: blink(2), fwdR: 0.6 + 0.9 * g1, elbowR: 1.0 - 0.4 * g1, armL: 0.25, lean: lit ? -0.06 : 0, nod: -0.05, mouth: 0 });
          const bm = T1.hold.getObjectByName("bulb") as THREE.Mesh; bm.visible = true; (T1.hold.getObjectByName("bulbBase") as THREE.Mesh).visible = true;
          const on = lit ? 1 : t > T.nikola + 1.2 ? 0.25 * fl(3) : 0;
          (bm.material as THREE.MeshBasicMaterial).color.setRGB(lerp(0.7, 3.6, on), lerp(0.7, 3.0, on), lerp(0.7, 1.6, on));
        }
        const kp = t >= T.sumiram - 0.02 && t < T.sumiram + 0.6 ? (t - (T.sumiram - 0.02)) / 0.62 : -1;
        this.puff.visible = kp >= 0; if (kp >= 0) { this.puff.position.set(X + 0.6, 1.2, 1.6); this.puff.scale.setScalar(0.12 + kp * 0.45); (this.puff.material as THREE.MeshBasicMaterial).opacity = 0.85 * (1 - kp); }
        const kr = id === "intro" ? (t - (T.nikola - 0.05)) / 0.5 : -1;
        this.ring.visible = kr >= 0 && kr < 1; if (this.ring.visible) { this.ring.position.set(X + 1.3, 0.1, 1.3); this.ring.scale.setScalar(0.3 + kr * 1.8); }
      } else {
        // sonho: sentado pensando, balão com celular e wi-fi
        this.puff.visible = false; this.ring.visible = false;
        D.root.position.set(X + 1.6, 0, 1.0); D.root.rotation.y = 0.2;
        const think = t > T.pensava - 0.2;
        D.pose({ t, face: t > T.celulares ? "grin" : think ? "smile" : "neutral", blink: blink(5), fwdR: 1.25, elbowR: 2.1, armL: 0.3, fwdL: 0.5, elbowL: 1.0, nod: think ? -0.25 : 0.05, tilt: 0.1 });
        const kb = pop(t, T.pensava - 0.1, 0.5);
        show(this.bubble, kb); this.bubble.position.set(X + 0.2, 3.35, 1.3); this.bubble.lookAt(cam.position.x, 3.35, cam.position.z);
        this.bubble.position.y += Math.sin(t * 2) * 0.04;
        const kph = pop(t, T.celulares - 0.1, 0.45); show(this.phone, kph); this.phone.rotation.z = Math.sin(t * 3) * 0.08 * kph;
        this.wifi.forEach((w, i) => { const on = t > T.wifi - 0.1 + i * 0.12; w.visible = on && ((Math.floor((t - T.wifi) * 4) + 3 - i) % 4 !== 0 || t < T.wifi + 0.4); w.scale.setScalar(on ? back((t - (T.wifi - 0.1 + i * 0.12)) / 0.3) : 0.001); });
      }
    }

    // ---------------- BANCADA ----------------
    if (s.place === "ben") {
      const X = OX.ben, B = this.benchTesla;
      this.lamp.position.set(X, 4.2, 1.5); this.lamp.intensity = 45;
      // Tesla atrás da bancada, anda de um invento pro outro e mostra cada um
      B.root.position.set(X + 0.2, 0, -3.95); B.root.rotation.y = 0.05; const walking = false;
      const last = [T.radio, T.raiox, T.motor, T.lampadas].filter((x) => t >= x - 0.1).pop();
      const g1 = last ? gest(last - 0.05, 0.35) : 0;
      B.pose({ t, walk: walking ? t : undefined, face: t > T.lampadas ? "proud" : last ? "grin" : "smile", blink: blink(4), fwdL: last ? 0.9 + 0.3 * g1 : 0.1, armL: last ? 0.35 : 0.18, elbowL: 0.5, mouth: 0 });
      // rádio
      show(this.radio, pop(t, T.radio - 0.08, 0.35));
      this.waves.forEach((w, i) => { const ph = ((t - T.radio) * 1.2 + i / 3) % 1; w.visible = t > T.radio; w.scale.setScalar(0.4 + ph * 1.6); (w.material as THREE.MeshBasicMaterial).opacity = 0.8 * (1 - ph); });
      show(this.xray, pop(t, T.raiox - 0.08, 0.35));
      const xg = t > T.raiox ? 0.75 + 0.25 * fl(2) : 0.3; (this.xrayGlow.material as THREE.MeshBasicMaterial).color.setRGB(xg * 1.5, xg * 1.7, xg * 2.2);
      const lz = this.places.ben.getObjectByName("laser")!; show(lz, pop(t, T.laser - 0.08, 0.3));
      const beam = lz.getObjectByName("beam")!; beam.visible = t > T.laser + 0.1; placeStick(beam, V(0.2, 0.13, 0), V(0.2 + 1.0 * clamp01((t - T.laser - 0.1) / 0.15), 0.13, 0));
      show(this.motor, pop(t, T.motor - 0.08, 0.35)); this.rotor.rotation.x = t > T.motor ? (t - T.motor) * 28 : 0;
      this.tubes.forEach((tu, i) => { const on = t > T.lampadas + i * 0.12 ? (t < T.lampadas + i * 0.12 + 0.25 ? (Math.floor(t * 30) % 2) : 1) : 0; (tu.material as THREE.MeshBasicMaterial).color.setRGB(lerp(0.45, 2.6, on), lerp(0.5, 3.0, on), lerp(0.55, 3.3, on)); });
      if (t > T.lampadas) { this.zap.position.set(X + 1.7, 1.8, -2.2); this.zap.intensity = 10; }
    }

    // ---------------- CIDADE ----------------
    if (s.place === "city") {
      const X = OX.city;
      // o pulso de corrente corre pelos fios dos postes; cada casa acende quando ele passa
      const p = clamp01((t - T.correntes) / (T.hoje - T.correntes + 0.2));
      this.pulse.forEach((pl, side) => {
        const segF = p * this.wires.length / 2; const wi = Math.min(6, Math.floor(segF)); const w = this.wires[wi * 2 + side];
        pl.visible = t > T.correntes - 0.05 && p < 1; if (w) pl.position.copy(w.a).lerp(w.b, segF - wi); pl.scale.setScalar(0.8 + 0.4 * fl(side));
      });
      this.houses.forEach((h, i) => { const row = Math.floor(i / 2); const lit = p * 7 > row + 0.3 ? 1 : 0; setWin(h, lit); });
      this.walkers.forEach((w, i) => { const L = w.a.distanceTo(w.b), d = (t * w.sp + w.ph) % (L + 4); w.c.root.visible = d <= L; const [A, B2] = i % 2 ? [w.b, w.a] : [w.a, w.b]; w.c.root.position.copy(A).lerp(B2, Math.min(1, d / L)); lookAtXZ(w.c, B2.x, B2.z); w.c.pose({ t: t + i, walk: t * 1.6 * w.sp + i * 0.3, face: "smile", blink: blink(i + 9) }); });
    }

    // ---------------- PALCO ----------------
    if (s.place === "stg") {
      const X = OX.stg, Rv = this.rival;
      Rv.root.position.set(X - 1.2, 1.0, -2.6); Rv.root.rotation.y = 0.15;
      const up = gest(T.credito - 0.1, 0.4);
      Rv.pose({ t, face: t > T.credito ? "laugh" : "grin", blink: blink(3), fwdR: 1.1 + 1.4 * up, elbowR: 0.6 - 0.4 * up, armL: 0.6 + 0.3 * Math.abs(Math.sin(t * 3)), lean: 0.08 + 0.05 * Math.sin(t * 4), hop: t > T.credito ? Math.abs(Math.sin(t * 7)) * 0.04 : 0 });
      // Tesla de lado, cabisbaixo, com nuvenzinha de chuva
      const TT = this.stgTesla;
      TT.root.position.set(X + 3.6, 1.0, -3.4); TT.root.rotation.y = -0.6;
      TT.pose({ t, face: t > T.ficando - 0.3 ? "sad" : "neutral", blink: blink(6), nod: 0.25, armL: 0.08, armR: 0.08, lean: -0.05, elbowL: 0.1, elbowR: 0.1 });
      const kc = pop(t, T.injusticado - 0.35, 0.4); show(this.rain, kc); this.rain.position.set(X + 3.6, 3.15 + Math.sin(t * 3) * 0.04, -3.4);
      this.drops.forEach((d, i) => { const ph = (t * 1.6 + hash(i)) % 1; d.position.set((hash(i + 3) - 0.5) * 0.6, -0.15 - ph * 1.0, (hash(i + 5) - 0.5) * 0.4); d.visible = t > T.injusticado - 0.1; });
      this.claps.forEach((cc, i) => { const k = Math.abs(Math.sin(t * 12 + i)); cc.pose({ t: t + i, face: "grin", blink: blink(i + 20), fwdL: 1.2, fwdR: 1.2, armL: 0.35 - k * 0.3, armR: 0.35 - k * 0.3, elbowL: 0.9, elbowR: 0.9, hop: i % 3 === 0 ? k * 0.03 : 0 }); });
    }

    // ---------------- TORRE ----------------
    if (s.place === "twr") {
      const X = OX.twr;
      const on = t > T.eletricidade - 0.1;
      (this.dome.material as THREE.MeshToonMaterial).emissive = new THREE.Color(on ? "#6a7ab8" : "#000000"); (this.dome.material as THREE.MeshToonMaterial).emissiveIntensity = on ? 0.6 + 0.4 * fl(4) : 0;
      this.rings.forEach((r, i) => { const ph = ((t - T.eletricidade) * 0.55 + i / 3) % 1; r.visible = on; r.scale.set(2 + ph * 60, 1, 2 + ph * 60); r.position.y = 27 - ph * 22; (r.material as THREE.MeshBasicMaterial).opacity = 0.9 * (1 - ph); });
      this.twHouses.forEach((h, i) => {
        const t0 = T.gratuito + i * 0.08; const lit = t > t0 ? 1 : 0; setWin(h, lit);
        const b = this.twBolts[i]; const seed = Math.floor(t * 14) * 11 + i * 37;
        if (t > t0 - 0.05 && hash(seed) > 0.35) b.set(V(X, 28.5, -30), h.position.clone().add(V(0, 4.5, 0)), seed, 0.08); else b.g.visible = false;
      });
      this.folks.forEach((c, i) => { const ch = t > T.todo - 0.1 + i * 0.05; lookAtXZ(c, X, -30); c.pose({ t: t + i, face: ch ? "cheer" : on ? "shock" : "smile", blink: blink(i + 40), fwdL: ch ? 2.6 : 0, fwdR: ch && i % 2 ? 2.6 : 0, hop: ch ? Math.abs(Math.sin(t * 8 + i)) * 0.12 : 0, lean: 0.12 }); });
    }

    // ---------------- INDUSTRIAIS ----------------
    if (s.place === "brd") {
      const X = OX.brd;
      const seats: [number, number, number][] = [[X - 2.0, -3.05, 0.25], [X - 0.65, -3.1, 0.08], [X + 0.7, -3.1, -0.08], [X + 2.0, -3.05, -0.25]];
      const fly = t > T.graca - 0.1;
      this.rich.forEach((c, i) => {
        const [x, z] = seats[i]; c.root.position.set(x, 0, z); c.root.rotation.y = seats[i][2];
        const shock = t > T.perigo - 0.08 && t < T.lucravam - 0.2, happy = t >= T.lucravam - 0.2 && !fly, mad = t > T.denegrida - 0.1;
        const k = gest(T.perigo - 0.05, 0.3);
        const grab = fly ? Math.abs(Math.sin(t * 9 + i)) : 0;
        c.pose({ t: t + i, face: mad ? (i === 1 ? "angry" : "laugh") : fly ? "shock" : happy ? "grin" : shock ? "shock" : "neutral", blink: blink(i + 50),
          lean: shock ? 0.2 * k : fly ? -0.1 : 0, hop: shock ? 0.06 * Math.max(0, 1 - (t - T.perigo) * 3) : 0,
          fwdL: fly ? 2.2 + grab * 0.6 : happy ? 0.9 : 0.4, fwdR: fly ? 2.4 - grab * 0.6 : happy && i % 2 ? 1.4 : mad && i !== 1 ? 1.2 : 0.4, elbowR: happy ? 1.2 : 0.4, elbowL: 0.6, armL: fly ? 0.5 : 0.2, armR: fly ? 0.5 : 0.2,
          tilt: mad && i !== 1 ? Math.sin(t * 9 + i) * 0.12 : 0 });
      });
      // notas voando pra fora da sala
      this.bills.forEach((b, i) => {
        const t0 = (i < 10 ? T.lucravam : T.graca) + hash(i) * 0.5; const u = t - t0;
        if (i < 10) { b.visible = u > 0 && u < 3.2; if (b.visible) { b.position.set(X - 2 + hash(i + 1) * 4, 0.95 + Math.abs(Math.sin(u * 3 + i)) * 0.3, -1.4 + (hash(i + 2) - 0.5) * 0.8); b.rotation.set(-Math.PI / 2 + Math.sin(u * 4 + i) * 0.3, u * 2 + i, 0); } }
        else { b.visible = u > 0 && u < 2.6; if (b.visible) { b.position.set(X - 2 + hash(i + 1) * 4 + Math.sin(u * 3 + i) * 0.5, 0.95 + u * 1.6 + u * u * 0.4, -1.4 - u * 1.2); b.rotation.set(u * 5 + i, u * 3, u * 4); } }
      });
      this.stacks.forEach((st, i) => { const k = fly ? clamp01((t - T.graca - 0.1 - i * 0.07) / 0.3) : 0; st.scale.setScalar(Math.max(0.001, 1 - k)); st.visible = k < 0.999; });
      // jornal: o chefe bate o jornal na mesa
      const kp = pop(t, T.denegrida - 0.25, 0.3);
      this.paper.visible = t > T.imagem - 0.3;
      const pu = clamp01((t - (T.imagem - 0.3)) / 0.45);
      this.paper.position.set(X - 0.5, lerp(1.7, 0.93, sm(pu)), lerp(-0.5, -0.9, sm(pu))); this.paper.rotation.set(lerp(-0.3, -Math.PI / 2, sm(pu)), 0, lerp(0.4, 0.08, sm(pu))); void kp;
    }

    // ---------------- AUDITÓRIO ----------------
    if (s.place === "hall") {
      const X = OX.hall, T1 = this.hallTesla;
      T1.root.position.set(X + 0.5, 0, -4.5); T1.root.rotation.y = -0.2;
      const pt = gest(T.vezes + 0.3, 0.4);
      T1.pose({ t, face: t > T.serio ? "sad" : "talk", mouth: flap(T.vezes, T.serio) , blink: blink(7), armL: 1.0 + 0.4 * pt, fwdL: 0.6, elbowL: 0.3, fwdR: 0.5, elbowR: 1.0, tilt: t > T.serio ? -0.15 : 0 });
      this.hallC.forEach((cc, i) => laughPose(cc, T.vezes + 0.4 + i * 0.07, i));
    }

    // ---------------- HOTEL ----------------
    if (s.place === "hot") {
      const X = OX.hot, O = this.old;
      const dim = 1 - 0.85 * sm((t - (T.anos - 0.1)) / 0.5);
      this.lamp.position.set(X - 1.0, 1.7, -2.4); this.lamp.intensity = 10 * dim;
      (this.hotLamp.material as THREE.MeshBasicMaterial).color.setRGB(2.4 * dim + 0.2, 1.8 * dim + 0.15, 0.9 * dim + 0.1);
      O.root.position.set(X + 0.25, 0, -2.9); O.root.rotation.y = 1.05;
      const feed = gest(T.mas + 0.3, 0.5);
      O.pose({ t: t * 0.7, face: t > T.sozinho - 0.2 ? "sad" : "smile", blink: blink(8), fwdL: 0.3, elbowL: 0.4, fwdR: 1.1 + 0.15 * feed * Math.sin(t * 4), elbowR: 0.5, nod: 0.3, lean: 0.12 });
      this.pigeons.forEach((p, i) => { const h = p.getObjectByName("head")!; h.position.z = 0.1 + Math.max(0, Math.sin(t * 6 + i * 1.7)) * 0.04; h.rotation.x = Math.max(0, Math.sin(t * 3 + i)) * 0.5; });
    }

    // ---------------- FACHADA: o FBI leva tudo ----------------
    if (s.place === "ext") {
      const X = OX.ext;
      this.agents.slice(0, 3).forEach((ag, i) => {
        const t0 = S("seize").ta + i * 0.55; const u = clamp01((t - t0) / 2.6);
        const a = V(X - 0.6 + i * 0.7, 0, -6.4), b = V(X + 1.7 - i * 0.15, 0, -0.9 - i * 0.75);
        ag.root.position.copy(a).lerp(b, u); lookAtXZ(ag, b.x + 1, b.z); const walking = u > 0 && u < 1;
        ag.pose({ t: t + i, walk: walking ? t * 2.0 + i * 0.3 : undefined, face: t > T.fbi ? "angry" : "neutral", blink: blink(i + 60), fwdL: 1.0, fwdR: 1.0, elbowL: 0.6, elbowR: 0.6, armL: 0.05, armR: 0.05 });
        const bx = this.boxes[i]; bx.visible = u < 1 || t < t0 + 3.2;
        bx.position.copy(ag.root.position).add(V(Math.sin(ag.root.rotation.y) * 0.45, 0.72 + (walking ? Math.abs(Math.sin(t * 2 * Math.PI)) * 0.02 : 0), Math.cos(ag.root.rotation.y) * 0.45)); bx.rotation.y = ag.root.rotation.y;
      });
      this.agents.slice(3).forEach((ag) => (ag.root.visible = false));
    }

    // ---------------- ARQUIVO ----------------
    if (s.place === "arc") {
      const X = OX.arc;
      this.lamp.position.set(X, 2.4, -0.6); this.lamp.intensity = 12;
      const ray = t > T.raio - 0.05 && t < T.raio + 1.1, ufo = t > T.discos - 0.2;
      const spots: [number, number, number][] = [[X - 1.7, -0.5, 0], [X + 0.1, -1.75, 0], [X + 1.7, -0.3, 0]];
      this.agents.slice(3).forEach((ag, i) => {
        const [x, z] = spots[i]; ag.root.visible = true; ag.root.position.set(x, 0, z); lookAtXZ(ag, X, -0.6);
        const dig = t > T.fucar - 0.1 && t < T.raio - 0.2 ? Math.abs(Math.sin(t * 8 + i * 2)) : 0;
        const duck = ray ? sm((t - T.raio) / 0.15) * (1 - sm((t - T.raio - 0.8) / 0.3)) : 0;
        const upK = ufo ? 1 : 0;
        ag.pose({ t: t + i, face: ufo || ray ? "shock" : dig > 0 ? "grin" : "neutral", blink: blink(i + 70), fwdL: 1.0 + dig * 0.5 + upK * 1.4, fwdR: 1.0 - dig * 0.4 + upK * 0.8, elbowL: 0.7, elbowR: 0.9, lean: ray ? 0.3 * duck : ufo ? 0.25 : -0.15 * dig, squash: duck * 0.2, nod: ufo ? -0.5 : 0.2 });
      });
      this.agents.slice(0, 3).forEach((ag) => (ag.root.visible = false));
      this.papers.forEach((p, i) => { const t0 = T.fucar + i * 0.18, u = t - t0; p.visible = u > 0 && u < 2.4; if (p.visible) { p.position.set(X + (hash(i) - 0.5) * 2.2, 0.95 + Math.sin(clamp01(u / 1.4) * Math.PI) * (0.9 + hash(i + 1) * 0.7), -0.6 + (hash(i + 2) - 0.5) * 1.0); p.rotation.set(-Math.PI / 2 + u * 3, u * 2 + i, u); } });
      // raio da morte: a maquete atira um feixe vermelho que bate na parede
      this.beam.visible = ray; this.spark.visible = ray;
      if (ray) { const k = clamp01((t - T.raio) / 0.12); placeStick(this.beam, V(X + 0.4, 1.27, -0.75), V(X + 0.4 + (4.45) * k, 1.3, -0.75 - 0.85 * k)); this.spark.scale.setScalar((0.6 + 0.6 * fl(9)) * k); this.zap.position.set(X + 3.5, 1.4, -1.4); this.zap.color.set("#ff6040"); this.zap.intensity = 30 * fl(5); }
      else this.zap.color.set("#b8c8ff");
      // disco voador sobe da mesa e dá voltas
      const su = t - (T.discos - 0.2);
      this.saucer.visible = ufo;
      if (ufo) { const r = clamp01(su / 0.5); const a = su * 2.6; this.saucer.position.set(X + Math.cos(a) * 1.1 * r, 0.95 + r * 1.35 + Math.sin(su * 5) * 0.05, -0.6 + Math.sin(a) * 0.8 * r); this.saucer.rotation.set(Math.sin(a) * 0.25, su * 6, Math.cos(a) * 0.2); this.saucer.scale.setScalar(0.4 + 0.6 * r); }
    }

    // ---------------- SOBRINHO ----------------
    if (s.place === "nep") {
      const X = OX.nep, N = this.nephew, A = this.nepAgent;
      N.root.position.set(X + 0.3, 0, -0.75); N.root.rotation.y = 0.2 + Math.PI * 0.05;
      A.root.position.set(X + 0.9, 0, 1.05); lookAtXZ(A, X + 0.3, -0.75);
      const give = clamp01((t - (T.sobrinho - 0.3)) / 0.5);
      const hug = t > T.herdeiro - 0.15;
      A.pose({ t, face: "neutral", blink: blink(61), fwdL: lerp(1.0, 1.3, give), fwdR: lerp(1.0, 1.3, give), elbowL: 0.5, elbowR: 0.5, armL: 0.05, armR: 0.05, lean: -0.1 * give });
      N.pose({ t, face: hug ? "cheer" : give > 0.5 ? "grin" : "smile", blink: blink(62), fwdL: give > 0.5 ? 1.3 : 0.2, fwdR: give > 0.5 ? 1.3 : 0.2, elbowL: hug ? 1.6 : 0.5, elbowR: hug ? 1.6 : 0.5, armL: 0.05, armR: 0.05, hop: hug ? Math.abs(Math.sin(t * 7)) * 0.08 : 0 });
      const holder = give < 0.5 ? A : N;
      const hp = holder.root.position, ry = holder.root.rotation.y;
      this.gift.position.set(hp.x + Math.sin(ry) * 0.42, 0.72 + (hug ? Math.abs(Math.sin(t * 7)) * 0.08 : 0), hp.z + Math.cos(ry) * 0.42); this.gift.rotation.y = ry;
    }

    // ---------------- DEPÓSITO ----------------
    if (s.place === "ware") {
      const X = OX.ware;
      const burst = t > T.devolvidos - 0.05;
      const k = burst ? Math.max(0, 1 - (t - T.devolvidos) / 1.2) : 0;
      const glowK = 0.35 + 0.25 * fl(6) + (t > T.especulacoes ? 0.2 : 0) + k;
      this.cracks.forEach((cr, i) => { (cr.material as THREE.MeshBasicMaterial).color.setRGB(1.4 * glowK + 0.2, 1.6 * glowK + 0.2, 2.6 * glowK + 0.3); cr.position.z = -1.2 + (i % 2 ? 0 : 0.66); cr.position.x = X + (i % 2 ? 0.66 : 0); });
      const hop = burst ? Math.abs(Math.sin((t - T.devolvidos) * 14)) * 0.25 * k + 0.04 * Math.abs(Math.sin(t * 9)) : t > T.especulacoes ? 0.02 * Math.abs(Math.sin(t * 11)) : 0;
      this.lid.position.y = 1.09 + hop; this.lid.rotation.z = burst ? Math.sin((t - T.devolvidos) * 9) * 0.12 * k : 0;
      this.crateBolts.forEach((b, i) => { const seed = Math.floor(t * 14) * 5 + i * 17; const on = (burst && k > 0.05) || (t > T.especulacoes + 1 && hash(seed) > 0.8); if (!on) { b.g.visible = false; return; } const a = (i / 4) * Math.PI * 2 + hash(seed); b.set(V(X + Math.cos(a) * 0.5, 1.12, -1.2 + Math.sin(a) * 0.5), V(X + Math.cos(a) * (1.4 + hash(seed + 1)), 1.2 + hash(seed + 2) * 1.6, -1.2 + Math.sin(a) * (1.4 + hash(seed + 3))), seed, 0.2); });
      this.zap.position.set(X, 1.6, -1.0); this.zap.intensity = 8 + 40 * k + 6 * fl(7);
    }

    // segurança: câmera nunca dentro de uma cabeça
    for (const ch of this.allChars) {
      if (!ch.root.visible || !ch.root.parent?.visible) continue;
      const hp = ch.head.getWorldPosition(new THREE.Vector3());
      const d = hp.distanceTo(cam.position);
      if (d < 0.8) { ch.root.visible = false; const msg = `CAM_PERTO f=${Math.round(f)} cena=${id} d=${d.toFixed(2)}`; this.camWarn.push(msg); if (typeof console !== "undefined") console.warn(msg); }
    }
    return focus;
  }
}

// ------------------------------------------------------------------ câmera
type Cam = { pos: THREE.Vector3; look: THREE.Vector3; fov: number; roll: number; shadowR?: number };
type Key = { t: number; pos: [number, number, number]; look: [number, number, number]; fov: number; roll?: number; cut?: boolean };
const K = (t: number, pos: [number, number, number], look: [number, number, number], fov: number, roll = 0, cut = false): Key => ({ t, pos, look, fov, roll, cut });
const L0 = OX.lab, BN = OX.ben, CT = OX.city, SG = OX.stg, TW = OX.twr, BD = OX.brd, HL = OX.hall, HT = OX.hot, EX = OX.ext, AR = OX.arc, NP = OX.nep, WR = OX.ware;
const KEYS: Record<string, Key[]> = {
  // gancho: de baixo, a bobina enorme cuspindo raios e o Tesla pequenininho lendo; ele some num puf
  hook: [K(0, [L0 + 2.65, 1.45, 5.0], [L0 + 0.4, 2.3, 1.0], 44), K(T.sumiram - 0.35, [L0 + 2.4, 1.5, 4.6], [L0 + 0.45, 2.05, 1.3], 40), K(S("hook").tb, [L0 + 2.3, 1.5, 4.5], [L0 + 0.45, 1.9, 1.3], 41)],
  intro: [K(S("intro").ta, [L0 + 2.6, 1.6, 5.4], [L0 + 1.4, 1.35, 1.2], 40), K(T.genios - 0.4, [L0 + 0.2, 1.55, 4.6], [L0 + 1.3, 1.45, 1.2], 38), K(S("intro").tb, [L0 - 0.4, 1.6, 4.2], [L0 + 1.2, 1.5, 1.2], 34, 0.04)],
  bench: [K(S("bench").ta, [BN - 0.4, 1.75, 4.4], [BN + 0.2, 1.1, -2.8], 46), K(T.lampadas, [BN + 0.2, 1.7, 3.4], [BN + 0.25, 1.15, -2.8], 44), K(S("bench").tb, [BN + 0.5, 1.7, 3.1], [BN + 0.4, 1.15, -2.8], 42, -0.03)],
  city: [K(S("city").ta, [CT + 1.0, 7.5, 14], [CT, 3.5, -30], 50), K(S("city").tb, [CT + 0.6, 4.5, 6], [CT, 3.2, -40], 46)],
  stage: [K(S("stage").ta, [SG + 0.4, 2.4, 9.5], [SG, 2.0, -3.0], 46), K(T.credito - 0.3, [SG - 0.4, 3.1, 4.4], [SG - 1.2, 2.4, -2.6], 38), K(T.ficando - 0.35, [SG + 1.6, 2.2, 1.6], [SG + 3.6, 2.4, -3.4], 40, 0, true), K(S("stage").tb, [SG + 2.0, 2.3, 0.6], [SG + 3.6, 2.6, -3.4], 34, -0.04)],
  tower: [K(S("tower").ta, [TW + 4, 2.0, 24], [TW, 20, -30], 52), K(T.gratuito, [TW + 14, 6, 36], [TW + 2, 14, -28], 56), K(S("tower").tb, [TW + 10, 3.5, 28], [TW + 2, 10, -24], 58, 0.03)],
  board: [K(S("board").ta, [BD + 0.5, 3.0, -0.4], [BD, 3.1, -4.8], 38), K(T.perigo - 0.4, [BD + 0.4, 2.3, 4.6], [BD, 1.4, -1.0], 48, 0, true), K(T.lucravam - 0.2, [BD - 0.8, 1.9, 3.4], [BD - 0.6, 1.2, -1.2], 42), K(T.graca - 0.2, [BD + 0.2, 2.6, 5.0], [BD, 1.6, -1.2], 50), K(T.imagem - 0.25, [BD - 0.4, 2.3, 0.9], [BD - 0.5, 0.95, -0.9], 40, 0, true), K(S("board").tb, [BD - 0.45, 2.0, 0.5], [BD - 0.5, 0.93, -0.9], 34, 0.03)],
  hall: [K(S("hall").ta, [HL - 1.5, 3.4, 8.5], [HL + 0.4, 1.6, -4.0], 44), K(T.serio - 0.3, [HL + 2.6, 2.0, -2.6], [HL - 0.6, 1.3, 1.6], 46, 0, true), K(S("hall").tb, [HL + 2.3, 1.9, -2.2], [HL - 0.6, 1.35, 1.6], 42)],
  dream: [K(S("dream").ta, [L0 + 4.6, 1.8, 6.4], [L0 + 1.3, 1.6, 1.0], 42), K(T.cem - 0.3, [L0 + 3.6, 2.4, 7.2], [L0 + 0.8, 2.6, 1.2], 44), K(S("dream").tb, [L0 + 3.2, 2.7, 7.0], [L0 + 0.4, 3.0, 1.2], 40)],
  hotel: [K(S("hotel").ta, [HT + 2.9, 1.6, 0.4], [HT + 0.9, 1.35, -3.0], 40), K(S("hotel").tb, [HT + 2.6, 2.1, 2.8], [HT + 0.6, 1.3, -2.6], 48)],
  seize: [K(S("seize").ta, [EX - 4.5, 1.0, 7.5], [EX + 0.5, 2.0, -4.0], 48), K(T.fbi - 0.05, [EX - 2.0, 0.6, 5.0], [EX + 1.2, 1.6, -3.0], 44, 0.05, true), K(S("seize").tb, [EX - 1.0, 0.7, 4.6], [EX + 2.6, 1.3, -1.5], 42, 0.03)],
  snoop: [K(S("snoop").ta, [AR - 0.4, 2.6, 3.6], [AR, 1.0, -0.6], 46), K(T.projetos, [AR + 0.3, 2.4, 2.4], [AR, 0.95, -0.6], 40), K(T.raio - 0.25, [AR - 1.2, 1.7, 2.6], [AR + 1.6, 1.25, -1.0], 46, 0, true), K(T.discos - 0.3, [AR + 0.2, 1.3, 3.4], [AR, 1.9, -0.6], 50, 0, true), K(S("snoop").tb, [AR + 0.4, 1.2, 3.0], [AR, 2.1, -0.6], 52, -0.04)],
  nephew: [K(S("nephew").ta, [NP - 2.8, 1.8, 4.8], [NP + 0.6, 1.3, 0.1], 42), K(S("nephew").tb, [NP - 2.2, 1.7, 3.8], [NP + 0.6, 1.3, 0.0], 36)],
  ware: [K(S("ware").ta, [WR + 1.5, 2.6, 7.5], [WR, 0.9, -1.2], 46), K(T.devolvidos - 0.2, [WR + 0.8, 2.0, 4.0], [WR, 0.9, -1.2], 40), K(S("ware").tb, [WR + 0.4, 1.7, 2.6], [WR, 1.0, -1.2], 36, -0.03)],
};
const SHADOW_R: Record<string, number> = { tower: 60, city: 40, seize: 20 };
const KICKS = [T.sumiram, T.nikola, T.perigo, T.graca, T.denegrida, T.fbi, T.raio, T.discos, T.devolvidos];
export const camAt = (f: number): Cam => {
  const t = f / FPS, s = shotAt(f), ks = KEYS[s.id];
  let i = 0;
  while (i < ks.length - 1 && t >= ks[i + 1].t) i++;
  const a = ks[i], b = ks[Math.min(i + 1, ks.length - 1)];
  let u = b.t > a.t ? (t - a.t) / (b.t - a.t) : 0;
  if (b.cut) u = 0;
  const w = sm(u);
  const L = (x: [number, number, number], y: [number, number, number]) => V(lerp(x[0], y[0], w), lerp(x[1], y[1], w), lerp(x[2], y[2], w));
  const kick = KICKS.reduce((acc, k) => { const d = t - k; return d >= 0 && d < 0.23 ? acc + (1 - d / 0.23) * 0.035 * (Math.round(d * FPS) % 2 ? 1 : -1) : acc; }, 0);
  const punch = KICKS.reduce((acc, k) => { const d = t - k + 0.05; return d >= 0 && d < 0.7 ? Math.max(acc, d < 0.1 ? d / 0.1 : 1 - (d - 0.1) / 0.6) : acc; }, 0);
  const pos = L(a.pos, b.pos); pos.x += kick;
  return { pos, look: L(a.look, b.look), fov: lerp(a.fov, b.fov, w) * (1 - 0.1 * sm(punch)), roll: lerp(a.roll ?? 0, b.roll ?? 0, w), shadowR: SHADOW_R[s.id] };
};
export const focusAt = (f: number): THREE.Vector3 => camAt(f).look.clone();
export const blurAt = (f: number) => {
  const id = shotAt(f).id;
  if (["city", "tower"].includes(id)) return 0;
  if (["stage", "hall", "seize", "ware"].includes(id)) return 8;
  return 13;
};
