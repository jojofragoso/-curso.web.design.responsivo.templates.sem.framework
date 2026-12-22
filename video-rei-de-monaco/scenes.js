// Cenas do vídeo (v4: documentário editorial — P&B com vermelho, tipografia limpa, recortes).
// Cada cena começa na palavra `w` do roteiro (timing.json) e vai até a próxima. A narração vira o texto da tela
// (começo pequeno, final grande); palavras de `em` em vermelho.
// video: { src, speed, track: "p" pessoa | "c" carro | "x" fixo | "w" imagem inteira com bordas desfocadas,
//          file: outra fonte (assets/<file>.mp4), photo: foto de assets/fotos, cx, z0/z1, ramp, cuts: [...], behind, freeze, dim }
// poster: { photo, meta, r, cy, h }  — papel, círculo vermelho e recorte P&B da foto
// titles: palavras gigantes ao fundo [{ at, text, style: red|outline, y, size }]  (atrás do recorte quando behind/pôster)
window.SCENES = [
  { w: 0, video: { src: 0.6, speed: 1, track: "w", ww: 1750, z0: 1.08, z1: 1.0 },
    em: [5, 10],
    titles: [{ at: 10, text: "normalizar", size: 240, y: 1270 }] },

  { w: 11, poster: { photo: "senna_oculos1", meta: "AYRTON SENNA\nMcLAREN-HONDA · Nº 12\nBRASIL · 28 ANOS", r: 360, cy: 1000, h: 1500 },
    em: [13, 14, 17, 19],
    titles: [{ at: 13, text: "senna", size: 400, y: 1120 }, { at: 17, text: "mônaco", size: 330, y: 1150 }, { at: 19, text: "1988", size: 440, y: 1100, style: "red" }] },

  { w: 20, video: { src: 214.3, speed: 1, track: "x", cx: 0.5, z0: 1.15, z1: 1.0, behind: true, cuts: [{ at: 27, photo: "monaco_carro" }] },
    em: [27, 29],
    fx: [{ type: "map", at: 21, until: 27, label: "Circuito de Mônaco · 3,3 km de ruas", x: 40, y: 900, w: 1000 }],
    titles: [{ at: 27, text: "difícil", size: 330, y: 1120 }] },

  { w: 33, video: { src: 9.4, speed: 0.8, track: "w", ww: 1750, z0: 1.12, z1: 1.0 },
    em: [39, 40],
    fx: [{ type: "counter", at: 38, end: 42, to: 50, prefix: "+", suffix: "s", label: "DE VANTAGEM", x: 540, y: 1420 }] },

  { w: 43, poster: { photo: "senna_prost_carro", meta: "AYRTON SENNA · ALAIN PROST\nEQUIPE McLAREN-HONDA\nCOMPANHEIROS DE EQUIPE", r: 400, cy: 1000, h: 1450 },
    em: [44, 45, 51, 52],
    titles: [{ at: 44, text: "prost", size: 420, y: 1100 }, { at: 51, text: "idênticos", size: 250, y: 1180, style: "red" }] },

  { w: 53, video: { src: 170.4, speed: 0.6, track: "x", cx: 0.47, z0: 1.04, z1: 1.0 },
    em: [58],
    titles: [{ at: 58, text: "qualquer", size: 270, y: 1250, style: "outline" }] },

  { w: 60, video: { src: 136.5, speed: 0.6, track: "p", cx: 0.74, z0: 1.0, z1: 1.1, behind: true },
    em: [63, 64],
    titles: [{ at: 63, text: "lenda", size: 430, y: 1150 }, { at: 64, text: "bicampeão", size: 250, y: 1200, style: "red" }] },

  { w: 75, video: { photo: "senna_prost_close", pcx: 0.24, z0: 1.0, z1: 1.1, behind: true },
    em: [82],
    titles: [{ at: 82, text: "rivalidade", size: 250, y: 1180, style: "red" }] },

  { w: 87, video: { src: 140.5, speed: 0.9, track: "p", cx: 0.47, dim: true, z0: 1.05, z1: 1.15, cuts: [{ at: 96, src: 143.2, speed: 0.9, track: "p", cx: 0.3 }] },
    speaker: { name: "Alain Prost", role: "Sobre Senna", em: [95, 104, 106] } },

  { w: 110, video: { src: 100.3, speed: 1, track: "c", cx: 0.5, ramp: [119, 122, 0.4] },
    em: [113, 119, 120],
    titles: [{ at: 113, text: "absurdo", size: 330, y: 1250 }, { at: 119, text: "muito mais", size: 240, y: 1270, style: "outline" }] },

  { w: 125, video: { src: 172.3, speed: 0.8, track: "c", cx: 0.5, cuts: [{ at: 129, src: 174.3, speed: 0.6, track: "c", cx: 0.55 }] },
    em: [127, 128, 132],
    fx: [{ type: "ring", at: 126, end: 128, dots: 78, lit: 67, count: true, number: "67", sub: "DE 78 VOLTAS", label: "VOLTA", x: 540, y: 1400, r: 230 }] },

  { w: 135, video: { file: "batida", src: 8.0, speed: 0.6, track: "w", ww: 2100, z0: 1.0, z1: 1.1, freeze: 141,
      cuts: [{ at: 140, src: 21.2, speed: 0.8, track: "p", cx: 0.6 }] },
    em: [136, 139],
    fx: [{ type: "map", at: 137, until: 140, highlight: 11, label: "Curva Portier · volta 67", x: 60, y: 900, w: 960 },
         { type: "stamp", at: 141, text: "ABANDONO", x: 540, y: 1300 }] },

  { w: 144, video: { src: 35.6, speed: 0.8, track: "p", cx: 0.58, z0: 1.15, z1: 1.0, behind: true, cuts: [{ at: 154, photo: "senna_capacete_monaco" }] },
    em: [153, 157, 158],
    titles: [{ at: 145, text: "?", size: 1100, y: 750 }] },

  { w: 159, video: { src: 44.4, speed: 1, track: "p", cx: 0.6, z0: 1.05, z1: 1.15, behind: true },
    em: [164],
    titles: [{ at: 163, text: "impressionante", size: 165, y: 1300 }] },

  { w: 167, video: { src: 48.2, speed: 1, track: "x", cx: 0.66, z0: 1.15, z1: 1.0, behind: true },
    em: [181, 184],
    titles: [{ at: 181, text: "além", size: 430, y: 1150 }, { at: 184, text: "consciência", size: 210, y: 1250, style: "red" }] },

  { w: 188, video: { src: 292.2, speed: 1, track: "p", cx: 0.5, dim: true, z0: 1.05, z1: 1.15 },
    speaker: { name: "Ayrton Senna", role: "Sobre a classificação em Mônaco", em: [196, 204, 210] } },

  { w: 211, video: { src: 254.5, speed: 0.8, track: "x", cx: 0.38, z0: 1.15, z1: 1.0, cuts: [{ at: 224, src: 221.0, speed: 1, track: "x", cx: 0.5 }] },
    em: [219, 224, 226],
    titles: [{ at: 219, text: "túnel", size: 430, y: 1150, style: "outline" }, { at: 224, text: "acelerando", size: 230, y: 1250, style: "red" },
             { at: 226, text: "limites", size: 340, y: 1200 }] },

  { w: 234, poster: { photo: "senna_oculos2", meta: "A LIÇÃO\nTREINO · REPETIÇÃO · PERFEIÇÃO", r: 380, cy: 1000, h: 1500 },
    em: [241],
    titles: [{ at: 241, text: "lições", size: 400, y: 1120 }] },

  { w: 247, video: { src: 240.2, speed: 1, track: "x", cx: 0.5, cuts: [{ at: 249, src: 266.2, speed: 1, track: "x" }, { at: 252, src: 283.0, speed: 1, track: "x" }] },
    em: [247, 249, 252],
    titles: [{ at: 247, text: "treinar", size: 340, y: 1220 }, { at: 249, text: "repetir", size: 340, y: 1220, style: "outline" },
             { at: 252, text: "aperfeiçoar", size: 220, y: 1260, style: "red" }] },

  { w: 256, video: { src: 277.0, speed: 1, track: "x", cx: 0.5, behind: true, cuts: [{ at: 261, photo: "senna_box" }, { at: 275, src: 162.2, speed: 0.6, track: "p", cx: 0.5 }] },
    em: [261, 266, 267, 276],
    titles: [{ at: 261, text: "excelência", size: 230, y: 1180 }, { at: 276, text: "instinto", size: 300, y: 1150, style: "red" }] },

  { w: 277, video: { src: 2.0, speed: 1.3, track: "w", ww: 1750, z0: 1.0, z1: 1.12 },
    em: [289],
    titles: [{ at: 289, text: "velocidade", size: 240, y: 1270, style: "outline" }] },

  { w: 290, video: { src: 58.6, speed: 1, track: "p", cx: 0.62, z0: 1.15, z1: 1.0, behind: true,
      cuts: [{ at: 296, photo: "senna_1993" }, { at: 299, photo: "senna_trofeu" }] },
    em: [296, 299, 302],
    titles: [{ at: 296, text: "talento", size: 380, y: 1150 }, { at: 299, text: "dedicação", size: 280, y: 1150 },
             { at: 302, text: "extremo", size: 370, y: 1120, style: "red" }] },

  { w: 303, end: true },
];
