// "O dia em que Interlagos viu o Senna de novo" (Verstappen, Brasil 2016): 16:9 (1920x1080), cenas por índice de
// palavra (timing.json). p: k = cena que começa na pausa k (pausas.py): compilados no tempo da música e o Galvão.
// FILES: JSON estrito (frames16.py lê este bloco). crop = parte útil [x0,y0,x1,y1]; h = altura dos quadros extraídos.
window.FILES = {
  "aer": { "path": "assets/drive/fuWKN1ACYHPcdJW.mp4", "h": 1080 },
  "hl":  { "path": "assets/drive/hXZ1bPVvh0pB6rS.mp4", "crop": [0.07, 0.07, 0.93, 0.86], "h": 1080 },
  "mc":  { "path": "assets/drive/4DU6aCeCZu745dx.mp4", "crop": [0.07, 0.07, 0.93, 0.86], "h": 1080 },
  "ov":  { "path": "assets/drive/91Cue3m2iwd7rCV.mp4", "crop": [0.07, 0.07, 0.93, 0.86], "h": 1080 },
  "sv":  { "path": "assets/drive/6hXIhFWLcBfvQZJ.mp4", "crop": [0.07, 0.07, 0.93, 0.86], "h": 1080 },
  "sx":  { "path": "assets/drive/senna_extra.mov", "h": 1080 },
  "ic":  { "path": "assets/ref/intro_capcut.mov", "h": 1080 },
  "gv":  { "path": "assets/drive/copy_DCBC8B0E-79B1-4D57-84E9-7364B46E0EFF.mov", "crop": [0.15, 0.14, 0.88, 0.85], "h": 1080 }
};

const OV = (src, o) => Object.assign({ f: "ov", src, z0: 1.08, z1: 1.0, car: true }, o || {});
const HL = (src, o) => Object.assign({ f: "hl", src, z0: 1.08, z1: 1.0, car: true }, o || {});
const MC = (src, o) => Object.assign({ f: "mc", src, z0: 1.08, z1: 1.0, car: true }, o || {});

window.SCENES = [
  // ---------------------------------------------------------------- abertura: aérea de Interlagos na chuva + INTERLAGOS
  { w: 0, p: 0, tr: "cut", full: { f: "ic", src: 0, raw: true, mute: true } },
  { w: 0, tr: "cut", em: [0, 1], full: { f: "ic", src: 2.95, raw: true, mute: true, cont: 2.95 } },
  { w: 5, em: [10, 13], full: MC(11.3, { z0: 1.12, z1: 1.0 }),
    cuts: [{ at: 10, f: "mc", src: 14.2, z0: 1.05, z1: 1.15, car: true }] },
  { w: 12, tr: "depth", em: [12, 13], focus: { word: "19", wordSize: 560, wordAt: 12,
      a: { name: "max_espanha_olhar", ar: 0.805, xf: 1240, xb: 1240 } } },
  { w: 14, tr: "depth", em: [20], full: { f: "sx", src: 1.6, z0: 1.12, z1: 1.0, fx: 0.4 } },

  // ---------------------------------------------------------------- virada 1: a música abre, curvas na chuva
  { w: 21, p: 1, tr: "depth", full: { f: "gv", src: 129.1, mute: true, z0: 1.0, z1: 1.06 },
    fx: [{ t: "name", text: "Galvão Bueno", sub: "narração da TV Globo", atT: 0 }, { t: "cap", items: "GALVAO1" }] },

  // ---------------------------------------------------------------- o garoto
  { w: 21, tr: "depth", em: [25, 26], focus: { word: "VERSTAPPEN", wordSize: 270, wordAt: 25,
      a: { name: "max_punho", ar: 1.189, k: 0.92, xf: 960, xb: 960 } } },
  { w: 27, tr: "depth", em: [27, 31], full: MC(67.4, { z0: 1.0, z1: 1.12 }) },
  { w: 32, em: [33], full: OV(90.6, { z0: 1.1, z1: 1.0 }) },

  // ---------------------------------------------------------------- o caos
  { w: 40, tr: "depth", em: [44], full: HL(49.6, { z0: 1.0, z1: 1.1 }) },
  { w: 45, em: [46], full: HL(60.4) , cuts: [{ at: 50, ...HL(198.0) }] },
  { w: 54, em: [58], full: MC(84.2, { z0: 1.12, z1: 1.0 }) },
  { w: 61, tr: "depth", em: [61, 62, 63], full: HL(95.5, { z0: 1.0, z1: 1.1 }),
    fx: [{ t: "big", text: "2×", center: true, y: 60, size: 400, at: 61, cls: "red" }] },

  // ---------------------------------------------------------------- passou o Rosberg por fora (troca de foco)
  { w: 64, p: 2, tr: "depth", full: OV(20.4, { mute: true, sync: true }) },
  { w: 64, tr: "depth", subs: true, em: [68, 73, 75], focus: { word: "ROSBERG", word2: "POR FORA", red2: true, wordSize: 320, wordAt: 64, swap: 71,
      a: { name: "rosberg_retrato", ar: 0.935, xf: 700, xb: 1350 }, b: { name: "max_espanha_olhar", ar: 0.805, xf: 1200, xb: 560 } } },
  { w: 76, tr: "depth", em: [77, 79], full: OV(21.5, { z0: 1.0, z1: 1.08 }) },
  // virada 2: a ultrapassagem

  // ---------------------------------------------------------------- o susto
  { w: 81, tr: "depth", em: [84], full: OV(43.4, { z0: 1.12, z1: 1.0 }) },
  { w: 85, em: [89, 97], full: { f: "sv", src: 0.0, car: true, z0: 1.0, z1: 1.1, speed: 0.75 } },
  { w: 98, em: [100], full: { f: "sv", src: 3.3, car: true, z0: 1.1, z1: 1.18, freeze: 100 }, cuts: [], fx: [{ t: "shake", at: 100 }] },
  { w: 101, em: [102], full: OV(57.8, { z0: 1.0, z1: 1.1 }) },

  // ---------------------------------------------------------------- a equipe errou
  { w: 104, tr: "depth", em: [107, 108], full: MC(72.8, { car: false, z0: 1.1, z1: 1.0 }) },
  { w: 109, em: [112, 116], full: MC(89.6, { car: false }), cuts: [{ at: 117, ...HL(225.5, { car: false }) }] },
  { w: 124, tr: "depth", em: [131, 132], full: HL(150.5, { z0: 1.0, z1: 1.1 }),
    fx: [{ t: "big", text: "16º", center: true, y: 60, size: 400, at: 131, cls: "red" }] },
  { w: 133, tr: "depth", em: [134, 135, 138], full: MC(52.0, { speed: 0.6, z0: 1.12, z1: 1.0 }),
    fx: [{ t: "big", text: "15", center: true, y: 60, size: 400, at: 134 }] },
  { w: 140, tr: "black", em: [141], full: OV(66.0, { speed: 0.5, z0: 1.15, z1: 1.2, dark: 0.3 }) },

  // ---------------------------------------------------------------- virada 3: o compilado das ultrapassagens
  { w: 142, p: 3, tr: "cut", full: HL(253.0), beats: { list: [HL(258.5), MC(98.6), MC(103.6), HL(264.5), MC(120.4), OV(63.2), MC(126.2)] },
    fx: [{ t: "shake", atT: 0 }] },
  { w: 142, tr: "depth", em: [145], full: MC(101.0) },
  { w: 149, em: [150, 152], full: HL(269.0), cuts: [{ at: 151, ...MC(121.5) }] },
  { w: 153, em: [156], full: OV(64.8, { z0: 1.12, z1: 1.0 }) },

  // ---------------------------------------------------------------- Galvão 1
  { w: 159, p: 4, tr: "depth", full: OV(66.6), beats: { list: [MC(99.6), HL(266.2), MC(104.6), OV(68.4), MC(121.8), HL(270.2), MC(127.2)] } },

  // ---------------------------------------------------------------- de 16º a 3º
  { w: 159, tr: "depth", em: [165, 167], full: MC(131.6, { z0: 1.0, z1: 1.1 }),
    fx: [{ t: "big", from: 16, to: 3, suffix: "º", center: true, y: 60, size: 400, at: 164, dur: 1.4, cls: "red" }] },
  { w: 168, tr: "depth", subs: true, em: [171, 173, 180], focus: { word: "HAMILTON", word2: "ROSBERG", wordSize: 330, wordAt: 168, swap: 173,
      a: { name: "hamilton_austria_2016", ar: 0.49, xf: 760, xb: 1300 }, b: { name: "rosberg_retrato", ar: 0.935, xf: 1200, xb: 620 } } },

  // ---------------------------------------------------------------- "a física estava sendo redefinida"
  { w: 181, tr: "depth", subsLow: true, em: [184, 190, 193], full: { photo: "toto_wolff", fx: 0.6, fy: 0.35, z0: 1.0, z1: 1.06 },
    fx: [{ t: "name", text: "Toto Wolff", sub: "chefe da Mercedes", atT: 0.3 }] },
  { w: 194, tr: "depth", em: [197, 199], full: { f: "mc", src: 25.4, gray: true, car: true, z0: 1.12, z1: 1.0 } },

  // ---------------------------------------------------------------- Galvão 2: os mecânicos
  { w: 203, p: 5, tr: "depth", full: { f: "gv", src: 141.8, mute: true, z0: 1.0, z1: 1.06 },
    cuts: [{ dt: 2.6, f: "mc", src: 140.4, mute: true }, { dt: 5.7, f: "mc", src: 142.6, mute: true }],
    fx: [{ t: "cap", items: "GALVAO2" }] },

  // ---------------------------------------------------------------- o fim
  { w: 203, tr: "depth", em: [206, 209, 210], full: { photo: "podio_2016_trio", fx: 0.5, fx1: 0.95, fy: 0.45, z0: 1.0, z1: 1.25 } },
  { w: 211, tr: "depth", em: [221, 222], rack: { photo: "max_trofeu", r: 430,
      pts: [{ x: 0.79, y: 0.8, z: 1.12 }, { at: 220, x: 0.3, y: 0.24, z: 1.18, dur: 0.9 }] } },
  { w: 223, tr: "depth", em: [230], full: MC(151.0, { z0: 1.0, z1: 1.1 }) },
  { w: 235, tr: "depth", em: [239, 243], rack: { photo: "podio_2016_max_hamilton", r: 430,
      pts: [{ x: 0.17, y: 0.7, z: 1.15 }, { at: 239, x: 0.77, y: 0.66, z: 1.2, dur: 0.9 }] } },
  { w: 245, end: true },
];

// falas do Galvão (tempo desde o início da pausa)
const CAP = {
  GALVAO1: [{ dt: 0.0, text: "aí não dá... deu?" }, { dt: 1.0, text: "não deu ainda não..." }, { dt: 4.4, text: "lado a lado..." },
            { dt: 7.1, text: "lá vem ele e já foi pro pódio," }, { dt: 9.5, text: "<em>MAX VERSTAPPEN</em>" }, { dt: 11.9, text: "um show de Max Verstappen<br>em <em>INTERLAGOS</em>" }],
  GALVAO2: [{ dt: 0.0, text: "os mecânicos eram apaixonados<br>pelo <em>AYRTON SENNA</em>" }, { dt: 2.6, text: "por causa disso,<br>as ultrapassagens..." },
            { dt: 5.7, text: "e os mecânicos estão apaixonados<br>pelo <em>VERSTAPPEN</em>" }],
};
window.SCENES.forEach((d) => (d.fx || []).forEach((fx) => { if (fx.t === "cap" && typeof fx.items === "string") fx.items = CAP[fx.items]; }));
