// "A última volta mais louca da história" (Verstappen x Hamilton, Abu Dhabi 2021): 16:9 (1920x1080), cenas por índice
// de palavra (timing.json). p: k = cena que começa na pausa k (pausas.py): o rádio da Red Bull e a narração da Band.
// FILES: JSON estrito (frames16.py lê este bloco). crop = parte útil [x0,y0,x1,y1]; h = altura dos quadros extraídos.
window.FILES = {
  "c1":  { "path": "assets/clipes/clip01.mp4", "crop": [0.05, 0.05, 0.95, 0.95], "h": 1080 },
  "c2":  { "path": "assets/clipes/clip02_disputas.mp4", "h": 1080 },
  "c4":  { "path": "assets/clipes/clip04.mp4", "crop": [0.07, 0.07, 0.93, 0.86], "h": 1080 },
  "c8":  { "path": "assets/clipes/clip08.mp4", "crop": [0.07, 0.07, 0.93, 0.86], "h": 1080 },
  "c11": { "path": "assets/clipes/clip11.mov", "crop": [0.07, 0.07, 0.93, 0.86], "h": 1080 },
  "m13": { "path": "assets/clipes/clip13_monza.mp4", "crop": [0.19, 0.36, 1.0, 0.6], "h": 1080 },
  "bd":  { "path": "assets/clipes/corrida_band.mp4", "crop": [0.17, 0.11, 0.87, 0.81], "h": 1080 }
};

const M = (f) => (src, o) => Object.assign({ f, src, z0: 1.07, z1: 1.0, car: true }, o || {});
const C13 = M("m13"), C2 = M("c2"), C4 = M("c4"), C8 = M("c8"), C11 = M("c11"), BD = M("bd");
const HAM = (xf, xb) => ({ name: "hamilton_jeddah_serio", ar: 0.565, xf, xb });
const HAMC = (xf, xb) => ({ name: "hamilton_capacete_mao_peito", ar: 0.6, xf, xb });
const MAX = (xf, xb) => ({ name: "max_capacete_dedo", ar: 0.603, xf, xb });
const MAXT = (xf, xb) => ({ name: "max_trofeu_2021", ar: 0.5, xf, xb });

window.SCENES = [
  // ---------------------------------------------------------------- gancho: o rádio da Red Bull (sem a legenda queimada)
  { w: 0, p: 0, tr: "cut", full: { f: "c1", src: 105.6, mute: true, z0: 1.0, z1: 1.08 },
    fx: [{ t: "name", text: "Rádio da Red Bull", sub: "Abu Dhabi, 12 de dezembro de 2021", atT: 0.2 }, { t: "cap", items: "RADIO" }] },

  // ---------------------------------------------------------------- abertura
  { w: 0, tr: "depth", em: [5, 6, 8], full: BD(359.0, { z0: 1.12, z1: 1.0 }) },
  { w: 12, tr: "depth", em: [15, 16], focus: { word: "HAMILTON", wordSize: 300, wordAt: 12, a: HAMC(960, 960) } },
  { w: 17, tr: "depth", em: [17, 18, 24], full: C8(39.4, { z0: 1.0, z1: 1.1 }),
    fx: [{ t: "big", text: "7×", center: true, y: 130, size: 400, at: 17, }] },
  { w: 26, em: [27, 29], full: C2(19.6) },
  { w: 33, tr: "depth", em: [35, 36], focus: { word: "VERSTAPPEN", wordSize: 270, wordAt: 33, a: MAX(960, 960) } },
  { w: 37, tr: "depth", em: [37, 39, 45], full: C2(3.0), cuts: [{ at: 41, ...C2(49.3) }, { at: 44, ...C2(52.05, { speed: 0.35 }) }],
    fx: [{ t: "big", text: "24", center: true, y: 130, size: 400, at: 37 }] },
  { w: 46, tr: "depth", em: [48, 53, 55], full: C2(1.7), beats: { list: [C2(2.8), C2(4.8), C2(6.9), C2(8.6), C2(10.3), C2(13.7)] } },

  // ---------------------------------------------------------------- Silverstone
  { w: 56, tr: "depth", em: [57, 63], full: C4(26.9, { z0: 1.0, z1: 1.1 }),
    fx: [{ t: "big", text: "SILVERSTONE", center: true, y: 130, size: 230, at: 56 }] },
  { w: 66, em: [67, 70], full: C2(16.3, { speed: 0.6 }), fx: [{ t: "shake", at: 68 }] },
  { w: 75, em: [76], full: C2(15.4) },

  // ---------------------------------------------------------------- Monza
  { w: 77, tr: "depth", em: [78, 85], full: C13(12.7, { speed: 0.55, z0: 1.12, z1: 1.0 }), cuts: [{ at: 83, ...C13(23.6, { speed: 0.6 }) }],
    fx: [{ t: "big", text: "MONZA", center: true, y: 130, size: 330, at: 77 }] },
  { w: 90, em: [91, 92], full: C13(25.2, { speed: 0.4, z0: 1.0, z1: 1.12 }) },

  // ---------------------------------------------------------------- Brasil
  { w: 95, tr: "depth", em: [96], full: C2(30.6, { speed: 0.45 }), fx: [{ t: "big", text: "BRASIL", center: true, y: 130, size: 330, at: 95 }] },
  { w: 104, em: [104, 109, 112], full: C2(42.6), cuts: [{ at: 108, ...C2(43.8) }] },

  // ---------------------------------------------------------------- Abu Dhabi: empatados
  { w: 116, tr: "black", em: [119, 120], full: C11(0.3, { z0: 1.1, z1: 1.0 }),
    fx: [{ t: "big", text: "ABU DHABI", center: true, y: 130, size: 280, at: 119 }] },
  { w: 121, em: [122, 126, 134], subsLow: true, full: C11(1.5, { dark: 0.35 }), cuts: [{ at: 126, ...C11(4.0, { dark: 0.35 }) }],
    fx: [{ t: "panel", y: 430, at: 121, until: 135, title: "ANTES DA ÚLTIMA CORRIDA", rows: [
      { pos: "1", name: "Max Verstappen", val: 369.5, from: 300 }, { pos: "1", name: "Lewis Hamilton", val: 369.5, from: 300 }] }] },

  // ---------------------------------------------------------------- a largada
  { w: 135, tr: "depth", em: [138], full: BD(0.4), fx: [{ t: "big", text: "POLE", center: true, y: 130, size: 330, at: 137 }] },
  { w: 139, em: [142, 147, 149], full: BD(2.6), cuts: [{ at: 145, ...BD(9.0) }] },
  { w: 150, p: 1, tr: "cut", full: BD(5.6, { mute: true, sync: true }),
    fx: [{ t: "name", text: "Narração da Band", sub: "a largada", atT: 0.2 }, { t: "cap", items: "BAND1" }] },
  { w: 150, tr: "depth", em: [153, 155], full: BD(81.8) },
  { w: 156, em: [157, 158, 161], full: BD(62.0, { z0: 1.0, z1: 1.1 }) },

  // ---------------------------------------------------------------- Sergio Pérez
  { w: 163, tr: "depth", em: [166, 167, 172], full: BD(100.6) },
  { w: 173, tr: "depth", em: [173, 174], full: BD(106.4, { z0: 1.1, z1: 1.0 }),
    fx: [{ t: "big", text: "PÉREZ", center: true, y: 130, size: 380, at: 173, },
         { t: "name", text: "Sergio Pérez", sub: "companheiro de Max na Red Bull", atT: 0.4 }] },
  { w: 179, em: [179, 185], full: BD(113.0) },
  { w: 187, em: [187, 190, 194], full: BD(150.0), cuts: [{ at: 193, ...BD(181.0) }] },
  { w: 197, p: 2, tr: "cut", full: BD(126.6, { mute: true, sync: true }),
    cuts: [{ dt: 5.2, f: "bd", src: 189.6, mute: true, sync: true, car: true }],
    fx: [{ t: "name", text: "Narração da Band", sub: "Pérez segura Hamilton", atT: 0.2 }, { t: "cap", items: "BAND2" }] },
  { w: 197, tr: "depth", em: [198, 205], full: BD(174.0) },
  { w: 206, em: [210, 214], full: BD(198.0) },

  // ---------------------------------------------------------------- Latifi, safety car, pneus
  { w: 215, tr: "depth", em: [216, 218, 219], full: BD(209.4, { speed: 0.7 }),
    fx: [{ t: "big", text: "5 VOLTAS", center: true, y: 130, size: 300, at: 215 }] },
  { w: 220, em: [222, 223], subsLow: true, full: BD(216.0), fx: [{ t: "panel", kind: "badge", y: 190, at: 220, sub: "VOLTA 53", big: "SAFETY CAR" }] },
  { w: 224, tr: "depth", em: [228, 234, 235], full: BD(227.0) },
  { w: 236, em: [236, 241, 242], full: BD(252.0) },
  { w: 243, tr: "depth", em: [252, 253], full: BD(276.0, { car: false }) },
  { w: 254, em: [255, 256], full: BD(294.0, { car: false }) },
  { w: 257, tr: "depth", subsLow: true, em: [258, 261], full: BD(294.0, { car: false, dark: 0.35 }),
    fx: [{ t: "panel", kind: "vs", y: 420, at: 257, title: "PNEUS NA ÚLTIMA VOLTA", cols: [
      { name: "VERSTAPPEN", big: "NOVOS", sub: "macios, recém-trocados", hl: true }, { name: "HAMILTON", big: "44 voltas", sub: "duros, gastos" }] }] },
  { w: 262, tr: "depth", subs: true, em: [263, 264], focus: { word: "1 VOLTA", wordSize: 330, wordAt: 262, swap: 264,
      a: HAMC(700, 1350), b: MAX(1200, 560) } },

  // ---------------------------------------------------------------- a última volta (Band)
  { w: 267, p: 3, tr: "cut", full: BD(340.1, { mute: true, sync: true }),
    cuts: [{ dt: 6.2, f: "bd", src: 357.0, mute: true, sync: true, car: true }, { dt: 17.4, f: "bd", src: 416.2, mute: true, sync: true, car: true },
           { dt: 29.6, f: "bd", src: 434.2, mute: true, sync: true, car: true }],
    fx: [{ t: "name", text: "Narração da Band", sub: "a última volta", atT: 0.2 }, { t: "cap", items: "BAND3" },
         { t: "panel", kind: "badge", y: 180, atT: 123.2, untilT: 129.0, sub: "VOLTA", big: "58 / 58" }] },

  // ---------------------------------------------------------------- campeão
  { w: 267, tr: "depth", em: [267, 268, 270, 272, 274], rack: { photo: "max_trofeu_2021", r: 430,
      pts: [{ x: 0.58, y: 0.3, z: 1.12 }, { at: 271, x: 0.25, y: 0.1, z: 1.2, dur: 0.9 }] } },
  { w: 273, tr: "depth", subsLow: true, em: [277, 278], full: BD(462.0, { car: false, dark: 0.35 }),
    fx: [{ t: "panel", y: 430, at: 273, title: "CLASSIFICAÇÃO FINAL · 2021", rows: [
      { pos: "1", name: "Max Verstappen", val: 395.5, from: 369.5, hl: true }, { pos: "2", name: "Lewis Hamilton", val: 387.5, from: 369.5 },
      { pos: "3", name: "Valtteri Bottas", val: 226, dec: 0 }] }] },
  { w: 281, tr: "depth", em: [284, 285, 286], full: C2(1.7, { gray: true }), beats: { every: 2, list: [C2(5.9, { gray: true }), C2(10.2, { gray: true }), C2(24.9, { gray: true }), C2(42.6, { gray: true })] } },
  { w: 289, em: [296, 297, 299], full: C2(47.4, { gray: true }), beats: { every: 2, list: [C2(53.0, { gray: true }), C2(54.6, { gray: true }), C2(36.2, { gray: true })] } },
  { w: 300, tr: "depth", em: [304, 307, 316], full: C2(25.6), beats: { every: 2, list: [C2(27.3), C2(39.3), C2(44.0), C2(47.5), C2(49.3), C2(52.3), C2(54.4)] } },
  { w: 317, tr: "depth", em: [320, 323, 327], full: BD(452.0, { car: false }) },
  { w: 328, tr: "depth", subs: true, em: [329, 336], focus: { word: "RIVAIS", wordSize: 400, wordAt: 328, swap: 333,
      a: MAXT(700, 1350), b: HAM(1200, 560) } },
  { w: 337, end: true },
];

// falas originais (tempo desde o início da pausa)
const CAP = {
  RADIO: [{ dt: 0.2, text: "<em>MAX VERSTAPPEN</em>" }, { dt: 1.7, text: "você é o<br><em>CAMPEÃO DO MUNDO</em>" }, { dt: 4.1, text: "o campeão do mundo" }],
  BAND1: [{ dt: 2.8, text: "largou bem <em>HAMILTON</em>" }, { dt: 5.2, text: "ele larga bem e<br><em>TOMA A PONTA</em>" }],
  BAND2: [{ dt: 0.0, text: "Pérez está ajudando demais<br>o <em>MAX VERSTAPPEN</em>" }, { dt: 2.6, text: "uma obra linda do<br><em>SERGIO PÉREZ</em>" },
          { dt: 5.2, text: "que manobra espetacular<br>de defesa" }, { dt: 9.0, text: "Hamilton lutando contra<br>os <em>DOIS</em> carros da Red Bull" }],
  BAND3: [{ dt: 0.0, text: "é a <em>VOLTA FINAL</em>" }, { dt: 3.0, text: "momento decisivo<br>da Fórmula 1" },
          { dt: 6.2, text: "olha a aproximação<br>do Verstappen" }, { dt: 10.0, text: "Verstappen ultrapassa" },
          { dt: 12.0, text: "<em>VERSTAPPEN TOMA A PONTA</em><br>na última volta" },
          { dt: 17.4, text: "Max Verstappen" }, { dt: 19.3, text: "vai ser o novo<br>campeão do mundo" },
          { dt: 25.2, text: "o primeiro a ver<br>a bandeira quadriculada" }, { dt: 27.3, text: "o mundo tem o<br><em>NOVO CAMPEÃO MUNDIAL</em>" },
          { dt: 29.6, text: "<em>CAMPEÃO MUNDIAL</em><br>2021" }, { dt: 32.6, text: "é o novo campeão mundial" }, { dt: 34.6, text: "<em>MAX VERSTAPPEN</em>" }],
};
window.SCENES.forEach((d) => (d.fx || []).forEach((fx) => { if (fx.t === "cap" && typeof fx.items === "string") fx.items = CAP[fx.items]; }));
